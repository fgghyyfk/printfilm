import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 26: biz_supply_hub (3D 商业闭环与分层架构底座 · 旗舰精修版)
 * - 彻底去除粗糙 wireframe 线框，改为倒角磨砂玻璃悬空板 + 精密发光金属护框
 * - 4 根拉丝钛金光导立柱 + 上下穿梭能量光珠 + 底部黑曜石底座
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

  // 底部黑曜石基座
  const basePad = new THREE.Mesh(
    new RoundedBoxGeometry(3.55, 0.14, 2.68, 4, 0.045),
    new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      roughness: 0.24,
      metalness: 0.78,
      clearcoat: 0.9,
    }),
  );
  basePad.position.y = 0.07;
  basePad.name = '商业架构基座';
  stage.add(basePad);

  const count = layersCfg.length;
  const plates = layersCfg.map((ly, idx) => {
    const y = (count - 1 - idx) * 0.88 + 0.56;
    const w = 3.24 - idx * 0.12;
    const d = 2.38 - idx * 0.08;
    const col = ly.color || '#38bdf8';
    const holder = new THREE.Group();
    holder.position.y = y;

    // 倒角磨砂玻璃主体板
    const slab = new THREE.Mesh(
      new RoundedBoxGeometry(w, 0.16, d, 4, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.24,
        roughness: 0.14,
        metalness: 0.15,
        transmission: 0.45,
        ior: 1.48,
        transparent: true,
        opacity: 0.78,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
    );
    slab.name = `${ly.title || `架构层${idx + 1}`}_玻璃板`;

    // 内层高亮金属边缘光条（比 wireframe 高级十倍）
    const trim = new THREE.Mesh(
      new RoundedBoxGeometry(w + 0.05, 0.045, d + 0.05, 3, 0.02),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.95,
        metalness: 0.82,
        roughness: 0.16,
      }),
    );
    trim.name = `${ly.title || `架构层${idx + 1}`}_金属光边`;

    holder.add(slab, trim);
    stage.add(holder);
    return { cfg: ly, holder, slab, trim, y, col };
  });

  // 4 根精密垂直光导柱 + 上下穿梭能量珠
  const cornerOffsets = [[-1.12, -0.78], [1.12, -0.78], [-1.12, 0.78], [1.12, 0.78]];
  const totalH = (count - 1) * 0.88 + 0.65;
  const pulses = cornerOffsets.map(([cx, cz], idx) => {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, totalH, 16),
      new THREE.MeshPhysicalMaterial({
        color: '#94a3b8',
        emissive: '#38bdf8',
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.2,
        transparent: true,
        opacity: 0.72,
      }),
    );
    beam.position.set(cx, 0.14 + totalH * 0.5, cz);
    beam.name = `数据光导柱_${idx + 1}`;
    stage.add(beam);

    const dotCol = idx % 2 === 0 ? '#fde047' : '#22d3ee';
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 18, 18),
      new THREE.MeshStandardMaterial({
        color: dotCol,
        emissive: new THREE.Color(dotCol),
        emissiveIntensity: 1.6,
        roughness: 0.12,
      }),
    );
    dot.userData.__ignoreInteract = true;
    stage.add(dot);
    return { dot, cx, cz, dir: idx % 2 === 0 ? 1 : -1, offset: idx * 0.25 };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 0.55, 0);
      stage.scale.setScalar(0.72);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.8, 3.65, 8.8);
      engine.camera.lookAt(0, 1.95, 0);
    } else {
      stage.position.set(0, 0.3, 0);
      stage.scale.setScalar(0.92);
      engine.camera.position.set(Math.sin(t * 0.3) * 1.1, 3.15, 7.2);
      engine.camera.lookAt(0, 1.85, 0);
    }

    stage.rotation.y = Math.sin(t * 0.35) * 0.32;
    const activeIdx = Math.min(plates.length - 1, Math.floor(clamp(progress, 0, 0.999) * plates.length));

    plates.forEach((p, idx) => {
      const pop = easeOutBack(clamp((localT - idx * 0.14) / 0.55, 0, 1), 1.35);
      const isFocus = idx === activeIdx;
      p.holder.scale.setScalar(Math.max(0.01, pop) * (isFocus ? 1.07 + audio.beatEnergy * 0.045 : 0.98));
      p.holder.position.y = p.y + Math.sin(t * 2.0 + idx) * 0.045;
      p.slab.material.emissiveIntensity = isFocus ? 0.52 : 0.18;
      p.trim.material.emissiveIntensity = isFocus ? 1.45 : 0.65;
    });

    const minY = 0.56;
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
