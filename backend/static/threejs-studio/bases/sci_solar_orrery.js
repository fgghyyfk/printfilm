import * as THREE from 'three';
import { clamp, easeOutBack, makeCanvasTexture, makeSoftParticleTexture } from '../engine/core.js';

/**
 * BASE 20: sci_solar_orrery (3D 天体轨道仪底座 · 旗舰精修版)
 * - 程序化太阳等离子日珥纹理 + 双层体积日冕辉光
 * - 程序化行星表面大气条带/海陆纹理 + 外层大气柔光壳 + 土星冰晶多层星环
 */

function makePlanetTexture(baseHex, isSun = false) {
  return makeCanvasTexture(256, 128, (ctx, w, h) => {
    const c = new THREE.Color(baseHex);
    const hsl = {};
    c.getHSL(hsl);
    const dark = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.1), Math.max(0.08, hsl.l * 0.52));
    const light = new THREE.Color().setHSL(hsl.h, Math.max(0.2, hsl.s * 0.85), Math.min(0.95, hsl.l * 1.38));

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `#${dark.getHexString()}`);
    grad.addColorStop(0.5, `#${c.getHexString()}`);
    grad.addColorStop(1, `#${dark.getHexString()}`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 柔和纬向大气条纹与云带
    for (let i = 0; i < 16; i += 1) {
      const y = (i / 16) * h;
      const bandH = 3 + ((i * 7) % 10);
      ctx.fillStyle = i % 2 === 0
        ? `rgba(${Math.round(light.r * 255)},${Math.round(light.g * 255)},${Math.round(light.b * 255)},${isSun ? 0.36 : 0.24})`
        : `rgba(${Math.round(dark.r * 255)},${Math.round(dark.g * 255)},${Math.round(dark.b * 255)},0.22)`;
      ctx.fillRect(0, y, w, bandH);
    }

    // 亮斑与旋涡细节
    for (let i = 0; i < (isSun ? 42 : 18); i += 1) {
      const rx = ((i * 73) % w);
      const ry = 14 + ((i * 41) % (h - 28));
      const rad = isSun ? 6 + (i % 14) : 5 + (i % 12);
      const g = ctx.createRadialGradient(rx, ry, 1, rx, ry, rad);
      g.addColorStop(0, isSun ? 'rgba(255,250,210,0.65)' : 'rgba(255,255,255,0.34)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function makeSaturnRingTexture() {
  return makeCanvasTexture(256, 32, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, 'rgba(253,230,138,0)');
    g.addColorStop(0.18, 'rgba(253,230,138,0.65)');
    g.addColorStop(0.38, 'rgba(245,158,11,0.45)');
    g.addColorStop(0.48, 'rgba(30,41,59,0.08)');
    g.addColorStop(0.62, 'rgba(254,243,199,0.82)');
    g.addColorStop(0.84, 'rgba(251,191,36,0.52)');
    g.addColorStop(1.0, 'rgba(253,230,138,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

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

  // 程序化等离子太阳核心 + 双层体积日冕
  const sunCol = central.color || '#f59e0b';
  const sunTex = makePlanetTexture(sunCol, true);
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 42, 42),
    new THREE.MeshStandardMaterial({
      map: sunTex,
      emissiveMap: sunTex,
      emissive: new THREE.Color(sunCol),
      emissiveIntensity: 1.85,
      roughness: 0.22,
    }),
  );
  sun.name = central.name || '太阳恒星核';

  const corona = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeSoftParticleTexture(128),
      color: sunCol,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  corona.scale.setScalar(2.45);
  corona.userData.__ignoreInteract = true;

  // 外圈黄铜天文仪刻度环
  const brassRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.05, 0.026, 16, 120),
    new THREE.MeshStandardMaterial({ color: '#d4a351', metalness: 0.92, roughness: 0.22 }),
  );
  brassRing.rotation.x = Math.PI / 2;
  brassRing.name = '外圈天文仪刻度环';
  orrery.add(sun, corona, brassRing);

  // 柔和深空星尘
  const starPos = new Float32Array(220 * 3);
  for (let i = 0; i < 220; i += 1) {
    const r = 4.6 + (i % 8) * 0.68;
    const a = i * 2.399;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = ((i % 13) - 6) * 0.38;
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  orrery.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.055, transparent: true, opacity: 0.62 })));

  const ringTex = makeSaturnRingTexture();

  // 行星与发光轨道环
  const planets = planetsCfg.slice(0, 5).map((p, idx) => {
    const orbitR = Number(p.orbit || 1.35 + idx * 0.72);
    const rad = Number(p.radius || 0.22);
    const col = p.color || theme.primary || '#38bdf8';

    const track = new THREE.Mesh(
      new THREE.TorusGeometry(orbitR, 0.015, 12, 112),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.45,
      }),
    );
    track.rotation.x = Math.PI / 2;
    track.name = `${p.name || `行星${idx + 1}`}_公转轨道`;
    orrery.add(track);

    const holder = new THREE.Group();
    const pTex = makePlanetTexture(col, false);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 36, 36),
      new THREE.MeshPhysicalMaterial({
        map: pTex,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.16,
        roughness: 0.32,
        metalness: 0.08,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16,
      }),
    );
    mesh.name = p.name || `行星_${idx + 1}`;
    holder.add(mesh);

    // 大气层柔光外晕
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(rad * 1.13, 24, 24),
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    atmo.userData.__ignoreInteract = true;
    holder.add(atmo);

    if (p.hasRing) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(rad * 1.32, rad * 2.28, 72),
        new THREE.MeshStandardMaterial({
          map: ringTex,
          color: '#fef3c7',
          transparent: true,
          opacity: 0.88,
          roughness: 0.35,
          side: THREE.DoubleSide,
        }),
      );
      ring.rotation.x = Math.PI * 0.44;
      ring.name = `${p.name || '土星'}_冰晶光环`;
      holder.add(ring);
    }

    let moon = null;
    if (p.hasMoon) {
      moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 20, 20),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.65 }),
      );
      moon.name = '月球卫星';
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
    sun.rotation.y = t * 0.36;
    brassRing.rotation.z = t * 0.08;
    corona.scale.setScalar(2.35 + Math.sin(t * 3.2) * 0.14 + audio.beatEnergy * 0.28);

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
        labelY: layout.isPortrait ? layout.height * 0.23 + idx * 124 : 185 + idx * 112,
        cardWidth: layout.isPortrait ? 194 : 235,
        title: pl.cfg.name,
        value: pl.cfg.metric || '',
        desc: pl.cfg.desc || '',
        color: pl.col,
        active: isFocus,
        opacity: isFocus ? 1.0 : 0.64,
      });
    });

    return {
      callouts,
      floatLabels: [
        {
          pos: engine.projectToScreen(orrery.localToWorld(new THREE.Vector3(0, 1.1, 0))),
          sub: 'SOLAR ORRERY',
          text: central.name || '太阳',
          color: sunCol,
          opacity: clamp(localT * 2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
