import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutBack, lerp } from '../engine/core.js';
import { clayMat, shade } from '../engine/cartoon_kit.js';
import {
  MATH_COLORS,
  arcPoint,
  frameMathStage,
  makeArcTrail,
  makeDashLine,
  makeFloatingFormula,
  makeTextPlane,
  seg,
} from '../engine/math_kit.js';

const DEPTH = 0.22;
const THICK = 0.05;

/** 读取正数配置并夹到合理区间。 */
function num(v, def, lo = 0.5, hi = 30) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? clamp(n, lo, hi) : def;
}

/** 由二维顶点数组生成带倒角的挤出厚片几何体。 */
function extrudePoly(points) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2 });
}

/** 给网格加白色描边线（清晰边线）。 */
function addEdges(mesh, opacity = 0.75) {
  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, 35),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity })
  );
  mesh.add(lines);
  return lines;
}

/** 折线（直角标记 / 长方形外框）。 */
function makePolyline(points, color, closed = false) {
  const pts = points.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z));
  if (closed) pts.push(pts[0].clone());
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
  );
}

/**
 * 平行四边形割补：沿高剪下左侧直角三角形，提起平移 base 后落下，拼成长方形。
 * 返回 { root, update(localT, act, t) → floatLabels 数据 }。
 */
function buildParallelogram(cfg, theme, labelColor) {
  const B = num(cfg.base, 6);
  const H = num(cfg.height, 4);
  const O = clamp(num(cfg.offset, Math.min(2, B * 0.4), 0.2), 0.2, B * 0.9);
  const unit = String(cfg.unit ?? 'cm');
  const k = Math.min(5.0 / (B + O), 2.4 / H);
  const [b, h, o] = [B * k, H * k, O * k];
  const root = new THREE.Group();
  const piece = new THREE.Group();
  root.add(piece);
  const color = cfg.color || theme.primary || MATH_COLORS[0];
  const bodyMat = clayMat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0 });
  const triMat = clayMat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0 });
  const triTarget = new THREE.Color(theme.secondary || MATH_COLORS[1]);
  const triBase = new THREE.Color(color);
  const body = shade(new THREE.Mesh(extrudePoly([[o, 0], [b, 0], [b + o, h], [o, h]]), bodyMat));
  const tri = shade(new THREE.Mesh(extrudePoly([[0, 0], [o, 0], [o, h]]), triMat));
  addEdges(body);
  addEdges(tri);
  piece.add(body, tri);
  const zf = DEPTH + 0.05;
  // 发光高线（从左上顶点向下生长）+ 直角标记 + 切口光条
  const hGroup = new THREE.Group();
  hGroup.position.set(o, h, zf);
  hGroup.add(makeDashLine(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -h, 0), theme.secondary || '#f97316', 0.1));
  piece.add(hGroup);
  const sq = Math.min(0.22, o * 0.6);
  const rightMark = makePolyline([[o, sq, zf], [o + sq, sq, zf], [o + sq, 0, zf]], theme.secondary || '#f97316');
  piece.add(rightMark);
  const cutMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const cut = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, DEPTH + 0.12), cutMat);
  cut.position.set(o, h / 2, DEPTH / 2);
  piece.add(cut);
  const outline = makePolyline([[o, 0, zf], [b + o, 0, zf], [b + o, h, zf], [o, h, zf]], '#fbbf24', true);
  piece.add(outline);
  // 尺寸标注
  const baseLabel = makeTextPlane(`底 ${B}${unit}`, labelColor, 1.1);
  baseLabel.position.set(o + b / 2 - o / 2, -0.32, zf);
  const hLabel = makeTextPlane(`高 ${H}${unit}`, labelColor, 1.1);
  hLabel.position.set(o + 0.62, h * 0.5, zf + 0.01);
  piece.add(baseLabel, hLabel);
  // 三角形移动轨迹（局部坐标：三角形重心 + 抬起量）
  const lift = new THREE.Vector3(0, 0.35, 0.7);
  const cen = new THREE.Vector3((2 * o) / 3, h / 3, DEPTH / 2).add(lift);
  const trail = makeArcTrail(cen, cen.clone().add(new THREE.Vector3(b, 0, 0)), 0.55, theme.secondary || '#fbbf24');
  piece.add(trail.group);
  const tmp = new THREE.Vector3();
  const zero = new THREE.Vector3();

  const area = B * H;
  const finalFormula = cfg.formula || `S = 底 × 高 = ${B} × ${H} = ${+area.toFixed(2)} ${unit}²`;

  /** 按时间推进割补动画，返回看板文字与气泡。 */
  function update(localT, act, t) {
    const P = (a, z) => seg(localT, a * act, (z - a) * act);
    const appear = easeOutBack(P(0, 0.12), 1.4);
    piece.scale.setScalar(Math.max(0.001, appear));
    const hp = easeInOutCubic(P(0.12, 0.28));
    hGroup.scale.y = Math.max(0.001, hp);
    hGroup.visible = hp > 0;
    rightMark.material.opacity = hp;
    baseLabel.material.opacity = clamp(appear, 0, 1);
    hLabel.material.opacity = hp;
    const cp = P(0.28, 0.4);
    const after = P(0.4, 0.86);
    cutMat.opacity = cp > 0 && cp < 1 ? 0.35 + Math.sin(cp * Math.PI) * 0.6 : after > 0 && after < 1 ? 0.15 : 0;
    triMat.color.copy(triBase).lerp(triTarget, cp);
    triMat.emissive.copy(triMat.color);
    // 提起 → 抛物线平移 → 落下
    const lp = easeInOutCubic(P(0.4, 0.5));
    const mp = easeInOutCubic(P(0.5, 0.74));
    const dp = easeInOutCubic(P(0.74, 0.84));
    tmp.copy(zero).lerp(lift, lp);
    if (mp > 0) arcPoint(lift, lift.clone().add(new THREE.Vector3(b, 0, 0)), 0.55, mp, tmp);
    if (dp > 0) tmp.set(b, lerp(lift.y, 0, dp), lerp(lift.z, 0, dp));
    tri.position.copy(tmp);
    tri.rotation.z = Math.sin(mp * Math.PI) * 0.08;
    trail.setProgress(mp, lp > 0.5 && dp < 1 ? 1 - dp : 0);
    // 完成态：拼成长方形整体居中并高亮
    const fp = easeInOutCubic(P(0.84, 0.96));
    piece.position.x = lerp(-(b + o) / 2, -(o + b / 2), fp);
    const glow = fp > 0 ? (0.25 + Math.sin(t * 4) * 0.12) * fp : 0;
    bodyMat.emissiveIntensity = glow;
    triMat.emissiveIntensity = glow + cp * 0.08;
    outline.material.opacity = fp;
    let text = `平行四边形：底 ${B}${unit}，高 ${H}${unit}`;
    if (cp > 0) text = '沿高剪下一个直角三角形';
    if (mp > 0) text = `向右平移 ${B}${unit}`;
    if (dp >= 1) text = '平行四边形 → 长方形';
    if (P(0.9, 1) > 0) text = finalFormula;
    const bubbles = [];
    if (cp > 0 && lp < 1) bubbles.push({ local: new THREE.Vector3(b + o + 0.1, h * 0.45, zf), text: '沿高剪开 ✂', color: theme.secondary });
    if (fp > 0.6) bubbles.push({ local: new THREE.Vector3(o + b / 2, h * 0.3, zf), text: '拼成长方形！', color: '#10b981' });
    return { text, bubbles, frame: piece, top: h };
  }

  return { root, update, span: (b + o) + 0.6, height: h + 1.2 };
}

/** 创建一个长方体面：铰链枢轴 Group + 偏移面网格 + 白边线 + 面积标注。 */
function makeFace(w, d, offset, color, label) {
  const pivot = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, THICK, d);
  const mat = clayMat(color, { transparent: true, opacity: 0.95, emissive: new THREE.Color(color), emissiveIntensity: 0 });
  const mesh = shade(new THREE.Mesh(geo, mat));
  mesh.position.copy(offset);
  addEdges(mesh, 0.9);
  const tag = makeTextPlane(label, '#0f2a44', Math.min(w, d * 2.4) * 0.82);
  tag.rotation.x = -Math.PI / 2;
  tag.position.y = THICK / 2 + 0.006;
  tag.material.opacity = 0;
  mesh.add(tag);
  pivot.add(mesh);
  return { pivot, mesh, mat, tag };
}

/** 长方体展开：底面为根，前/后/左/右面铰链在底面四边，顶面铰链挂在后面外沿。 */
function buildBoxNet(cfg, theme) {
  const L0 = num(cfg.length, 4);
  const W0 = num(cfg.width, 3);
  const H0 = num(cfg.boxHeight ?? cfg.height, 2);
  const unit = String(cfg.unit ?? 'cm');
  const k = Math.min(4.6 / (L0 + 2 * H0), 4.0 / (2 * W0 + 2 * H0));
  const [L, W, H] = [L0 * k, W0 * k, H0 * k];
  const root = new THREE.Group();
  const net = new THREE.Group();
  root.add(net);
  const c = (i) => MATH_COLORS[i % MATH_COLORS.length];
  const lw = `${L0}×${W0}=${+(L0 * W0).toFixed(2)}`;
  const lh = `${L0}×${H0}=${+(L0 * H0).toFixed(2)}`;
  const wh = `${W0}×${H0}=${+(W0 * H0).toFixed(2)}`;
  const bottom = makeFace(L, W, new THREE.Vector3(0, 0, 0), c(0), lw);
  const front = makeFace(L, H, new THREE.Vector3(0, 0, H / 2), c(1), lh);
  const back = makeFace(L, H, new THREE.Vector3(0, 0, -H / 2), c(2), lh);
  const top = makeFace(L, W, new THREE.Vector3(0, 0, -W / 2), c(3), lw);
  const right = makeFace(H, W, new THREE.Vector3(H / 2, 0, 0), c(4), wh);
  const left = makeFace(H, W, new THREE.Vector3(-H / 2, 0, 0), c(5), wh);
  net.add(bottom.pivot);
  front.pivot.position.set(0, 0, W / 2);
  back.pivot.position.set(0, 0, -W / 2);
  right.pivot.position.set(L / 2, 0, 0);
  left.pivot.position.set(-L / 2, 0, 0);
  top.pivot.position.set(0, 0, -H);
  bottom.pivot.add(front.pivot, back.pivot, right.pivot, left.pivot);
  back.pivot.add(top.pivot);
  const faces = [bottom, front, back, top, right, left];
  // 长 / 宽 / 高 尺寸锚点（随铰链一起运动）
  const anchors = [
    { obj: new THREE.Object3D(), parent: front.pivot, pos: [0, 0.1, H], text: `长 ${L0}${unit}` },
    { obj: new THREE.Object3D(), parent: right.pivot, pos: [H, 0.1, 0], text: `宽 ${W0}${unit}` },
    { obj: new THREE.Object3D(), parent: front.pivot, pos: [-L / 2, 0.1, H / 2], text: `高 ${H0}${unit}` },
  ];
  anchors.forEach((a) => {
    a.obj.position.set(...a.pos);
    a.parent.add(a.obj);
  });
  const S = 2 * (L0 * W0 + L0 * H0 + W0 * H0);
  const finalFormula = cfg.formula || `表面积 = 2×(${L0}×${W0}+${L0}×${H0}+${W0}×${H0}) = ${+S.toFixed(2)} ${unit}²`;
  const wp = new THREE.Vector3();

  /** 按时间推进折叠 → 依次展开 → 标注面积。 */
  function update(localT, act, t) {
    const P = (a, z) => seg(localT, a * act, (z - a) * act);
    const appear = easeOutBack(P(0, 0.12), 1.4);
    const topP = easeInOutCubic(P(0.3, 0.44));
    const fbP = easeInOutCubic(P(0.42, 0.62));
    const lrP = easeInOutCubic(P(0.6, 0.8));
    const unfold = (topP + fbP + lrP) / 3;
    top.pivot.rotation.x = (Math.PI / 2) * (1 - topP);
    front.pivot.rotation.x = (-Math.PI / 2) * (1 - fbP);
    back.pivot.rotation.x = (Math.PI / 2) * (1 - fbP);
    right.pivot.rotation.z = (Math.PI / 2) * (1 - lrP);
    left.pivot.rotation.z = (-Math.PI / 2) * (1 - lrP);
    // 立体时缓慢转动展示，展开后回正并俯身朝向镜头；网格中心随展开平移居中
    net.position.z = (W / 2) * unfold;
    net.position.y = lerp(0.05, 0.1, unfold);
    root.rotation.y = lerp(-0.6 + Math.sin(t * 0.8) * 0.25, 0, easeInOutCubic(P(0.22, 0.6)));
    root.rotation.x = lerp(0.12, 0.62, unfold);
    const s = Math.max(0.001, appear) * lerp(1.35, 1, unfold);
    root.scale.setScalar(s);
    // 展开后网格前沿会因俯身下沉，整体抬高避免穿地
    const sink = (W + H) * Math.sin(root.rotation.x) * s * unfold;
    root.position.y = sink + 0.05;
    const lab = P(0.8, 0.9);
    const pulse = lab >= 1 ? 0.12 + Math.sin(t * 3) * 0.06 : 0;
    faces.forEach((f, i) => {
      f.tag.material.opacity = lab;
      f.mat.emissiveIntensity = pulse * (i % 2 ? 1 : 0.7);
    });
    let text = `长方体：长 ${L0} 宽 ${W0} 高 ${H0}`;
    if (topP > 0) text = '沿棱剪开 → 展开成平面';
    if (lrP >= 1) text = '6 个面 = 3 组相同的面';
    if (P(0.88, 1) > 0) text = finalFormula;
    root.updateMatrixWorld(true);
    const dims = anchors.map((a) => ({ world: a.obj.getWorldPosition(wp).clone(), text: a.text }));
    const topY = Math.max(H * 1.35 * s, sink * 2 + 0.15);
    return { text, dims, dimOpacity: clamp(P(0.14, 0.24), 0, 1), top: topY };
  }

  return { root, update, span: Math.max(L + 2 * H, 4.2) + 0.6, height: 3.4 };
}

/**
 * BASE: math_geometry_net（几何割补 / 3D 立体展开图底座）
 * config: { mode: 'parallelogram_cut'|'box_unfold', base, height, offset, length, width, boxHeight, unit, color, formula }
 */
export async function createMathGeometryNetBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const cfg = config || {};
  const mode = cfg.mode === 'box_unfold' ? 'box_unfold' : 'parallelogram_cut';
  const labelColor = theme.isDark ? '#fefce8' : '#0f2a5c';
  const stage = mode === 'box_unfold' ? buildBoxNet(cfg, theme) : buildParallelogram(cfg, theme, labelColor);
  const holder = new THREE.Group();
  holder.add(stage.root);
  group.add(holder);
  const board = makeFloatingFormula('', theme.primary, theme.isDark);
  group.add(board);

  function update({ t, localT, duration, layout }) {
    const portrait = layout.isPortrait;
    const { scale } = frameMathStage(engine, layout, { span: stage.span, height: stage.height, t });
    holder.scale.setScalar(scale);
    holder.position.set(0, portrait ? 0.55 : (mode === 'box_unfold' ? 0.32 : 0.54), 0);
    if (mode === 'parallelogram_cut') stage.root.rotation.set(-0.18, Math.sin(t * 0.4) * 0.12, 0);
    const act = Math.max(1.8, duration - 1.2);
    const res = stage.update(localT, act, t);
    board.userData.setText(res.text);
    const long = res.text.length > 16 ? 1 + Math.min(0.45, (res.text.length - 16) * 0.025) : 1;
    const [bw, bh] = board.userData.baseScale;
    const pop = Math.max(0.001, easeOutBack(clamp(localT / 0.5, 0, 1), 1.4));
    const bs = (portrait ? 0.95 : 0.96) * long * clamp(scale + 0.1, 0.7, 1.05) * pop;
    board.scale.set(bw * bs, bh * bs, 1);
    board.position.set(0, holder.position.y + (res.top + (portrait ? 0.85 : 0.45)) * scale, 0.3);

    group.updateMatrixWorld(true);
    const floatLabels = [];
    if (res.bubbles) {
      res.bubbles.forEach((bb) => {
        const p = bb.local.clone().applyMatrix4(res.frame.matrixWorld);
        floatLabels.push({ pos: engine.projectToScreen(p), text: bb.text, color: bb.color || theme.primary, opacity: 1, scale: portrait ? 0.82 : 0.92, variant: 'bubble' });
      });
    }
    if (res.dims) {
      res.dims.forEach((d) => {
        floatLabels.push({ pos: engine.projectToScreen(d.world), text: d.text, color: theme.secondary, opacity: res.dimOpacity, scale: portrait ? 0.78 : 0.88 });
      });
    }
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
