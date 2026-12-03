import * as THREE from 'three';
import { clamp, easeInOutCubic, lerp, makeCanvasTexture } from '../engine/core.js';

function latLonToVec3(latDeg, lonDeg, radius) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const x = radius * Math.cos(lat) * Math.sin(lon);
  const y = radius * Math.sin(lat);
  const z = radius * Math.cos(lat) * Math.cos(lon);
  return new THREE.Vector3(x, y, z);
}

function makeStylizedEarthTexture(theme) {
  return makeCanvasTexture(1024, 512, (ctx, w, h) => {
    // Deep ocean gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0a1f3d');
    g.addColorStop(0.5, '#0c2c54');
    g.addColorStop(1, '#081a33');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle lat/lon tech grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo((w / 12) * i, 0);
      ctx.lineTo((w / 12) * i, h);
      ctx.stroke();
    }
    for (let j = 1; j < 6; j++) {
      ctx.beginPath();
      ctx.moveTo(0, (h / 6) * j);
      ctx.lineTo(w, (h / 6) * j);
      ctx.stroke();
    }

    // Stylized glowing continent silhouettes (Americas, Europe/Africa, Asia, Australia)
    const drawBlob = (pts) => {
      ctx.beginPath();
      pts.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px * w, py * h);
        else ctx.lineTo(px * w, py * h);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.fill();
      ctx.strokeStyle = theme.primary || '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };

    // North America
    drawBlob([[0.12, 0.18], [0.28, 0.16], [0.33, 0.30], [0.27, 0.43], [0.21, 0.45], [0.16, 0.34]]);
    // South America
    drawBlob([[0.27, 0.48], [0.34, 0.54], [0.35, 0.72], [0.29, 0.84], [0.25, 0.70], [0.24, 0.56]]);
    // Europe
    drawBlob([[0.46, 0.18], [0.58, 0.16], [0.60, 0.28], [0.52, 0.33], [0.46, 0.29]]);
    // Africa
    drawBlob([[0.46, 0.36], [0.58, 0.36], [0.63, 0.52], [0.57, 0.74], [0.50, 0.70], [0.45, 0.50]]);
    // Asia
    drawBlob([[0.58, 0.17], [0.82, 0.19], [0.87, 0.34], [0.79, 0.47], [0.67, 0.48], [0.60, 0.36]]);
    // Australia
    drawBlob([[0.77, 0.62], [0.88, 0.63], [0.89, 0.76], [0.79, 0.78], [0.75, 0.70]]);
  });
}

function createMiniPlane(color) {
  const g = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.3,
  });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.36, 12), mat);
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.1), mat);
  wing.position.set(0, 0, -0.02);
  g.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.06), mat);
  tail.position.set(0, 0.02, -0.15);
  g.add(tail);
  return g;
}

/**
 * BASE 5: globe_route (地球航线 / 跨境溯源底座)
 * Supports:
 * - stops: [{ name, metric, desc, lat, lon, color }] (2 to 4 stops)
 * - vehicle: 'plane' | 'orb'
 */
export async function createGlobeRouteBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stopsCfg = config.stops?.length >= 2 ? config.stops : [
    { name: '美国加州实验室', metric: '原料研发', desc: '深海发酵活性提取', lat: 34.0, lon: -118.0, color: '#38bdf8' },
    { name: '中国香港保税仓', metric: '跨境清关', desc: '恒温冷链直飞入港', lat: 22.3, lon: 114.2, color: '#fbbf24' },
    { name: '国内核心仓直达', metric: '次日签收', desc: '一物一码全链路溯源', lat: 31.2, lon: 121.5, color: '#34d399' },
  ];

  const earthGroup = new THREE.Group();
  group.add(earthGroup);

  const R = 1.95;
  const earthTex = makeStylizedEarthTexture(theme);
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(R, 48, 36),
    new THREE.MeshPhysicalMaterial({
      map: earthTex,
      roughness: 0.35,
      metalness: 0.22,
      clearcoat: 0.55,
    })
  );
  earthMesh.castShadow = true;
  earthGroup.add(earthMesh);

  // Outer atmosphere fresnel-like glowing shell
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.045, 40, 28),
    new THREE.MeshBasicMaterial({
      color: theme.primary,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    })
  );
  earthGroup.add(atmo);

  // Subtle orbital radar rings around globe
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(R * 1.24, 0.012, 10, 96),
    new THREE.MeshBasicMaterial({ color: theme.primary, transparent: true, opacity: 0.32 })
  );
  orbitRing.rotation.x = Math.PI * 0.42;
  orbitRing.rotation.y = 0.28;
  earthGroup.add(orbitRing);

  // Build stop beacons on surface
  const stopNodes = stopsCfg.map((st, idx) => {
    const col = st.color || (idx % 2 === 0 ? theme.primary : theme.secondary);
    const pos = latLonToVec3(st.lat ?? 25, st.lon ?? 110, R);
    const normal = pos.clone().normalize();

    const beacon = new THREE.Group();
    beacon.position.copy(pos);
    beacon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.045, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: col, emissive: new THREE.Color(col), emissiveIntensity: 0.9 })
    );
    pin.position.y = 0.14;
    beacon.add(pin);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.07, 0.13, 24),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.02;
    beacon.add(halo);

    earthGroup.add(beacon);
    return { cfg: st, col, pos, beacon, halo };
  });

  // Build great-circle elevated arcs between consecutive stops
  const segments = [];
  for (let i = 0; i < stopNodes.length - 1; i++) {
    const p0 = stopNodes[i].pos;
    const p1 = stopNodes[i + 1].pos;
    const pts = [];
    const steps = 40;
    const chord = p0.distanceTo(p1);
    const arcLift = Math.min(0.52, 0.18 + chord * 0.12);
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const v = p0.clone().lerp(p1, u).normalize().multiplyScalar(R + Math.sin(u * Math.PI) * arcLift);
      pts.push(v);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.028, 10, false);
    const totalIndices = tubeGeo.index.count;
    tubeGeo.setDrawRange(0, 0);
    const tube = new THREE.Mesh(
      tubeGeo,
      new THREE.MeshStandardMaterial({
        color: theme.secondary,
        emissive: new THREE.Color(theme.secondary),
        emissiveIntensity: 0.95,
        roughness: 0.15,
      })
    );
    earthGroup.add(tube);
    segments.push({ curve, tubeGeo, totalIndices });
  }

  // Moving vehicle (mini plane or glowing courier orb)
  const vehicle =
    config.vehicle === 'orb'
      ? new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        )
      : createMiniPlane(theme.secondary);
  earthGroup.add(vehicle);

  function update({ t, localT, duration, progress, audio, layout }) {
    if (layout.isPortrait) {
      earthGroup.position.set(0, 1.95, 0);
      earthGroup.scale.setScalar(0.84);
      engine.camera.position.set(0, 2.35, 7.6);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      earthGroup.position.set(0, 1.75, 0);
      earthGroup.scale.setScalar(0.88);
      engine.camera.position.set(0, 2.25, 6.9);
      engine.camera.lookAt(0, 1.8, 0);
    }

    // Rotate globe smoothly toward the active route midpoint
    const segCount = Math.max(1, segments.length);
    const flyP = easeInOutCubic(clamp((localT - 0.35) / Math.max(1.5, duration * 0.72), 0, 1));
    const segFloat = flyP * segCount;
    const segIdx = Math.min(segCount - 1, Math.floor(segFloat));
    const segLocal = clamp(segFloat - segIdx, 0, 1);

    const targetLon = lerp(
      stopsCfg[0].lon ?? 0,
      stopsCfg[stopsCfg.length - 1].lon ?? 114,
      flyP
    );
    earthGroup.rotation.y = (-targetLon * Math.PI) / 180 + Math.sin(t * 0.4) * 0.08;
    earthGroup.rotation.x = 0.28 + Math.cos(t * 0.35) * 0.04;
    orbitRing.rotation.z = t * 0.25;

    // Reveal arcs progressively & move plane using world-space lookAt
    segments.forEach((seg, idx) => {
      const p = idx < segIdx ? 1 : idx === segIdx ? segLocal : 0;
      const cnt = Math.floor((seg.totalIndices * p) / 3) * 3;
      seg.tubeGeo.setDrawRange(0, cnt);
    });

    earthGroup.updateMatrixWorld(true);
    const curSeg = segments[segIdx];
    if (curSeg) {
      const localPos = curSeg.curve.getPoint(segLocal);
      const aheadPos = curSeg.curve.getPoint(clamp(segLocal + 0.03, 0, 1));
      vehicle.position.copy(localPos);
      const worldAhead = earthGroup.localToWorld(aheadPos.clone());
      vehicle.lookAt(worldAhead);
      vehicle.scale.setScalar(1 + audio.beatEnergy * 0.18);
    }

    stopNodes.forEach((st, i) => {
      const s = 1 + Math.sin(t * 5 + i) * 0.18;
      st.halo.scale.setScalar(s);
    });

    // Project active and arrived stop callouts
    const activeStopIdx = Math.min(stopNodes.length - 1, Math.round(flyP * (stopNodes.length - 1)));
    const callouts = stopNodes.map((st, idx) => {
      const wPos = earthGroup.localToWorld(st.pos.clone().multiplyScalar(1.06));
      const scr = engine.projectToScreen(wPos);
      const side = idx % 2 === 0 ? 'left' : 'right';
      const labelY = layout.isPortrait
        ? layout.height * 0.28 + idx * 126
        : side === 'left'
          ? 320 + Math.floor(idx / 2) * 120
          : 210 + Math.floor(idx / 2) * 120;
      return {
        anchor: scr,
        side,
        labelY,
        cardWidth: layout.isPortrait ? 205 : 245,
        title: st.cfg.name,
        value: st.cfg.metric,
        desc: st.cfg.desc,
        color: st.col,
        active: idx === activeStopIdx,
        opacity: idx === activeStopIdx ? 1.0 : 0.72,
      };
    });

    return { callouts };
  }

  return { group, update };
}
