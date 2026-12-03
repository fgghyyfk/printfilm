import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeInOutCubic, easeOutBack, lerp, makeCanvasTexture } from '../engine/core.js';

function makeMilestoneCardTexture(m, color) {
  return makeCanvasTexture(512, 340, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(13, 24, 46, 0.94)');
    g.addColorStop(1, 'rgba(7, 14, 30, 0.97)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(10, 10, w - 20, h - 20, 28);
    ctx.fill();

    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.stroke();

    // Year pill
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(34, 34, 178, 56, 28);
    ctx.fill();
    ctx.fillStyle = '#08101e';
    ctx.font = '900 34px "DIN Alternate", "Helvetica Neue", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(m.year || '2025'), 123, 62);

    // Metric badge on right
    if (m.metric) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '800 28px "PingFang SC", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(m.metric), w - 38, 62);
    }

    // Milestone title
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(m.title || '').slice(0, 12), 36, 168);

    // Description
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 26px "PingFang SC", sans-serif';
    ctx.fillText(String(m.desc || '').slice(0, 18), 36, 248);
  });
}

/**
 * BASE 6: timeline_evolution (3D 时间轴 / 演进长廊底座)
 * Supports:
 * - milestones: [{ year, title, metric, desc, color }] (3 to 5 items)
 */
export async function createTimelineEvolutionBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const milestonesCfg = config.milestones?.length >= 2 ? config.milestones : [
    { year: '2017', title: 'Transformer 诞生', metric: '注意力机制', desc: '打破序列瓶颈开启并行时代', color: '#38bdf8' },
    { year: '2022', title: '对话大模型爆发', metric: '千亿参数', desc: '通用语言理解走进大众视野', color: '#a855f7' },
    { year: '2024', title: '多模态与推理跃迁', metric: '音视一体', desc: '长思考链与跨模态融合落地', color: '#34d399' },
    { year: '2026', title: 'Agent 自动执行', metric: '生产力革命', desc: '从问答助手进化为数字员工', color: '#fbbf24' },
  ];

  const count = milestonesCfg.length;
  const spacing = 3.5;
  const trackLen = (count - 1) * spacing + 2.4;
  const startX = -((count - 1) * spacing) / 2;

  const hall = new THREE.Group();
  group.add(hall);

  // Base metallic spine rail
  const rail = new THREE.Mesh(
    new RoundedBoxGeometry(trackLen, 0.14, 0.42, 3, 0.04),
    new THREE.MeshPhysicalMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.24 })
  );
  rail.position.y = 0.55;
  hall.add(rail);

  // Glowing progress energy bar gliding along the spine
  const progressBar = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.08, 0.14),
    new THREE.MeshStandardMaterial({
      color: theme.primary,
      emissive: new THREE.Color(theme.primary),
      emissiveIntensity: 1.0,
    })
  );
  progressBar.position.set(startX, 0.65, 0);
  hall.add(progressBar);

  // Leading energy comet orb
  const comet = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  comet.position.set(startX, 0.68, 0);
  hall.add(comet);

  // Build 3D milestone pedestals + holographic cards
  const nodes = milestonesCfg.map((m, idx) => {
    const x = startX + idx * spacing;
    const col = m.color || (idx % 2 === 0 ? theme.primary : theme.secondary);
    const nodeGroup = new THREE.Group();
    nodeGroup.position.set(x, 0, 0);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.58, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.25 })
    );
    pillar.position.y = 0.29;
    nodeGroup.add(pillar);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.035, 12, 36),
      new THREE.MeshBasicMaterial({ color: col })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.6;
    nodeGroup.add(ring);

    // Vertical holographic beam
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.05, 10),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55 })
    );
    stem.position.y = 1.15;
    nodeGroup.add(stem);

    // Crisp 3D Milestone Holographic Card
    const cardTex = makeMilestoneCardTexture(m, col);
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 1.46),
      new THREE.MeshBasicMaterial({ map: cardTex, transparent: true, side: THREE.DoubleSide })
    );
    card.position.set(0, 2.08, 0);
    nodeGroup.add(card);

    hall.add(nodeGroup);
    return { cfg: m, x, col, nodeGroup, ring, card };
  });

  function update({ t, localT, duration, progress, audio, layout }) {
    const travelP = easeInOutCubic(clamp((localT - 0.25) / Math.max(1.2, duration * 0.82), 0, 1));
    const curX = lerp(startX, startX + (count - 1) * spacing, travelP);
    const activeIdx = Math.min(count - 1, Math.round(travelP * (count - 1)));

    // Camera smoothly glides along the timeline corridor
    if (layout.isPortrait) {
      engine.camera.position.set(curX + Math.sin(t * 0.5) * 0.25, 2.35, 8.2);
      engine.camera.lookAt(curX, 1.85, 0);
    } else {
      engine.camera.position.set(curX + Math.sin(t * 0.5) * 0.35, 2.35, 7.2);
      engine.camera.lookAt(curX, 1.9, 0);
    }

    // Update glowing energy bar & comet
    const barLen = Math.max(0.08, curX - startX);
    progressBar.scale.x = barLen;
    progressBar.position.x = startX + barLen / 2;
    comet.position.set(curX, 0.68, 0);
    comet.scale.setScalar(1 + audio.beatEnergy * 0.28);

    // Pop cards as comet approaches each milestone
    hall.updateMatrixWorld(true);
    const floatLabels = [];
    nodes.forEach((nd, idx) => {
      const thresh = idx / Math.max(1, count - 1);
      const pop = easeOutBack(clamp((travelP - thresh + 0.22) / 0.24, 0, 1), 1.35);
      const isFocus = idx === activeIdx;
      const scale = Math.max(0.55, pop) * (isFocus ? 1.06 + audio.beatEnergy * 0.04 : 0.88);
      nd.card.scale.setScalar(scale);
      nd.card.position.y = 2.08 + Math.sin(t * 2.4 + idx) * 0.05;
      nd.ring.scale.setScalar(isFocus ? 1.18 + audio.beatEnergy * 0.1 : 0.96);

      const worldYr = new THREE.Vector3(nd.x, 0.18, 0.62).applyMatrix4(hall.matrixWorld);
      const scr = engine.projectToScreen(worldYr);
      if (scr.visible && scr.x > 65 && scr.x < layout.width - 65) {
        floatLabels.push({
          pos: scr,
          text: String(nd.cfg.year || `0${idx + 1}`),
          color: nd.col,
          opacity: isFocus ? 1.0 : 0.52,
          scale: isFocus ? 1.1 : 0.85,
          variant: 'pill',
        });
      }
    });

    return { floatLabels };
  }

  return { group, update };
}
