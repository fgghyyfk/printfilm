import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from '../engine/core.js';
import { clayMat, popIn, roundedBlock, shade } from '../engine/cartoon_kit.js';
import { makeFloatingFormula, seg, woodMat } from '../engine/math_kit.js';

const MAX_W = 6.2;
const MAX_H = 1.9;
const SPLIT_GAP = 0.8;
const PLINTH_TOP = 0.18;

/** 把任意输入解析为 [lo, hi] 内的整数，非法时用 def。 */
function toInt(v, def, lo, hi) {
  const n = Math.round(Number(v));
  return clamp(Number.isFinite(n) ? n : def, lo, hi);
}

/**
 * 解析方阵配置并生成算式文字。
 * @returns { rows, cols, split, a, b, total, fA, fB, fSplit, fFinal, fAsk }
 */
function parseConfig(config) {
  const rows = toInt(config.rows, 4, 1, 10);
  const cols = toInt(config.cols, 6, 1, 12);
  const rawSplit = toInt(config.splitCol, 0, 0, 12);
  const split = rawSplit >= 1 && rawSplit <= cols - 1 ? rawSplit : 0;
  const total = rows * cols;
  const a = rows * split;
  const b = rows * (cols - split);
  const unit = config.unit ? String(config.unit) : '';
  return {
    rows,
    cols,
    split,
    a,
    b,
    total,
    unit,
    fAsk: `${rows} × ${cols} = ?`,
    fA: config.formulaA || `${rows}×${split}=${a}`,
    fB: config.formulaB || `${rows}×${cols - split}=${b}`,
    fSplit: `${rows}×${cols} = ${a} + ${b}`,
    fFinal: config.formulaTotal || (split ? `${rows}×${cols} = ${a} + ${b} = ${total}` : `${rows} × ${cols} = ${total}`),
  };
}

/** 按总时长切分动画时间线（最后约 1.2 秒保持完成态）。 */
function buildTimeline(duration, split) {
  const U = Math.max(2.4, duration - 1.2);
  const grow = split ? 0.45 * U : 0.6 * U;
  const growEnd = 0.15 + grow;
  const cut = growEnd + 0.06 * U;
  const splitAt = cut + 0.4;
  const splitDur = 0.16 * U;
  return {
    growStart: 0.15,
    grow,
    growEnd,
    cut,
    splitAt,
    splitDur,
    bubbles: splitAt + splitDur * 0.7,
    pulse: growEnd + 0.05 * U,
    final: split ? Math.max(splitAt + splitDur + 0.3, 0.88 * U) : growEnd + 0.05 * U,
  };
}

/** 相机与根节点双画幅落位：主体落在画面中下部安全区。 */
function placeStage(engine, layout, t, root, span, height) {
  const sway = Math.sin(t * 0.3) * 0.25;
  if (layout.isPortrait) {
    root.scale.setScalar(clamp(Math.min(5.3 / span, 3.0 / height), 0.5, 1.1));
    root.position.set(0, 0.1, 0);
    engine.camera.position.set(sway, 4.4, 12.4);
    engine.camera.lookAt(0, 1.45, 0);
    return;
  }
  root.scale.setScalar(clamp(9.4 / span, 0.6, 1.0));
  root.position.set(0, 0, 0);
  engine.camera.position.set(sway, 3.5, 10.2);
  engine.camera.lookAt(0, 1.2, 0);
}

/**
 * BASE: math_array_grid（乘法方阵 / 分配律拆拼底座）
 * config: { rows, cols, splitCol, colorA, colorB, unit, formulaA, formulaB, formulaTotal }
 */
export async function createMathArrayGridBase({ engine, config, theme }) {
  const cfg = parseConfig(config || {});
  const { rows, cols, split } = cfg;
  const colorA = new THREE.Color(config?.colorA || '#3b82f6');
  const colorB = new THREE.Color(config?.colorB || '#f97316');
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  // ---------- 尺寸：方阵过大时自动缩小方块，保证留在安全区 ----------
  const pitch = Math.min(MAX_W / cols, MAX_H / rows, 0.58);
  const size = pitch * 0.84;
  const wallW = cols * pitch;
  const wallH = rows * pitch;
  const topY = PLINTH_TOP + 0.04 + wallH;
  const gapW = split ? SPLIT_GAP : 0;
  const span = wallW + gapW + 1.6;
  const height = topY + 0.8;

  // ---------- 原木底座 ----------
  const plinth = roundedBlock(wallW + gapW + 0.7, PLINTH_TOP, size + 0.5, 0.06, woodMat());
  plinth.position.y = PLINTH_TOP / 2;
  root.add(plinth);

  // ---------- 方阵墙：左块 gA（colorA）/ 右块 gB（colorA → colorB） ----------
  const wall = new THREE.Group();
  wall.rotation.x = -0.1;
  root.add(wall);
  const gA = new THREE.Group();
  const gB = new THREE.Group();
  wall.add(gA, gB);
  const matA = clayMat(colorA.clone(), { emissive: colorA.clone(), emissiveIntensity: 0 });
  const matB = clayMat(colorA.clone(), { emissive: colorA.clone(), emissiveIntensity: 0 });
  const geo = new RoundedBoxGeometry(size, size, size, 4, size * 0.18);
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const inB = split && c >= split;
      const m = shade(new THREE.Mesh(geo, inB ? matB : matA));
      const home = new THREE.Vector3(-wallW / 2 + (c + 0.5) * pitch, PLINTH_TOP + 0.04 + (rows - r - 0.5) * pitch, 0);
      m.position.copy(home);
      m.visible = false;
      (inB ? gB : gA).add(m);
      cells.push({ m, r, c, home });
    }
  }

  // ---------- 发光切线（沿 splitCol 列边界） ----------
  const cutX = -wallW / 2 + split * pitch;
  const cutMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const cutLine = new THREE.Mesh(new THREE.BoxGeometry(0.045, wallH + 0.36, size * 1.25), cutMat);
  cutLine.position.set(cutX, PLINTH_TOP + 0.04 + wallH / 2, 0);
  cutLine.visible = Boolean(split);
  wall.add(cutLine);

  // ---------- 悬浮算式看板 ----------
  const formula = makeFloatingFormula(cfg.fAsk, theme.primary, !!theme.isDark);
  root.add(formula);
  const tmp = new THREE.Vector3();

  function update({ t, localT, duration, layout }) {
    placeStage(engine, layout, t, root, span, height);
    const tl = buildTimeline(duration || 7, split);
    wall.rotation.y = Math.sin(t * 0.4) * 0.05;

    // ---- 逐行生长：每行从左到右快速弹起 ----
    const rowDur = tl.grow / rows;
    let lastRow = -1;
    for (const cell of cells) {
      const s0 = tl.growStart + cell.r * rowDur + (cell.c / cols) * rowDur * 0.6;
      const p = seg(localT, s0, 0.3);
      cell.m.visible = p > 0;
      if (!cell.m.visible) continue;
      cell.m.scale.setScalar(popIn(localT, s0, 0.3));
      cell.m.position.copy(cell.home);
      cell.m.position.z += (1 - easeOutCubic(p)) * 0.9;
      if (p >= 1 && cell.c === cols - 1) lastRow = Math.max(lastRow, cell.r);
    }

    // ---- 沿切线裂开 + 右块变色 ----
    const k = split ? easeInOutCubic(seg(localT, tl.splitAt, tl.splitDur)) : 0;
    gA.position.x = (-gapW / 2) * k;
    gB.position.x = (gapW / 2) * k;
    matB.color.copy(colorA).lerp(colorB, k);
    matB.emissive.copy(matB.color);
    if (split) {
      const cp = seg(localT, tl.cut, 0.35);
      cutLine.scale.y = Math.max(0.001, easeOutCubic(cp));
      cutMat.opacity = cp > 0 ? lerp(1, 0.4, k) * (0.85 + Math.sin(t * 8) * 0.15) : 0;
    }

    // ---- 完成态高亮脉冲 ----
    const glow = seg(localT, tl.final, 0.3) * (0.45 + Math.sin(t * 4.5) * 0.25);
    const splitGlow = split ? seg(localT, tl.bubbles, 0.3) * 0.25 : 0;
    matA.emissiveIntensity = Math.max(glow, splitGlow);
    matB.emissiveIntensity = Math.max(glow, splitGlow);

    // ---- 算式看板分步 ----
    let text = cfg.fAsk;
    let stageAt = 0.1;
    if (split) {
      if (localT >= tl.final) [text, stageAt] = [cfg.fFinal, tl.final];
      else if (localT >= tl.bubbles) [text, stageAt] = [cfg.fSplit, tl.bubbles];
    } else if (localT >= tl.final) {
      [text, stageAt] = [cfg.fFinal, tl.final];
    }
    formula.userData.setText(text);
    const [bw, bh] = formula.userData.baseScale;
    const fp = stageAt <= 0.1 ? popIn(localT, 0.1, 0.45) : 0.88 + 0.12 * popIn(localT, stageAt, 0.4);
    const wide = text === cfg.fFinal ? 1.1 : 1;
    formula.scale.set(bw * fp * wide, bh * fp * wide, 1);
    formula.material.opacity = seg(localT, 0.1, 0.4);
    formula.position.set(0, topY + (layout.isPortrait ? 0.95 : 0.72) + Math.sin(t * 1.6) * 0.04, 0.2);

    // ---- HUD 浮标：行数 / 每行个数 / 逐行累加 / 两块算式泡 ----
    root.updateMatrixWorld(true);
    const projWall = (x, y, z, g) => engine.projectToScreen(tmp.set(x, y, z).applyMatrix4((g || wall).matrixWorld));
    const pScale = layout.isPortrait ? 0.8 : 0.9;
    const midY = PLINTH_TOP + 0.04 + wallH / 2;
    const infoOp = seg(localT, tl.growStart + 0.3, 0.4);
    const floatLabels = [
      { pos: projWall(-wallW / 2 - 0.5, midY + 0.12, 0, gA), text: `${rows} 行`, color: theme.primary, opacity: infoOp, scale: pScale, variant: 'pill' },
    ];
    const bottomOp = infoOp * (1 - seg(localT, tl.cut, 0.3));
    if (bottomOp > 0.02) {
      floatLabels.push({ pos: projWall(0, -0.02, size, null), text: `每行 ${cols} 个`, color: theme.secondary, opacity: bottomOp, scale: pScale, variant: 'pill' });
    }
    if (lastRow >= 0) {
      const countOp = split ? 1 - seg(localT, tl.cut, 0.3) : 1 - seg(localT, tl.final, 0.3);
      const rowY = PLINTH_TOP + 0.04 + (rows - lastRow - 0.5) * pitch;
      floatLabels.push({
        pos: projWall(wallW / 2 + 0.25, rowY + pitch * 0.3, 0, split ? gB : gA),
        sub: `第 ${lastRow + 1} 行`,
        text: `${(lastRow + 1) * cols}${cfg.unit}`,
        color: theme.accent || '#10b981',
        opacity: countOp,
        scale: pScale * 0.92,
        variant: 'tracer',
      });
    }
    if (split) {
      const bp = seg(localT, tl.bubbles, 0.35);
      if (bp > 0) {
        const by = topY + 0.08;
        const ax = -wallW / 2 + (split * pitch) / 2;
        const bx = -wallW / 2 + split * pitch + ((cols - split) * pitch) / 2;
        const sc = lerp(0.7, 1, bp) * pScale;
        floatLabels.push({ pos: projWall(ax, by, 0, gA), text: cfg.fA, color: `#${colorA.getHexString()}`, opacity: bp, scale: sc, variant: 'bubble' });
        floatLabels.push({ pos: projWall(bx, by, 0, gB), text: cfg.fB, color: `#${colorB.getHexString()}`, opacity: bp, scale: sc, variant: 'bubble' });
      }
    } else if (localT >= tl.final) {
      const rp = seg(localT, tl.final, 0.35);
      floatLabels.push({ pos: projWall(0, topY + 0.08, 0, null), text: `共 ${cfg.total}${cfg.unit || ' 个'}`, color: theme.accent || '#10b981', opacity: rp, scale: lerp(0.7, 1, rp) * pScale, variant: 'bubble' });
    }
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
