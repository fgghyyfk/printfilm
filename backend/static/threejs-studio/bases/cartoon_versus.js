import * as THREE from 'three';
import { clamp, easeOutCubic, lerp } from '../engine/core.js';
import {
  clayMat,
  makeBadgeTexture,
  makeFloatingStars,
  makeStarGeometry,
  popIn,
  roundedBlock,
  shade,
} from '../engine/cartoon_kit.js';

const PIVOT_Y = 1.95;
const ARM = 2.7;
const DEFAULT_CONTENDERS = [
  { name: '白粥咸菜', tag: '快消化', score: 32, unit: '分', color: '#f59e0b' },
  { name: '鸡蛋全麦', tag: '更扛饿', score: 86, unit: '分', color: '#ec4899', winner: true },
];

/** 落地回弹缓动。 */
function bounce(x) {
  const t = clamp(x);
  if (t < 0.6) return (t / 0.6) * (t / 0.6);
  const k = (t - 0.6) / 0.4;
  return 1 - Math.sin(k * Math.PI) * 0.12 * (1 - k);
}

/** 绘制漂浮分数牌贴图。 */
function drawScoreCard(ctx, w, h, c, score, isWinner) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, 44);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = c.color;
  ctx.stroke();
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.roundRect(30, 28, w - 60, 78, 39);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px "PingFang SC", "Hiragino Sans GB", sans-serif';
  ctx.fillText(`${isWinner ? '★ ' : ''}${c.name}`, w / 2, 68);
  const numFont = '900 112px "DIN Alternate", "Arial Rounded MT Bold", sans-serif';
  const unitFont = '800 40px "PingFang SC", sans-serif';
  const unit = c.unit || '分';
  ctx.font = numFont;
  const numW = ctx.measureText(String(score)).width;
  ctx.font = unitFont;
  const unitW = ctx.measureText(unit).width;
  const x0 = w / 2 - (numW + 10 + unitW) / 2;
  ctx.textAlign = 'left';
  ctx.font = numFont;
  ctx.fillStyle = '#1f2937';
  ctx.fillText(String(score), x0, 196);
  ctx.font = unitFont;
  ctx.fillStyle = c.color;
  ctx.fillText(unit, x0 + numW + 10, 214);
  ctx.textAlign = 'center';
  if (c.tag) {
    ctx.font = '700 32px "PingFang SC", sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(c.tag, w / 2, 282);
  }
}

/** 筹码几何：coin 金币 / star 星星 / block 圆角积木。 */
function chipGeometry(style) {
  if (style === 'star') {
    const g = makeStarGeometry(0.34, 0.16, 0.08);
    g.rotateX(-Math.PI / 2);
    return { geo: g, h: 0.2 };
  }
  if (style === 'block') {
    return { geo: null, h: 0.32 };
  }
  return { geo: new THREE.CylinderGeometry(0.32, 0.32, 0.11, 36), h: 0.13 };
}

/**
 * BASE 12: cartoon_versus（卡通趣味天平 PK 底座）
 * config: { chipStyle: 'coin'|'star'|'block', contenders: [{ name, tag, score, unit, color, winner }] (2) }
 */
export async function createCartoonVersusBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const cs = (config.contenders || DEFAULT_CONTENDERS).slice(0, 2);
  while (cs.length < 2) cs.push(DEFAULT_CONTENDERS[cs.length]);
  const winIdx = cs.findIndex((c) => c.winner) >= 0 ? cs.findIndex((c) => c.winner) : (Number(cs[1].score) > Number(cs[0].score) ? 1 : 0);
  const style = ['coin', 'star', 'block'].includes(config.chipStyle) ? config.chipStyle : 'coin';
  const root = new THREE.Group();
  group.add(root);

  // ---------- 粘土支座 + 支点 ----------
  const baseMat = clayMat(theme.primary, { roughness: 0.42 });
  const plinth = shade(new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.3, 48), clayMat('#ffffff')));
  plinth.position.y = 0.15;
  const plinthRim = shade(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 14, 48), baseMat));
  plinthRim.rotation.x = Math.PI / 2;
  plinthRim.position.y = 0.3;
  const post = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.55, 1.6, 36), baseMat));
  post.position.y = 1.08;
  const pivot = shade(new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), clayMat(theme.secondary)));
  pivot.position.y = PIVOT_Y;
  const vs = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: makeBadgeTexture('VS', theme.secondary), transparent: true }));
  vs.position.set(0, 0.95, 0.5);
  root.add(plinth, plinthRim, post, pivot, vs);

  // ---------- 横梁 + 两侧托盘（托盘保持水平） ----------
  const beam = new THREE.Group();
  beam.position.y = PIVOT_Y;
  root.add(beam);
  beam.add(roundedBlock(ARM * 2 + 0.6, 0.22, 0.46, 0.1, clayMat('#fde68a', { roughness: 0.4 })));
  const chip = chipGeometry(style);
  const pans = cs.map((c, side) => {
    const col = c.color || (side === 0 ? theme.secondary : theme.primary);
    const sx = side === 0 ? -1 : 1;
    const holder = new THREE.Group();
    holder.position.set(sx * ARM, 0, 0);
    beam.add(holder);
    const pan = new THREE.Group();
    holder.add(pan);
    const stem = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.3, 6, 12), clayMat('#ffffff')));
    stem.position.y = 0.25;
    const tray = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.16, 48), clayMat(col)));
    tray.position.y = 0.48;
    const rim = shade(new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.08, 14, 48), clayMat(new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.4))));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.56;
    pan.add(stem, tray, rim);
    const n = clamp(Math.round(Number(c.score || 0) / 10), 2, 10);
    const chipMat = style === 'coin' ? clayMat('#fbbf24', { metalness: 0.35, roughness: 0.3, clearcoat: 1 }) : clayMat(col);
    const chips = [];
    for (let j = 0; j < n; j++) {
      const m = style === 'block'
        ? roundedBlock(0.5, 0.3, 0.5, 0.09, clayMat(new THREE.Color(col).lerp(new THREE.Color('#ffffff'), j % 2 ? 0.35 : 0)))
        : shade(new THREE.Mesh(chip.geo, chipMat));
      const jitter = Math.sin(j * 2.7 + side) * 0.08;
      m.userData = { x: jitter, z: Math.cos(j * 1.9) * 0.06, y: 0.62 + chip.h / 2 + j * chip.h };
      m.visible = false;
      pan.add(m);
      chips.push(m);
    }
    // 漂浮 3D 分数牌
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.19), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    root.add(card);
    const backing = roundedBlock(1.96, 1.24, 0.1, 0.12, clayMat(col));
    root.add(backing);
    return { cfg: c, col, side, holder, pan, chips, card, backing, tex, ctx: canvas.getContext('2d'), lastScore: -1 };
  });

  // 胜出金色卡通五角星 + 爆开小星星
  const bigStar = shade(new THREE.Mesh(makeStarGeometry(0.62, 0.3, 0.2), clayMat('#facc15', { emissive: new THREE.Color('#f59e0b'), emissiveIntensity: 0.45, metalness: 0.2, roughness: 0.25, clearcoat: 1 })));
  root.add(bigStar);
  const burstGeo = makeStarGeometry(0.16, 0.08, 0.05);
  const burst = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(burstGeo, clayMat(i % 2 ? '#facc15' : theme.primary, { emissive: new THREE.Color('#fde047'), emissiveIntensity: 0.3, transparent: true }));
    root.add(m);
    return m;
  });
  const stars = makeFloatingStars(12, [theme.primary, theme.secondary, theme.accent, '#facc15'], [11, 4.5, 2.6], 1.4);
  root.add(stars.group);

  function update({ t, localT, duration, audio, layout }) {
    const portrait = layout.isPortrait;
    root.scale.setScalar(portrait ? 0.7 : 0.85);
    root.position.set(0, portrait ? 0.4 : 0, 0);
    const sway = Math.sin(t * 0.35) * 0.4;
    if (portrait) {
      engine.camera.position.set(sway, 3.3, 11.6);
      engine.camera.lookAt(0, 2.45, 0);
    } else {
      engine.camera.position.set(sway, 3.6, 10.2);
      engine.camera.lookAt(0, 2.9, 0);
    }

    // 两侧筹码交替落下；每块落定给天平一个阻尼晃动冲量
    const dropWin = Math.max(1.6, duration * 0.5);
    const maxN = Math.max(pans[0].chips.length, pans[1].chips.length);
    const interval = dropWin / maxN;
    let weight = 0;
    let wobble = 0;
    const landed = [0, 0];
    pans.forEach((p) => {
      p.chips.forEach((m, j) => {
        const start = 0.6 + j * interval + p.side * interval * 0.5;
        const k = clamp((localT - start) / 0.45, 0, 1);
        m.visible = k > 0;
        const ud = m.userData;
        m.position.set(ud.x, ud.y + (1 - bounce(k)) * 3.2, ud.z);
        m.rotation.y = (1 - k) * 4 + j * 0.4;
        if (k >= 1) {
          landed[p.side] += 1;
          weight += p.side === 0 ? -1 : 1;
          const dt = localT - start - 0.45;
          wobble += Math.exp(-3.2 * dt) * Math.sin(dt * 9) * 0.035 * (p.side === 0 ? -1 : 1);
        } else if (k > 0.6) {
          weight += (p.side === 0 ? -1 : 1) * ((k - 0.6) / 0.4);
        }
      });
    });
    const tilt = clamp(-weight * 0.045, -0.3, 0.3) - wobble;
    beam.rotation.z = tilt;
    pans.forEach((p) => { p.pan.rotation.z = -tilt; });

    root.updateMatrixWorld(true);
    const doneAt = 0.6 + dropWin + interval * 0.5 + 0.5;
    const allDone = localT > doneAt;
    pans.forEach((p) => {
      const total = p.chips.length;
      const score = Math.round(Number(p.cfg.score || 0) * (total ? landed[p.side] / total : 1));
      const isWin = allDone && p.side === winIdx;
      const key = score + (isWin ? 1000 : 0);
      if (key !== p.lastScore) {
        p.lastScore = key;
        drawScoreCard(p.ctx, 512, 320, p.cfg, score, isWin);
        p.tex.needsUpdate = true;
      }
      const panWorld = new THREE.Vector3().setFromMatrixPosition(p.holder.matrixWorld);
      root.worldToLocal(panWorld);
      const pop = popIn(localT, 0.25 + p.side * 0.15, 0.6);
      const y = panWorld.y + 2.55 + Math.sin(t * 1.8 + p.side * 1.5) * 0.08;
      p.card.position.set(panWorld.x, y, 0.06);
      p.backing.position.set(panWorld.x, y, 0);
      p.card.rotation.z = p.backing.rotation.z = Math.sin(t * 1.4 + p.side) * 0.04;
      const s = pop * (isWin ? 1.08 + Math.sin(t * 5) * 0.03 : 1);
      p.card.scale.setScalar(s);
      p.backing.scale.setScalar(s);
    });

    const winPan = pans[winIdx];
    const wp = new THREE.Vector3().setFromMatrixPosition(winPan.holder.matrixWorld);
    root.worldToLocal(wp);
    const starP = popIn(localT, doneAt, 0.6, 2.2);
    bigStar.visible = localT > doneAt;
    bigStar.scale.setScalar(starP);
    bigStar.position.set(wp.x, wp.y + 4.15 + Math.sin(t * 3) * 0.08, 0.3);
    bigStar.rotation.set(0, t * 2.2, Math.sin(t * 4) * 0.1);
    const bp = easeOutCubic(clamp((localT - doneAt) / 1.1, 0, 1));
    burst.forEach((m, i) => {
      const a = (i / burst.length) * Math.PI * 2;
      m.visible = localT > doneAt && bp < 1;
      m.position.set(wp.x + Math.cos(a) * bp * 1.8, wp.y + 4.15 + Math.sin(a) * bp * 1.5, 0.4);
      m.rotation.z = t * 4 + i;
      m.material.opacity = 1 - bp;
    });
    stars.update(t + audio.beatEnergy * 0.2);

    const floatLabels = [];
    if (allDone) {
      // 气泡放在金星朝画面中心一侧，避免顶到标题栏或出画
      const p = new THREE.Vector3(wp.x + (wp.x > 0 ? -1.45 : 1.45), wp.y + 4.3, 0.3).applyMatrix4(root.matrixWorld);
      floatLabels.push({ pos: engine.projectToScreen(p), text: `${winPan.cfg.name} 胜出！`, color: winPan.col, opacity: clamp((localT - doneAt) / 0.3, 0, 1), scale: lerp(0.8, 1, starP > 1 ? 1 : starP), variant: 'bubble' });
    }
    return { callouts: [], floatLabels };
  }

  return { group, update };
}
