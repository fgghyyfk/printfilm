import * as THREE from 'three';

/**
 * 3D 部件稳定命名与属性覆写系统（同时服务交互式预览与无头 MP4 导出）：
 * - 为每个场景内全部 Mesh 分配稳定可复现的 partId 与友好中文名 partLabel
 * - 每帧渲染前先还原上一帧偏移，待底座动画更新后再叠加 scene.config.partOverrides，避免位置/缩放累计漂移
 * - 首次修改材质属性时自动克隆共享材质，确保只影响被编辑的单个部件
 */

const GEO_LABELS = {
  BoxGeometry: '立方模块',
  CylinderGeometry: '圆柱部件',
  SphereGeometry: '球体部件',
  TorusGeometry: '圆环部件',
  TorusKnotGeometry: '扭结模型',
  ConeGeometry: '圆锥部件',
  PlaneGeometry: '面板',
  CircleGeometry: '圆盘',
  RingGeometry: '光环',
  ExtrudeGeometry: '立体挤出件',
  TubeGeometry: '管道线束',
  IcosahedronGeometry: '多面体',
  OctahedronGeometry: '晶格体',
  DodecahedronGeometry: '十二面体',
};

const NAME_HINTS = [
  [/ring|halo|orbit/i, '环形件'],
  [/dropper|pipette/i, '滴管'],
  [/bottle|flask|glass/i, '瓶身'],
  [/cap|lid|collar|neck/i, '颈环/瓶盖'],
  [/lens|optic|prism/i, '光学镜片'],
  [/barrel|tube|hood/i, '镜筒/管身'],
  [/heart|ventricle|atrium/i, '心腔'],
  [/aorta|artery|vein/i, '血管脉络'],
  [/base|pedestal|stand|plinth/i, '展台底座'],
  [/core|sun|star|nucleus/i, '核心体'],
  [/planet|earth|mars|saturn|mercury/i, '行星'],
  [/bar|column|pillar|tower/i, '数据柱'],
  [/funnel|cone|tier|stage/i, '漏斗层'],
  [/bulb|lamp|switch|battery/i, '电学元件'],
  [/atom|bond|molecule/i, '分子球棍'],
];

function humanizePartName(rawName, geoType, idx) {
  const clean = String(rawName || '').trim();
  if (clean && !/^mesh(_?\d+)?$/i.test(clean) && !/^object_?\d+$/i.test(clean)) {
    for (const [re, cn] of NAME_HINTS) {
      if (re.test(clean)) return `${cn} · ${clean}`;
    }
    return clean;
  }
  const geoCn = GEO_LABELS[geoType] || '3D 部件';
  return `${geoCn} #${String(idx + 1).padStart(2, '0')}`;
}

function getPrimaryMaterial(mesh) {
  return Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
}

function captureBaseline(mesh) {
  if (mesh.userData.__orig) return mesh.userData.__orig;
  const mat = getPrimaryMaterial(mesh);
  const orig = {
    visible: mesh.visible !== false,
    colorHex: mat?.color ? `#${mat.color.getHexString()}` : '#ffffff',
    metalness: typeof mat?.metalness === 'number' ? mat.metalness : 0.25,
    roughness: typeof mat?.roughness === 'number' ? mat.roughness : 0.45,
    emissiveHex: mat?.emissive ? `#${mat.emissive.getHexString()}` : '#000000',
    emissiveIntensity: typeof mat?.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0,
  };
  mesh.userData.__orig = orig;
  return orig;
}

function ensureUniqueMaterial(mesh) {
  if (mesh.userData.__matCloned || !mesh.material) return;
  mesh.material = Array.isArray(mesh.material)
    ? mesh.material.map((m) => (m?.clone ? m.clone() : m))
    : mesh.material.clone
      ? mesh.material.clone()
      : mesh.material;
  mesh.userData.__matCloned = true;
}

/** 为场景内所有可见/结构 Mesh 打上稳定 partId 与 partLabel。 */
export function tagSceneMeshes(group) {
  if (!group) return;
  const usedIds = new Map();
  let idx = 0;
  group.traverse((node) => {
    if (!node.isMesh || node.userData.__ignoreInteract) return;
    if (!node.userData.partId) {
      const raw = String(node.name || '').trim().replace(/[^a-zA-Z0-9_\u4e00-\u9fa5-]/g, '_');
      const baseId = raw || `part_${String(idx + 1).padStart(2, '0')}`;
      const count = usedIds.get(baseId) || 0;
      usedIds.set(baseId, count + 1);
      node.userData.partId = count === 0 ? baseId : `${baseId}_${count + 1}`;
      node.userData.partLabel = humanizePartName(node.name, node.geometry?.type, idx);
    }
    captureBaseline(node);
    idx += 1;
  });
}

/** 还原上一帧由 partOverrides 叠加的位置与缩放，确保底座自身动画零漂移。 */
export function revertFrameDeltas(group) {
  if (!group) return;
  group.traverse((node) => {
    if (!node.isMesh || !node.userData.__delta) return;
    const d = node.userData.__delta;
    if (d.ox || d.oy || d.oz) {
      node.position.x -= d.ox;
      node.position.y -= d.oy;
      node.position.z -= d.oz;
    }
    if (d.scale && d.scale !== 1) {
      node.scale.divideScalar(d.scale);
    }
    node.userData.__delta = null;
  });
}

/** 将 scene.config.partOverrides 应用到当前帧场景网格上。 */
export function applyPartOverrides(group, overrides) {
  if (!group) return;
  const map = overrides && typeof overrides === 'object' ? overrides : null;
  group.traverse((node) => {
    if (!node.isMesh || node.userData.__ignoreInteract) return;
    const partId = node.userData.partId;
    if (!partId) return;
    const orig = captureBaseline(node);
    const ov = map?.[partId];

    if (!ov || typeof ov !== 'object') {
      if (node.userData.__hadOverride) {
        node.visible = orig.visible;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.color) m.color.set(orig.colorHex);
          if (typeof m.metalness === 'number') m.metalness = orig.metalness;
          if (typeof m.roughness === 'number') m.roughness = orig.roughness;
          if (m.emissive) m.emissive.set(orig.emissiveHex);
          if (typeof m.emissiveIntensity === 'number') m.emissiveIntensity = orig.emissiveIntensity;
        });
        node.userData.__hadOverride = false;
      }
      return;
    }

    node.userData.__hadOverride = true;
    node.visible = ov.visible === undefined ? orig.visible : Boolean(ov.visible);

    const hasMatOv =
      ov.color !== undefined ||
      ov.metalness !== undefined ||
      ov.roughness !== undefined ||
      ov.emissiveIntensity !== undefined;
    if (hasMatOv) {
      ensureUniqueMaterial(node);
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((m) => {
        if (!m) return;
        if (ov.color && m.color) m.color.set(ov.color);
        if (typeof ov.metalness === 'number' && 'metalness' in m) m.metalness = ov.metalness;
        if (typeof ov.roughness === 'number' && 'roughness' in m) m.roughness = ov.roughness;
        if (typeof ov.emissiveIntensity === 'number' && 'emissive' in m) {
          if (m.emissive && ov.emissiveIntensity > 0 && orig.emissiveHex === '#000000') {
            m.emissive.set(ov.color || orig.colorHex);
          } else if (m.emissive && ov.emissiveIntensity <= 0) {
            m.emissive.set(orig.emissiveHex);
          }
          m.emissiveIntensity = ov.emissiveIntensity;
        }
      });
    }

    const ox = Number(ov.offsetX || 0);
    const oy = Number(ov.offsetY || 0);
    const oz = Number(ov.offsetZ || 0);
    const sc = Number(ov.scale || 1);
    const safeScale = Number.isFinite(sc) && sc > 0.05 ? sc : 1;
    if (ox || oy || oz) {
      node.position.x += ox;
      node.position.y += oy;
      node.position.z += oz;
    }
    if (safeScale !== 1) {
      node.scale.multiplyScalar(safeScale);
    }
    if (ox || oy || oz || safeScale !== 1) {
      node.userData.__delta = { ox, oy, oz, scale: safeScale };
    }
  });
}

/** 收集当前幕可编辑部件列表与当前生效属性（供 React 编辑器展示）。 */
export function collectSceneParts(group, overrides) {
  if (!group) return [];
  tagSceneMeshes(group);
  const map = overrides && typeof overrides === 'object' ? overrides : {};
  const list = [];
  group.traverse((node) => {
    if (!node.isMesh || node.userData.__ignoreInteract || !node.userData.partId) return;
    const orig = captureBaseline(node);
    const ov = map[node.userData.partId] || {};
    list.push({
      partId: node.userData.partId,
      partLabel: node.userData.partLabel || node.userData.partId,
      color: ov.color || orig.colorHex,
      metalness: typeof ov.metalness === 'number' ? ov.metalness : orig.metalness,
      roughness: typeof ov.roughness === 'number' ? ov.roughness : orig.roughness,
      emissiveIntensity: typeof ov.emissiveIntensity === 'number' ? ov.emissiveIntensity : orig.emissiveIntensity,
      visible: ov.visible === undefined ? orig.visible : Boolean(ov.visible),
      scale: typeof ov.scale === 'number' ? ov.scale : 1,
      offsetX: typeof ov.offsetX === 'number' ? ov.offsetX : 0,
      offsetY: typeof ov.offsetY === 'number' ? ov.offsetY : 0,
      offsetZ: typeof ov.offsetZ === 'number' ? ov.offsetZ : 0,
      hasOverride: Boolean(map[node.userData.partId]),
    });
  });
  return list;
}
