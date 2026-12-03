import * as THREE from 'three';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 26: biz_supply_hub (3D 商业闭环与分层架构底座)
 * 支持：3~4 层悬空透明玻璃架构平台 + 上下双向脉冲能量光柱 + 逐层高亮解读。
 */
export async function createBizSupplyHubBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const layersCfg = config.layers?.length >= 3 ? config.layers.slice(0, 4) : [
    { title: '终端体验层', metric: '触达用户', desc: '小程序 / 短视频矩阵高效获客', color: '#38bdf8' },
    { title: 'AI 增长中台', metric: '智能分发', desc: '人群洞察与内容个性化推荐', color: '#a855f7' },
    { title: '供应链履约层', metric: '极速交付', desc: '云仓直发与柔性产能实时协同', color: '#f59e0b' },
    { title: '数据资产底座', metric: '复购飞轮', desc: '私域沉淀驱动 LTV 持续放大', color: '#10b981' },
  ];

  const count = layersCfg.length;
  const plates = layersCfg.map((ly, idx) => {
    const y = (count - 1 - idx) * 0.88 + 0.45;
    const col = ly.color || '#38bdf8';
    const holder = new THREE.Group();
    holder.position.y = y;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(3.2 - idx * 0.12, 0.16, 2.35 - idx * 0.08),
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.28,
        roughness: 0.18,
        metalness: 0.2,
        transparent: true,
        opacity: 0.68,
        clearcoat: 1.0,
      }),
    );
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(3.26 - idx * 0.12, 0.18, 2.41 - idx * 0.08),
      new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.55 }),
    );
    holder.add(slab, frame);
    stage.add(holder);
    return { cfg: ly, holder, slab, y, col };
  });

  // 4 根垂直数据光柱 + 上下穿梭数据脉冲球
  const cornerOffsets = [[-1.1, -0.75], [1.1, -0.75], [-1.1, 0.75], [1.1, 0.75]];
  const totalH = (count - 1) * 0.88 + 0.5;
  const pulses = cornerOffsets.map(([cx, cz], idx) => {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, totalH, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 }),
    );
    beam.position.set(cx, 0.45 + (totalH - 0.5) * 0.5, cz);
    stage.add(beam);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? '#fde047' : '#22d3ee' }),
    );
    stage.add(dot);
    return { dot, cx, cz, dir: idx % 2 === 0 ? 1 : -1, offset: idx * 0.25 };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 0.6, 0);
      stage.scale.setScalar(0.72);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.8, 3.6, 8.8);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      stage.position.set(0, 0.35, 0);
      stage.scale.setScalar(0.92);
      engine.camera.position.set(Math.sin(t * 0.3) * 1.1, 3.1, 7.2);
      engine.camera.lookAt(0, 1.8, 0);
    }

    stage.rotation.y = Math.sin(t * 0.35) * 0.32;
    const activeIdx = Math.min(plates.length - 1, Math.floor(clamp(progress, 0, 0.999) * plates.length));

    plates.forEach((p, idx) => {
      const pop = easeOutBack(clamp((localT - idx * 0.14) / 0.55, 0, 1), 1.35);
      const isFocus = idx === activeIdx;
      p.holder.scale.setScalar(Math.max(0.01, pop) * (isFocus ? 1.07 + audio.beatEnergy * 0.05 : 0.98));
      p.holder.position.y = p.y + Math.sin(t * 2.0 + idx) * 0.05;
      p.slab.material.emissiveIntensity = isFocus ? 0.62 : 0.22;
    });

    const minY = 0.45;
    const spanY = (count - 1) * 0.88;
    pulses.forEach((p) => {
      const u = (p.offset + t * 0.45) % 1;
      const y = p.dir > 0 ? minY + u * spanY : minY + (1 - u) * spanY;
      p.dot.position.set(p.cx, y, p.cz);
    });

    stage.updateMatrixWorld(true);
    const callouts = plates.map((p, idx) => {
      const isFocus = idx === activeIdx;
      const side = idx % 2 === 0 ? 'left' : 'right';
      const anchor = engine.projectToScreen(
        new THREE.Vector3(side === 'left' ? -1.55 : 1.55, p.holder.position.y, 0).applyMatrix4(stage.matrixWorld),
      );
      return {
        anchor,
        side,
        labelY: layout.isPortrait ? layout.height * 0.23 + idx * 124 : 185 + idx * 112,
        cardWidth: layout.isPortrait ? 196 : 235,
        title: p.cfg.title,
        value: p.cfg.metric || '',
        desc: p.cfg.desc || '',
        color: p.col,
        active: isFocus,
        opacity: isFocus ? 1.0 : 0.66,
      };
    });

    return { callouts, floatLabels: [] };
  }

  return { group, update };
}
