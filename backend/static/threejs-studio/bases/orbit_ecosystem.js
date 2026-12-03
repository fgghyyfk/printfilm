import * as THREE from 'three';
import { clamp, easeOutBack, makeCanvasTexture } from '../engine/core.js';

/**
 * BASE 7: orbit_ecosystem (中心辐射 / 知识星系底座)
 * Supports:
 * - core: { title, subtitle, color }
 * - nodes: [{ title, metric, desc, color }] (4 to 6 orbiting satellites)
 */
export async function createOrbitEcosystemBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const coreCfg = config.core || { title: '核心驱动核', subtitle: 'AI ENGINE', color: theme.primary };
  const nodesCfg = config.nodes?.length >= 3 ? config.nodes : [
    { title: '算力底座', metric: 'FP8 集群', desc: '并行矩阵计算提供毫秒响应', color: '#38bdf8' },
    { title: '海量语料', metric: '万亿 Token', desc: '多模态高质量知识蒸馏对齐', color: '#a855f7' },
    { title: '算法架构', metric: 'MoE 稀疏', desc: '动态激活专家降本提效', color: '#34d399' },
    { title: '工具调用', metric: 'Agent 闭环', desc: '自主检索规划与执行任务', color: '#fbbf24' },
  ];

  const galaxy = new THREE.Group();
  group.add(galaxy);

  // Central glowing energy core + wireframe geodesic cage + gyro rings
  const coreCol = coreCfg.color || theme.primary;
  const coreSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.76, 2),
    new THREE.MeshPhysicalMaterial({
      color: coreCol,
      emissive: new THREE.Color(coreCol),
      emissiveIntensity: 0.62,
      roughness: 0.14,
      metalness: 0.25,
      clearcoat: 1.0,
    })
  );
  galaxy.add(coreSphere);

  const coreWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.22 })
  );
  galaxy.add(coreWire);

  const gyroA = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.022, 12, 64),
    new THREE.MeshBasicMaterial({ color: coreCol, transparent: true, opacity: 0.65 })
  );
  const gyroB = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.018, 12, 64),
    new THREE.MeshBasicMaterial({ color: theme.secondary, transparent: true, opacity: 0.5 })
  );
  gyroA.rotation.x = Math.PI * 0.35;
  gyroB.rotation.y = Math.PI * 0.35;
  galaxy.add(gyroA, gyroB);

  // Outer orbit track ring
  const orbitR = 2.45;
  const orbitTrack = new THREE.Mesh(
    new THREE.TorusGeometry(orbitR, 0.016, 10, 96),
    new THREE.MeshBasicMaterial({ color: theme.primary, transparent: true, opacity: 0.28 })
  );
  orbitTrack.rotation.x = Math.PI / 2;
  galaxy.add(orbitTrack);

  // Build orbiting satellite nodes + energy beams + data pulses
  const satellites = nodesCfg.map((nd, idx) => {
    const col = nd.color || (idx % 2 === 0 ? theme.primary : theme.secondary);
    const baseAngle = (idx / nodesCfg.length) * Math.PI * 2;
    const satGroup = new THREE.Group();

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 24, 24),
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.55,
        roughness: 0.18,
        clearcoat: 0.9,
      })
    );
    satGroup.add(orb);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.024, 12, 36),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.72 })
    );
    halo.rotation.x = Math.PI / 2;
    satGroup.add(halo);

    // Beam connecting core to satellite (length = orbitR)
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, orbitR, 8),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
    );
    beam.rotation.z = Math.PI / 2;
    galaxy.add(beam);

    // Moving data pulse dot traveling along beam
    const pulseDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    galaxy.add(pulseDot);

    galaxy.add(satGroup);
    return { cfg: nd, col, baseAngle, satGroup, orb, halo, beam, pulseDot };
  });

  function update({ t, localT, duration, progress, audio, layout }) {
    if (layout.isPortrait) {
      galaxy.position.set(0, 2.05, 0);
      galaxy.scale.setScalar(0.76);
      engine.camera.position.set(Math.sin(t * 0.35) * 0.6, 3.65, 8.8);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      galaxy.position.set(0, 1.9, 0);
      galaxy.scale.setScalar(0.92);
      engine.camera.position.set(Math.sin(t * 0.35) * 0.8, 3.35, 7.2);
      engine.camera.lookAt(0, 1.85, 0);
    }

    // Core gentle pulse & gyro spin
    const corePop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.4);
    coreSphere.scale.setScalar(corePop * (1 + audio.beatEnergy * 0.1));
    coreSphere.rotation.y = t * 0.55;
    coreWire.rotation.y = -t * 0.35;
    coreWire.rotation.x = t * 0.25;
    gyroA.rotation.z = t * 0.8;
    gyroB.rotation.x = t * 0.65;

    const activeIdx = Math.min(satellites.length - 1, Math.floor(clamp(progress, 0, 0.999) * satellites.length));

    galaxy.updateMatrixWorld(true);
    const callouts = [];
    const floatLabels = [];

    // Core floating badge
    const coreWorld = new THREE.Vector3(0, 1.08, 0).applyMatrix4(galaxy.matrixWorld);
    floatLabels.push({
      pos: engine.projectToScreen(coreWorld),
      sub: coreCfg.subtitle || 'CORE',
      text: coreCfg.title || '核心中枢',
      color: coreCol,
      opacity: clamp(localT * 2.5, 0, 1),
      scale: 1.0,
      variant: 'tracer',
    });

    satellites.forEach((sat, idx) => {
      const angle = sat.baseAngle + t * 0.22;
      const sx = Math.cos(angle) * orbitR;
      const sz = Math.sin(angle) * orbitR;
      const sy = Math.sin(t * 1.8 + idx * 1.4) * 0.22;
      sat.satGroup.position.set(sx, sy, sz);

      const isFocus = idx === activeIdx;
      const pop = easeOutBack(clamp((localT - 0.2 - idx * 0.12) / 0.55, 0, 1), 1.5);
      sat.satGroup.scale.setScalar(Math.max(0.01, pop) * (isFocus ? 1.22 + audio.beatEnergy * 0.12 : 0.92));
      sat.halo.rotation.z = t * 1.6;

      // Orient radial beam from origin to satellite
      sat.beam.position.set(sx * 0.5, sy * 0.5, sz * 0.5);
      sat.beam.lookAt(galaxy.localToWorld(sat.satGroup.position.clone()));
      sat.beam.rotateX(Math.PI / 2);
      sat.beam.material.opacity = isFocus ? 0.85 : 0.28;

      const pulseU = (t * 0.75 + idx * 0.27) % 1;
      sat.pulseDot.position.set(sx * pulseU, sy * pulseU, sz * pulseU);

      // Project callout
      const worldSat = galaxy.localToWorld(sat.satGroup.position.clone());
      const scr = engine.projectToScreen(worldSat);
      const side = idx % 2 === 0 ? 'left' : 'right';
      const labelY = layout.isPortrait
        ? layout.height * 0.26 + idx * 124
        : side === 'left'
          ? 315 + Math.floor(idx / 2) * 122
          : 205 + Math.floor(idx / 2) * 122;
      callouts.push({
        anchor: scr,
        side,
        labelY,
        cardWidth: layout.isPortrait ? 202 : 242,
        title: sat.cfg.title,
        value: sat.cfg.metric,
        desc: sat.cfg.desc,
        color: sat.col,
        active: isFocus,
        opacity: isFocus ? 1.0 : 0.68,
      });
    });

    return { callouts, floatLabels };
  }

  return { group, update };
}
