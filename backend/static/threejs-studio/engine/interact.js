import * as THREE from 'three';
import { collectSceneParts, tagSceneMeshes } from './partOverrides.js';

/**
 * 预览模式 3D 交互控制器（仅 preview=1 启用，无头 MP4 录屏完全不加载）：
 * 1. Raycaster 射线检测：鼠标指向任意 3D 部件显示发光包围盒与悬浮名称标签
 * 2. 点击选中：锁定部件高亮并向父页面 postMessage 发送 STUDIO_SELECT（含全部部件列表与当前属性）
 * 3. 左键拖拽 360° 自由环绕 + 滚轮缩放 + 双击复位视角（支持全部 27 套底座与 Blender .glb）
 * 4. HUD 模块（标题 / 副标题 / KPI / 字幕 / 3D 标注卡）同样支持指向高亮与点击编辑
 */
export class StudioInteractor {
  constructor({ canvas, hudRoot, engine, getOrchestrator, renderNow, postParent }) {
    this.canvas = canvas;
    this.hudRoot = hudRoot;
    this.engine = engine;
    this.getOrchestrator = getOrchestrator;
    this.renderNow = renderNow;
    this.postParent = postParent;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredMesh = null;
    this.selectedPartId = null;

    /* 自由视角偏移：仅在用户拖拽/滚轮后生效，双击或点复位归零 */
    this.orbit = { active: false, yaw: 0, pitch: 0, zoom: 1 };
    this.drag = { down: false, moved: false, x: 0, y: 0 };

    this.hoverHelper = new THREE.BoxHelper(new THREE.Object3D(), 0x22d3ee);
    this.hoverHelper.visible = false;
    this.hoverHelper.userData.__ignoreInteract = true;
    this.selectHelper = new THREE.BoxHelper(new THREE.Object3D(), 0xfacc15);
    this.selectHelper.visible = false;
    this.selectHelper.userData.__ignoreInteract = true;
    this.engine.scene.add(this.hoverHelper);
    this.engine.scene.add(this.selectHelper);

    this._createOverlayUi();
    this._bindEvents();
  }

  _createOverlayUi() {
    this.tooltip = document.createElement('div');
    this.tooltip.className = 'interact-tooltip';
    this.tooltip.style.display = 'none';
    document.body.appendChild(this.tooltip);

    this.camPill = document.createElement('button');
    this.camPill.type = 'button';
    this.camPill.className = 'interact-cam-pill';
    this.camPill.textContent = '360° 自由视角中 · 点击复位';
    this.camPill.style.display = 'none';
    this.camPill.addEventListener('click', (e) => {
      e.stopPropagation();
      this.resetCamera();
    });
    document.body.appendChild(this.camPill);

    this.hudRoot.classList.add('interactive-hud');
  }

  _bindEvents() {
    this.canvas.style.cursor = 'grab';
    this.canvas.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    window.addEventListener('pointermove', (e) => this._onPointerMove(e));
    window.addEventListener('pointerup', (e) => this._onPointerUp(e));
    this.canvas.addEventListener('wheel', (e) => this._onWheel(e), { passive: false });
    this.canvas.addEventListener('dblclick', () => this.resetCamera());
    this.canvas.addEventListener('pointerleave', () => this._clearHover());

    /* HUD 标题 / KPI / 字幕 / 标注卡点击直达对应模块编辑 */
    this.hudRoot.addEventListener('click', (e) => {
      const targetEl = e.target?.closest?.('[data-hud-target]');
      if (!targetEl) return;
      e.stopPropagation();
      const hudTarget = targetEl.getAttribute('data-hud-target');
      const idxAttr = targetEl.getAttribute('data-idx');
      const orch = this.getOrchestrator();
      const active = orch?.activeScene;
      if (!active) return;
      this.selectedPartId = null;
      this.selectHelper.visible = false;
      this.renderNow();
      this.postParent({
        type: 'STUDIO_SELECT',
        target: hudTarget,
        index: idxAttr !== null ? Number(idxAttr) : 0,
        sceneIdx: active.index,
        base: active.base,
        allParts: collectSceneParts(active.instance.group, active.meta.config?.partOverrides),
      });
    });
  }

  /** 在当前帧渲染前施加用户自由视角旋转与缩放。 */
  applyCameraOrbit(camera) {
    if (!this.orbit.active) return;
    const focus = new THREE.Vector3(0, 1.45, 0);
    const offset = camera.position.clone().sub(focus);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += this.orbit.yaw;
    spherical.phi = Math.max(0.18, Math.min(Math.PI * 0.48, spherical.phi + this.orbit.pitch));
    spherical.radius = Math.max(1.8, Math.min(24, spherical.radius * this.orbit.zoom));
    offset.setFromSpherical(spherical);
    camera.position.copy(focus).add(offset);
    camera.lookAt(focus);
  }

  /** 每帧渲染后同步选中与悬停发光包围盒。 */
  syncHelpers() {
    const active = this.getOrchestrator()?.activeScene;
    if (!active) {
      this.hoverHelper.visible = false;
      this.selectHelper.visible = false;
      return;
    }
    if (this.hoveredMesh && this._belongsTo(this.hoveredMesh, active.instance.group) && this.hoveredMesh.visible) {
      this.hoverHelper.setFromObject(this.hoveredMesh);
      this.hoverHelper.visible = this.hoveredMesh.userData.partId !== this.selectedPartId;
    } else {
      this.hoverHelper.visible = false;
    }
    const selMesh = this.selectedPartId ? this._findMeshByPartId(active.instance.group, this.selectedPartId) : null;
    if (selMesh && selMesh.visible) {
      this.selectHelper.setFromObject(selMesh);
      this.selectHelper.visible = true;
    } else {
      this.selectHelper.visible = false;
    }
  }

  /** 复位 360° 自由视角回到脚本原生动画运镜。 */
  resetCamera() {
    this.orbit = { active: false, yaw: 0, pitch: 0, zoom: 1 };
    this.camPill.style.display = 'none';
    this.postParent({ type: 'STUDIO_CAMERA_STATE', active: false });
    this.renderNow();
  }

  /** 从父页面主动选中某个 3D 部件并高亮。 */
  selectPartById(partId) {
    const active = this.getOrchestrator()?.activeScene;
    if (!active) return;
    this.selectedPartId = partId || null;
    this.syncHelpers();
    this.renderNow();
    if (!partId) return;
    const allParts = collectSceneParts(active.instance.group, active.meta.config?.partOverrides);
    const found = allParts.find((p) => p.partId === partId);
    if (found) {
      this.postParent({
        type: 'STUDIO_SELECT',
        target: 'part',
        sceneIdx: active.index,
        base: active.base,
        partId: found.partId,
        partLabel: found.partLabel,
        current: found,
        allParts,
      });
    }
  }

  /** 将当前幕的全部可编辑 3D 部件清单推送给父页面。 */
  emitPartsList() {
    const active = this.getOrchestrator()?.activeScene;
    if (!active) return;
    const allParts = collectSceneParts(active.instance.group, active.meta.config?.partOverrides);
    this.postParent({
      type: 'STUDIO_PARTS_LIST',
      sceneIdx: active.index,
      base: active.base,
      allParts,
    });
  }

  _belongsTo(obj, root) {
    let cur = obj;
    while (cur) {
      if (cur === root) return true;
      cur = cur.parent;
    }
    return false;
  }

  _findMeshByPartId(group, partId) {
    let found = null;
    group.traverse((n) => {
      if (!found && n.isMesh && n.userData.partId === partId) found = n;
    });
    return found;
  }

  _pickMesh(clientX, clientY) {
    const active = this.getOrchestrator()?.activeScene;
    if (!active) return null;
    tagSceneMeshes(active.instance.group);
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.engine.camera);
    const hits = this.raycaster.intersectObjects(active.instance.group.children, true);
    for (const h of hits) {
      if (h.object?.isMesh && h.object.visible && !h.object.userData.__ignoreInteract && h.object.userData.partId) {
        return h.object;
      }
    }
    return null;
  }

  _clearHover() {
    if (this.hoveredMesh) {
      this.hoveredMesh = null;
      this.hoverHelper.visible = false;
      this.renderNow();
    }
    this.tooltip.style.display = 'none';
    if (!this.drag.down) this.canvas.style.cursor = 'grab';
  }

  _onPointerDown(e) {
    if (e.button !== 0) return;
    this.drag = { down: true, moved: false, x: e.clientX, y: e.clientY };
    this.canvas.style.cursor = 'grabbing';
  }

  _onPointerMove(e) {
    if (this.drag.down) {
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      if (!this.drag.moved && Math.hypot(dx, dy) > 4) {
        this.drag.moved = true;
      }
      if (this.drag.moved) {
        this.drag.x = e.clientX;
        this.drag.y = e.clientY;
        const wasActive = this.orbit.active;
        this.orbit.active = true;
        this.orbit.yaw -= dx * 0.0085;
        this.orbit.pitch -= dy * 0.0065;
        this.camPill.style.display = 'inline-flex';
        this.tooltip.style.display = 'none';
        if (!wasActive) this.postParent({ type: 'STUDIO_CAMERA_STATE', active: true });
        this.renderNow();
        return;
      }
    }

    if (e.target !== this.canvas) {
      this._clearHover();
      return;
    }

    const hit = this._pickMesh(e.clientX, e.clientY);
    if (hit !== this.hoveredMesh) {
      this.hoveredMesh = hit;
      this.syncHelpers();
      this.renderNow();
    }

    if (hit) {
      this.canvas.style.cursor = 'pointer';
      const label = hit.userData.partLabel || hit.userData.partId;
      this.tooltip.textContent = `${label} · 点击选中编辑`;
      this.tooltip.style.display = 'block';
      const rect = this.canvas.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * this.engine.width;
      const relY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * this.engine.height;
      this.tooltip.style.left = `${Math.min(this.engine.width - 240, Math.max(14, relX + 14))}px`;
      this.tooltip.style.top = `${Math.min(this.engine.height - 54, Math.max(14, relY - 38))}px`;
    } else {
      this.canvas.style.cursor = 'grab';
      this.tooltip.style.display = 'none';
    }
  }

  _onPointerUp(e) {
    if (!this.drag.down) return;
    const wasDrag = this.drag.moved;
    this.drag.down = false;
    this.canvas.style.cursor = this.hoveredMesh ? 'pointer' : 'grab';
    if (wasDrag) return;

    const active = this.getOrchestrator()?.activeScene;
    if (!active) return;
    const hit = this._pickMesh(e.clientX, e.clientY);
    const allParts = collectSceneParts(active.instance.group, active.meta.config?.partOverrides);

    if (hit) {
      this.selectedPartId = hit.userData.partId;
      this.syncHelpers();
      this.renderNow();
      const current = allParts.find((p) => p.partId === this.selectedPartId) || null;
      this.postParent({
        type: 'STUDIO_SELECT',
        target: 'part',
        sceneIdx: active.index,
        base: active.base,
        partId: this.selectedPartId,
        partLabel: hit.userData.partLabel || this.selectedPartId,
        current,
        allParts,
      });
    } else {
      this.selectedPartId = null;
      this.selectHelper.visible = false;
      this.renderNow();
      this.postParent({
        type: 'STUDIO_SELECT',
        target: null,
        sceneIdx: active.index,
        base: active.base,
        allParts,
      });
    }
  }

  _onWheel(e) {
    e.preventDefault();
    const wasActive = this.orbit.active;
    this.orbit.active = true;
    const factor = e.deltaY > 0 ? 1.08 : 0.92;
    this.orbit.zoom = Math.max(0.42, Math.min(2.3, this.orbit.zoom * factor));
    this.camPill.style.display = 'inline-flex';
    if (!wasActive) this.postParent({ type: 'STUDIO_CAMERA_STATE', active: true });
    this.renderNow();
  }
}
