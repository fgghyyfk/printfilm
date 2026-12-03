import * as THREE from 'three';
import { clamp, easeInOutCubic, lerp } from '../engine/core.js';
import {
  calloutPlacement,
  clayMat,
  makeBadgeTexture,
  makeCandyTree,
  makeCloud,
  makeGlowRing,
  makeSun,
  popIn,
  roundedBlock,
  shade,
} from '../engine/cartoon_kit.js';

const ISLAND_TOP = 0.85;
const DEFAULT_LANDMARKS = [
  { title: '① 阳光蒸发', metric: '吸热升空', desc: '池塘里的水被晒成水汽', color: '#f59e0b' },
  { title: '② 遇冷成云', metric: '凝结', desc: '水汽在高空抱团变成小水珠', color: '#0ea5e9' },
  { title: '③ 降雨落地', metric: '降水', desc: '云朵太重就下成雨', color: '#6366f1' },
  { title: '④ 汇入池塘', metric: '循环', desc: '雨水流回池塘再出发', color: '#16a34a' },
];

/** 多层粘土漂浮岛主体（草坪 + 陶土层 + 圆润岩底 + 垂挂小石块）。 */
function buildIslandBody(theme) {
  const body = new THREE.Group();
  const grassMat = clayMat(new THREE.Color(theme.primary).lerp(new THREE.Color('#bbf7d0'), 0.55), { roughness: 0.55 });
  const dirtMat = clayMat(0xdda46c, { roughness: 0.6 });
  const rockMat = clayMat(0xb98257, { roughness: 0.7, clearcoat: 0.25 });

  const grass = shade(new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.5, 0.3, 64), grassMat));
  grass.position.y = 0.7;
  body.add(grass);
  const grassRim = shade(new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.16, 16, 72), grassMat));
  grassRim.rotation.x = Math.PI / 2;
  grassRim.position.y = 0.72;
  body.add(grassRim);

  const dirt = shade(new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.05, 0.58, 64), dirtMat));
  dirt.position.y = 0.29;
  body.add(dirt);
  const dirtRim = shade(new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.13, 14, 64), dirtMat));
  dirtRim.rotation.x = Math.PI / 2;
  dirtRim.position.y = 0.02;
  body.add(dirtRim);

  // 圆润倒锥岩底（Lathe 平滑曲线，无尖角）
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const k = i / 16;
    pts.push(new THREE.Vector2(lerp(2.05, 0.18, Math.pow(k, 0.8)) * (1 - 0.06 * Math.sin(k * Math.PI)), -k * 1.55));
  }
  pts.reverse(); // Lathe 轮廓需自下而上，法线才朝外
  const rock = shade(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), rockMat));
  body.add(rock);
  const tip = shade(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), rockMat));
  tip.position.y = -1.55;
  body.add(tip);
  [[1.2, -0.5, 0.9, 0.2], [-1.3, -0.35, 0.7, 0.16], [0.4, -0.9, -1.0, 0.14]].forEach(([x, y, z, r]) => {
    const pebble = shade(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), rockMat));
    pebble.position.set(x, y - 0.4, z);
    body.add(pebble);
  });
  return body;
}

/** 蓝色反光小池塘 + 白色鹅卵石边。 */
function buildPond(theme) {
  const g = new THREE.Group();
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.05, 48),
    new THREE.MeshPhysicalMaterial({ color: theme.accent || '#38bdf8', roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 })
  );
  water.position.y = 0.03;
  g.add(water);
  const pebbleMat = clayMat(0xffffff, { roughness: 0.6 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const p = shade(new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.02, 14, 10), pebbleMat));
    p.position.set(Math.cos(a) * 0.8, 0.05, Math.sin(a) * 0.8);
    p.scale.y = 0.6;
    g.add(p);
  }
  return { group: g, water };
}

/** 彩色热气球（条纹球囊 + 吊篮）或圆润玩具纸飞机。 */
function buildVehicle(kind, theme) {
  const g = new THREE.Group();
  if (kind === 'plane') {
    const bodyMat = clayMat(0xffffff);
    const wingMat = clayMat(theme.secondary);
    const fuselage = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.7, 10, 20), bodyMat));
    fuselage.rotation.z = Math.PI / 2;
    g.add(fuselage);
    g.add(roundedBlock(0.28, 0.06, 1.2, 0.03, wingMat));
    const tail = roundedBlock(0.18, 0.32, 0.05, 0.02, wingMat);
    tail.position.set(-0.42, 0.18, 0);
    g.add(tail);
    const prop = shade(new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), clayMat(theme.primary)));
    prop.position.x = 0.52;
    g.add(prop);
    return { group: g, spin: prop };
  }
  const colors = [theme.secondary, '#ffffff', theme.primary, '#ffffff', theme.accent || '#0ea5e9', '#ffffff'];
  const envelope = new THREE.Group();
  colors.forEach((c, i) => {
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 12, 24, (i / colors.length) * Math.PI * 2, (Math.PI * 2) / colors.length),
      clayMat(c, { roughness: 0.4 })
    );
    envelope.add(shade(seg, true, false));
  });
  envelope.scale.y = 1.12;
  envelope.position.y = 0.95;
  g.add(envelope);
  const basket = roundedBlock(0.36, 0.26, 0.36, 0.07, clayMat(0xc0844f));
  g.add(basket);
  const ropeMat = clayMat(0x8b6a4a);
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), ropeMat);
    rope.position.set(sx * 0.15, 0.38, sz * 0.15);
    g.add(rope);
  });
  return { group: g, spin: null };
}

/** 彩色圆牌路标（木杆 + 双面数字圆牌 + 地面光环）。 */
function buildSign(idx, color) {
  const g = new THREE.Group();
  const pole = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.6, 6, 12), clayMat(0xa16207)));
  pole.position.y = 0.36;
  g.add(pole);
  const tex = makeBadgeTexture(idx + 1, color);
  const disc = new THREE.Group();
  const rim = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 40), clayMat(color)));
  rim.rotation.x = Math.PI / 2;
  disc.add(rim);
  const faceMat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5 });
  [1, -1].forEach((dir) => {
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.29, 40), faceMat);
    face.position.z = dir * 0.042;
    if (dir < 0) face.rotation.y = Math.PI;
    disc.add(face);
  });
  disc.position.y = 0.92;
  g.add(disc);
  const ring = makeGlowRing(color, 0.32, 0.5);
  ring.position.y = 0.02;
  g.add(ring);
  return { group: g, disc, ring };
}

/**
 * BASE 9: cartoon_island（Q版漂浮岛 / 自然微缩底座）
 * config: { vehicle: 'balloon'|'plane', landmarks: [{ title, metric, desc, color }] (3~4) }
 */
export async function createCartoonIslandBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const landmarks = (config.landmarks || DEFAULT_LANDMARKS).slice(0, 5);
  const count = Math.max(1, landmarks.length);

  const root = new THREE.Group();
  group.add(root);
  const island = new THREE.Group();
  root.add(island);
  island.add(buildIslandBody(theme));

  const pond = buildPond(theme);
  pond.group.position.set(0.95, ISLAND_TOP - 0.02, -0.55);
  island.add(pond.group);

  const treeColors = [theme.primary, '#f472b6', '#facc15'];
  [[-1.25, -0.75, 'ball', 1.05], [-0.25, -1.35, 'capsule', 1.2], [1.6, 0.55, 'ball', 0.85]].forEach(([x, z, kind, h], i) => {
    const tree = makeCandyTree(new THREE.Color(treeColors[i]).lerp(new THREE.Color('#ffffff'), 0.15), kind, h);
    tree.position.set(x, ISLAND_TOP - 0.02, z);
    island.add(tree);
  });

  // 路标沿岛前沿从左到右排开（全部朝向镜头）
  const signs = landmarks.map((lm, i) => {
    const theta = lerp(Math.PI * 0.86, Math.PI * 0.14, count === 1 ? 0.5 : i / (count - 1));
    const col = lm.color || [theme.primary, theme.secondary, theme.accent][i % 3];
    const sign = buildSign(i, col);
    sign.group.position.set(Math.cos(theta) * 1.85, ISLAND_TOP - 0.02, Math.sin(theta) * 1.55 + 0.2);
    island.add(sign.group);
    return { cfg: lm, col, theta, ...sign };
  });

  const clouds = [[-2.6, 4.9, -1.4, 0.9], [2.4, 5.3, -1.8, 1.05], [0.3, 5.8, -2.6, 0.75]].map(([x, y, z, s], i) => {
    const c = makeCloud(s);
    c.position.set(x, y, z);
    root.add(c);
    return { c, x, y, i };
  });

  const sun = makeSun('#fbbf24');
  sun.group.position.set(-3.4, 6.3, -3.2);
  root.add(sun.group);

  const vehicle = buildVehicle(config.vehicle === 'plane' ? 'plane' : 'balloon', theme);
  vehicle.group.scale.setScalar(0.78);
  root.add(vehicle.group);
  const extraBalloon = buildVehicle('balloon', { ...theme, secondary: theme.accent || '#0ea5e9', primary: '#f472b6' });
  extraBalloon.group.scale.setScalar(0.55);
  root.add(extraBalloon.group);

  const ISLAND_Y = 1.9;

  function update({ t, localT, progress, audio, layout }) {
    const portrait = layout.isPortrait;
    root.position.set(portrait ? 0 : -0.9, 0, 0);
    root.scale.setScalar(portrait ? 0.9 : 1);
    const sway = Math.sin(t * 0.32) * (portrait ? 0.5 : 0.7);
    if (portrait) {
      engine.camera.position.set(sway, 4.5, 12.6);
      engine.camera.lookAt(0, 2.55, 0);
    } else {
      engine.camera.position.set(sway - 0.2, 4.3, 9.6);
      engine.camera.lookAt(0.2, 3.05, 0);
    }

    // 岛体轻柔上下漂浮 + 入场弹性
    const enter = popIn(localT, 0, 0.7, 1.3);
    island.position.y = ISLAND_Y + Math.sin(t * 1.1) * 0.08;
    island.rotation.y = Math.sin(t * 0.35) * 0.12;
    island.scale.setScalar(enter);
    pond.water.material.clearcoatRoughness = 0.04 + Math.abs(Math.sin(t * 1.7)) * 0.08;

    clouds.forEach(({ c, x, y, i }) => {
      c.position.x = x + Math.sin(t * 0.25 + i * 2) * 0.45;
      c.position.y = y + Math.sin(t * 0.6 + i) * 0.1;
    });
    sun.update(t);

    // 交通工具：在每个路标上方停留约 55% 时间，再飞往下一个路标
    const segF = clamp(progress * count, 0, count - 0.001);
    const activeIdx = Math.floor(segF);
    const frac = segF - activeIdx;
    const next = Math.min(count - 1, activeIdx + 1);
    const move = activeIdx === count - 1 ? 0 : easeInOutCubic(clamp((frac - 0.55) / 0.45, 0, 1));
    const theta = lerp(signs[activeIdx].theta, signs[next].theta, move);
    const vx = Math.cos(theta) * 1.85;
    const vz = Math.sin(theta) * 1.55 + 0.2;
    const vy = ISLAND_Y + ISLAND_TOP + 1.3 + Math.sin(t * 1.6) * 0.12 + audio.beatEnergy * 0.05;
    vehicle.group.position.set(vx, vy, vz + 0.25);
    vehicle.group.rotation.y = Math.sin(t * 0.8) * 0.25 + (config.vehicle === 'plane' ? (move > 0 ? 0 : Math.PI * 0.08) : 0);
    vehicle.group.rotation.z = Math.sin(t * 1.3) * 0.06;
    if (vehicle.spin) vehicle.spin.rotation.x = t * 20;
    const orbit = t * 0.28;
    extraBalloon.group.position.set(Math.cos(orbit) * 3.4, ISLAND_Y + 2.6 + Math.sin(t * 0.9) * 0.18, Math.sin(orbit) * 2.2 - 1.2);

    // 路标依次弹出，当前路标放大 + 地面光环脉冲
    signs.forEach((s, i) => {
      const pop = popIn(localT, 0.35 + i * 0.18, 0.5);
      const isActive = i === activeIdx;
      s.group.scale.setScalar(pop * (isActive ? 1.18 + Math.sin(t * 5) * 0.04 : 0.95));
      s.disc.rotation.z = isActive ? Math.sin(t * 2.4) * 0.18 : 0;
      s.ring.material.opacity = isActive ? 0.55 + Math.sin(t * 6) * 0.2 : 0;
      s.ring.scale.setScalar(isActive ? 1 + audio.beatEnergy * 0.2 : 1);
    });

    root.updateMatrixWorld(true);
    const active = signs[activeIdx];
    const callouts = [];
    if (active) {
      const anchor = new THREE.Vector3(0, 1.2, 0).applyMatrix4(active.group.matrixWorld);
      callouts.push({
        anchor: engine.projectToScreen(anchor),
        ...calloutPlacement(layout, portrait ? 260 : 270, { portrait: 0.27, landscape: 0.3 }),
        title: active.cfg.title,
        value: active.cfg.metric,
        desc: active.cfg.desc,
        color: active.col,
        active: true,
        opacity: clamp((localT - 0.5) / 0.3, 0, 1),
      });
    }
    const floatLabels = signs
      .map((s, i) => {
        if (i === activeIdx || localT < 0.6 + i * 0.18) return null;
        const p = new THREE.Vector3(0, 0.1, 0.2).applyMatrix4(s.group.matrixWorld);
        return { pos: engine.projectToScreen(p), text: s.cfg.title, color: s.col, opacity: 0.85, scale: 0.82, variant: 'pill' };
      })
      .filter(Boolean);
    return { callouts, floatLabels };
  }

  return { group, update };
}
