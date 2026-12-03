import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  makeCanvasTexture,
} from '../engine/core.js';
import { createMascot } from '../engine/mascot.js';

function makeContenderCardTexture(c, theme) {
  return makeCanvasTexture(512, 640, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.94)');
    grad.addColorStop(1, 'rgba(10, 15, 32, 0.98)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 34);
    ctx.fill();

    // Neon border
    ctx.strokeStyle = c.color || theme.primary;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Top tag pill
    ctx.fillStyle = c.color || theme.primary;
    ctx.beginPath();
    ctx.roundRect(42, 42, w - 84, 58, 29);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.font = '900 30px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(c.tag || 'PK CONTENDER', w / 2, 71);

    // Contender name
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px "PingFang SC", sans-serif';
    ctx.fillText(c.name || 'Model A', w / 2, 168);

    // Big metric preview
    ctx.fillStyle = c.color || theme.primary;
    ctx.font = '900 84px "DIN Alternate", "Helvetica Neue", sans-serif';
    ctx.fillText(`${c.score}${c.unit || ''}`, w / 2, 274);

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 338);
    ctx.lineTo(w - 46, 338);
    ctx.stroke();

    // Bullet perks
    const perks = c.perks || [];
    ctx.textAlign = 'left';
    ctx.font = '600 30px "PingFang SC", sans-serif';
    perks.slice(0, 3).forEach((pk, idx) => {
      const y = 398 + idx * 72;
      ctx.fillStyle = c.color || theme.primary;
      ctx.beginPath();
      ctx.arc(62, y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(String(pk), 88, y + 2);
    });
  });
}

/**
 * BASE 2: stage_pk (数据 PK / 唱跳吐槽舞台底座)
 * Supports:
 * - contenders: [{ name, tag, score, unit, color, winner, perks: [] }] (2 or 3 items)
 * - interstitials: [{ start, end, kicker, bigText, subText, bg, accent }] (念白骤停/副歌爆梗卡)
 * - mascot: { enabled, style }
 */
export async function createStagePKBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const contenders = config.contenders || [
    {
      name: '传统方案',
      tag: 'OLD WAY',
      score: 42,
      unit: '分',
      color: '#ff2e63',
      perks: ['速度慢 耗时久', '费用高 易翻车', '维护成本拉满'],
    },
    {
      name: '新架构底座',
      tag: 'NEW KING',
      score: 96,
      unit: '分',
      color: '#00f5d4',
      winner: true,
      perks: ['60fps 丝滑直出', '一套 JSON 复用', '文字 100% 锐利'],
    },
  ];
  const maxScore = config.maxScore || Math.max(...contenders.map((c) => c.score), 100) * 1.08;

  const arena = new THREE.Group();
  group.add(arena);

  // 3D Back-Arc 32-band FFT Equalizer Ring behind stage (open front so it NEVER blocks mascot or contenders)
  const eqBars = [];
  const eqCount = 32;
  const eqRadius = 3.85;
  for (let i = 0; i < eqCount; i++) {
    // Span from -20° through back (-Z, -90°) to -160° (leaves front camera view completely clear)
    const angle = lerp(-Math.PI * 0.08, -Math.PI * 0.92, i / (eqCount - 1));
    const col = i % 2 === 0 ? theme.primary : theme.secondary;
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 0.78,
      roughness: 0.2,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.22), mat);
    m.position.set(Math.cos(angle) * eqRadius, 0.08, Math.sin(angle) * eqRadius - 0.35);
    m.rotation.y = -angle;
    arena.add(m);
    eqBars.push(m);
  }

  // Contender Towers + Floating Holographic Cards
  const n = contenders.length;
  const spread = n === 2 ? 3.2 : 4.4;
  const towers = [];

  contenders.forEach((c, i) => {
    const x = n === 1 ? 0 : lerp(-spread / 2, spread / 2, i / (n - 1));
    const col = c.color || (i === 0 ? theme.primary : theme.secondary);
    const colGroup = new THREE.Group();
    colGroup.position.set(x, 0, 0);

    // Illuminated plinth base
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 1.02, 0.24, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.25,
        metalness: 0.5,
        clearcoat: 0.8,
      })
    );
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    colGroup.add(plinth);

    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.035, 12, 48),
      new THREE.MeshBasicMaterial({ color: col })
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.24;
    colGroup.add(plinthRing);

    // Rising glowing energy tower (compact height so floating spec card above is 100% unobstructed)
    const targetH = Math.max(0.35, (c.score / maxScore) * 2.05);
    const towerMat = new THREE.MeshPhysicalMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: c.winner ? 0.55 : 0.28,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.92,
    });
    const towerMesh = new THREE.Mesh(new RoundedBoxGeometry(0.92, 1, 0.92, 4, 0.12), towerMat);
    towerMesh.position.set(0, 0.24, 0.35);
    towerMesh.castShadow = true;
    colGroup.add(towerMesh);

    // Floating holographic spec card positioned cleanly ABOVE tower
    const cardTex = makeContenderCardTexture(c, theme);
    const cardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.76, 2.2),
      new THREE.MeshBasicMaterial({ map: cardTex, transparent: true, side: THREE.DoubleSide })
    );
    cardMesh.position.set(0, 3.65, -0.55);
    cardMesh.rotation.y = x < 0 ? 0.16 : x > 0 ? -0.16 : 0;
    colGroup.add(cardMesh);

    // Winner Crown Halo (only visible on winner near end)
    let crown = null;
    if (c.winner) {
      crown = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.06, 14, 40),
        new THREE.MeshStandardMaterial({
          color: 0xffe600,
          emissive: 0xffb703,
          emissiveIntensity: 0.85,
          metalness: 0.85,
          roughness: 0.15,
        })
      );
      crown.rotation.x = Math.PI / 2;
      crown.scale.setScalar(0.001);
      colGroup.add(crown);
    }

    arena.add(colGroup);
    towers.push({ cfg: c, x, col, targetH, colGroup, towerMesh, cardMesh, crown });
  });

  // Central VS Medallion (for 2-way PK)
  let vsGroup = null;
  if (n === 2) {
    vsGroup = new THREE.Group();
    const vsTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, 118);
      g.addColorStop(0, '#ffe600');
      g.addColorStop(0.7, '#ff2e63');
      g.addColorStop(1, 'rgba(255,46,99,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.font = 'italic 900 104px "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VS', w / 2, h / 2 + 6);
    });
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({ map: vsTex, transparent: true })
    );
    vsGroup.add(badge);
    vsGroup.position.set(0, 3.45, 0.25);
    arena.add(vsGroup);
  }

  // Optional cheering mascot (only when enabled && mode !== '2d_sprite')
  let mascot = null;
  if (config.mascot?.enabled === true && config.mascot?.mode !== '2d_sprite') {
    mascot = createMascot({
      style: config.mascot.style || 'bot',
      primary: theme.primary,
      secondary: theme.secondary,
    });
    group.add(mascot.group);
  }

  const interstitials = config.interstitials || [];

  function update({ t, localT, duration, progress, audio, layout }) {
    if (layout.isPortrait) {
      arena.position.set(0, 0.05, -0.45);
      arena.scale.setScalar(0.84);
      const swayX = Math.sin(t * 0.8) * 0.4;
      const punchZ = 11.6 - audio.beatEnergy * 0.32;
      engine.camera.position.set(swayX, 2.85, punchZ);
      engine.camera.lookAt(0, 2.15, 0);
      if (mascot) {
        mascot.group.position.set(0, -0.15, 2.05);
        mascot.group.scale.setScalar(0.82);
      }
    } else {
      arena.position.set(0.3, -0.1, -0.4);
      arena.scale.setScalar(0.88);
      const swayX = Math.sin(t * 0.8) * 0.55;
      const punchZ = 9.4 - audio.beatEnergy * 0.25;
      engine.camera.position.set(swayX, 2.85, punchZ);
      engine.camera.lookAt(0.15, 2.2, 0);
      if (mascot) {
        mascot.group.position.set(0.3, 0, 1.95);
        mascot.group.scale.setScalar(0.82);
      }
    }

    // 3D FFT Equalizer Ring pulsing to real audio
    eqBars.forEach((bar, i) => {
      const band = clamp(audio.bands?.[i] ?? 0.2, 0.05, 1);
      const h = 0.14 + band * 1.25;
      bar.scale.y = h;
      bar.position.y = h / 2;
    });

    const floatLabels = [];
    arena.updateMatrixWorld(true);

    // Animate PK energy race
    const raceP = clamp((localT - 0.3) / Math.min(2.4, duration * 0.45), 0, 1);
    towers.forEach((tw, idx) => {
      // Dramatic suspense curve: non-winner surges early, winner overtakes cleanly
      const eased = tw.cfg.winner
        ? easeInOutCubic(raceP)
        : easeOutCubic(clamp(raceP * 1.25, 0, 1));
      const beatPulse = 1 + audio.beatEnergy * (tw.cfg.winner ? 0.08 : 0.03);
      const curH = Math.max(0.06, tw.targetH * eased * beatPulse);
      tw.towerMesh.scale.y = curH;
      tw.towerMesh.position.y = 0.24 + curH / 2;

      // Floating card gentle bob + pop-in (positioned cleanly above tower)
      const cardPop = easeOutBack(clamp((localT - 0.15 - idx * 0.15) / 0.55, 0, 1), 1.3);
      tw.cardMesh.scale.setScalar(Math.max(0.001, cardPop));
      tw.cardMesh.position.y = 3.55 + Math.sin(t * 2.4 + idx * 1.5) * 0.06 + audio.beatEnergy * 0.06;

      if (tw.crown) {
        const crownP = clamp((raceP - 0.72) / 0.28, 0, 1);
        tw.crown.scale.setScalar(Math.max(0.001, easeOutBack(crownP, 1.8)));
        tw.crown.position.set(0, 0.24 + curH + 0.28 + Math.sin(t * 5) * 0.04, 0.35);
        tw.crown.rotation.z = t * 1.8;
      }

      if (raceP > 0.08) {
        const liveScore = lerp(0, tw.cfg.score, eased);
        const topWorld = new THREE.Vector3(0, 0.24 + curH + 0.22, 0.35).applyMatrix4(tw.colGroup.matrixWorld);
        floatLabels.push({
          pos: engine.projectToScreen(topWorld),
          sub: tw.cfg.winner && raceP > 0.85 ? 'WINNER' : tw.cfg.name,
          text: `${Math.round(liveScore)}${tw.cfg.unit || ''}`,
          color: tw.col,
          opacity: 1,
          scale: tw.cfg.winner && raceP > 0.85 ? 1.08 : 0.94,
          variant: 'tracer',
        });
      }
    });

    if (vsGroup) {
      const s = 1 + audio.beatEnergy * 0.28 + Math.sin(t * 6) * 0.05;
      vsGroup.scale.setScalar(s);
      vsGroup.rotation.z = Math.sin(t * 3.5) * 0.08;
    }

    if (mascot) {
      mascot.update(t, {
        pose: raceP > 0.82 ? 'celebrate' : 'shock',
        talkEnergy: audio.talkEnergy,
        beatEnergy: audio.beatEnergy,
      });
    }

    // Check Freeze-Frame / Chorus Poster interstitials (念白骤停 / 爆梗撞色卡)
    let activeInter = null;
    for (const inter of interstitials) {
      if (localT >= inter.start && localT <= inter.end) {
        activeInter = {
          active: true,
          ...inter,
          popP: clamp((localT - inter.start) / 0.28, 0, 1),
          opacity: 1,
        };
        break;
      }
    }

    return {
      floatLabels: activeInter ? [] : floatLabels,
      interstitial: activeInter,
    };
  }

  return { group, update };
}
