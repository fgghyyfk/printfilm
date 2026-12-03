import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutCubic } from '../engine/core.js';
import { clayMat, popIn, roundedBlock } from '../engine/cartoon_kit.js';
import {
  MATH_COLORS,
  arcPoint,
  frameMathStage,
  makeDashLine,
  makeFloatingFormula,
  makeTextPlane,
  seg,
  woodMat,
} from '../engine/math_kit.js';

const BAR_H = 0.46;
const BAR_D = 0.5;
const ROW_GAP = 0.9;
const GAP = 0.05;
const RULER_Y = 0.45;
const BAR_W = 6.4;
const KINDS = ['part', 'unit', 'extra', 'blank'];
const DEFAULT_BARS = [
  { label: '妹妹', segments: [{ value: 8, kind: 'unit' }] },
  { label: '哥哥', segments: [{ value: 8, kind: 'unit' }, { value: 8, kind: 'unit' }] },
];

/** 数字转短文本（去掉多余小数）。 */
function fmt(v) {
  return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(2)));
}

/** 规范化 bars 配置：1~4 条，每条 1~12 段，段类型限定为 part/unit/extra/blank。 */
function normBars(cfg) {
  const raw = Array.isArray(cfg.bars) && cfg.bars.length ? cfg.bars : DEFAULT_BARS;
  return raw.slice(0, 4).map((b, i) => {
    const segs = Array.isArray(b?.segments) && b.segments.length ? b.segments : [{ value: 1 }];
    return {
      label: String(b?.label ?? `第${i + 1}条`).slice(0, 6),
      segments: segs.slice(0, 12).map((s) => {
        const value = Math.max(0.0001, Number(s?.value) || 1);
        return {
          value,
          label: s?.label !== undefined && s?.label !== null ? String(s.label).slice(0, 8) : fmt(value),
          color: s?.color,
          kind: KINDS.includes(s?.kind) ? s.kind : 'part',
        };
      }),
    };
  });
}

/** 按段类型挑选颜色：unit 主色、extra 醒目红、blank 灰、part 色板轮换。 */
function segColor(s, theme, partIdx) {
  if (s.color) return s.color;
  if (s.kind === 'unit') return theme.primary;
  if (s.kind === 'extra') return '#ef4444';
  if (s.kind === 'blank') return '#94a3b8';
  return MATH_COLORS[(partIdx + 1) % MATH_COLORS.length];
}

/**
 * BASE: math_bar_model（3D 线段图 / 和差倍与行程底座）
 * config: { unitName, bars: [{ label, segments: [{ value, label, color, kind }] }], totalLabel, answer, removeLabel }
 */
export async function createMathBarModelBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const root = new THREE.Group();
  group.add(root);
  const bars = normBars(config || {});
  const n = bars.length;
  const textColor = theme.isDark ? '#f0fdf4' : '#0f2a5c';
  const totalLabel = config.totalLabel ? String(config.totalLabel).slice(0, 14) : '';
  const removeLabel = config.removeLabel ? String(config.removeLabel).slice(0, 18) : '先减去多出的部分';
  const sums = bars.map((b) => b.segments.reduce((a, s) => a + s.value, 0));
  const maxTotal = Math.max(...sums, 0.0001);
  const k = BAR_W / maxTotal;
  const x0 = -BAR_W / 2 + (totalLabel ? -0.35 : 0.35);
  const rowY = (i) => RULER_Y + 0.7 + (n - 1 - i) * ROW_GAP + BAR_H / 2;
  const topY = rowY(0) + BAR_H / 2;
  const answerText = String(config.answer || totalLabel || `总长 ${fmt(maxTotal)}${config.unitName || ''}`).slice(0, 28);

  // ---------- 标尺底板 + 刻度 + 首尾数字 ----------
  const ruler = roundedBlock(BAR_W + 0.5, 0.1, 0.9, 0.04, woodMat());
  ruler.position.set(x0 + BAR_W / 2, RULER_Y, 0);
  root.add(ruler);
  const step = maxTotal / (maxTotal <= 30 && Number.isInteger(maxTotal) ? maxTotal : 10);
  const tickMat = new THREE.MeshStandardMaterial({ color: 0x7c4a1e, roughness: 0.6 });
  for (let v = 0, i = 0; v <= maxTotal + 1e-6; v += step, i++) {
    const major = i === 0 || Math.abs(v - maxTotal) < 1e-6;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, major ? 0.36 : 0.2), tickMat);
    tick.position.set(x0 + v * k, RULER_Y + 0.07, 0.22);
    root.add(tick);
  }
  [0, maxTotal].forEach((v) => {
    const lbl = makeTextPlane(fmt(v), textColor, 0.5, 2);
    lbl.position.set(x0 + v * k, RULER_Y - 0.2, 0.46);
    root.add(lbl);
  });

  // ---------- 逐条逐段的 3D 圆角长条 ----------
  const segs = [];
  const units = [];
  const extras = [];
  let partIdx = 0;
  bars.forEach((bar, bi) => {
    const y = rowY(bi);
    const name = makeTextPlane(bar.label, textColor, 1.0, 2.2);
    name.position.set(x0 - 0.68, y, BAR_D / 2);
    root.add(name);
    let cursor = 0;
    bar.segments.forEach((s) => {
      const w = Math.max(0.04, s.value * k);
      const col = segColor(s, theme, s.kind === 'part' ? partIdx++ : 0);
      const holder = new THREE.Group();
      holder.position.set(x0 + cursor * k + GAP / 2, y, 0);
      root.add(holder);
      const body = new THREE.Group();
      body.position.x = (w - GAP) / 2;
      holder.add(body);
      const bw = Math.max(0.02, w - GAP);
      let mat;
      if (s.kind === 'blank') {
        mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, depthWrite: false });
        body.add(new THREE.Mesh(new THREE.BoxGeometry(bw, BAR_H, BAR_D), mat));
        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(bw, BAR_H, BAR_D)),
          new THREE.LineDashedMaterial({ color: textColor, dashSize: 0.07, gapSize: 0.05, transparent: true })
        );
        edges.computeLineDistances();
        body.add(edges);
      } else {
        mat = clayMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 0, transparent: true });
        body.add(roundedBlock(bw, BAR_H, BAR_D, 0.08, mat));
      }
      const label = makeTextPlane(s.label, s.kind === 'blank' ? textColor : '#ffffff', Math.min(bw * 0.9, 1.1), 2.4);
      label.position.z = BAR_D / 2 + 0.012;
      label.material.opacity = 0;
      body.add(label);
      const dash = makeDashLine(
        new THREE.Vector3(x0 + (cursor + s.value) * k, y - BAR_H / 2, BAR_D / 2 + 0.03),
        new THREE.Vector3(x0 + (cursor + s.value) * k, RULER_Y + 0.06, BAR_D / 2 + 0.03),
        theme.isDark ? '#a7f3d0' : '#64748b',
        0.07
      );
      dash.material.opacity = 0;
      root.add(dash);
      const item = { s, w, holder, mat, label, dash, home: holder.position.clone(), y };
      segs.push(item);
      if (s.kind === 'unit') {
        const tag = makeTextPlane('1 份', theme.isDark ? '#fde68a' : theme.primary, 0.62, 2.2);
        tag.position.set(holder.position.x + (w - GAP) / 2, y + BAR_H / 2 + 0.2, 0.05);
        tag.scale.setScalar(0.001);
        root.add(tag);
        units.push({ ...item, tag });
      }
      if (s.kind === 'extra') extras.push(item);
      cursor += s.value;
    });
  });

  // ---------- 右侧总量竖括号 + 总量标签 ----------
  const braceX = x0 + BAR_W + 0.32;
  const spanTop = topY;
  const spanBot = rowY(n - 1) - BAR_H / 2;
  const brace = new THREE.Group();
  brace.position.set(braceX, (spanTop + spanBot) / 2, 0);
  const braceMat = clayMat(theme.secondary);
  const braceH = spanTop - spanBot;
  brace.add(roundedBlock(0.08, braceH, 0.12, 0.03, braceMat));
  [-1, 1].forEach((sy) => {
    const cap = roundedBlock(0.22, 0.07, 0.12, 0.03, braceMat);
    cap.position.set(-0.08, (sy * braceH) / 2, 0);
    brace.add(cap);
  });
  const nib = roundedBlock(0.18, 0.07, 0.12, 0.03, braceMat);
  nib.position.set(0.1, 0, 0);
  brace.add(nib);
  brace.visible = Boolean(totalLabel);
  root.add(brace);
  const totalPlane = makeTextPlane(totalLabel || ' ', theme.isDark ? '#fde68a' : theme.secondary, 1.5, 3);
  totalPlane.position.set(braceX + 0.95, brace.position.y, 0.05);
  totalPlane.visible = Boolean(totalLabel);
  root.add(totalPlane);

  // ---------- 答案算式看板 ----------
  const formula = makeFloatingFormula(answerText, theme.primary, theme.isDark);
  formula.position.set(x0 + BAR_W / 2, topY + 0.95, 0.3);
  root.add(formula);

  const span = BAR_W + 1.6 + (totalLabel ? 2.1 : 0.5);
  const height = topY + 1.3;
  const tmp = new THREE.Vector3();

  function update({ t, localT, duration, audio, layout }) {
    const portrait = layout.isPortrait;
    const { scale } = frameMathStage(engine, layout, { span, height, t });
    root.scale.setScalar(scale);
    root.position.set(0, portrait ? 0.3 : -0.25, 0);

    // 时间线：生长 → 抽走多余 → 等份闪烁 → 总量括号 → 答案，末尾保留约 1.2 秒完成态
    const D = Math.max(3, duration || 7);
    const avail = Math.max(1.5, D - 1.5);
    const w = [0.42, extras.length ? 0.2 : 0, units.length ? 0.22 : 0, totalLabel ? 0.08 : 0, 0.1];
    const sumW = w.reduce((a, b) => a + b, 0);
    const dur = w.map((x) => (x / sumW) * avail);
    const st = [0.3];
    for (let i = 1; i < dur.length; i++) st.push(st[i - 1] + dur[i - 1]);

    // ① 各段依次从左向右生长
    const per = dur[0] / Math.max(1, segs.length);
    segs.forEach((it, i) => {
      const p = easeOutCubic(seg(localT, st[0] + i * per, per * 1.15));
      it.holder.visible = p > 0.001;
      it.holder.scale.x = Math.max(0.001, p);
      it.label.material.opacity = clamp((p - 0.7) / 0.3, 0, 1);
      it.dash.material.opacity = clamp((p - 0.85) / 0.15, 0, 1) * 0.85;
    });

    // ② 多余段：发光 → 弹起沿抛物线抽走并淡出
    let extraFocus = null;
    extras.forEach((it, i) => {
      const e = seg(localT, st[1] + (i * dur[1]) / extras.length, dur[1] / extras.length);
      const glow = clamp(e / 0.35, 0, 1);
      const fly = easeInOutCubic(clamp((e - 0.35) / 0.65, 0, 1));
      it.mat.emissiveIntensity = glow * (0.45 + Math.sin(t * 12) * 0.15) * (1 - fly);
      const target = it.home.clone().add(new THREE.Vector3(1.4, 1.5, 0.8));
      arcPoint(it.home, target, 0.8, fly, it.holder.position);
      it.holder.rotation.z = fly * 0.5;
      const op = 1 - clamp((fly - 0.45) / 0.55, 0, 1);
      it.mat.opacity = op;
      it.label.material.opacity = Math.min(it.label.material.opacity, op);
      it.dash.material.opacity *= op;
      if (e > 0 && localT < st[1] + dur[1] + 0.9) extraFocus = it;
    });

    // ③ 等份依次高亮闪烁并标注「1 份」
    units.forEach((it, j) => {
      const s0 = st[2] + (j * dur[2]) / units.length;
      const u = seg(localT, s0, 0.55);
      const pulse = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
      const done = localT > s0 + 0.55 ? 0.12 + Math.sin(t * 3 + j) * 0.05 : 0;
      it.mat.emissiveIntensity = Math.max(pulse * 0.6, done);
      it.holder.position.y = it.home.y + pulse * 0.12;
      it.tag.scale.setScalar(popIn(localT, s0, 0.45));
      it.tag.position.y = it.y + BAR_H / 2 + 0.22 + Math.sin(t * 2.4 + j) * 0.03;
    });

    // ④ 总量括号生长 + 标签淡入
    const tp = easeOutCubic(seg(localT, st[3], Math.max(0.35, dur[3])));
    brace.scale.y = Math.max(0.001, tp);
    totalPlane.material.opacity = tp;

    // ⑤ 答案看板弹出
    const ap = popIn(localT, st[4], 0.55);
    const [bx, by] = formula.userData.baseScale;
    const fs = (portrait ? 1.45 : 1.15) / Math.max(0.6, scale);
    formula.visible = localT >= st[4];
    formula.scale.set(bx * ap * fs * 0.8, by * ap * fs * 0.8, 1);
    formula.position.y = topY + 0.95 + Math.sin(t * 1.6) * 0.04 + audio.beatEnergy * 0.03;

    root.updateMatrixWorld(true);
    const floatLabels = [];
    if (extraFocus) {
      tmp.copy(extraFocus.home).add(new THREE.Vector3(extraFocus.w / 2, BAR_H + 0.35, 0)).applyMatrix4(root.matrixWorld);
      const fade = clamp((st[1] + dur[1] + 0.9 - localT) / 0.4, 0, 1);
      floatLabels.push({ pos: engine.projectToScreen(tmp), text: removeLabel, color: '#ef4444', opacity: fade, scale: portrait ? 0.82 : 0.95, variant: 'bubble' });
    }
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
