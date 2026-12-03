import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeOutBack, makeCanvasTexture, makeSoftParticleTexture } from './core.js';

/**
 * 卡通微缩风公共粘土零件库：粘土/玩具漆面材质、圆角积木、糖果树、白云、暖阳、
 * 圆润五角星、数字圆牌贴图与漂浮星星粒子。4 套卡通底座共用，保证质感统一。
 */

/** 柔和粘土 / 玩具漆面材质（MeshPhysicalMaterial + clearcoat + sheen）。 */
export function clayMat(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.48,
    metalness: 0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.32,
    sheen: 0.35,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffffff),
    ...opts,
  });
}

/** 给网格打开投射/接收阴影并返回自身。 */
export function shade(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/** 圆角积木块。 */
export function roundedBlock(w, h, d, r, mat) {
  return shade(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2, h / 2, d / 2)), mat));
}

/** 蓬松白云：5~6 个粘土球组合，返回 group。 */
export function makeCloud(scale = 1) {
  const g = new THREE.Group();
  const mat = clayMat(0xffffff, { roughness: 0.7, clearcoat: 0.2, sheen: 0.8 });
  const puffs = [
    [0, 0, 0, 0.62], [0.62, -0.08, 0.05, 0.48], [-0.6, -0.1, 0, 0.46],
    [0.28, 0.32, -0.05, 0.45], [-0.25, 0.28, 0.05, 0.4], [1.02, -0.16, -0.02, 0.32],
  ];
  for (const [x, y, z, r] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat);
    m.position.set(x, y, z);
    m.scale.y = 0.86;
    g.add(shade(m, true, false));
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * 糖果树：kind = 'ball'（叠球树冠）| 'capsule'（胶囊树冠）。
 * 返回 group，原点在树根。
 */
export function makeCandyTree(leafColor, kind = 'ball', height = 1) {
  const g = new THREE.Group();
  const trunk = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.5 * height, 8, 16), clayMat(0x9a6b45)));
  trunk.position.y = 0.3 * height;
  g.add(trunk);
  const leafMat = clayMat(leafColor, { roughness: 0.42 });
  if (kind === 'capsule') {
    const crown = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.62 * height, 10, 24), leafMat));
    crown.position.y = 0.95 * height;
    g.add(crown);
  } else {
    const balls = [[0, 0.82, 0, 0.42], [0.22, 1.08, 0.05, 0.3], [-0.2, 1.06, -0.04, 0.28], [0, 1.28, 0, 0.24]];
    for (const [x, y, z, r] of balls) {
      const m = shade(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), leafMat));
      m.position.set(x, y * height, z);
      g.add(m);
    }
  }
  return g;
}

/** 温暖太阳：发光粘土球 + 柔光晕 + 一圈胶囊光芒，返回 { group, update(t) }。 */
export function makeSun(color = '#fbbf24') {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 36, 24),
    clayMat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.55 })
  );
  group.add(core);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeSoftParticleTexture(128), color, transparent: true, opacity: 0.55, depthWrite: false })
  );
  halo.scale.setScalar(3.2);
  group.add(halo);
  const rays = new THREE.Group();
  const rayMat = clayMat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.4 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 6, 10), rayMat);
    ray.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0);
    ray.rotation.z = a - Math.PI / 2;
    rays.add(ray);
  }
  group.add(rays);
  return {
    group,
    update(t) {
      rays.rotation.z = t * 0.35;
      const s = 1 + Math.sin(t * 2.2) * 0.04;
      core.scale.setScalar(s);
      halo.material.opacity = 0.45 + Math.sin(t * 2.2) * 0.08;
    },
  };
}

/** 圆润五角星几何体（带倒角的挤出体，居中）。 */
export function makeStarGeometry(outer = 0.5, inner = 0.24, depth = 0.16) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: outer * 0.12,
    bevelSegments: 5,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/** 数字圆牌贴图（白底彩边大号数字 / 文字）。 */
export function makeBadgeTexture(text, color, { size = 256, bg = '#ffffff', fg } = {}) {
  return makeCanvasTexture(size, size, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fg || color;
    const str = String(text);
    ctx.font = `900 ${str.length > 2 ? w * 0.26 : w * 0.42}px "PingFang SC", "Arial Rounded MT Bold", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, w / 2, h / 2 + w * 0.02);
  });
}

/** 漂浮彩色星星粒子：返回 { group, update(t) }，区域为 box = [w, h, d]，中心在原点上方。 */
export function makeFloatingStars(count, colors, box = [9, 5, 4], yBase = 1) {
  const group = new THREE.Group();
  const geo = makeStarGeometry(0.16, 0.075, 0.05);
  const items = [];
  for (let i = 0; i < count; i++) {
    const col = colors[i % colors.length];
    const m = new THREE.Mesh(geo, clayMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 0.18 }));
    const seed = { x: (Math.random() - 0.5) * box[0], y: yBase + Math.random() * box[1], z: (Math.random() - 0.5) * box[2] - 0.6, p: Math.random() * Math.PI * 2, s: 0.5 + Math.random() * 0.7 };
    m.scale.setScalar(0.7 + Math.random() * 0.8);
    group.add(m);
    items.push({ m, seed });
  }
  return {
    group,
    update(t) {
      for (const { m, seed } of items) {
        m.position.set(seed.x + Math.sin(t * 0.4 * seed.s + seed.p) * 0.25, seed.y + Math.sin(t * seed.s + seed.p) * 0.28, seed.z);
        m.rotation.set(Math.sin(t * 0.7 + seed.p) * 0.4, t * seed.s, Math.sin(t + seed.p) * 0.3);
      }
    },
  };
}

/** 弹出缩放系数：从 start 起 dur 秒内 easeOutBack 弹出，未开始时极小。 */
export function popIn(localT, start, dur = 0.5, overshoot = 1.7) {
  const p = clamp((localT - start) / dur, 0, 1);
  return Math.max(0.001, easeOutBack(p, overshoot));
}

/** 地面柔光环（站点高亮用），返回网格；opacity 由调用方驱动。 */
export function makeGlowRing(color, inner = 0.55, outer = 0.78) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(inner, outer, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  return ring;
}

/** 根据画幅返回卡通底座通用的 callout 落位（竖屏居中卡片，横屏右侧）。 */
export function calloutPlacement(layout, cardW = 260, yRatio = { portrait: 0.3, landscape: 0.24 }) {
  if (layout.isPortrait) {
    return { side: 'right', labelX: (layout.width - cardW) / 2, labelY: layout.height * yRatio.portrait, cardWidth: cardW };
  }
  return { side: 'right', labelX: layout.width - cardW - 40, labelY: layout.height * yRatio.landscape, cardWidth: cardW };
}
