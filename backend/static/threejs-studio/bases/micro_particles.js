import * as THREE from 'three';
import { clamp, lerp } from '../engine/core.js';

/**
 * BASE 8: micro_particles (微观流体 / 细胞渗透底座)
 * Supports:
 * - channelLabel: string
 * - stages: [{ title, metric, desc, color }] (3 micro zones: 入口/通道流动/靶点结合)
 */
export async function createMicroParticlesBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stagesCfg = config.stages?.length >= 2 ? config.stages : [
    { title: '高活性微囊导入', metric: '50nm 粒径', desc: '突破表层阻力进入微循环通道', color: '#38bdf8' },
    { title: '定向流体输送', metric: '98.4% 保留', desc: '双层膜保护活性成分不被氧化', color: '#a855f7' },
    { title: '靶点受体精准激活', metric: '长效 12h', desc: '与目标细胞受体结合释放信号', color: '#34d399' },
  ];

  const micro = new THREE.Group();
  group.add(micro);

  // Translucent curved bio/nano conduit tunnel
  const tunnelCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, 0.3, -0.4),
    new THREE.Vector3(-1.4, -0.15, 0.35),
    new THREE.Vector3(1.5, 0.25, -0.25),
    new THREE.Vector3(4.2, -0.05, 0.2),
  ]);

  const outerTunnel = new THREE.Mesh(
    new THREE.TubeGeometry(tunnelCurve, 72, 1.15, 28, false),
    new THREE.MeshPhysicalMaterial({
      color: theme.primary,
      roughness: 0.14,
      metalness: 0.05,
      transmission: 0.72,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  micro.add(outerTunnel);

  // Subtle glowing structural rings along the tunnel
  const rings = [];
  for (let i = 0; i <= 7; i++) {
    const u = i / 7;
    const pos = tunnelCurve.getPoint(u);
    const tan = tunnelCurve.getTangent(u);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.018, 10, 48),
      new THREE.MeshBasicMaterial({ color: theme.primary, transparent: true, opacity: 0.35 })
    );
    ring.position.copy(pos);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan.normalize());
    micro.add(ring);
    rings.push(ring);
  }

  // Flowing luminous micro-particles / active nanospheres inside the tunnel
  const particleCount = 64;
  const flowItems = [];
  const sphereGeo = new THREE.SphereGeometry(1, 14, 14);
  for (let i = 0; i < particleCount; i++) {
    const isHero = i % 5 === 0;
    const col = isHero ? theme.secondary : theme.primary;
    const mat = new THREE.MeshPhysicalMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: isHero ? 0.85 : 0.45,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const m = new THREE.Mesh(sphereGeo, mat);
    const radius = isHero ? 0.14 : 0.065 + (i % 4) * 0.018;
    m.scale.setScalar(radius);
    micro.add(m);
    flowItems.push({
      mesh: m,
      u0: i / particleCount,
      speed: 0.14 + (i % 7) * 0.018,
      radial: 0.15 + ((i * 37) % 100) / 145,
      angle0: (i * 2.399) % (Math.PI * 2),
      swirl: (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 5) * 0.25),
      baseR: radius,
      isHero,
    });
  }

  // Glowing target receptor cluster near the right exit of the tunnel
  const receptorGroup = new THREE.Group();
  const targetPos = tunnelCurve.getPoint(0.84);
  receptorGroup.position.copy(targetPos);
  const receptorCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.46, 2),
    new THREE.MeshPhysicalMaterial({
      color: stagesCfg[stagesCfg.length - 1]?.color || '#34d399',
      emissive: new THREE.Color(stagesCfg[stagesCfg.length - 1]?.color || '#34d399'),
      emissiveIntensity: 0.65,
      roughness: 0.18,
      clearcoat: 1.0,
    })
  );
  receptorGroup.add(receptorCore);
  const receptorHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.032, 12, 40),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
  );
  receptorGroup.add(receptorHalo);
  micro.add(receptorGroup);

  // Magnifying inspection lens ring gliding along the active micro stage
  const lensRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.04, 14, 56),
    new THREE.MeshStandardMaterial({
      color: theme.secondary,
      emissive: new THREE.Color(theme.secondary),
      emissiveIntensity: 0.85,
      metalness: 0.7,
      roughness: 0.18,
    })
  );
  micro.add(lensRing);

  function update({ t, localT, duration, progress, audio, layout }) {
    if (layout.isPortrait) {
      micro.position.set(0, 1.95, 0);
      micro.scale.setScalar(0.66);
      engine.camera.position.set(Math.sin(t * 0.4) * 0.65, 2.35, 8.6);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      micro.position.set(0, 1.8, 0);
      micro.scale.setScalar(0.92);
      engine.camera.position.set(Math.sin(t * 0.4) * 0.9, 2.25, 6.8);
      engine.camera.lookAt(0, 1.8, 0);
    }

    // Move particles smoothly along the curved conduit in swirling laminar flow
    const up = new THREE.Vector3(0, 1, 0);
    flowItems.forEach((it) => {
      const u = (it.u0 + t * it.speed) % 1;
      const p = tunnelCurve.getPoint(u);
      const tan = tunnelCurve.getTangent(u).normalize();
      const sideA = new THREE.Vector3().crossVectors(tan, up).normalize();
      const sideB = new THREE.Vector3().crossVectors(tan, sideA).normalize();
      const a = it.angle0 + t * it.swirl;
      p.addScaledVector(sideA, Math.cos(a) * it.radial);
      p.addScaledVector(sideB, Math.sin(a) * it.radial);
      it.mesh.position.copy(p);
      if (it.isHero) {
        it.mesh.scale.setScalar(it.baseR * (1 + audio.beatEnergy * 0.28));
      }
    });

    // Pulse target receptor
    receptorCore.rotation.y = t * 0.7;
    receptorCore.scale.setScalar(1 + Math.sin(t * 4) * 0.06 + audio.beatEnergy * 0.12);
    receptorHalo.rotation.x = t * 0.9;
    receptorHalo.rotation.y = t * 0.6;

    // Glide inspection lens ring along tunnel
    const focusU = lerp(0.18, 0.84, clamp(progress, 0, 1));
    const lensPos = tunnelCurve.getPoint(focusU);
    const lensTan = tunnelCurve.getTangent(focusU).normalize();
    lensRing.position.copy(lensPos);
    lensRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), lensTan);

    // Project 3 zone callouts cleanly
    micro.updateMatrixWorld(true);
    const activeIdx = Math.min(stagesCfg.length - 1, Math.floor(clamp(progress, 0, 0.999) * stagesCfg.length));
    const zoneUs = [0.2, 0.52, 0.84];
    const callouts = stagesCfg.slice(0, 3).map((st, idx) => {
      const u = zoneUs[idx] ?? 0.5;
      const wPos = micro.localToWorld(tunnelCurve.getPoint(u).clone().add(new THREE.Vector3(0, 0.65, 0)));
      const scr = engine.projectToScreen(wPos);
      const side = idx === 1 ? 'right' : 'left';
      const labelY = layout.isPortrait
        ? layout.height * 0.27 + idx * 136
        : side === 'left'
          ? 320 + (idx > 0 ? 128 : 0)
          : 215;
      return {
        anchor: scr,
        side,
        labelY,
        cardWidth: layout.isPortrait ? 208 : 246,
        title: st.title,
        value: st.metric,
        desc: st.desc,
        color: st.color || (idx % 2 === 0 ? theme.primary : theme.secondary),
        active: idx === activeIdx,
        opacity: idx === activeIdx ? 1.0 : 0.72,
      };
    });

    return { callouts };
  }

  return { group, update };
}
