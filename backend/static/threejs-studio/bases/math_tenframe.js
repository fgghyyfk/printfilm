import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from '../engine/core.js';
import { popIn } from '../engine/cartoon_kit.js';
import { arcPoint, makeArcTrail, makeFloatingFormula, makeNumberBlock, makeWoodTray, seg } from '../engine/math_kit.js';

const CELL = 0.62;
const BLOCK = 0.5;
const TRAY_GAP = 0.95;
const SLOT_Y = 0.12 + BLOCK / 2;
const ARC_H = 1.5;

/** 把任意输入解析为 [lo, hi] 内的整数，非法时用 def。 */
function toInt(v, def, lo, hi) {
  const n = Math.round(Number(v));
  return clamp(Number.isFinite(n) ? n : def, lo, hi);
}

/**
 * 解析十格阵配置，计算算式分步文字与搬运数量。
 * @returns { mode, left, right, move, result, full, steps[3], final, bubble }
 */
function parseConfig(config) {
  if (config.mode === 'break_ten') {
    const right = toInt(config.right, 3, 0, 10);
    const move = toInt(config.moveCount, 9, 0, 10);
    const remain = 10 - move;
    const result = remain + right;
    return {
      mode: 'break_ten',
      left: 10,
      right,
      move,
      result,
      full: true,
      steps: [`${10 + right} - ${move} = ?`, `10 - ${move} = ${remain}`, `${remain} + ${right} = ${result}`],
      final: config.formula || `${10 + right} - ${move} = ${remain} + ${right} = ${result}`,
      bubble: config.bubbleText || `破十：10 - ${move} = ${remain}`,
    };
  }
  const left = toInt(config.left, 8, 0, 10);
  const right = toInt(config.right, 5, 0, 10);
  const maxMove = Math.min(10 - left, right);
  const move = toInt(config.moveCount ?? maxMove, maxMove, 0, maxMove);
  const sum = left + right;
  const rest = right - move;
  const full = left + move === 10;
  return {
    mode: 'make_ten',
    left,
    right,
    move,
    result: sum,
    full,
    steps: [
      `${left} + ${right} = ?`,
      `${left} + ${move} = ${left + move}`,
      full ? `10 + ${rest} = ${sum}` : `${left + move} + ${rest} = ${sum}`,
    ],
    final: config.formula || (full ? `${left} + ${right} = 10 + ${rest} = ${sum}` : `${left} + ${right} = ${sum}`),
    bubble: config.bubbleText || (full ? '凑成 10' : `左边有 ${left + move} 个`),
  };
}

/** 按总时长切分动画时间线（最后约 1.2 秒保持完成态）。 */
function buildTimeline(duration, blockCount, moveCount) {
  const U = Math.max(2.4, duration - 1.2);
  const placeEnd = 0.22 * U;
  const moveStart = 0.26 * U;
  const moveSpan = 0.36 * U;
  const flightDur = moveCount <= 1 ? Math.min(0.85, moveSpan) : Math.min(0.75, moveSpan * 0.45);
  const stride = moveCount <= 1 ? 0 : (moveSpan - flightDur) / (moveCount - 1);
  return {
    placeStart: 0.12,
    placeStride: (placeEnd - 0.12) / Math.max(1, blockCount),
    placeEnd,
    moveStart,
    flightDur,
    stride,
    glow: 0.64 * U,
    step2: 0.78 * U,
    final: 0.9 * U,
  };
}

/** 相机与根节点双画幅落位：主体落在画面中下部安全区。 */
function placeStage(engine, layout, t, root, span) {
  const sway = Math.sin(t * 0.3) * 0.25;
  if (layout.isPortrait) {
    root.scale.setScalar(clamp(5.3 / span, 0.5, 0.9));
    root.position.set(0, 0.1, 0);
    engine.camera.position.set(sway, 4.4, 12.4);
    engine.camera.lookAt(0, 1.45, 0);
    return 3.6;
  }
  root.scale.setScalar(clamp(9.6 / span, 0.6, 1.0));
  root.position.set(0, 0, 0);
  engine.camera.position.set(sway, 3.9, 10.2);
  engine.camera.lookAt(0, 0.95, 0);
  return 2.4;
}

/**
 * BASE: math_tenframe（十格阵凑十 / 破十积木底座）
 * config: { mode: 'make_ten'|'break_ten', left, right, moveCount, leftColor, rightColor, bubbleText, formula }
 */
export async function createMathTenframeBase({ engine, config, theme }) {
  const cfg = parseConfig(config || {});
  const leftColor = config?.leftColor || '#3b82f6';
  const rightColor = config?.rightColor || '#f97316';
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);

  // ---------- 左右两个 2×5 原木十格阵托盘 ----------
  const trayL = makeWoodTray(5, 2, CELL);
  const trayR = makeWoodTray(5, 2, CELL);
  const trayX = trayL.width / 2 + TRAY_GAP / 2;
  trayL.group.position.x = -trayX;
  trayR.group.position.x = trayX;
  root.add(trayL.group, trayR.group);
  const span = trayL.width * 2 + TRAY_GAP + 0.6;

  /** 托盘格位 → root 局部坐标（积木中心）。 */
  const slotPos = (tray, side, i) => new THREE.Vector3(side * trayX + tray.slots[i].x, SLOT_Y, tray.slots[i].z);

  // ---------- 数字积木：左盘 left 块、右盘 right 块 ----------
  const blocks = [];
  const addBlock = (color, label, from) => {
    const mesh = makeNumberBlock(label, color, BLOCK);
    mesh.visible = false;
    root.add(mesh);
    const b = { mesh, from, to: null, kind: 'stay', side: from.x < 0 ? 0 : 1, idx: blocks.length };
    blocks.push(b);
    return b;
  };
  for (let i = 0; i < cfg.left; i++) addBlock(leftColor, String(i + 1), slotPos(trayL, -1, i));
  const rightBlocks = [];
  for (let j = 0; j < cfg.right; j++) rightBlocks.push(addBlock(rightColor, String(j + 1), slotPos(trayR, 1, j)));

  // 搬运对象：凑十 = 右盘最后 move 块飞入左盘空槽；破十 = 左盘最后 move 块飞出画面
  const movers = [];
  for (let k = 0; k < cfg.move; k++) {
    let b;
    if (cfg.mode === 'make_ten') {
      b = rightBlocks[cfg.right - cfg.move + k];
      b.to = slotPos(trayL, -1, cfg.left + k);
      b.kind = 'move';
    } else {
      b = blocks[9 - k];
      b.to = new THREE.Vector3(-trayX - 2.4 - k * 0.12, 3.6, -1.4);
      b.kind = 'remove';
    }
    const lift = b.from.clone();
    lift.y += 0.02;
    const trail = makeArcTrail(lift, b.to, ARC_H, b.kind === 'move' ? '#fbbf24' : theme.accent || '#fb7185');
    root.add(trail.group);
    b.trail = trail;
    b.order = k;
    movers.push(b);
  }

  const tl0 = buildTimeline(7, blocks.length, cfg.move);
  blocks.forEach((b, i) => { b.placeOrder = i; });

  // ---------- 悬浮算式看板 + 得数积木 ----------
  const formula = makeFloatingFormula(cfg.steps[0], theme.primary, !!theme.isDark);
  root.add(formula);
  const resultBlock = makeNumberBlock(String(cfg.result), theme.accent || '#10b981', 0.86);
  resultBlock.visible = false;
  root.add(resultBlock);
  const tmp = new THREE.Vector3();

  function update({ t, localT, duration, layout }) {
    const formulaY = placeStage(engine, layout, t, root, span);
    const tl = duration ? buildTimeline(duration, blocks.length, cfg.move) : tl0;

    // ---- 积木逐个弹入 + 搬运 / 移除 ----
    let leftCount = 0;
    let rightCount = 0;
    for (const b of blocks) {
      const ps = tl.placeStart + b.placeOrder * tl.placeStride;
      const pp = seg(localT, ps, 0.35);
      const m = b.mesh;
      m.visible = pp > 0;
      if (!m.visible) continue;
      m.scale.setScalar(popIn(localT, ps, 0.35));
      m.position.copy(b.from);
      m.position.y += (1 - easeOutCubic(pp)) * 1.2;
      m.rotation.set(0, 0, 0);
      m.userData.setGlow(0);
      // where：0 = 在左盘，1 = 在右盘，-1 = 飞行中 / 已离场
      let where = b.side;
      if (b.kind !== 'stay') {
        const fs = tl.moveStart + b.order * tl.stride;
        const fp = seg(localT, fs, tl.flightDur);
        const e = easeInOutCubic(fp);
        if (fp > 0) {
          arcPoint(b.from, b.to, ARC_H, e, m.position);
          m.rotation.y = e * Math.PI * 2;
          m.userData.setGlow(fp < 1 ? 0.8 : 0);
          if (b.kind === 'move' && fp >= 1) {
            // 落槽小回弹
            const land = seg(localT, fs + tl.flightDur, 0.25);
            const sq = 1 - Math.sin(land * Math.PI) * 0.14;
            m.scale.set(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
            where = 0;
          } else {
            where = -1;
          }
          if (b.kind === 'remove') {
            const fade = 1 - seg(fp, 0.55, 0.45);
            m.scale.setScalar(Math.max(0.001, fade));
            m.visible = fade > 0.01;
            where = -1;
          }
        }
        b.trail.setProgress(fp, fp > 0 ? 1 - seg(localT, fs + tl.flightDur, 0.6) : 0);
      }
      if (where === 0) leftCount += 1;
      else if (where === 1) rightCount += 1;
    }

    // ---- 托盘金框：凑满 10 / 破十前的满十提示 ----
    const pulse = 0.8 + Math.sin(t * 5) * 0.2;
    if (cfg.mode === 'make_ten') {
      trayL.setGlow(cfg.full ? seg(localT, tl.glow - 0.15, 0.3) * pulse : 0);
      trayR.setGlow(seg(localT, tl.final, 0.3) * 0.6 * pulse);
    } else {
      const pre = seg(localT, tl.placeEnd, 0.25) * (1 - seg(localT, tl.moveStart + 0.2, 0.3));
      trayL.setGlow(Math.max(pre, seg(localT, tl.step2, 0.3) * 0.7) * pulse);
      trayR.setGlow(seg(localT, tl.step2, 0.3) * 0.7 * pulse);
    }

    // ---- 算式看板分步切换 ----
    const stages = [0, tl.glow, tl.step2, tl.final];
    let si = 0;
    for (let i = 0; i < stages.length; i++) if (localT >= stages[i]) si = i;
    formula.userData.setText(si === 3 ? cfg.final : cfg.steps[si]);
    const fIn = seg(localT, 0.1, 0.4);
    const fPop = si === 0 ? popIn(localT, 0.1, 0.45) : 0.88 + 0.12 * popIn(localT, stages[si], 0.4);
    const [bw, bh] = formula.userData.baseScale;
    const wide = si === 3 ? 1.12 : 1;
    formula.scale.set(bw * fPop * wide, bh * fPop * wide, 1);
    formula.material.opacity = fIn;
    formula.position.set(0, formulaY + Math.sin(t * 1.6) * 0.05, -0.4);

    // ---- 得数积木揭示 ----
    const rp = seg(localT, tl.final, 0.5);
    resultBlock.visible = rp > 0;
    resultBlock.scale.setScalar(popIn(localT, tl.final, 0.55, 2));
    resultBlock.position.set(0, 1.25 + Math.sin(t * 2.2) * 0.06, 0.25);
    resultBlock.rotation.set(0.12, lerp(Math.PI * 2, 0, easeOutCubic(rp)) + Math.sin(t * 1.4) * 0.12, 0);
    resultBlock.userData.setGlow(0.35 + Math.sin(t * 4) * 0.15);

    // ---- HUD 浮标：两盘计数 / 凑十气泡 / 得数气泡 ----
    root.updateMatrixWorld(true);
    const proj = (x, y, z) => engine.projectToScreen(tmp.set(x, y, z).applyMatrix4(root.matrixWorld));
    const pScale = layout.isPortrait ? 0.82 : 0.92;
    const inOp = seg(localT, tl.placeStart + 0.2, 0.4);
    const front = trayL.depth / 2 + 0.35;
    const floatLabels = [
      { pos: proj(-trayX, 0, front), sub: '左盘', text: `${leftCount} 个`, color: leftColor, opacity: inOp, scale: pScale, variant: 'tracer' },
      { pos: proj(trayX, 0, front), sub: '右盘', text: `${rightCount} 个`, color: rightColor, opacity: inOp, scale: pScale, variant: 'tracer' },
    ];
    const bubbleAt = cfg.mode === 'make_ten' ? tl.glow : tl.moveStart + tl.stride * Math.max(0, cfg.move - 1) + tl.flightDur;
    const bp = seg(localT, bubbleAt, 0.3);
    if (bp > 0) {
      floatLabels.push({ pos: proj(-trayX, 1.05, 0), text: cfg.bubble, color: '#f59e0b', opacity: bp, scale: lerp(0.7, 1, bp) * pScale, variant: 'bubble' });
    }
    if (rp > 0) {
      floatLabels.push({ pos: proj(0, 1.85, 0.25), text: `得数 ${cfg.result}`, color: theme.accent || '#10b981', opacity: rp, scale: lerp(0.7, 1.05, rp) * pScale, variant: 'bubble' });
    }
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
