import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeOutBack, makeCanvasTexture, smoothstep } from '../engine/core.js';

/**
 * BASE 22: sci_optics_prism (3D 光学棱镜与色散底座 · 旗舰精修版)
 * - 倒角阳极氧化光学滑轨 + 多环精密激光发射筒（含发光准直镜口）
 * - 真实倒角切面光学水晶三棱镜（ExtrudeGeometry 高折射率 IOR 1.72）
 * - 七彩流光色散光束 + 接收屏表面实时映射七色彩虹光谱带
 */
export async function createSciOpticsPrismBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const incidentLabel = String(config.incidentLabel || '复合白光入射');
  const focalLabel = String(config.focalLabel || '折射色散 · 380~750nm');
  const rainbow = [
    { name: '红光 700nm', color: '#ef4444', ang: 0.11 },
    { name: '橙光 610nm', color: '#f97316', ang: 0.04 },
    { name: '黄光 580nm', color: '#facc15', ang: -0.03 },
    { name: '绿光 530nm', color: '#22c55e', ang: -0.10 },
    { name: '青光 480nm', color: '#06b6d4', ang: -0.17 },
    { name: '蓝光 450nm', color: '#3b82f6', ang: -0.24 },
    { name: '紫光 400nm', color: '#a855f7', ang: -0.31 },
  ];

  // 倒角阳极氧化光学导轨实验台
  const bench = new THREE.Mesh(
    new RoundedBoxGeometry(6.3, 0.2, 2.45, 4, 0.055),
    new THREE.MeshPhysicalMaterial({
      color: 0x0d1729,
      roughness: 0.26,
      metalness: 0.76,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
  );
  bench.position.y = 0.1;
  bench.name = '阳极氧化光学台';
  stage.add(bench);

  // 导轨金属滑槽
  const rail = new THREE.Mesh(
    new RoundedBoxGeometry(5.8, 0.04, 0.45, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.9, roughness: 0.22 }),
  );
  rail.position.y = 0.21;
  rail.name = '精密光学导轨';
  stage.add(rail);

  // 左侧精密激光光源发射筒 + 发光镜口
  const emitterGroup = new THREE.Group();
  emitterGroup.position.set(-2.58, 1.08, 0);
  const emitterStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.18, 0.85, 24),
    new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.88, roughness: 0.22 }),
  );
  emitterStand.position.y = -0.45;
  const emitter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.29, 0.88, 32),
    new THREE.MeshPhysicalMaterial({ color: '#475569', metalness: 0.86, roughness: 0.2, clearcoat: 0.8 }),
  );
  emitter.rotation.z = Math.PI / 2;
  emitter.name = '白光激光发射筒';

  const emitterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.25, 0.025, 12, 36),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.3, metalness: 0.8, roughness: 0.18 }),
  );
  emitterRing.rotation.y = Math.PI / 2;
  emitterRing.position.x = 0.43;
  emitterRing.name = '激光发射镜口';
  emitterGroup.add(emitterStand, emitter, emitterRing);
  stage.add(emitterGroup);

  // 中央倒角光学水晶三棱镜（真实倒角切面捕获柔光箱高光）
  const tri = new THREE.Shape();
  const R = 0.94;
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * R;
    const y = Math.sin(a) * R;
    if (i === 0) tri.moveTo(x, y);
    else tri.lineTo(x, y);
  }
  tri.closePath();
  const prismGeo = new THREE.ExtrudeGeometry(tri, {
    depth: 1.48,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.055,
    bevelSegments: 4,
  });
  prismGeo.center();
  prismGeo.rotateX(Math.PI / 2);

  const prism = new THREE.Mesh(
    prismGeo,
    new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 0.12,
      roughness: 0.04,
      metalness: 0.04,
      transmission: 0.86,
      ior: 1.72,
      thickness: 1.4,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
  );
  prism.position.set(-0.2, 1.08, 0);
  prism.name = '光学水晶三棱镜';
  stage.add(prism);

  // 高能入射白光束（强发光触发 HDR 辉光）
  const whiteBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 2.05, 16),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 2.2,
      roughness: 0.1,
    }),
  );
  whiteBeam.rotation.z = Math.PI / 2;
  whiteBeam.position.set(-1.38, 1.08, 0);
  whiteBeam.name = '入射复合白光束';
  stage.add(whiteBeam);

  // 七色发光色散光束
  const rays = rainbow.map((r, i) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.18, 1.08, (i - 3) * 0.032);
    pivot.rotation.z = r.ang;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.052, 2.75, 14),
      new THREE.MeshStandardMaterial({
        color: r.color,
        emissive: new THREE.Color(r.color),
        emissiveIntensity: 1.85,
        roughness: 0.12,
        transparent: true,
        opacity: 0.94,
      }),
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.x = 1.38;
    beam.name = r.name;
    pivot.add(beam);
    stage.add(pivot);
    return { pivot, beam, cfg: r };
  });

  // 右侧倒角接收屏 + 表面彩虹光谱发光带
  const screen = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 1.92, 1.56, 4, 0.04),
    new THREE.MeshPhysicalMaterial({ color: '#162032', roughness: 0.28, metalness: 0.55, clearcoat: 0.85 }),
  );
  screen.position.set(2.84, 1.08, 0);
  screen.name = '光谱接收屏';
  stage.add(screen);

  const specTex = makeCanvasTexture(128, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#ef4444');
    g.addColorStop(0.18, '#f97316');
    g.addColorStop(0.35, '#facc15');
    g.addColorStop(0.52, '#22c55e');
    g.addColorStop(0.68, '#06b6d4');
    g.addColorStop(0.84, '#3b82f6');
    g.addColorStop(1.0, '#a855f7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const specMat = new THREE.MeshStandardMaterial({
    map: specTex,
    emissiveMap: specTex,
    emissive: '#ffffff',
    emissiveIntensity: 1.3,
    transparent: true,
    opacity: 0.92,
  });
  const specStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.48), specMat);
  specStrip.rotation.y = -Math.PI / 2;
  specStrip.position.set(2.745, 0.95, 0);
  specStrip.name = '投影七色彩虹带';
  stage.add(specStrip);

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 1.4, 0);
      stage.scale.setScalar(0.66);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.7, 3.65, 8.6);
      engine.camera.lookAt(0, 1.55, 0);
    } else {
      stage.position.set(0, 0.95, 0);
      stage.scale.setScalar(0.9);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.9, 3.05, 6.8);
      engine.camera.lookAt(0, 1.4, 0);
    }

    const pop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.3);
    stage.scale.multiplyScalar(pop);

    const beamIn = smoothstep(0.05, 0.25, progress);
    whiteBeam.scale.set(1, Math.max(0.01, beamIn), 1);

    const fanOut = smoothstep(0.22, 0.55, progress);
    specMat.opacity = clamp(fanOut * 1.15, 0, 0.95);
    rays.forEach(({ pivot, beam }, i) => {
      const grow = clamp((fanOut * 1.35) - i * 0.04, 0.01, 1);
      beam.scale.set(1 + audio.beatEnergy * 0.22, grow, 1);
      pivot.rotation.z = rainbow[i].ang * (0.88 + 0.12 * Math.sin(t * 2 + i * 0.4));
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
          active: progress < 0.4,
          opacity: clamp(localT * 2, 0, 1),
        },
        {
          anchor: pOut,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.36 : 255,
          cardWidth: layout.isPortrait ? 196 : 238,
          title: focalLabel,
          value: '七色光谱',
          desc: '紫光折射最大 · 红光最小',
          color: '#a855f7',
          active: progress >= 0.4,
          opacity: clamp(fanOut * 2, 0.3, 1),
        },
      ],
      floatLabels: [
        {
          pos: engine.projectToScreen(new THREE.Vector3(-0.2, 0.22, 0.85).applyMatrix4(stage.matrixWorld)),
          sub: 'OPTICS · DISPERSION',
          text: '牛顿三棱镜色散',
          color: '#38bdf8',
          opacity: clamp(localT * 2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
