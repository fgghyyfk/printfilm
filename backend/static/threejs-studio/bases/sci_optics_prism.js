import * as THREE from 'three';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

/**
 * BASE 22: sci_optics_prism (3D 光学棱镜与色散底座)
 * 支持：激光光源白光入射 → 水晶三棱镜折射 → 七色彩虹光谱扇形色散打在接收屏上。
 */
export async function createSciOpticsPrismBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const incidentLabel = String(config.incidentLabel || '复合白光入射');
  const focalLabel = String(config.focalLabel || '折射色散 · 380~750nm');
  const rainbow = [
    { name: '红光 700nm', color: '#ef4444', ang: 0.10 },
    { name: '橙光 610nm', color: '#f97316', ang: 0.03 },
    { name: '黄光 580nm', color: '#facc15', ang: -0.04 },
    { name: '绿光 530nm', color: '#22c55e', ang: -0.11 },
    { name: '青光 480nm', color: '#06b6d4', ang: -0.18 },
    { name: '蓝光 450nm', color: '#3b82f6', ang: -0.25 },
    { name: '紫光 400nm', color: '#a855f7', ang: -0.32 },
  ];

  // 光学实验底座
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.16, 2.4),
    new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45, clearcoat: 0.4 }),
  );
  bench.position.y = 0.08;
  stage.add(bench);

  // 左侧光源发射器
  const emitter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.85, 24),
    new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.75, roughness: 0.25 }),
  );
  emitter.rotation.z = Math.PI / 2;
  emitter.position.set(-2.6, 1.05, 0);
  stage.add(emitter);

  // 中央水晶三棱镜（3 边柱）
  const prism = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 1.55, 3),
    new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.72,
      transparent: true,
      opacity: 0.82,
      clearcoat: 1.0,
    }),
  );
  prism.position.set(-0.2, 1.05, 0);
  prism.rotation.y = Math.PI / 6;
  stage.add(prism);

  // 入射白光束
  const whiteBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 2.1, 14),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }),
  );
  whiteBeam.rotation.z = Math.PI / 2;
  whiteBeam.position.set(-1.4, 1.05, 0);
  stage.add(whiteBeam);

  // 七色折射光束
  const rays = rainbow.map((r, i) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.2, 1.05, (i - 3) * 0.03);
    pivot.rotation.z = r.ang;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.048, 2.75, 12),
      new THREE.MeshBasicMaterial({ color: r.color, transparent: true, opacity: 0.92 }),
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.x = 1.38;
    pivot.add(beam);
    stage.add(pivot);
    return { pivot, beam, cfg: r };
  });

  // 右侧接收光屏
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.85, 1.5),
    new THREE.MeshPhysicalMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.2 }),
  );
  screen.position.set(2.82, 1.05, 0);
  stage.add(screen);

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 1.4, 0);
      stage.scale.setScalar(0.66);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.7, 3.6, 8.6);
      engine.camera.lookAt(0, 1.55, 0);
    } else {
      stage.position.set(0, 1.0, 0);
      stage.scale.setScalar(0.9);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.9, 3.0, 6.8);
      engine.camera.lookAt(0, 1.4, 0);
    }

    const pop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.3);
    stage.scale.multiplyScalar(pop);

    const beamIn = smoothstep(0.05, 0.25, progress);
    whiteBeam.scale.set(1, Math.max(0.01, beamIn), 1);

    const fanOut = smoothstep(0.22, 0.55, progress);
    rays.forEach(({ pivot, beam }, i) => {
      const grow = clamp((fanOut * 1.35) - i * 0.04, 0.01, 1);
      beam.scale.set(1 + audio.beatEnergy * 0.25, grow, 1);
      pivot.rotation.z = rainbow[i].ang * (0.85 + 0.15 * Math.sin(t * 2 + i * 0.4));
    });

    stage.updateMatrixWorld(true);
    const pIn = engine.projectToScreen(new THREE.Vector3(-2.2, 1.55, 0).applyMatrix4(stage.matrixWorld));
    const pOut = engine.projectToScreen(new THREE.Vector3(2.4, 1.35, 0).applyMatrix4(stage.matrixWorld));
    return {
      callouts: [
        {
          anchor: pIn,
          side: 'left',
          labelY: layout.isPortrait ? layout.height * 0.25 : 235,
          cardWidth: layout.isPortrait ? 190 : 230,
          title: incidentLabel,
          value: '白光',
          desc: '不同波长折射角不同',
          color: '#e2e8f0',
          active: true,
          opacity: clamp(localT * 2, 0, 1),
        },
        {
          anchor: pOut,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.35 : 275,
          cardWidth: layout.isPortrait ? 190 : 230,
          title: '七色可见光谱',
          value: focalLabel,
          desc: '紫光折射率最大，红光偏折最小',
          color: '#a855f7',
          active: fanOut > 0.3,
          opacity: clamp(localT * 2, 0, 1),
        },
      ],
      floatLabels: [],
    };
  }

  return { group, update };
}
