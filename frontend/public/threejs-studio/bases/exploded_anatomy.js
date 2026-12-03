import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, easeInOutCubic, lerp, makeCanvasTexture } from '../engine/core.js';
import { createMascot } from '../engine/mascot.js';

function buildPresetLayers(preset, layersCfg, theme) {
  const parts = [];

  if (preset === 'chip_module') {
    const defaults = [
      { title: '均热顶盖 IHS', value: '0.8mm 铜镀镍', desc: '快速导走核心高热', color: '#94a3b8' },
      { title: 'AI 算力裸片 Die', value: '3nm 制程', desc: '百亿晶体管并行计算', color: theme.primary },
      { title: '高速电路基板', value: '16 层布线', desc: '低延迟供电与信号路由', color: '#10b981' },
      { title: 'BGA 焊球阵列', value: '4096 引脚', desc: '高密度稳固连接主板', color: '#fbbf24' },
    ];
    const items = layersCfg?.length ? layersCfg : defaults;

    // Layer 0: Metallic Heat Spreader Lid
    const lid = new THREE.Mesh(
      new RoundedBoxGeometry(2.5, 0.24, 2.5, 4, 0.08),
      new THREE.MeshPhysicalMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.18, clearcoat: 0.6 })
    );
    lid.castShadow = true;
    parts.push({ obj: lid, baseY: 0.42, explodeY: 1.55, cfg: items[0] || defaults[0] });

    // Layer 1: Glowing Silicon Die
    const dieGroup = new THREE.Group();
    const dieTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#0c1e38';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 4;
      for (let i = 1; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo((w / 8) * i, 20);
        ctx.lineTo((w / 8) * i, h - 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(20, (h / 8) * i);
        ctx.lineTo(w - 20, (h / 8) * i);
        ctx.stroke();
      }
      ctx.fillStyle = theme.secondary;
      ctx.fillRect(w * 0.32, h * 0.32, w * 0.36, h * 0.36);
    });
    const dieMesh = new THREE.Mesh(
      new RoundedBoxGeometry(1.45, 0.14, 1.45, 3, 0.03),
      new THREE.MeshStandardMaterial({
        map: dieTex,
        emissive: new THREE.Color(theme.primary),
        emissiveIntensity: 0.42,
        roughness: 0.15,
        metalness: 0.6,
      })
    );
    dieGroup.add(dieMesh);
    parts.push({ obj: dieGroup, baseY: 0.2, explodeY: 0.55, cfg: items[1] || defaults[1] });

    // Layer 2: Emerald PCB Substrate
    const pcb = new THREE.Mesh(
      new RoundedBoxGeometry(2.85, 0.18, 2.85, 4, 0.04),
      new THREE.MeshPhysicalMaterial({ color: 0x059669, roughness: 0.35, metalness: 0.25, clearcoat: 0.5 })
    );
    pcb.castShadow = true;
    parts.push({ obj: pcb, baseY: 0.0, explodeY: -0.45, cfg: items[2] || defaults[2] });

    // Layer 3: BGA Solder Ball Grid
    const bgaGroup = new THREE.Group();
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.16 });
    const ballGeo = new THREE.SphereGeometry(0.085, 12, 12);
    for (let ix = -3; ix <= 3; ix++) {
      for (let iz = -3; iz <= 3; iz++) {
        const b = new THREE.Mesh(ballGeo, ballMat);
        b.position.set(ix * 0.34, 0, iz * 0.34);
        bgaGroup.add(b);
      }
    }
    parts.push({ obj: bgaGroup, baseY: -0.18, explodeY: -1.35, cfg: items[3] || defaults[3] });
  } else if (preset === 'capsule_core') {
    const defaults = [
      { title: '外层缓释护盾', value: '耐酸抗光', desc: '保护核心成分不被破坏', color: theme.primary },
      { title: '微孔控释膜', value: '12h 释放', desc: '按节奏均匀释放活性物', color: theme.secondary },
      { title: '高浓活性核芯', value: '98.6% 纯度', desc: '直达靶点发挥高效作用', color: '#a855f7' },
    ];
    const items = layersCfg?.length ? layersCfg : defaults;

    // Top transparent dome shell
    const topShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshPhysicalMaterial({
        color: theme.primary,
        roughness: 0.08,
        metalness: 0.05,
        transmission: 0.65,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
      })
    );
    parts.push({ obj: topShell, baseY: 0.05, explodeY: 1.25, cfg: items[0] || defaults[0] });

    // Middle perforated control ring + inner shell
    const midGroup = new THREE.Group();
    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.12, 18, 48),
      new THREE.MeshPhysicalMaterial({
        color: theme.secondary,
        emissive: new THREE.Color(theme.secondary),
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.4,
      })
    );
    midRing.rotation.x = Math.PI / 2;
    midGroup.add(midRing);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      node.position.set(Math.cos(a) * 1.06, 0, Math.sin(a) * 1.06);
      midGroup.add(node);
    }
    parts.push({ obj: midGroup, baseY: 0, explodeY: 0.05, cfg: items[1] || defaults[1] });

    // Glowing bioactive core
    const coreGroup = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 2),
      new THREE.MeshPhysicalMaterial({
        color: 0xa855f7,
        emissive: 0x9333ea,
        emissiveIntensity: 0.65,
        roughness: 0.16,
        clearcoat: 1.0,
      })
    );
    coreGroup.add(core);
    const botShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 36, 24, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
      new THREE.MeshPhysicalMaterial({
        color: theme.primary,
        roughness: 0.12,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
      })
    );
    botShell.position.y = -0.35;
    coreGroup.add(botShell);
    parts.push({ obj: coreGroup, baseY: -0.05, explodeY: -1.1, cfg: items[2] || defaults[2] });
  } else {
    // Default: 'skincare_layer' (皮肤三层屏障 + 微囊活性渗透剖面)
    const defaults = [
      { title: '纳米活性微囊', value: '50nm 粒径', desc: '突破角质间隙定向渗透', color: theme.primary },
      { title: '表皮屏障层', value: '0.1mm 厚', desc: '砖墙结构锁水防御外界刺激', color: '#fbbf24' },
      { title: '真皮胶原层', value: '70% 胶原', desc: '弹力纤维网撑起饱满紧致', color: '#fb7185' },
      { title: '皮下修护基底层', value: '长效供能', desc: '深层营养补给与微循环支撑', color: '#38bdf8' },
    ];
    const items = layersCfg?.length ? layersCfg : defaults;

    // Layer 0: Floating nano-active essence droplets
    const dropGroup = new THREE.Group();
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: theme.primary,
      emissive: new THREE.Color(theme.primary),
      emissiveIntensity: 0.65,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const dropCoords = [
      [-0.75, 0.15, 0.45, 0.19],
      [0.0, 0.32, 0.1, 0.25],
      [0.72, 0.12, -0.3, 0.18],
      [-0.3, -0.02, -0.55, 0.16],
      [0.42, 0.2, 0.55, 0.15],
    ];
    dropCoords.forEach(([x, y, z, r]) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 22), dropMat);
      sp.position.set(x, y, z);
      dropGroup.add(sp);
    });
    parts.push({ obj: dropGroup, baseY: 0.55, explodeY: 1.55, cfg: items[0] || defaults[0] });

    // Layer 1: Epidermis barrier slab (warm golden cellular texture)
    const epiTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,251,235,0.55)';
      ctx.lineWidth = 4;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.strokeRect(c * 88 + (r % 2) * 32 - 16, r * 86, 82, 78);
        }
      }
    });
    const epi = new THREE.Mesh(
      new RoundedBoxGeometry(2.8, 0.28, 2.4, 4, 0.08),
      new THREE.MeshPhysicalMaterial({ map: epiTex, roughness: 0.28, clearcoat: 0.65 })
    );
    epi.castShadow = true;
    parts.push({ obj: epi, baseY: 0.22, explodeY: 0.58, cfg: items[1] || defaults[1] });

    // Layer 2: Dermis collagen fiber slab
    const dermGroup = new THREE.Group();
    const dermSlab = new THREE.Mesh(
      new RoundedBoxGeometry(2.8, 0.42, 2.4, 4, 0.09),
      new THREE.MeshPhysicalMaterial({
        color: 0xfb7185,
        roughness: 0.35,
        clearcoat: 0.4,
        transparent: true,
        opacity: 0.88,
      })
    );
    dermSlab.castShadow = true;
    dermGroup.add(dermSlab);
    // Glowing internal collagen springs
    const fiberMat = new THREE.MeshBasicMaterial({ color: 0xffe4e6 });
    for (let i = -2; i <= 2; i++) {
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.6, 8), fiberMat);
      f.rotation.z = Math.PI / 2;
      f.rotation.y = i * 0.22;
      f.position.set(0, 0, i * 0.38);
      dermGroup.add(f);
    }
    parts.push({ obj: dermGroup, baseY: -0.15, explodeY: -0.45, cfg: items[2] || defaults[2] });

    // Layer 3: Subcutaneous foundation layer
    const sub = new THREE.Mesh(
      new RoundedBoxGeometry(2.8, 0.36, 2.4, 4, 0.09),
      new THREE.MeshPhysicalMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.25,
        roughness: 0.3,
        clearcoat: 0.5,
      })
    );
    sub.castShadow = true;
    parts.push({ obj: sub, baseY: -0.55, explodeY: -1.42, cfg: items[3] || defaults[3] });
  }

  return parts;
}

/**
 * BASE 3: exploded_anatomy (3D 拆解 / 剖面透视 + 动态引线标注底座)
 * Supports:
 * - preset: 'skincare_layer' | 'chip_module' | 'capsule_core'
 * - modelUrl: optional external .glb path (auto-explodes top-level meshes!)
 * - layers: [{ title, value, desc, color }]
 * - mascot: { enabled, style }
 */
export async function createExplodedAnatomyBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const assemblyRoot = new THREE.Group();
  group.add(assemblyRoot);

  let parts = [];
  if (config.modelUrl) {
    // External GLB auto-explode slot (falls back to preset geometry on network/parse error)
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(config.modelUrl);
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 2.6 / Math.max(size.x, size.y, size.z, 0.01);
      model.scale.setScalar(scale);
      model.position.sub(center.multiplyScalar(scale));

      const children = [];
      model.traverse((n) => {
        if (n.isMesh && children.length < 5) children.push(n);
      });
      const layersCfg = config.layers || [];
      children.forEach((mesh, idx) => {
        const spread = (children.length - 1) / 2 - idx;
        parts.push({
          obj: mesh,
          baseY: mesh.position.y,
          explodeY: mesh.position.y + spread * 0.9,
          cfg: layersCfg[idx] || { title: mesh.name || `模块 ${idx + 1}`, value: '', desc: '', color: theme.primary },
        });
      });
      if (parts.length > 0) {
        assemblyRoot.add(model);
      }
    } catch (err) {
      console.warn('External GLB load failed, falling back to preset anatomy:', err);
      parts = [];
    }
  }
  if (parts.length === 0) {
    parts = buildPresetLayers(config.preset || 'skincare_layer', config.layers, theme);
    parts.forEach((p) => {
      p.obj.position.y = p.baseY;
      assemblyRoot.add(p.obj);
    });
  }

  // Holographic vertical scanner ring sweeping across the exploded layers
  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.028, 12, 64),
    new THREE.MeshBasicMaterial({ color: theme.primary, transparent: true, opacity: 0.72 })
  );
  scanRing.rotation.x = Math.PI / 2;
  assemblyRoot.add(scanRing);

  // Glowing vertical central alignment axis
  const axisLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 4.2, 8),
    new THREE.MeshBasicMaterial({ color: theme.primary, transparent: true, opacity: 0.35 })
  );
  assemblyRoot.add(axisLine);

  // Optional explainer mascot (only when enabled && mode !== '2d_sprite')
  let mascot = null;
  if (config.mascot?.enabled === true && config.mascot?.mode !== '2d_sprite') {
    mascot = createMascot({
      style: config.mascot.style || 'dr_cube',
      primary: theme.primary,
      secondary: theme.secondary,
    });
    group.add(mascot.group);
  }

  function update({ t, localT, duration, progress, audio, layout }) {
    if (layout.isPortrait) {
      assemblyRoot.position.set(0, 2.15, 0);
      assemblyRoot.scale.setScalar(0.72);
      engine.camera.position.set(Math.sin(t * 0.45) * 0.9, 2.95, 9.8);
      engine.camera.lookAt(0, 1.9, 0);
      if (mascot) {
        mascot.group.position.set(-1.32, -0.35, 2.25);
        mascot.group.rotation.y = 0.52;
        mascot.group.scale.setScalar(0.76);
      }
    } else {
      assemblyRoot.position.set(0.15, 1.75, 0);
      assemblyRoot.scale.setScalar(0.84);
      engine.camera.position.set(Math.sin(t * 0.45) * 1.1, 2.7, 8.2);
      engine.camera.lookAt(0, 1.85, 0);
      if (mascot) {
        mascot.group.position.set(3.55, 0.0, 1.35);
        mascot.group.rotation.y = -0.62;
        mascot.group.scale.setScalar(0.88);
      }
    }

    // Smooth explode open -> hold -> slight breath
    const explodeIn = easeInOutCubic(clamp((localT - 0.35) / 1.15, 0, 1));
    const reassemble = progress > 0.92 ? easeInOutCubic((progress - 0.92) / 0.08) : 0;
    const explodeFactor = explodeIn * (1 - reassemble * 0.65);

    // Gentle orbital turntable rotation
    assemblyRoot.rotation.y = 0.42 + t * 0.28;

    // Active layer highlight cycles through parts during scene
    const activeIdx = Math.min(parts.length - 1, Math.floor(clamp((progress - 0.12) / 0.78, 0, 0.999) * parts.length));

    parts.forEach((p, idx) => {
      const targetY = lerp(p.baseY, p.explodeY, explodeFactor);
      const floatOff = Math.sin(t * 2.2 + idx * 1.1) * 0.04 * explodeFactor;
      p.obj.position.y = targetY + floatOff;

      const isFocus = idx === activeIdx && explodeFactor > 0.4;
      const focusScale = isFocus ? 1.05 + audio.beatEnergy * 0.03 : 1.0;
      p.obj.scale.setScalar(focusScale);
    });

    // Sweeping scan ring
    scanRing.position.y = Math.sin(t * 1.65) * 1.55 * Math.max(0.25, explodeFactor);
    scanRing.material.opacity = 0.28 + explodeFactor * 0.48;
    axisLine.scale.y = Math.max(0.01, explodeFactor);

    if (mascot) {
      mascot.update(t, {
        pose: 'point_up',
        talkEnergy: audio.talkEnergy,
        beatEnergy: audio.beatEnergy,
      });
    }

    // Project 3D-tracked callout leader lines to 2D HUD
    assemblyRoot.updateMatrixWorld(true);
    const callouts = [];
    if (explodeFactor > 0.35) {
      const op = clamp((explodeFactor - 0.35) / 0.35, 0, 1);
      parts.forEach((p, idx) => {
        const isRight = idx % 2 === 0;
        const side = isRight ? 'right' : 'left';
        // Anchor on outer edge of layer
        const localAnchor = new THREE.Vector3(isRight ? 1.15 : -1.15, p.obj.position.y, 0.35);
        const worldAnchor = localAnchor.applyMatrix4(assemblyRoot.matrixWorld);
        const scr = engine.projectToScreen(worldAnchor);

        // Compute clean vertical slot so callouts NEVER overlap KPI card or mascot
        let labelY;
        if (layout.isPortrait) {
          labelY = layout.height * 0.27 + idx * 124;
        } else {
          // Left side starts cleanly below top-left KPI dock (y >= 310); right side uses upper-mid slots
          const sideRank = Math.floor(idx / 2);
          labelY = side === 'left' ? 318 + sideRank * 116 : 196 + sideRank * 126;
        }

        callouts.push({
          anchor: scr,
          side,
          labelY,
          title: p.cfg.title,
          value: p.cfg.value,
          desc: p.cfg.desc,
          color: p.cfg.color || (idx % 2 === 0 ? theme.primary : theme.secondary),
          active: idx === activeIdx,
          opacity: op * (idx === activeIdx ? 1.0 : 0.72),
          cardWidth: layout.isPortrait ? 204 : 246,
        });
      });
    }

    return { callouts };
  }

  return { group, update };
}
