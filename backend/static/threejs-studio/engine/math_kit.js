import * as THREE from 'three';
import { clamp, lerp, makeCanvasTexture, makeSoftParticleTexture } from './core.js';
import { clayMat, roundedBlock, shade } from './cartoon_kit.js';

/**
 * 小学数学动画解法公共 3D 教具零件库：数字积木、原木十格托盘、悬浮算式看板、发光抛物线轨迹，
 * 以及相机安全区落位与文字贴图工具。6 套数学底座共用，保证教具质感与画面构图统一。
 */

const FONT = '"PingFang SC", "Hiragino Sans GB", "Arial Rounded MT Bold", sans-serif';

/** 数学底座通用色板（积木 / 方块 / 分数片轮换用）。 */
export const MATH_COLORS = ['#3b82f6', '#f97316', '#10b981', '#ec4899', '#8b5cf6', '#facc15'];

/** 原木色系材质（托盘 / 天平底座 / 标尺板共用）。 */
export function woodMat(color = 0xd9a066, opts = {}) {
  return clayMat(color, { roughness: 0.62, clearcoat: 0.25, sheen: 0.15, ...opts });
}

/** 黄铜金属材质（天平立柱、支点等）。 */
export function brassMat(opts = {}) {
  return new THREE.MeshStandardMaterial({ color: 0xd4a537, metalness: 0.85, roughness: 0.28, ...opts });
}

/**
 * 绘制居中大字贴图（数字 / 字母 / 短算式）。
 * @param text 文字内容
 * @param opts { size, w, h, fg, bg, stroke, weight } bg 为空时透明底
 */
export function makeTextTexture(text, opts = {}) {
  const { size = 256, w = size, h = size, fg = '#ffffff', bg = '', stroke = 'rgba(15,23,42,0.28)', weight = 900 } = opts;
  return makeCanvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    if (bg) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(4, 4, w - 8, h - 8, Math.min(w, h) * 0.18);
      ctx.fill();
    }
    const str = String(text);
    const fit = Math.min(h * 0.72, (w * 0.86) / Math.max(1, str.length * 0.62));
    ctx.font = `${weight} ${fit}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (stroke) {
      ctx.lineWidth = fit * 0.08;
      ctx.strokeStyle = stroke;
      ctx.strokeText(str, w / 2, h / 2 + fit * 0.04);
    }
    ctx.fillStyle = fg;
    ctx.fillText(str, w / 2, h / 2 + fit * 0.04);
  });
}

/**
 * 圆角 3D 彩色数字积木：正面与顶面贴清晰大数字 / 字母。
 * @param label 显示文字（如 '1'、'x'、'10'），空串则不贴字
 * @param color 积木主色
 * @param size 边长（默认 0.5）
 * @param opts { height, depth, textColor, top: 是否顶面也贴字 }
 * @returns THREE.Group，userData: { mat, setGlow(v), size }
 */
export function makeNumberBlock(label, color, size = 0.5, opts = {}) {
  const { height = size, depth = size, textColor = '#ffffff', top = true } = opts;
  const g = new THREE.Group();
  const mat = clayMat(color, { emissive: new THREE.Color(color), emissiveIntensity: 0 });
  const body = roundedBlock(size, height, depth, Math.min(size, height) * 0.18, mat);
  g.add(body);
  if (label !== '' && label !== null && label !== undefined) {
    const tex = makeTextTexture(label, { fg: textColor });
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.86, height * 0.86), faceMat);
    front.position.z = depth / 2 + 0.004;
    g.add(front);
    if (top) {
      const up = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.8, depth * 0.8), faceMat);
      up.rotation.x = -Math.PI / 2;
      up.position.y = height / 2 + 0.004;
      g.add(up);
    }
  }
  g.userData = {
    mat,
    size,
    setGlow(v) {
      mat.emissiveIntensity = clamp(v, 0, 1) * 0.55;
    },
  };
  return g;
}

/**
 * 温润原木凹槽十格阵 / 底板：底板 + 外框 + 格间隔条 + 金色高亮外框。
 * @returns { group, slots: Vector3[]（行优先，每格顶面中心，局部坐标）, setGlow(v), width, depth }
 */
export function makeWoodTray(cols = 5, rows = 2, cellSize = 0.62) {
  const group = new THREE.Group();
  const w = cols * cellSize;
  const d = rows * cellSize;
  const wall = cellSize * 0.12;
  const baseH = 0.12;
  const mat = woodMat();
  const darkMat = woodMat(0xb7793f);
  const base = roundedBlock(w + wall * 2, baseH, d + wall * 2, 0.05, mat);
  base.position.y = baseH / 2;
  group.add(base);
  const rimH = 0.14;
  const rims = [
    [w + wall * 2, wall, 0, -(d + wall) / 2],
    [w + wall * 2, wall, 0, (d + wall) / 2],
  ];
  for (const [rw, rd, x, z] of rims) {
    const m = roundedBlock(rw, rimH, rd, 0.03, darkMat);
    m.position.set(x, baseH + rimH / 2, z);
    group.add(m);
  }
  for (let c = 0; c <= cols; c++) {
    const m = roundedBlock(c === 0 || c === cols ? wall : wall * 0.6, rimH * (c === 0 || c === cols ? 1 : 0.7), d, 0.02, darkMat);
    m.position.set(-w / 2 + c * cellSize, baseH + (rimH * (c === 0 || c === cols ? 1 : 0.7)) / 2, 0);
    group.add(m);
  }
  if (rows > 1) {
    for (let r = 1; r < rows; r++) {
      const m = roundedBlock(w, rimH * 0.7, wall * 0.6, 0.02, darkMat);
      m.position.set(0, baseH + (rimH * 0.7) / 2, -d / 2 + r * cellSize);
      group.add(m);
    }
  }
  // 金色高亮外框（凑满 10 / 完成时点亮）
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const gw = w / 2 + wall + 0.14;
  const gd = d / 2 + wall + 0.14;
  const t = 0.09;
  const outer = new THREE.Shape([new THREE.Vector2(-gw, -gd), new THREE.Vector2(gw, -gd), new THREE.Vector2(gw, gd), new THREE.Vector2(-gw, gd)]);
  outer.holes.push(new THREE.Path([new THREE.Vector2(-gw + t, -gd + t), new THREE.Vector2(-gw + t, gd - t), new THREE.Vector2(gw - t, gd - t), new THREE.Vector2(gw - t, -gd + t)]));
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(outer), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.02;
  group.add(glow);
  const slots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slots.push(new THREE.Vector3(-w / 2 + (c + 0.5) * cellSize, baseH, -d / 2 + (r + 0.5) * cellSize));
    }
  }
  return {
    group,
    slots,
    width: w + wall * 2,
    depth: d + wall * 2,
    setGlow(v) {
      glowMat.opacity = clamp(v, 0, 1);
    },
  };
}

/** 绘制算式看板（白 / 深色圆角卡 + 彩色描边 + 大号算式）。 */
function drawFormulaBoard(ctx, w, h, text, accent, isDark) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = isDark ? 'rgba(10,32,24,0.92)' : 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, h * 0.28);
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = accent;
  ctx.stroke();
  const str = String(text);
  let fit = Math.min(h * 0.54, (w * 0.86) / Math.max(1, str.length * 0.62));
  ctx.font = `900 ${fit}px ${FONT}`;
  while (ctx.measureText(str).width > w - 84 && fit > 26) {
    fit -= 3;
    ctx.font = `900 ${fit}px ${FONT}`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isDark ? '#fefce8' : '#0f2a5c';
  ctx.fillText(str, w / 2, h / 2 + fit * 0.05);
}

/**
 * 3D 悬浮算式看板 Sprite（始终朝向镜头）。
 * @param text 算式文字，如 '8 + 5 = 13'
 * @param accent 描边主色
 * @param isDark 深色主题时用深底浅字
 * @returns THREE.Sprite，userData: { setText(text), baseScale: [w, h] }；高度默认 0.62 世界单位
 */
export function makeFloatingFormula(text, accent = '#2563eb', isDark = false) {
  const W = 1024;
  const H = 220;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  sprite.renderOrder = 20;
  let current = null;
  const baseScale = [0.62 * (W / H), 0.62];
  sprite.scale.set(baseScale[0], baseScale[1], 1);
  sprite.userData = {
    baseScale,
    setText(next) {
      if (next === current) return;
      current = next;
      drawFormulaBoard(ctx, W, H, next, accent, isDark);
      tex.needsUpdate = true;
    },
  };
  sprite.userData.setText(text);
  return sprite;
}

/** 两点之间的抛物线插值（t ∈ [0,1]，峰值高度 arcHeight，写入 out）。 */
export function arcPoint(from, to, arcHeight, t, out = new THREE.Vector3()) {
  out.lerpVectors(from, to, t);
  out.y += Math.sin(Math.PI * clamp(t)) * arcHeight;
  return out;
}

/**
 * 发光 3D 抛物线点阵轨迹：展示积木搬运 / 割补移动路线。
 * @returns { group, setProgress(p, opacity), getPoint(t) } p 为已点亮比例
 */
export function makeArcTrail(fromVec3, toVec3, arcHeight = 1, color = '#fbbf24') {
  const group = new THREE.Group();
  const count = 22;
  const tex = makeSoftParticleTexture(64);
  const dots = [];
  for (let i = 0; i < count; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    const t = i / (count - 1);
    arcPoint(fromVec3, toVec3, arcHeight, t, s.position);
    s.scale.setScalar(i % 2 ? 0.12 : 0.18);
    group.add(s);
    dots.push({ s, t });
  }
  return {
    group,
    getPoint: (t, out) => arcPoint(fromVec3, toVec3, arcHeight, t, out),
    setProgress(p, opacity = 1) {
      for (const d of dots) {
        const on = clamp((p - d.t) * 8 + 1, 0, 1);
        d.s.material.opacity = on * opacity * 0.9;
      }
    },
  };
}

/** 单行虚线（标尺对齐线 / 高线 / 切线），返回 THREE.Line，需 computeLineDistances。 */
export function makeDashLine(from, to, color = '#94a3b8', dash = 0.12) {
  const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
  const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color, dashSize: dash, gapSize: dash * 0.7, transparent: true, opacity: 0.9, depthWrite: false }));
  line.computeLineDistances();
  return line;
}

/** 平面文字标签（贴在 3D 物体上的长宽高 / 份数标注），返回 Mesh；widthWorld 为世界宽度。 */
export function makeTextPlane(text, color = '#0f2a5c', widthWorld = 0.9, aspect = 2.4) {
  const tex = makeTextTexture(text, { w: 384, h: Math.round(384 / aspect), fg: color, stroke: '' });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(widthWorld, widthWorld / aspect),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })
  );
  m.renderOrder = 10;
  return m;
}

/**
 * 数学底座统一相机安全区落位：主体落在画面中下部，避开顶部标题 / KPI 卡与底部字幕。
 * @param engine StudioEngine
 * @param layout 画幅布局
 * @param opts { span: 主体横向宽度, height: 主体高度, sway, t }
 * @returns { scale } 竖屏主体缩放系数（供底座 root 使用）
 */
export function frameMathStage(engine, layout, { span = 7, height = 3, t = 0, sway = 0.25 } = {}) {
  const portrait = layout.isPortrait;
  const sx = Math.sin(t * 0.3) * sway;
  if (portrait) {
    const scale = clamp(5.2 / span, 0.5, 1);
    const dist = 11.2 + height * scale * 0.35;
    engine.camera.position.set(sx, 4.6, dist);
    engine.camera.lookAt(0, 2.15 + height * scale * 0.1, 0);
    return { scale };
  }
  // 横屏：视线略低于主体中心，让落地物件抬离底部字幕区（地面约在画面 70% 高度处）
  const scale = clamp(8.6 / span, 0.55, 0.95);
  engine.camera.position.set(sx, 4.2, 9.6 + height * 0.25);
  engine.camera.lookAt(0, 1.35 + height * scale * 0.12, 0);
  return { scale };
}

/** 线性进度：在 [start, start+dur] 内 0→1。 */
export function seg(localT, start, dur) {
  return clamp((localT - start) / Math.max(1e-3, dur), 0, 1);
}

/** 平滑插值两个数（供颜色/尺度过渡）。 */
export const mix = lerp;

export { shade };
