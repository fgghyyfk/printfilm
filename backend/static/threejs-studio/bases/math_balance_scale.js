import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic } from '../engine/core.js';
import { clayMat, roundedBlock, shade } from '../engine/cartoon_kit.js';
import {
  MATH_COLORS,
  arcPoint,
  brassMat,
  frameMathStage,
  makeFloatingFormula,
  makeNumberBlock,
  seg,
  woodMat,
} from '../engine/math_kit.js';

const PIVOT_Y = 2.75;
const ARM = 2.05;
const HANG = 1.3;
const TRAY_R = 1.02;
const CELL = 0.41;
const X_SIZE = 0.4;
const U_SIZE = 0.34;

/** 读取整数配置并夹到 [lo, hi]。 */
function int(v, def, lo, hi) {
  const n = Math.round(Number(v));
  return clamp(Number.isFinite(n) ? n : def, lo, hi);
}

/** 最大公约数（化简分数结果）。 */
function gcd(a, b) {
  return b ? gcd(b, a % b) : Math.abs(a);
}

/** 砝码数量文字：单位为 1 时直接写数，否则写成「n×单位」。 */
function qty(n, unit) {
  return unit === '1' ? String(n) : `${n}×${unit}`;
}

/** 未知数项：a=1 写 v；字母变量写 2x，□ 等符号写 2 × □。 */
function term(a, v) {
  if (a === 1) return v;
  return /^[a-z]$/i.test(v) ? `${a}${v}` : `${a} × ${v}`;
}

/** 方程文字：a 个未知数 + b 个单位 = c 个单位（b=0 省略）。 */
function eqText(a, b, c, v, unit) {
  return `${term(a, v)}${b > 0 ? ` + ${qty(b, unit)}` : ''} = ${qty(c, unit)}`;
}

/** 托盘内第 i 个格位（每层 5×3，逐层向上堆叠），返回托盘局部坐标。 */
function slot(i, size) {
  const layer = Math.floor(i / 15);
  const r = i % 15;
  const col = r % 5;
  const row = Math.floor(r / 5);
  return new THREE.Vector3((col - 2) * CELL, 0.08 + size / 2 + layer * CELL, (1 - row) * 0.37);
}

/** 神秘 x 礼盒：数字积木 + 十字丝带 + 蝴蝶结。 */
function makeGiftBox(label, color) {
  const box = makeNumberBlock(label, color, X_SIZE);
  const ribbonMat = clayMat('#fde047', { roughness: 0.35 });
  // 丝带：一条横向绕过顶面与左右侧，一条竖向绕过顶/前/后面（偏右，避开正面数字）
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(X_SIZE + 0.012, X_SIZE + 0.012, 0.05), ribbonMat);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, X_SIZE + 0.012, X_SIZE + 0.012), ribbonMat);
  r2.position.x = X_SIZE * 0.38;
  box.add(r1, r2);
  [-1, 1].forEach((s) => {
    const loop = shade(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 16), ribbonMat));
    loop.position.set(X_SIZE * 0.3 + s * 0.05, X_SIZE / 2 + 0.05, 0);
    loop.rotation.set(0, Math.PI / 2, s * 0.6);
    box.add(loop);
  });
  return box;
}

/** 搭建吊挂托盘：三根黄铜吊杆 + 原木托盘，返回 { holder, pan }，pan 原点在托盘中心。 */
function makePan(side, beam) {
  const holder = new THREE.Group();
  holder.position.set(side * ARM, 0, 0);
  beam.add(holder);
  const pan = new THREE.Group();
  holder.add(pan);
  const hook = shade(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), brassMat()));
  pan.add(hook);
  const tray = new THREE.Group();
  tray.position.y = -HANG;
  pan.add(tray);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const end = new THREE.Vector3(Math.cos(a) * TRAY_R * 0.92, -HANG + 0.06, Math.sin(a) * TRAY_R * 0.6);
    const len = end.length();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 6), brassMat());
    rod.position.copy(end).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().normalize());
    pan.add(rod);
  }
  const dish = shade(new THREE.Mesh(new THREE.CylinderGeometry(TRAY_R, TRAY_R * 0.86, 0.1, 48), woodMat()));
  const rim = shade(new THREE.Mesh(new THREE.TorusGeometry(TRAY_R, 0.035, 10, 48), brassMat()));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.05;
  tray.add(dish, rim);
  return { holder, pan, tray };
}

/**
 * BASE: math_balance_scale（物理天平方程底座）
 * config: { leftX, leftUnits, rightUnits, removeUnits, variable, unitLabel, xColor, unitColor,
 *           equation, afterRemoveText, removeText, divideText, resultText }（后 5 项为可选文字覆盖）
 */
export async function createMathBalanceScaleBase({ engine, config, theme }) {
  const cfg = config || {};
  const v = String(cfg.variable || 'x').slice(0, 2);
  const nX = int(cfg.leftX, 2, 1, 6);
  const nL = int(cfg.leftUnits, 3, 0, 30);
  const nR = int(cfg.rightUnits, 11, 0, 30);
  const rem = int(cfg.removeUnits ?? nL, nL, 0, Math.min(nL, nR));
  const restL = nL - rem;
  const restR = nR - rem;
  const canDivide = nX > 1 && restL === 0;
  const xNum = restR - restL;
  const g = gcd(xNum, nX) || 1;
  const unitLabel = String(cfg.unitLabel ?? '1').slice(0, 4);
  const xCount = Number.isInteger(xNum / nX) ? String(xNum / nX) : `${xNum / g}/${nX / g}`;
  const xVal = unitLabel === '1' ? xCount : `${xCount}×${unitLabel}`;
  const txt = (val, def) => (val ? String(val).slice(0, 28) : def);
  const startText = txt(cfg.equation, eqText(nX, nL, nR, v, unitLabel));
  const afterRemoveText = txt(cfg.afterRemoveText, eqText(nX, restL, restR, v, unitLabel));
  const removeText = txt(cfg.removeText, unitLabel === '1' ? `两边同时减 ${rem}` : `两边同时拿走 ${rem} 个 ${unitLabel}`);
  const divideText = txt(cfg.divideText, `两边同时除以 ${nX}`);
  const finalText = txt(cfg.resultText, restL === 0 ? `${v} = ${xVal}` : afterRemoveText);
  const xColor = cfg.xColor || MATH_COLORS[4];
  const unitColor = cfg.unitColor || '#f59e0b';
  const groupCols = ['#3b82f6', '#10b981', '#ec4899', '#8b5cf6', '#06b6d4', '#f97316'];

  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  // ---------- 木质底座 + 黄铜立柱 + 支点三角 ----------
  const base = roundedBlock(3.0, 0.28, 1.3, 0.1, woodMat(0xb7793f));
  base.position.y = 0.14;
  const plate = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.1, 32), brassMat()));
  plate.position.y = 0.33;
  const post = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, PIVOT_Y - 0.55, 24), brassMat()));
  post.position.y = 0.38 + (PIVOT_Y - 0.55) / 2;
  const tri = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.26, 0.36, 3), brassMat()));
  tri.position.y = PIVOT_Y - 0.12;
  tri.rotation.y = Math.PI / 6;
  root.add(base, plate, post, tri);

  // ---------- 可倾斜横梁 + 两侧吊盘（托盘反向旋转始终水平） ----------
  const beam = new THREE.Group();
  beam.position.y = PIVOT_Y;
  root.add(beam);
  beam.add(roundedBlock(ARM * 2 + 0.3, 0.13, 0.2, 0.05, woodMat(0x9a6b45)));
  const knob = shade(new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), brassMat()));
  beam.add(knob);
  const needle = shade(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.55, 12), clayMat('#ef4444')));
  needle.position.y = 0.34;
  beam.add(needle);
  const pans = [makePan(-1, beam), makePan(1, beam)];

  // ---------- 物件：左盘 x 礼盒 + 单位砝码，右盘单位砝码 ----------
  const addItem = (side, kind, idx, slotIdx) => {
    const size = kind === 'x' ? X_SIZE : U_SIZE;
    const mesh = kind === 'x' ? makeGiftBox(v, xColor) : makeNumberBlock(unitLabel, unitColor, U_SIZE);
    mesh.visible = false;
    pans[side].tray.add(mesh);
    return { side, kind, idx, mesh, home: slot(slotIdx, size), weight: 0 };
  };
  const xs = Array.from({ length: nX }, (_, i) => addItem(0, 'x', i, i));
  const lu = Array.from({ length: nL }, (_, i) => addItem(0, 'u', i, nX + i));
  const ru = Array.from({ length: nR }, (_, i) => addItem(1, 'u', i, i));
  xs.forEach((it) => { it.weight = xNum / nX; });
  [...lu, ...ru].forEach((it) => { it.weight = 1; });
  // 被同时拿走的：两边各自最上面（索引最大）的 rem 个砝码
  const removedL = lu.slice(nL - rem);
  const removedR = ru.slice(nR - rem);
  removedL.concat(removedR).forEach((it) => { it.removed = true; });
  // 右盘剩余砝码按 nX 组连续分组
  const keptR = ru.slice(0, restR);
  const per = canDivide ? restR / nX : 0;
  keptR.forEach((it, i) => { it.grp = canDivide ? Math.min(nX - 1, Math.floor(i / Math.max(1e-6, per))) : -1; });
  const unitBase = new THREE.Color(unitColor);
  // 交错下落顺序：左右轮流
  const dropOrder = [];
  const leftAll = [...xs, ...lu];
  for (let i = 0; i < Math.max(leftAll.length, ru.length); i++) {
    if (leftAll[i]) dropOrder.push(leftAll[i]);
    if (ru[i]) dropOrder.push(ru[i]);
  }
  dropOrder.forEach((it, i) => { it.order = i; });

  const board = makeFloatingFormula(startText, theme.primary, theme.isDark);
  root.add(board);
  const tmp = new THREE.Vector3();

  function update({ t, localT, duration, layout }) {
    const portrait = layout.isPortrait;
    const { scale } = frameMathStage(engine, layout, { span: ARM * 2 + TRAY_R * 2 + 0.3, height: 4.2, t });
    root.scale.setScalar(scale);
    root.position.set(0, portrait ? 0.35 : 0.3, 0);
    const act = Math.max(1.8, duration - 1.2);
    const A = (f) => f * act;
    const P = (a, z) => seg(localT, A(a), A(z - a));

    // 1) 物件依次落入托盘
    const dropWin = A(0.32);
    const stride = dropOrder.length > 1 ? (dropWin - 0.35) / (dropOrder.length - 1) : 0;
    let wl = 0;
    let wr = 0;
    let lastLand = 0;
    for (const it of dropOrder) {
      const s0 = A(0.03) + it.order * Math.max(0, stride);
      const k = seg(localT, s0, 0.35);
      const m = it.mesh;
      m.visible = k > 0;
      m.position.copy(it.home);
      m.position.y += (1 - easeOutCubic(k)) * 2.2;
      m.scale.setScalar(1);
      m.rotation.set(0, (1 - k) * 2.5, 0);
      if (it.mesh.userData.setGlow) it.mesh.userData.setGlow(0);
      const w = it.weight * (k >= 1 ? 1 : k > 0.7 ? (k - 0.7) / 0.3 : 0);
      if (it.side === 0) wl += w;
      else wr += w;
      lastLand = Math.max(lastLand, s0 + 0.35);
    }

    // 2) 两边同减：发光后沿抛物线同步飞走
    const remP = rem > 0 ? P(0.5, 0.66) : 0;
    const glowR = rem > 0 ? P(0.46, 0.5) : 0;
    [removedL, removedR].forEach((list, side) => {
      list.forEach((it, j) => {
        const m = it.mesh;
        if (!m.visible) return;
        m.userData.setGlow(glowR * (0.6 + Math.sin(t * 8) * 0.3));
        if (remP <= 0) return;
        const e = easeInOutCubic(clamp(remP * 1.15 - j * 0.03, 0, 1));
        const to = new THREE.Vector3((side === 0 ? -1 : 1) * (1.8 + j * 0.05), 2.6 + (j % 3) * 0.2, 0.8);
        arcPoint(it.home, to, 0.9, e, tmp);
        m.position.copy(tmp);
        m.rotation.set(e * 2, e * 4, 0);
        m.scale.setScalar(Math.max(0.001, 1 - clamp((e - 0.55) / 0.45, 0, 1)));
        if (e >= 1) m.visible = false;
      });
    });

    // 3) 分组除以 nX：右盘按组着色，左右各高亮 1 份
    const divP = canDivide ? P(0.68, 0.78) : 0;
    const hiP = canDivide ? P(0.78, 0.86) : 0;
    keptR.forEach((it) => {
      if (it.grp < 0) return;
      it.mesh.userData.mat.color.copy(unitBase).lerp(new THREE.Color(groupCols[it.grp % groupCols.length]), divP);
      it.mesh.userData.mat.emissive.copy(it.mesh.userData.mat.color);
      if (it.grp === 0 && hiP > 0) {
        it.mesh.position.y += easeOutBack(hiP) * 0.18;
        it.mesh.userData.setGlow(0.45 + Math.sin(t * 6) * 0.25);
      }
    });
    xs.forEach((it, i) => {
      it.mesh.userData.mat.color.set(xColor).lerp(new THREE.Color(groupCols[i % groupCols.length]), divP * 0.5);
      if (i === 0 && hiP > 0) {
        it.mesh.position.y += easeOutBack(hiP) * 0.18;
        it.mesh.userData.setGlow(0.45 + Math.sin(t * 6) * 0.25);
      }
    });

    // 4) 揭晓：x 礼盒弹大
    const revP = P(0.86, 0.95);
    if (revP > 0) {
      const s = 1 + easeOutBack(revP, 2) * 0.28 + Math.sin(t * 4) * 0.02 * revP;
      xs[0].mesh.scale.setScalar(s);
      xs[0].mesh.userData.setGlow(0.5);
    }

    // 天平：下落时随重量差倾斜，落定后阻尼晃动归于水平
    const settle = localT - Math.max(lastLand, A(0.05));
    let tilt = clamp((wl - wr) * 0.035, -0.28, 0.28);
    if (settle > 0) tilt += Math.exp(-2.6 * settle) * Math.sin(settle * 7) * 0.09;
    if (remP > 0 && remP < 1) tilt += Math.sin(remP * Math.PI * 2) * 0.015;
    beam.rotation.z = tilt;
    pans.forEach((p) => { p.pan.rotation.z = -tilt; });

    // 看板文字随步骤推进
    let text = startText;
    if (remP >= 1) text = afterRemoveText;
    if (canDivide && hiP > 0) text = `${v} = ${qty(restR, unitLabel)} ÷ ${nX}`;
    if (revP > 0) text = finalText;
    board.userData.setText(text);
    const [bw, bh] = board.userData.baseScale;
    const bs = (portrait ? 1.05 : 1.0) * (text.length > 14 ? 1.2 : 1) * easeOutBack(P(0, 0.08), 1.4);
    board.scale.set(bw * Math.max(0.001, bs), bh * Math.max(0.001, bs), 1);
    board.position.set(0, PIVOT_Y + (portrait ? 0.95 : 0.62), 0.4);

    // 气泡：同减 / 同除 / 揭晓
    root.updateMatrixWorld(true);
    const floatLabels = [];
    const bubble = (obj, local, text2, color, op) => {
      const p = local.clone().applyMatrix4(obj.matrixWorld);
      floatLabels.push({ pos: engine.projectToScreen(p), text: text2, color, opacity: op, scale: portrait ? 0.82 : 0.92, variant: 'bubble' });
    };
    // 气泡锚在立柱中段（两盘之间），避开上方算式看板
    const mid = new THREE.Vector3(0, 0.95, 0.8);
    if (rem > 0 && glowR > 0 && remP < 1) bubble(root, mid, removeText, theme.secondary, glowR);
    if (canDivide && divP > 0 && revP <= 0) bubble(root, mid, divideText, '#10b981', divP);
    if (revP > 0 && restL === 0) bubble(xs[0].mesh, new THREE.Vector3(0, X_SIZE * 0.9, 0), finalText, xColor, clamp(revP * 2, 0, 1));
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
