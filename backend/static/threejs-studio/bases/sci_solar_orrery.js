import * as THREE from 'three';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 20: sci_solar_orrery (3D 天体轨道仪底座)
 * 支持：发光太阳核心 + 多条轨道环 + 公转自转行星（支持土星光环与月球卫星）。
 */
export async function createSciSolarOrreryBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const orrery = new THREE.Group();
  group.add(orrery);

  const central = config.central || { name: '太阳', color: '#f59e0b' };
  const planetsCfg = config.planets?.length >= 2 ? config.planets : [
    { name: '水星', radius: 0.16, orbit: 1.35, speed: 1.45, color: '#94a3b8', metric: '88 天', desc: '距太阳最近公转最快' },
    { name: '地球', radius: 0.25, orbit: 2.05, speed: 0.95, color: '#38bdf8', hasMoon: true, metric: '365 天', desc: '宜居带蓝色生命星球' },
    { name: '火星', radius: 0.21, orbit: 2.75, speed: 0.72, color: '#f97316', metric: '687 天', desc: '氧化铁红壤沙漠行星' },
    { name: '土星', radius: 0.34, orbit: 3.55, speed: 0.48, color: '#fbbf24', hasRing: true, metric: '29.5 年', desc: '标志性冰晶行星光环' },
  ];

  // 发光太阳核心 + 日冕外圈
  const sunCol = central.color || '#f59e0b';
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 32, 32),
    new THREE.MeshPhysicalMaterial({
      color: sunCol,
      emissive: new THREE.Color(sunCol),
      emissiveIntensity: 1.35,
      roughness: 0.2,
    }),
  );
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 24, 24),
    new THREE.MeshBasicMaterial({ color: sunCol, transparent: true, opacity: 0.22 }),
  );
  orrery.add(sun, corona);

  // 星尘点阵背景
  const starPos = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i += 1) {
    const r = 4.5 + (i % 7) * 0.65;
    const a = i * 2.399;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = ((i % 13) - 6) * 0.35;
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  orrery.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.06, transparent: true, opacity: 0.65 })));

  // 行星与轨道
  const planets = planetsCfg.slice(0, 5).map((p, idx) => {
    const orbitR = Number(p.orbit || 1.35 + idx * 0.72);
    const rad = Number(p.radius || 0.22);
    const col = p.color || theme.primary || '#38bdf8';

    const track = new THREE.Mesh(
      new THREE.TorusGeometry(orbitR, 0.014, 10, 96),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.35 }),
    );
    track.rotation.x = Math.PI / 2;
    orrery.add(track);

    const holder = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 28, 28),
      new THREE.MeshPhysicalMaterial({ color: col, emissive: new THREE.Color(col), emissiveIntensity: 0.25, roughness: 0.32, clearcoat: 0.5 }),
    );
    holder.add(mesh);

    if (p.hasRing) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(rad * 1.75, rad * 0.22, 6, 48),
        new THREE.MeshStandardMaterial({ color: '#fde68a', transparent: true, opacity: 0.72, roughness: 0.4 }),
      );
      ring.rotation.x = Math.PI * 0.42;
      ring.scale.z = 0.22;
      holder.add(ring);
    }

    let moon = null;
    if (p.hasMoon) {
      moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 16, 16),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }),
      );
      holder.add(moon);
    }

    orrery.add(holder);
    return { cfg: p, orbitR, speed: Number(p.speed || 0.8), col, holder, mesh, moon, phase: idx * 1.45 };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      orrery.position.set(0, 2.0, 0);
      orrery.scale.setScalar(0.68);
      engine.camera.position.set(Math.sin(t * 0.25) * 0.8, 4.9, 9.2);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      orrery.position.set(0, 1.8, 0);
      orrery.scale.setScalar(0.86);
      engine.camera.position.set(Math.sin(t * 0.25) * 1.0, 4.3, 7.6);
      engine.camera.lookAt(0, 1.7, 0);
    }

    const pop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.3);
    orrery.scale.multiplyScalar(pop);
    sun.rotation.y = t * 0.4;
    corona.scale.setScalar(1.0 + Math.sin(t * 3.2) * 0.05 + audio.beatEnergy * 0.12);

    const activeIdx = Math.min(planets.length - 1, Math.floor(clamp(progress, 0, 0.999) * planets.length));
    orrery.updateMatrixWorld(true);
    const callouts = [];

    planets.forEach((pl, idx) => {
      const ang = pl.phase + t * pl.speed * 0.65;
      pl.holder.position.set(Math.cos(ang) * pl.orbitR, Math.sin(ang * 2) * 0.08, Math.sin(ang) * pl.orbitR);
      pl.mesh.rotation.y = t * 1.1;
      if (pl.moon) {
        pl.moon.position.set(Math.cos(t * 2.8) * 0.48, 0.06, Math.sin(t * 2.8) * 0.48);
      }
      const isFocus = idx === activeIdx;
      pl.holder.scale.setScalar(isFocus ? 1.24 : 0.96);

      const scr = engine.projectToScreen(orrery.localToWorld(pl.holder.position.clone()));
      const side = idx % 2 === 0 ? 'left' : 'right';
      callouts.push({
        anchor: scr,
        side,
        labelY: layout.isPortrait ? layout.height * 0.25 + idx * 120 : 210 + Math.floor(idx / 2) * 135,
        cardWidth: layout.isPortrait ? 192 : 230,
        title: pl.cfg.name,
        value: pl.cfg.metric || '',
        desc: pl.cfg.desc || '',
        color: pl.col,
        active: isFocus,
        opacity: isFocus ? 1.0 : 0.65,
      });
    });

    return {
      callouts,
      floatLabels: [
        {
          pos: engine.projectToScreen(new THREE.Vector3(0, 1.05, 0).applyMatrix4(orrery.matrixWorld)),
          sub: 'SOLAR CORE',
          text: central.name || '太阳',
          color: sunCol,
          opacity: clamp(localT * 2.2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
