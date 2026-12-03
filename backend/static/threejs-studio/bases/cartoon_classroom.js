import * as THREE from 'three';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from '../engine/core.js';
import {
  calloutPlacement,
  clayMat,
  makeBadgeTexture,
  makeFloatingStars,
  roundedBlock,
  shade,
} from '../engine/cartoon_kit.js';

const BOARD_W = 5.9;
const BOARD_H = 3.32;
const BOARD_Y = 3.75;
const TEX_W = 1024;
const TEX_H = 576;
const CUBE = 0.44;
const CHECK_COLORS = ['#fde047', '#86efac', '#7dd3fc', '#f9a8d4'];
const DEFAULT_POINTS = ['多数感冒由病毒引起', '抗生素只对细菌有效', '乱吃会养出耐药菌', '多喝水 早睡觉'];
const DEFAULT_BLOCKS = [
  { title: '病毒为主', metric: '90%', desc: '普通感冒多是病毒感染', color: '#0ea5e9' },
  { title: '抗生素无效', metric: '0 作用', desc: '抗生素杀不了病毒', color: '#f97316' },
  { title: '耐药风险', metric: '↑', desc: '滥用会让细菌更难对付', color: '#ec4899' },
  { title: '休息自愈', metric: '7 天', desc: '多数一周左右自然好转', color: '#10b981' },
];

/** 弹跳落地缓动（积木落下的小回弹）。 */
function easeOutBounce(x) {
  const t = clamp(x);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t - 1.5 / d1) * (t - 1.5 / d1) + 0.75;
  if (t < 2.5 / d1) return n1 * (t - 2.25 / d1) * (t - 2.25 / d1) + 0.9375;
  return n1 * (t - 2.625 / d1) * (t - 2.625 / d1) + 0.984375;
}

/** 绘制粉笔风黑板：标题 + 波浪下划线 + 要点逐条出现与打勾进度；返回每行文字末端像素坐标。 */
function drawBoard(ctx, w, h, title, points, states, accent) {
  ctx.fillStyle = '#2f5d50';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 12345.678) % 1;
    ctx.fillStyle = `rgba(255,255,255,${0.025 + (i % 5) * 0.008})`;
    ctx.beginPath();
    ctx.ellipse(Math.abs(x) * w, Math.abs(y) * h, 26 + (i % 7) * 9, 8 + (i % 4) * 3, i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fefce8';
  ctx.font = '900 62px "PingFang SC", "Hiragino Sans GB", sans-serif';
  ctx.fillText(title, 78, 78);
  const titleW = ctx.measureText(title).width;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 0; x <= titleW; x += 6) {
    const y = 122 + Math.sin(x / 18) * 4;
    if (x === 0) ctx.moveTo(78 + x, y);
    else ctx.lineTo(78 + x, y);
  }
  ctx.stroke();

  const ends = [];
  points.forEach((text, i) => {
    const y = 196 + i * 92;
    const { reveal, check } = states[i];
    ctx.globalAlpha = reveal;
    ctx.strokeStyle = 'rgba(254,252,232,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(70, y - 26, 52, 52, 12);
    ctx.stroke();
    ctx.fillStyle = '#fefce8';
    ctx.font = '700 44px "PingFang SC", "Hiragino Sans GB", sans-serif';
    ctx.fillText(text, 150, y + 2);
    ends.push({ x: 150 + ctx.measureText(text).width, y });
    if (check > 0) {
      ctx.strokeStyle = CHECK_COLORS[i % CHECK_COLORS.length];
      ctx.lineWidth = 10;
      ctx.beginPath();
      const p1 = clamp(check / 0.4, 0, 1);
      const p2 = clamp((check - 0.4) / 0.6, 0, 1);
      ctx.moveTo(78, y);
      ctx.lineTo(lerp(78, 94, p1), lerp(y, y + 16, p1));
      if (p2 > 0) ctx.lineTo(lerp(94, 130, p2), lerp(y + 16, y - 30, p2));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
  return ends;
}

/** 卡通大铅笔（沿 +Y 构建，笔尖在原点）。 */
function buildPencil(theme) {
  const g = new THREE.Group();
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 20), clayMat(0x334155));
  tip.rotation.x = Math.PI;
  tip.position.y = 0.08;
  const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.06, 0.36, 24), clayMat(0xf5d0a9));
  wood.position.y = 0.34;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.5, 12), clayMat(theme.secondary || '#facc15', { roughness: 0.38 }));
  body.position.y = 1.27;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 24), clayMat(0xcbd5e1, { metalness: 0.5, roughness: 0.3 }));
  band.position.y = 2.1;
  const eraser = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.12, 8, 20), clayMat(0xf9a8d4));
  eraser.position.y = 2.3;
  [tip, wood, body, band, eraser].forEach((m) => g.add(shade(m, true, false)));
  return g;
}

/**
 * BASE 10: cartoon_classroom（卡通积木小课堂底座）
 * config: { boardTitle, points: [string] (3~4), blocks: [{ title, metric, desc, color }] (3~4) }
 */
export async function createCartoonClassroomBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const title = String(config.boardTitle || '今日小课堂').slice(0, 12);
  const points = (config.points || DEFAULT_POINTS).slice(0, 4).map((p) => String(p).slice(0, 14));
  const blocks = (config.blocks || DEFAULT_BLOCKS).slice(0, 4);

  // 竖屏：黑板在上、积木柱在前下方；横屏：黑板居左、积木柱在右前方（避免黑板顶到顶部标题栏）
  const root = new THREE.Group();
  group.add(root);
  const boardGroup = new THREE.Group();
  const blocksGroup = new THREE.Group();
  root.add(boardGroup, blocksGroup);

  // ---------- 原木边框黑板 + 粉笔槽 + 支架 ----------
  const woodMat = clayMat(0xc98b52, { roughness: 0.55 });
  const frame = roundedBlock(BOARD_W + 0.42, BOARD_H + 0.42, 0.26, 0.16, woodMat);
  frame.position.set(0, BOARD_Y, -0.02);
  boardGroup.add(frame);
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d');
  const boardTex = new THREE.CanvasTexture(canvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.anisotropy = 8;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BOARD_W, BOARD_H), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.92 }));
  board.position.set(0, BOARD_Y, 0.12);
  boardGroup.add(board);
  const tray = roundedBlock(BOARD_W * 0.8, 0.1, 0.32, 0.04, woodMat);
  tray.position.set(0, BOARD_Y - BOARD_H / 2 - 0.2, 0.22);
  boardGroup.add(tray);
  ['#ffffff', '#fde047', '#f9a8d4', '#7dd3fc'].forEach((c, i) => {
    const chalk = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 6, 12), clayMat(c)));
    chalk.rotation.z = Math.PI / 2;
    chalk.position.set(-1.6 + i * 0.42, BOARD_Y - BOARD_H / 2 - 0.1, 0.24);
    boardGroup.add(chalk);
  });
  [-1, 1].forEach((sx) => {
    // 支架向下多延伸，横屏黑板整体下沉时腿部仍落在地面以下
    const legLen = BOARD_Y - BOARD_H / 2 + 0.8;
    const leg = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, legLen, 8, 16), woodMat));
    leg.position.set(sx * (BOARD_W / 2 - 0.3), BOARD_Y - BOARD_H / 2 - legLen / 2, -0.1);
    boardGroup.add(leg);
  });

  // ---------- 编号积木柱：第 i 根柱子由 i+1 块圆角积木堆叠 ----------
  const n = blocks.length;
  const columns = blocks.map((b, i) => {
    const col = b.color || [theme.primary, theme.secondary, theme.accent][i % 3];
    const x = n === 1 ? 0 : lerp(-2.1, 2.1, i / (n - 1));
    const cubes = [];
    for (let j = 0; j <= i; j++) {
      const tint = new THREE.Color(col).lerp(new THREE.Color('#ffffff'), j % 2 ? 0.28 : 0);
      const cube = roundedBlock(CUBE, CUBE, CUBE, 0.1, clayMat(tint));
      cube.position.set(x, CUBE / 2 + j * CUBE, 1.75);
      blocksGroup.add(cube);
      cubes.push({ mesh: cube, targetY: CUBE / 2 + j * CUBE });
    }
    const badge = new THREE.Mesh(
      new THREE.CircleGeometry(0.17, 32),
      new THREE.MeshStandardMaterial({ map: makeBadgeTexture(i + 1, col), transparent: true, roughness: 0.5 })
    );
    badge.position.set(x, CUBE / 2 + i * CUBE, 1.75 + CUBE / 2 + 0.006);
    blocksGroup.add(badge);
    return { cfg: b, col, x, cubes, badge, topY: (i + 1) * CUBE };
  });

  const pencil = buildPencil(theme);
  boardGroup.add(pencil);
  const stars = makeFloatingStars(16, [theme.primary, theme.secondary, theme.accent, '#facc15'], [10, 4.6, 2.4], 1.2);
  root.add(stars.group);

  let lastKey = '';
  let lineEnds = [];

  /** 把黑板贴图像素坐标换算为 boardGroup 局部坐标。 */
  const boardToLocal = (px, py) => new THREE.Vector3((px / TEX_W - 0.5) * BOARD_W, BOARD_Y + (0.5 - py / TEX_H) * BOARD_H, 0.12);

  function update({ t, localT, duration, audio, layout }) {
    const portrait = layout.isPortrait;
    const sway = Math.sin(t * 0.3) * 0.35;
    if (portrait) {
      root.position.set(0, 0.35, 0);
      root.scale.setScalar(0.82);
      boardGroup.position.set(0, 0, 0);
      boardGroup.scale.setScalar(1);
      blocksGroup.position.set(0, 0, 0);
      blocksGroup.scale.setScalar(1);
      engine.camera.position.set(sway, 3.4, 12.2);
      engine.camera.lookAt(0, 2.75, 0);
    } else {
      root.position.set(0, 0, 0);
      root.scale.setScalar(1);
      boardGroup.position.set(-0.55, -0.72, 0);
      boardGroup.scale.setScalar(0.84);
      blocksGroup.position.set(3.25, 0.2, -0.35);
      blocksGroup.scale.setScalar(0.72);
      engine.camera.position.set(sway, 3.05, 10.8);
      engine.camera.lookAt(0.35, 2.4, 0);
    }

    // 要点逐条出现 + 打勾；积木柱与要点同步按序弹跳落下
    const span = Math.max(1.2, duration * 0.62);
    const stepDur = span / Math.max(1, Math.max(points.length, n));
    const states = points.map((_, i) => {
      const s = 0.55 + i * stepDur;
      return { reveal: easeOutCubic(clamp((localT - s) / 0.35, 0, 1)), check: clamp((localT - s - 0.35) / 0.4, 0, 1) };
    });
    const key = states.map((s) => `${s.reveal.toFixed(2)}:${s.check.toFixed(2)}`).join('|');
    if (key !== lastKey) {
      lastKey = key;
      lineEnds = drawBoard(ctx, TEX_W, TEX_H, title, points, states, theme.secondary);
      boardTex.needsUpdate = true;
    }

    let activeCol = -1;
    columns.forEach((c, i) => {
      const start = 0.7 + i * stepDur;
      c.cubes.forEach((cube, j) => {
        const p = clamp((localT - start - j * 0.12) / 0.55, 0, 1);
        cube.mesh.visible = p > 0;
        cube.mesh.position.y = cube.targetY + (1 - easeOutBounce(p)) * 2.4;
        const squash = p > 0.3 && p < 0.55 ? 1 - Math.sin(((p - 0.3) / 0.25) * Math.PI) * 0.12 : 1;
        cube.mesh.scale.set(1 + (1 - squash) * 0.6, squash, 1 + (1 - squash) * 0.6);
      });
      const done = clamp((localT - start - c.cubes.length * 0.12 - 0.3) / 0.4, 0, 1);
      c.badge.scale.setScalar(Math.max(0.001, done));
      c.badge.position.y = c.cubes[c.cubes.length - 1].mesh.position.y;
      if (done > 0) activeCol = i;
      if (done >= 1) c.cubes[c.cubes.length - 1].mesh.rotation.y = Math.sin(t * 2 + i) * 0.06;
    });

    // 铅笔笔尖滑向当前书写行的末端，轻轻点按
    const curLine = clamp(states.reduce((acc, s, i) => (s.reveal > 0 ? i : acc), 0), 0, Math.max(0, lineEnds.length - 1));
    const prevLine = Math.max(0, curLine - 1);
    const lineStart = 0.55 + curLine * stepDur;
    const glide = easeInOutCubic(clamp((localT - lineStart) / 0.5, 0, 1));
    const endA = lineEnds[prevLine] || { x: 600, y: 196 };
    const endB = lineEnds[curLine] || endA;
    const tipPos = boardToLocal(lerp(endA.x, endB.x, glide) + 28, lerp(endA.y, endB.y, glide) + 12);
    pencil.position.set(tipPos.x, tipPos.y, 0.32 + Math.abs(Math.sin(t * 7)) * 0.08);
    pencil.rotation.set(-0.35, 0, -2.5 + Math.sin(t * 2.4) * 0.08);
    pencil.scale.setScalar(portrait ? 1.1 : 1);
    stars.update(t + audio.beatEnergy * 0.2);

    root.updateMatrixWorld(true);
    const floatLabels = columns
      .map((c) => {
        const shown = c.badge.scale.x > 0.5;
        if (!shown) return null;
        const p = new THREE.Vector3(c.x, c.topY + 0.12, 1.75).applyMatrix4(blocksGroup.matrixWorld);
        return { pos: engine.projectToScreen(p), sub: c.cfg.title, text: c.cfg.metric || '', color: c.col, opacity: 1, scale: portrait ? 0.82 : 0.9, variant: 'tracer' };
      })
      .filter(Boolean);
    const callouts = [];
    const ac = columns[activeCol];
    if (ac && !portrait && ac.cfg.desc) {
      const anchor = new THREE.Vector3(ac.x, ac.topY + 0.6, 1.75).applyMatrix4(blocksGroup.matrixWorld);
      callouts.push({
        anchor: engine.projectToScreen(anchor),
        ...calloutPlacement(layout, 250, { portrait: 0.7, landscape: 0.24 }),
        title: `${activeCol + 1}. ${ac.cfg.title}`,
        value: ac.cfg.metric,
        desc: ac.cfg.desc,
        color: ac.col,
        active: true,
        opacity: clamp(ac.badge.scale.x, 0, 1),
      });
    }
    return { callouts, floatLabels };
  }

  return { group, update };
}
