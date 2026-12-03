import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from '../engine/core.js';
import {
  calloutPlacement,
  clayMat,
  makeCandyTree,
  makeGlowRing,
  popIn,
  roundedBlock,
  shade,
} from '../engine/cartoon_kit.js';

const BUILD_Z = -1.35;
const DEFAULT_STOPS = [
  { type: 'cafe', title: '商家出餐', metric: '8 分钟', desc: '接单后厨房马上开火', color: '#f97316' },
  { type: 'lab', title: '智能调度', metric: '0.1 秒', desc: '算法挑出最顺路的骑手', color: '#8b5cf6' },
  { type: 'post', title: '骑手取餐', metric: '顺路单', desc: '一趟顺带好几单', color: '#0ea5e9' },
  { type: 'home', title: '送达签收', metric: '28 分钟', desc: '热乎乎送到你手里', color: '#10b981' },
];

/** 粉嫩化颜色（墙体用）。 */
const pastel = (c, k = 0.62) => new THREE.Color(c).lerp(new THREE.Color('#fffaf0'), k);

/** 圆润人字屋顶（圆角三角形挤出 + 倒角）。 */
function gableRoof(w, h, d, mat) {
  const s = new THREE.Shape();
  const r = 0.12;
  s.moveTo(-w / 2 + r, 0);
  s.lineTo(w / 2 - r, 0);
  s.quadraticCurveTo(w / 2, 0, w / 2 - r * 0.8, r * 0.6);
  s.lineTo(r * 0.8, h - r * 0.6);
  s.quadraticCurveTo(0, h, -r * 0.8, h - r * 0.6);
  s.lineTo(-w / 2 + r * 0.8, r * 0.6);
  s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 10 });
  geo.translate(0, 0, -d / 2);
  return shade(new THREE.Mesh(geo, mat));
}

/** 糖果色微缩建筑：cafe 咖啡屋 / lab 实验室 / post 快递站 / home 温馨小屋。 */
function buildHouse(type, color) {
  const g = new THREE.Group();
  const wall = clayMat(pastel(color));
  const roofMat = clayMat(color, { roughness: 0.4 });
  const winMat = clayMat(0xfff1b8, { emissive: new THREE.Color(0xffd166), emissiveIntensity: 0.45 });
  const W = type === 'post' ? 1.5 : type === 'home' ? 1.15 : 1.3;
  const H = type === 'lab' ? 1.45 : 1.05;
  const body = roundedBlock(W, H, 1.1, 0.16, wall);
  body.position.y = H / 2;
  g.add(body);

  if (type === 'home') {
    const roof = gableRoof(W + 0.3, 0.75, 1.2, roofMat);
    roof.position.y = H - 0.02;
    g.add(roof);
    const chimney = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.25, 6, 12), clayMat(0xb45309)));
    chimney.position.set(W * 0.28, H + 0.55, -0.2);
    g.add(chimney);
  } else if (type === 'lab') {
    const dome = shade(new THREE.Mesh(new THREE.SphereGeometry(W * 0.48, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), roofMat));
    dome.position.y = H - 0.05;
    g.add(dome);
    const flask = shade(new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), clayMat('#a7f3d0', { emissive: new THREE.Color('#34d399'), emissiveIntensity: 0.4 })));
    flask.position.y = H + W * 0.48 + 0.08;
    g.add(flask);
  } else {
    const roof = roundedBlock(W + 0.24, 0.22, 1.3, 0.1, roofMat);
    roof.position.y = H + 0.08;
    g.add(roof);
    if (type === 'cafe') {
      for (let i = 0; i < 5; i++) {
        const stripe = roundedBlock((W + 0.1) / 5 - 0.02, 0.08, 0.36, 0.03, clayMat(i % 2 ? '#ffffff' : color));
        stripe.position.set(-W / 2 + (i + 0.5) * ((W + 0.1) / 5), H * 0.72, 0.72);
        stripe.rotation.x = 0.35;
        g.add(stripe);
      }
      const cup = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.28, 24), clayMat(0xffffff)));
      cup.position.y = H + 0.34;
      const handle = shade(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 20), clayMat(0xffffff)));
      handle.position.set(0.19, H + 0.34, 0);
      g.add(cup, handle);
    } else {
      const parcel = roundedBlock(0.36, 0.3, 0.36, 0.06, clayMat(0xd6a26b));
      parcel.position.y = H + 0.34;
      const ribbon = roundedBlock(0.38, 0.06, 0.08, 0.02, clayMat(color));
      ribbon.position.y = H + 0.42;
      g.add(parcel, ribbon);
    }
  }
  const winY = type === 'lab' ? H * 0.68 : H * 0.62;
  [-1, 1].forEach((sx) => {
    const win = roundedBlock(0.26, 0.26, 0.06, 0.07, winMat);
    win.position.set(sx * W * 0.27, winY, 0.56);
    g.add(win);
  });
  const door = roundedBlock(0.32, 0.5, 0.06, 0.1, clayMat(color));
  door.position.set(0, 0.25, 0.56);
  g.add(door);
  const tree = makeCandyTree(pastel('#22c55e', 0.15), 'ball', 0.62);
  tree.position.set(W / 2 + 0.28, 0, 0.45);
  g.add(tree);
  return g;
}

/** Q 版小货车 / 小汽车（朝 +X 方向），返回 { group, wheels }。 */
function buildVehicle(kind, theme) {
  const g = new THREE.Group();
  const wheels = [];
  const paint = clayMat(theme.primary, { roughness: 0.3, clearcoat: 1 });
  if (kind === 'car') {
    const body = roundedBlock(1.0, 0.36, 0.6, 0.16, paint);
    body.position.y = 0.3;
    const cabin = shade(new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), clayMat(0xe0f2fe, { roughness: 0.15 })));
    cabin.scale.set(1.2, 0.9, 0.85);
    cabin.position.set(-0.05, 0.46, 0);
    g.add(body, cabin);
  } else {
    const cargo = roundedBlock(0.78, 0.62, 0.64, 0.12, clayMat(0xffffff));
    cargo.position.set(-0.2, 0.5, 0);
    const stripe = roundedBlock(0.8, 0.1, 0.66, 0.04, clayMat(theme.secondary));
    stripe.position.set(-0.2, 0.46, 0);
    const cab = roundedBlock(0.42, 0.5, 0.6, 0.14, paint);
    cab.position.set(0.42, 0.42, 0);
    const glass = roundedBlock(0.06, 0.2, 0.46, 0.03, clayMat(0xbae6fd, { roughness: 0.1 }));
    glass.position.set(0.64, 0.52, 0);
    const lamp = shade(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), clayMat(0xfff7cc, { emissive: new THREE.Color(0xffe08a), emissiveIntensity: 0.8 })));
    lamp.position.set(0.64, 0.3, 0.2);
    g.add(cargo, stripe, cab, glass, lamp);
  }
  const tireMat = clayMat(0x334155, { roughness: 0.7 });
  const hubMat = clayMat(0xf8fafc);
  [[0.34, 0.33], [0.34, -0.33], [-0.32, 0.33], [-0.32, -0.33]].forEach(([x, z]) => {
    const w = new THREE.Group();
    const tire = shade(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.065, 12, 24), tireMat));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), hubMat);
    hub.rotation.x = Math.PI / 2;
    w.add(tire, hub);
    w.position.set(x, 0.17, z);
    g.add(w);
    wheels.push(w);
  });
  return { group: g, wheels };
}

/**
 * BASE 11: cartoon_town（卡通微缩小镇 / 生活场景底座）
 * config: { vehicle: 'truck'|'car', stops: [{ type: 'cafe'|'lab'|'post'|'home', title, metric, desc, color }] (3~4) }
 */
export async function createCartoonTownBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stops = (config.stops || DEFAULT_STOPS).slice(0, 5);
  const count = Math.max(1, stops.length);
  const root = new THREE.Group();
  group.add(root);

  // 微缩沙盘底板 + 圆角玩具公路（扁平 Tube，边缘天然圆润）
  const baseBoard = roundedBlock(13, 0.26, 5.2, 0.13, clayMat(pastel(theme.accent || '#10b981', 0.72), { roughness: 0.75 }));
  baseBoard.position.set(0, -0.13, -0.3);
  root.add(baseBoard);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.2, 0, 1.1), new THREE.Vector3(-3, 0, 0.55), new THREE.Vector3(0, 0, 1.15),
    new THREE.Vector3(3, 0, 0.55), new THREE.Vector3(6.2, 0, 1.1),
  ]);
  const road = shade(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.62, 20, false), clayMat(0x94a3b8, { roughness: 0.8, clearcoat: 0.1 })), false, true);
  road.scale.y = 0.1;
  road.position.y = 0.02;
  root.add(road);
  const dashMat = clayMat(0xffffff, { roughness: 0.6 });
  for (let u = 0.02; u < 0.99; u += 0.035) {
    const p = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    const dash = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), dashMat);
    dash.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    dash.position.set(p.x, 0.085, p.z);
    root.add(dash);
  }

  /** 求公路上 x 最接近目标值的弧长参数 u。 */
  const uAtX = (x) => {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i <= 200; i++) {
      const d = Math.abs(curve.getPointAt(i / 200).x - x);
      if (d < bestD) { bestD = d; best = i / 200; }
    }
    return best;
  };

  const houses = stops.map((s, i) => {
    const col = s.color || [theme.primary, theme.secondary, theme.accent][i % 3];
    const x = count === 1 ? 0 : lerp(-4.2, 4.2, i / (count - 1));
    const house = buildHouse(s.type || ['cafe', 'lab', 'post', 'home'][i % 4], col);
    house.position.set(x, 0, BUILD_Z);
    root.add(house);
    const ring = makeGlowRing(col, 0.95, 1.25);
    ring.position.set(x, 0.03, BUILD_Z);
    root.add(ring);
    return { cfg: s, col, x, house, ring, u: uAtX(x) };
  });
  [[-5.4, -1.6], [-2.1, -1.9], [2.1, -1.9], [5.4, -1.6], [-1.1, 2.0], [1.4, 2.1]].forEach(([x, z], i) => {
    const tree = makeCandyTree(i % 2 ? pastel('#f472b6', 0.1) : pastel('#22c55e', 0.1), i % 3 ? 'ball' : 'capsule', 0.7);
    tree.position.set(x, 0, z);
    root.add(tree);
  });

  const vehicle = buildVehicle(config.vehicle === 'car' ? 'car' : 'truck', theme);
  root.add(vehicle.group);
  const puffs = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 1 }));
    root.add(m);
    return m;
  });
  let lastU = 0;

  function update({ t, localT, progress, audio, layout }) {
    const portrait = layout.isPortrait;
    // 小车：入场从路口开到首站；之后每站停留约一半时间再开往下一站
    const segF = clamp(progress * count, 0, count - 0.001);
    const activeIdx = Math.floor(segF);
    const frac = segF - activeIdx;
    const next = Math.min(count - 1, activeIdx + 1);
    let u = lerp(houses[activeIdx].u, houses[next].u, activeIdx === count - 1 ? 0 : easeInOutCubic(clamp((frac - 0.5) / 0.5, 0, 1)));
    if (activeIdx === 0 && localT < 1.0) u = lerp(0.01, houses[0].u, easeOutCubic(localT / 1.0));
    const pos = curve.getPointAt(clamp(u, 0, 1));
    const tan = curve.getTangentAt(clamp(u, 0, 1));
    const moving = Math.abs(u - lastU) > 1e-5;
    vehicle.group.position.set(pos.x, 0.05 + (moving ? Math.abs(Math.sin(t * 16)) * 0.03 : 0), pos.z);
    vehicle.group.rotation.y = Math.atan2(-tan.z, tan.x);
    vehicle.group.rotation.z = moving ? Math.sin(t * 9) * 0.02 : 0;
    vehicle.wheels.forEach((w) => { w.rotation.z = -u * 120; });
    puffs.forEach((m, i) => {
      const k = (t * 1.4 + i / 3) % 1;
      const back = new THREE.Vector3(-0.6 - k * 0.6, 0.25 + k * 0.4, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), vehicle.group.rotation.y);
      m.position.copy(vehicle.group.position).add(back);
      m.scale.setScalar(0.6 + k * 1.4);
      m.material.opacity = moving ? (1 - k) * 0.6 : 0;
    });
    lastU = u;

    // 镜头：横屏全景微跟随，竖屏贴身跟随小车
    root.position.set(0, 0, 0);
    const camX = portrait ? clamp(pos.x * 0.9, -4.2, 4.2) : pos.x * 0.3;
    if (portrait) {
      engine.camera.position.set(camX, 4.6, 9.8);
      engine.camera.lookAt(camX, 0.95, -0.3);
    } else {
      engine.camera.position.set(camX, 4.9, 10.4);
      engine.camera.lookAt(camX, 0.6, -0.2);
    }

    // 建筑依次弹出；当前站点弹跳 + 光环
    houses.forEach((h, i) => {
      const pop = popIn(localT, 0.15 + i * 0.15, 0.55);
      const isActive = i === activeIdx;
      const bounce = isActive ? 1 + Math.abs(Math.sin(t * 4)) * 0.05 + audio.beatEnergy * 0.04 : 1;
      h.house.scale.set(pop, pop * bounce, pop);
      h.ring.material.opacity = isActive ? 0.55 + Math.sin(t * 6) * 0.2 : 0;
      h.ring.scale.setScalar(isActive ? 1 + Math.sin(t * 3) * 0.06 : 1);
    });

    root.updateMatrixWorld(true);
    const active = houses[activeIdx];
    const callouts = [];
    if (active) {
      const anchor = new THREE.Vector3(active.x, 1.9, BUILD_Z).applyMatrix4(root.matrixWorld);
      callouts.push({
        anchor: engine.projectToScreen(anchor),
        ...calloutPlacement(layout, portrait ? 260 : 270, { portrait: 0.3, landscape: 0.25 }),
        title: active.cfg.title,
        value: active.cfg.metric,
        desc: active.cfg.desc,
        color: active.col,
        active: true,
        opacity: clamp((localT - 0.4) / 0.3, 0, 1) * (activeIdx === 0 || frac < 0.85 ? 1 : 0.85),
      });
    }
    const floatLabels = houses
      .map((h, i) => {
        const p = new THREE.Vector3(h.x, 0.05, BUILD_Z + 0.95).applyMatrix4(root.matrixWorld);
        const scr = engine.projectToScreen(p);
        if (!scr.visible || scr.x < 60 || scr.x > layout.width - 60 || localT < 0.4 + i * 0.15) return null;
        return { pos: scr, text: `${i + 1} · ${h.cfg.title}`, color: h.col, opacity: i === activeIdx ? 1 : 0.7, scale: i === activeIdx ? 1 : 0.84, variant: 'pill' };
      })
      .filter(Boolean);
    return { callouts, floatLabels };
  }

  return { group, update };
}
