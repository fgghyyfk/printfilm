import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeInOutCubic, lerp, makeCanvasTexture } from '../engine/core.js';

function createStationMesh(type, color, theme) {
  const st = new THREE.Group();
  const metalMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.72,
    roughness: 0.25,
    clearcoat: 0.5,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    transmission: 0.72,
    transparent: true,
    opacity: 0.52,
  });

  // Illuminated floor dock pad
  const pad = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.14, 2.2, 4, 0.04), metalMat);
  pad.position.y = 0.07;
  pad.receiveShadow = true;
  st.add(pad);

  const statusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 0.96, 36),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  statusRing.rotation.x = -Math.PI / 2;
  statusRing.position.set(0, 0.15, 0);
  st.add(statusRing);

  const animRefs = { statusRing, dynamicParts: [] };

  if (type === 'reactor') {
    // Glass reaction vessel positioned behind belt + feed pipe arching over belt
    const tankBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.35, 28), metalMat);
    tankBase.position.set(0, 0.32, -0.78);
    st.add(tankBase);

    const glassTank = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.65, 28), glassMat);
    glassTank.position.set(0, 1.32, -0.78);
    st.add(glassTank);

    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 1.2, 24), glowMat);
    liquid.position.set(0, 1.12, -0.78);
    st.add(liquid);
    animRefs.dynamicParts.push({ kind: 'liquid', mesh: liquid });

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.62, 0.24, 28), metalMat);
    cap.position.set(0, 2.22, -0.78);
    st.add(cap);

    // Overhead dispenser arm reaching over conveyor
    const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.2, 1.15, 3, 0.04), metalMat);
    bridge.position.set(0, 2.02, -0.35);
    st.add(bridge);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.36, 18), glowMat);
    nozzle.position.set(0, 1.76, 0.0);
    st.add(nozzle);
    animRefs.dynamicParts.push({ kind: 'nozzle', mesh: nozzle });
  } else if (type === 'scanner') {
    // Twin-pillar laser QC scanner arch spanning conveyor
    [-0.75, 0.75].forEach((z) => {
      const pillar = new THREE.Mesh(new RoundedBoxGeometry(0.28, 2.1, 0.28, 3, 0.04), metalMat);
      pillar.position.set(0, 1.12, z);
      pillar.castShadow = true;
      st.add(pillar);
    });
    const topBar = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.28, 1.85, 3, 0.05), metalMat);
    topBar.position.set(0, 2.18, 0);
    st.add(topBar);

    const laserCurtain = new THREE.Mesh(
      new THREE.PlaneGeometry(0.08, 1.45),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    laserCurtain.rotation.y = Math.PI / 2;
    laserCurtain.scale.x = 16;
    laserCurtain.position.set(0, 1.32, 0);
    st.add(laserCurtain);
    animRefs.dynamicParts.push({ kind: 'laser', mesh: laserCurtain });
  } else if (type === 'filler') {
    // Precision sterile gantry press / robotic head
    const backPost = new THREE.Mesh(new RoundedBoxGeometry(0.45, 2.35, 0.42, 4, 0.05), metalMat);
    backPost.position.set(0, 1.25, -0.82);
    st.add(backPost);

    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.28, 1.1, 3, 0.04), metalMat);
    arm.position.set(0, 2.18, -0.35);
    st.add(arm);

    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.75, 16), glowMat);
    piston.position.set(0, 1.68, 0);
    st.add(piston);
    animRefs.dynamicParts.push({ kind: 'piston', mesh: piston });
  } else {
    // 'packager' / smart robotic seal & output bay
    const frame = new THREE.Mesh(new RoundedBoxGeometry(1.55, 1.95, 1.75, 4, 0.06), glassMat);
    frame.position.set(0, 1.2, 0);
    st.add(frame);

    const roof = new THREE.Mesh(new RoundedBoxGeometry(1.66, 0.22, 1.86, 4, 0.05), metalMat);
    roof.position.set(0, 2.22, 0);
    st.add(roof);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), glowMat);
    beacon.position.set(0, 2.42, 0);
    st.add(beacon);
    animRefs.dynamicParts.push({ kind: 'beacon', mesh: beacon });
  }

  return { group: st, animRefs };
}

/**
 * BASE 4: factory_pipeline (工厂产线 / 工艺流程底座)
 * Supports:
 * - stations: [{ type: 'reactor'|'scanner'|'filler'|'packager', title, metric, desc, color }]
 * - itemStyle: 'capsule' | 'chip' | 'bottle'
 */
export async function createFactoryPipelineBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stationsCfg = config.stations || [
    { type: 'reactor', title: '01 原料生物发酵', metric: '99.2% 活性', desc: '恒温无菌反应釜提纯', color: '#38bdf8' },
    { type: 'filler', title: '02 精密微囊封装', metric: '±0.01ml', desc: '纳米双层锁鲜灌装', color: '#a855f7' },
    { type: 'scanner', title: '03 AI 激光质检', metric: '100% 全检', desc: '毫秒级光学缺陷剔除', color: '#34d399' },
    { type: 'packager', title: '04 溯源封箱出厂', metric: '一物一码', desc: '自动化封装直发全球', color: '#fbbf24' },
  ];

  const count = stationsCfg.length;
  const spacing = 3.2;
  const totalLen = (count - 1) * spacing + 4.4;
  const startX = -((count - 1) * spacing) / 2;

  const lineRoot = new THREE.Group();
  group.add(lineRoot);

  // Moving Conveyor Belt Texture (scrolling neon chevrons)
  const beltTex = makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 6;
    for (let x = -64; x < w + 64; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x + 28, h / 2);
      ctx.lineTo(x, h - 18);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, 0, w, 8);
    ctx.fillRect(0, h - 8, w, 8);
  });
  beltTex.wrapS = THREE.RepeatWrapping;
  beltTex.wrapT = THREE.RepeatWrapping;
  beltTex.repeat.set(totalLen * 0.75, 1);

  const beltTop = new THREE.Mesh(
    new THREE.BoxGeometry(totalLen, 0.14, 1.08),
    new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.4, metalness: 0.3 })
  );
  beltTop.position.set(0, 0.62, 0);
  beltTop.receiveShadow = true;
  lineRoot.add(beltTop);

  // Metallic conveyor rails & support legs
  const railMat = new THREE.MeshPhysicalMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 });
  [-0.58, 0.58].forEach((z) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(totalLen + 0.1, 0.22, 0.08), railMat);
    rail.position.set(0, 0.62, z);
    lineRoot.add(rail);
  });
  for (let i = 0; i <= count; i++) {
    const lx = lerp(-totalLen / 2 + 0.6, totalLen / 2 - 0.6, i / count);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 1.15), railMat);
    leg.position.set(lx, 0.29, 0);
    lineRoot.add(leg);
  }

  // Build Stations
  const stations = stationsCfg.map((sc, i) => {
    const x = startX + i * spacing;
    const col = sc.color || (i % 2 === 0 ? theme.primary : theme.secondary);
    const built = createStationMesh(sc.type || 'reactor', col, theme);
    built.group.position.set(x, 0, 0);
    lineRoot.add(built.group);
    return { cfg: sc, index: i, x, col, ...built };
  });

  // Moving product items gliding down the conveyor
  const itemCount = 7;
  const items = [];
  const itemStyle = config.itemStyle || 'capsule';
  for (let i = 0; i < itemCount; i++) {
    const itemGroup = new THREE.Group();
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: theme.primary,
      emissive: new THREE.Color(theme.primary),
      emissiveIntensity: 0.45,
      roughness: 0.15,
      clearcoat: 1.0,
    });
    const rawMesh =
      itemStyle === 'chip'
        ? new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.12, 0.46, 3, 0.03), coreMat)
        : new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.26, 10, 18), coreMat);
    rawMesh.position.y = itemStyle === 'chip' ? 0.08 : 0.28;
    rawMesh.castShadow = true;

    // Sealed finished golden/accent box (appears after passing final station)
    const boxMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.46, 0.48, 4, 0.06),
      new THREE.MeshPhysicalMaterial({
        color: theme.secondary,
        emissive: new THREE.Color(theme.secondary),
        emissiveIntensity: 0.28,
        roughness: 0.2,
        metalness: 0.35,
        clearcoat: 0.85,
      })
    );
    boxMesh.position.y = 0.24;
    boxMesh.castShadow = true;
    boxMesh.visible = false;

    itemGroup.add(rawMesh, boxMesh);
    itemGroup.position.set(0, 0.69, 0);
    lineRoot.add(itemGroup);
    items.push({ group: itemGroup, rawMesh, boxMesh, coreMat, phase: i / itemCount });
  }

  function update({ t, localT, duration, progress, audio, layout }) {
    // Scroll conveyor belt UV smoothly
    beltTex.offset.x = -t * 0.65;

    // Determine which station the camera focuses on sequentially
    const segF = clamp(progress * count, 0, count - 0.001);
    const activeIdx = Math.floor(segF);
    const smoothIdx = easeInOutCubic(clamp((progress - 0.04) / 0.9, 0, 1)) * (count - 1);
    const focusX = lerp(startX, startX + (count - 1) * spacing, smoothIdx / Math.max(1, count - 1));

    // Smooth cinematic dolly camera following the pipeline (wide enough to frame active station + belt cleanly)
    if (layout.isPortrait) {
      const camZ = 9.0;
      engine.camera.position.set(focusX + Math.sin(t * 0.5) * 0.3, 3.35, camZ);
      engine.camera.lookAt(focusX, 1.35, 0);
    } else {
      const camZ = 7.1;
      engine.camera.position.set(focusX + Math.sin(t * 0.5) * 0.4, 3.05, camZ);
      engine.camera.lookAt(focusX, 1.35, 0);
    }

    // Move product items along the full conveyor length
    const minX = -totalLen / 2 + 0.4;
    const maxX = totalLen / 2 - 0.4;
    const packX = stations[stations.length - 1]?.x ?? 0;

    items.forEach((it) => {
      const u = (it.phase + t * 0.14) % 1;
      const x = lerp(minX, maxX, u);
      it.group.position.x = x;
      const isSealed = x > packX + 0.25;
      it.rawMesh.visible = !isSealed;
      it.boxMesh.visible = isSealed;
      it.rawMesh.rotation.y = t * 1.8;
      // Glow intensifies as item advances along stations
      it.coreMat.emissiveIntensity = 0.25 + u * 0.75 + audio.beatEnergy * 0.25;
    });

    // Animate station mechanisms
    stations.forEach((st, i) => {
      const isActive = i === activeIdx;
      st.animRefs.statusRing.material.opacity = isActive ? 0.75 + Math.sin(t * 8) * 0.2 : 0.22;
      const ringS = isActive ? 1.08 + audio.beatEnergy * 0.08 : 0.95;
      st.animRefs.statusRing.scale.set(ringS, ringS, 1);

      st.animRefs.dynamicParts.forEach((dp) => {
        if (dp.kind === 'piston') {
          dp.mesh.position.y = 1.62 - Math.abs(Math.sin(t * 4.2 + i)) * 0.34;
        } else if (dp.kind === 'laser') {
          dp.mesh.material.opacity = 0.25 + 0.55 * Math.abs(Math.sin(t * 7.5));
        } else if (dp.kind === 'liquid') {
          dp.mesh.scale.y = 0.92 + Math.sin(t * 3.5) * 0.08;
        } else if (dp.kind === 'beacon') {
          dp.mesh.scale.setScalar(1 + (isActive ? 0.25 * Math.abs(Math.sin(t * 6)) : 0));
        }
      });
    });

    // Project active station Callout + subtle badges for neighboring stations
    lineRoot.updateMatrixWorld(true);
    const callouts = [];
    const activeSt = stations[activeIdx];
    if (activeSt) {
      const worldTop = new THREE.Vector3(activeSt.x, 2.25, 0).applyMatrix4(lineRoot.matrixWorld);
      const scr = engine.projectToScreen(worldTop);
      callouts.push({
        anchor: scr,
        side: layout.isPortrait ? 'right' : 'right',
        labelX: layout.isPortrait ? (layout.width - 260) / 2 : undefined,
        labelY: layout.isPortrait ? layout.height * 0.27 : layout.height * 0.22,
        cardWidth: layout.isPortrait ? 260 : 270,
        title: activeSt.cfg.title,
        value: activeSt.cfg.metric,
        desc: activeSt.cfg.desc,
        color: activeSt.col,
        active: true,
        opacity: 1,
      });
    }

    // Floating step pills only for stations visibly inside viewport margins
    const floatLabels = stations
      .map((st, idx) => {
        const p = new THREE.Vector3(st.x, 0.24, 0.92).applyMatrix4(lineRoot.matrixWorld);
        const scr = engine.projectToScreen(p);
        if (!scr.visible || scr.x < 70 || scr.x > layout.width - 70) return null;
        return {
          pos: scr,
          text: `STEP 0${idx + 1}`,
          color: st.col,
          opacity: idx === activeIdx ? 1.0 : 0.52,
          scale: idx === activeIdx ? 1.05 : 0.85,
          variant: 'pill',
        };
      })
      .filter(Boolean);

    return { callouts, floatLabels };
  }

  return { group, update };
}
