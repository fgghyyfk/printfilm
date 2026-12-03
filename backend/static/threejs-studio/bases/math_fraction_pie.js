import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutCubic } from '../engine/core.js';
import { clayMat, popIn } from '../engine/cartoon_kit.js';
import { arcPoint, frameMathStage, makeFloatingFormula, seg } from '../engine/math_kit.js';

const R = 1.0;
const DEPTH = 0.16;
const TILT = -1.0;
const SLICE_GAP = 0.03;

/** 最大公约数。 */
function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

/** 规范化分数：分母 1~12，分子 0~分母。 */
function normFrac(f, fallback) {
  const den = clamp(Math.round(Number(f?.den) || fallback.den), 1, 12);
  const n = Math.round(Number(f?.num ?? fallback.num));
  const num = clamp(Number.isFinite(n) ? n : fallback.num, 0, den);
  return { num, den };
}

/** 分数文本（分母为 1 时只显示整数）。 */
function fracText(num, den) {
  return den === 1 ? String(num) : `${num}/${den}`;
}

/** 约分后的文本；可约分时返回「a/b = c/d」中的 c/d。 */
function reduced(num, den) {
  const g = gcd(num, den);
  return num === 0 ? '0' : fracText(num / g, den / g);
}

/** 扇形切片几何缓存（按等分数共享）：带厚度与倒角，沿中线向外偏移留出白缝。 */
const wedgeCache = new Map();
function wedgeGeometry(parts) {
  if (wedgeCache.has(parts)) return wedgeCache.get(parts);
  const a = (Math.PI * 2) / parts;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  if (parts === 1) shape.absarc(0, 0, R, 0, Math.PI * 2, false);
  else shape.absarc(0, 0, R, 0, a, false);
  shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: Math.max(6, Math.round(48 / parts)),
  });
  const s = parts === 1 ? 0.985 : 0.97;
  geo.scale(s, s, 1);
  if (parts > 1) geo.translate(Math.cos(a / 2) * SLICE_GAP, Math.sin(a / 2) * SLICE_GAP, 0);
  const edges = new THREE.EdgesGeometry(geo, 35);
  const out = { geo, edges };
  wedgeCache.set(parts, out);
  return out;
}

/** 创建一片扇形（着色或空片），返回带白边线的 Mesh；startIdx 决定旋转角。 */
function makeSlice(parts, idx, mat) {
  const { geo, edges } = wedgeGeometry(parts);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.rotation.z = Math.PI / 2 - ((idx + 1) * Math.PI * 2) / parts;
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }));
  m.add(line);
  return m;
}

/** 起始角：第 idx 片（从 12 点方向顺时针）对应的 rotation.z。 */
function sliceAngle(parts, idx) {
  return Math.PI / 2 - ((idx + 1) * Math.PI * 2) / parts;
}

/**
 * 一个倾斜圆盘：白色底盘 + 原始等分片（den）+ 通分后细分片（cd）。
 * @returns { tilt, setCut(p), coarse, fine, label }
 */
function makePlate(frac, cd, color, emptyMat, theme, pos) {
  const tilt = new THREE.Group();
  tilt.position.copy(pos);
  tilt.rotation.x = TILT;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.09, R + 0.12, 0.08, 64),
    clayMat(theme.isDark ? '#e2e8f0' : '#ffffff', { roughness: 0.6 })
  );
  base.rotation.x = Math.PI / 2;
  base.position.z = -0.05;
  base.receiveShadow = true;
  tilt.add(base);
  const colorMat = clayMat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0, transparent: true });
  const coarse = [];
  const fine = [];
  if (frac) {
    for (let i = 0; i < frac.den; i++) {
      const m = makeSlice(frac.den, i, i < frac.num ? colorMat : emptyMat);
      tilt.add(m);
      coarse.push(m);
    }
  }
  const lit = frac ? (frac.num * cd) / frac.den : 0;
  for (let i = 0; i < cd; i++) {
    const m = makeSlice(cd, i, frac && i < lit ? colorMat : emptyMat);
    m.visible = !frac;
    tilt.add(m);
    fine.push(m);
  }
  // 刀锋切线：每条新增等分线一根发光细条
  const cuts = [];
  if (frac) {
    for (let i = 0; i < cd; i++) {
      if ((i * frac.den) % cd === 0) continue;
      const a = Math.PI / 2 - (i * Math.PI * 2) / cd;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(R, 0.035, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xfff7cc, transparent: true, opacity: 0, toneMapped: false })
      );
      bar.geometry.translate(R / 2, 0, 0);
      bar.rotation.z = a;
      bar.position.z = DEPTH + 0.06;
      tilt.add(bar);
      cuts.push(bar);
    }
  }
  return { tilt, coarse, fine, cuts, colorMat, lit };
}

/**
 * BASE: math_fraction_pie（分数切分 / 通分拼图底座）
 * config: { left: { num, den }, right: { num, den }, commonDen, op: 'add'|'sub', colorLeft, colorRight, resultLabel }
 */
export async function createMathFractionPieBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);
  const L = normFrac(config.left, { num: 1, den: 2 });
  const Rt = normFrac(config.right, { num: 1, den: 3 });
  const op = config.op === 'sub' ? 'sub' : 'add';
  const lcm = (L.den * Rt.den) / gcd(L.den, Rt.den);
  const want = Math.round(Number(config.commonDen) || 0);
  const cd = want > 0 && want <= 24 && want % L.den === 0 && want % Rt.den === 0 ? want : lcm;
  const a = (L.num * cd) / L.den;
  const b = (Rt.num * cd) / Rt.den;
  const r = op === 'add' ? a + b : a - b;
  const sign = op === 'add' ? '+' : '-';
  const raw = r < 0 ? `-${fracText(-r, cd)}` : fracText(r, cd);
  const red = r < 0 ? `-${reduced(-r, cd)}` : reduced(r, cd);
  const finalText = config.resultLabel ? String(config.resultLabel).slice(0, 10) : red;
  const formulaFull = `${fracText(L.num, L.den)} ${sign} ${fracText(Rt.num, Rt.den)} = ${fracText(a, cd)} ${sign} ${fracText(b, cd)} = ${raw}${finalText !== raw ? ` = ${finalText}` : ''}`;
  const colL = config.colorLeft || '#3b82f6';
  const colR = config.colorRight || '#f97316';
  const emptyMat = clayMat(theme.isDark ? '#cbd5e1' : '#e2e8f0', { transparent: true, opacity: theme.isDark ? 0.35 : 0.6, roughness: 0.8 });

  // ---------- 三个圆盘：竖屏「左上 + 右上 → 合成盘居中下方」，横屏一字排开「左 + 右 = 合成」 ----------
  const LAYOUTS = {
    portrait: { L: [-1.55, 2.7, 0], R: [1.55, 2.7, 0], Res: [0, 1.15, 0.6], formulaY: 4.65, span: 5.6, height: 4.9, rootY: 0.15 },
    landscape: { L: [-2.65, 1.32, 0], R: [0.35, 1.32, 0], Res: [3.35, 1.32, 0.3], formulaY: 3.18, span: 9.0, height: 3.8, rootY: 0 },
  };
  const posL = new THREE.Vector3(...LAYOUTS.portrait.L);
  const posR = new THREE.Vector3(...LAYOUTS.portrait.R);
  const posRes = new THREE.Vector3(...LAYOUTS.portrait.Res);
  const left = makePlate(L, cd, colL, emptyMat, theme, posL);
  const right = makePlate(Rt, cd, colR, emptyMat, theme, posR);
  const result = makePlate(null, cd, colL, emptyMat, theme, posRes);
  root.add(left.tilt, right.tilt, result.tilt);

  // 飞行片：左盘 a 片 + 右盘 b 片（add 飞入合成盘；sub 时右盘等量片从左盘拿走）
  const movers = [];
  /** 创建一片飞行扇形（倾斜容器 + 切片）。 */
  // land：落入合成盘后需隐藏的同位灰色空片，避免两片重合产生 z-fighting 闪烁
  const addMover = (mat, fromPos, fromIdx, toPos, toIdx, fade, hide, land = null) => {
    const holder = new THREE.Group();
    holder.rotation.x = TILT;
    const slice = makeSlice(cd, 0, mat.clone());
    holder.add(slice);
    holder.visible = false;
    root.add(holder);
    movers.push({ holder, slice, fromPos, toPos, a0: sliceAngle(cd, fromIdx), a1: sliceAngle(cd, toIdx), fade, hide, land });
  };
  if (op === 'add') {
    for (let i = 0; i < Math.min(a, cd); i++) addMover(left.colorMat, posL, i, posRes, i, false, left.fine[i], result.fine[i]);
    for (let j = 0; j < b && a + j < cd; j++) addMover(right.colorMat, posR, j, posRes, a + j, false, right.fine[j], result.fine[a + j]);
  } else {
    // 先从左盘拿走 b 片（飞向右盘并淡出），再把剩下的 a-b 片拼进合成盘
    for (let j = 0; j < Math.min(b, a); j++) addMover(left.colorMat, posL, a - 1 - j, posR, j, true, left.fine[a - 1 - j]);
    for (let i = 0; i < Math.max(0, a - b); i++) addMover(left.colorMat, posL, i, posRes, i, false, left.fine[i], result.fine[i]);
  }

  // ---------- 刀锋：细长发光薄片 ----------
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15, emissive: new THREE.Color('#fde68a'), emissiveIntensity: 0.6 });
  const blades = [posL, posR].map((p) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.5), bladeMat);
    m.position.copy(p);
    m.visible = false;
    root.add(m);
    return { m, p };
  });

  // ---------- 标签看板 ----------
  const tagL = makeFloatingFormula(fracText(L.num, L.den), colL, theme.isDark);
  const tagR = makeFloatingFormula(fracText(Rt.num, Rt.den), colR, theme.isDark);
  const tagRes = makeFloatingFormula('?', theme.primary, theme.isDark);
  const formula = makeFloatingFormula(formulaFull, theme.primary, theme.isDark);
  root.add(tagL, tagR, tagRes, formula);

  const tmp = new THREE.Vector3();

  /** 设置看板缩放（抵消 root 缩放，保证屏幕上字号稳定）。 */
  function placeTag(sprite, x, y, z, pop, size) {
    const [bx, by] = sprite.userData.baseScale;
    sprite.visible = pop > 0.002;
    sprite.position.set(x, y, z);
    sprite.scale.set(bx * size * pop, by * size * pop, 1);
  }

  function update({ t, localT, duration, audio, layout }) {
    const portrait = layout.isPortrait;
    const lay = portrait ? LAYOUTS.portrait : LAYOUTS.landscape;
    const { scale } = frameMathStage(engine, layout, { span: lay.span, height: lay.height, t });
    root.scale.setScalar(scale);
    root.position.set(0, lay.rootY, 0);
    posL.set(...lay.L);
    posR.set(...lay.R);
    posRes.set(...lay.Res);
    left.tilt.position.copy(posL);
    right.tilt.position.copy(posR);
    result.tilt.position.copy(posRes);

    // 时间线：出盘 → 刀锋通分 → 拼合 → 结果算式，末尾保留约 1.2 秒完成态
    const D = Math.max(3, duration || 7);
    const avail = Math.max(1.8, D - 1.4);
    const tShow = 0.25;
    const tCut = tShow + avail * 0.16;
    const cutDur = avail * 0.28;
    const tMove = tCut + cutDur + avail * 0.04;
    const moveDur = avail * 0.4;
    const tDone = tMove + moveDur;

    // ① 两盘弹出
    const popL = popIn(localT, tShow, 0.5);
    const popR = popIn(localT, tShow + 0.15, 0.5);
    left.tilt.scale.setScalar(popL);
    right.tilt.scale.setScalar(popR);
    result.tilt.scale.setScalar(popIn(localT, tMove - 0.35, 0.5));
    result.tilt.visible = localT > tMove - 0.35;

    // ② 刀锋落下 + 切线点亮 → 换成 cd 等份
    const cutP = seg(localT, tCut, cutDur);
    blades.forEach(({ m, p }, i) => {
      const k = seg(localT, tCut + i * 0.08, cutDur * 0.6);
      m.visible = k > 0 && k < 1;
      m.position.set(p.x, p.y + 1.6 * (1 - easeInOutCubic(k)) + 0.2, p.z + 0.5);
      m.rotation.z = (1 - easeOutCubic(k)) * 0.5;
    });
    [left, right].forEach((pl) => {
      pl.cuts.forEach((c, i) => {
        const on = seg(cutP, (i / Math.max(1, pl.cuts.length)) * 0.6, 0.25);
        c.material.opacity = on * (1 - seg(cutP, 0.85, 0.15)) * 0.95;
        c.scale.x = Math.max(0.001, on);
      });
      const swapped = cutP >= 0.85;
      pl.coarse.forEach((m) => { m.visible = !swapped; });
      pl.fine.forEach((m) => { m.visible = swapped; });
      pl.colorMat.emissiveIntensity = cutP > 0 && cutP < 1 ? 0.25 + Math.sin(t * 10) * 0.1 : 0;
      const bump = cutP > 0.85 && cutP < 1 ? Math.sin(((cutP - 0.85) / 0.15) * Math.PI) * 0.04 : 0;
      pl.fine.forEach((m, i) => {
        const mid = sliceAngle(cd, i) + Math.PI / cd;
        m.position.set(Math.cos(mid) * bump, Math.sin(mid) * bump, 0);
      });
    });

    // ③ 切片沿弧线飞行：依次起飞，落位后成为合成盘的一部分
    const per = moveDur / Math.max(1, movers.length);
    movers.forEach((mv, i) => {
      const p = seg(localT, tMove + i * per, per * 1.25);
      const e = easeInOutCubic(p);
      mv.holder.visible = p > 0 && !(mv.fade && p >= 1);
      if (mv.hide) {
        if (!mv.hide.userData.clonedMat) {
          mv.hide.material = mv.hide.material.clone();
          mv.hide.material.transparent = true;
          mv.hide.userData.clonedMat = true;
        }
        mv.hide.material.opacity = p > 0 ? 0.34 : 1;
      }
      if (mv.land) mv.land.visible = p < 1;
      arcPoint(mv.fromPos, mv.toPos, 1.1, e, mv.holder.position);
      mv.holder.position.z += Math.sin(Math.PI * e) * 0.6;
      mv.slice.rotation.z = mv.a0 + (mv.a1 - mv.a0) * e;
      mv.holder.scale.setScalar(mv.fade ? 1 - e * 0.5 : 1);
      mv.slice.material.opacity = mv.fade ? 1 - clamp((e - 0.55) / 0.45, 0, 1) : 1;
      const settle = localT > tDone ? 0.08 + Math.sin(t * 3) * 0.05 : 0;
      mv.slice.material.emissiveIntensity = p > 0 && p < 1 ? 0.35 : settle;
    });
    if (op === 'sub') {
      // 被拿走的等量片对应右盘着色片同步淡出，表示「抵消」
      const fadeR = seg(localT, tMove, Math.min(a, b) * per * 1.25 || 0.3);
      right.colorMat.opacity = 1 - fadeR * 0.75;
    }

    // ④ 标签：先显示原分数，通分后显示「1/2 = 3/6」，合成盘显示结果
    const fs = 1 / Math.max(0.6, scale);
    const swapped = cutP >= 0.85;
    tagL.userData.setText(swapped ? `${fracText(L.num, L.den)} = ${fracText(a, cd)}` : fracText(L.num, L.den));
    tagR.userData.setText(swapped ? `${fracText(Rt.num, Rt.den)} = ${fracText(b, cd)}` : fracText(Rt.num, Rt.den));
    tagRes.userData.setText(localT >= tDone ? (finalText !== raw ? `${raw} = ${finalText}` : raw) : `? / ${cd}`);
    const bob = Math.sin(t * 1.6) * 0.04;
    placeTag(tagL, posL.x, posL.y + 1.2 + bob, 0.4, popL, fs * 0.68);
    placeTag(tagR, posR.x, posR.y + 1.2 + bob, 0.4, popR, fs * 0.68);
    const resPop = localT > tMove ? popIn(localT, tMove, 0.45) : 0;
    if (portrait) placeTag(tagRes, posRes.x, posRes.y - 1.1, 1.2, resPop, fs * 0.68);
    else placeTag(tagRes, posRes.x, posRes.y + 1.2 + bob, 0.7, resPop, fs * 0.68);
    const fp = localT >= tDone ? popIn(localT, tDone, 0.55) : 0;
    placeTag(formula, 0, lay.formulaY + bob + audio.beatEnergy * 0.03, 0.6, fp, fs * 1.45);

    root.updateMatrixWorld(true);
    const floatLabels = [];
    if (cutP > 0.05 && cutP < 1) {
      tmp.set((posL.x + posR.x) / 2, posL.y + (portrait ? 0.2 : 1.0), 0.5).applyMatrix4(root.matrixWorld);
      floatLabels.push({ pos: engine.projectToScreen(tmp), text: `通分：都切成 ${cd} 等份`, color: theme.primary, opacity: clamp(cutP * 4, 0, 1), scale: portrait ? 0.82 : 0.95, variant: 'bubble' });
    }
    const empty = cd - clamp(r, 0, cd);
    if (op === 'add' && empty > 0 && localT > tDone + 0.2) {
      if (portrait) tmp.set(posRes.x + 1.5, posRes.y + 0.4, posRes.z);
      else tmp.set(posRes.x, posRes.y - 1.0, posRes.z + 0.4);
      tmp.applyMatrix4(root.matrixWorld);
      floatLabels.push({ pos: engine.projectToScreen(tmp), text: `还空 ${fracText(empty, cd)}`, color: theme.secondary, opacity: clamp((localT - tDone - 0.2) / 0.3, 0, 1), scale: portrait ? 0.78 : 0.9, variant: 'pill' });
    }
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
