import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  makeCanvasTexture,
} from '../engine/core.js';
import { createMascot } from '../engine/mascot.js';

/**
 * BASE 1: knowledge_charts (知识科普图表 + 吉祥物讲解 + 动态数字跳动底座)
 * Supports:
 * - chartType: 'bar' | 'line' | 'combo'
 * - bars: [{ label, value, suffix, color, highlight }]
 * - line: { color, suffix, points: [{ label, value }] }
 * - mascot: { enabled, style: 'bot'|'cat'|'dr_cube', pose, bubbleText }
 */
export async function createKnowledgeChartsBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const chartType = config.chartType || 'combo';
  const barsCfg = config.bars || [
    { label: '0m', value: 15, suffix: '%' },
    { label: '15m', value: 52, suffix: '%' },
    { label: '45m', value: 96, suffix: '%', highlight: true },
    { label: '3h', value: 68, suffix: '%' },
    { label: '6h', value: 34, suffix: '%' },
  ];
  const lineCfg = config.line || {
    color: theme.secondary,
    suffix: '%',
    points: barsCfg.map((b) => ({ label: b.label, value: b.value })),
  };

  const chartRoot = new THREE.Group();
  group.add(chartRoot);

  const chartW = 5.4;
  const chartH = 3.2;
  const baseY = 0.22;

  // Sleek beveled pedestal deck
  const deck = new THREE.Mesh(
    new RoundedBoxGeometry(chartW + 1.1, 0.22, 2.2, 5, 0.06),
    new THREE.MeshPhysicalMaterial({
      color: theme.isDark ? 0x11233e : 0xffffff,
      roughness: 0.28,
      metalness: 0.22,
      clearcoat: 0.6,
    })
  );
  deck.position.set(0, baseY - 0.11, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  chartRoot.add(deck);

  // Subtle glowing front trim strip
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(chartW + 0.9, 0.04, 0.05),
    new THREE.MeshBasicMaterial({ color: theme.primary })
  );
  trim.position.set(0, baseY - 0.02, 1.09);
  chartRoot.add(trim);

  // Translucent frosted glass backdrop grid board
  const gridTex = makeCanvasTexture(1024, 640, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = theme.isDark ? 'rgba(15, 29, 52, 0.55)' : 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = theme.isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(71, 85, 105, 0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 4; i++) {
      const y = (h / 5) * i;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  });
  const backBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(chartW + 0.6, chartH + 0.45),
    new THREE.MeshBasicMaterial({
      map: gridTex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    })
  );
  backBoard.position.set(0, baseY + (chartH + 0.45) / 2, -0.78);
  chartRoot.add(backBoard);

  // Determine global max value for clean scaling
  const allVals = [
    ...(chartType !== 'line' ? barsCfg.map((b) => b.value) : []),
    ...(chartType !== 'bar' ? (lineCfg.points || []).map((p) => p.value) : []),
  ];
  const maxVal = config.maxValue || Math.max(...allVals, 10) * 1.12;

  // --- 3D Bars ---
  const barMeshes = [];
  if (chartType === 'bar' || chartType === 'combo') {
    const n = barsCfg.length;
    const stepX = chartW / Math.max(1, n);
    const barW = Math.min(0.68, stepX * 0.54);
    const barD = 0.52;

    barsCfg.forEach((b, i) => {
      const x = -chartW / 2 + stepX * (i + 0.5);
      const targetH = Math.max(0.12, (b.value / maxVal) * chartH);
      const col = b.color || (b.highlight ? theme.secondary : theme.primary);

      const barGroup = new THREE.Group();
      barGroup.position.set(x, baseY, chartType === 'combo' ? -0.18 : 0);

      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.2,
        metalness: 0.15,
        clearcoat: 0.85,
        emissive: new THREE.Color(col),
        emissiveIntensity: b.highlight ? 0.42 : 0.2,
        transparent: chartType === 'combo',
        opacity: chartType === 'combo' ? 0.82 : 0.96,
      });
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(barW, 1, barD, 4, 0.06), mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      barGroup.add(mesh);

      // Glowing top cap plate
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(barW * 0.92, 0.045, barD * 0.92),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      barGroup.add(cap);

      // Crisp X-axis label plate on front bevel of pedestal (clear of deck top)
      const labelTex = makeCanvasTexture(256, 96, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = theme.isDark ? '#f1f5f9' : '#0f172a';
        ctx.font = '900 48px "PingFang SC", "Helvetica Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.label ?? ''), w / 2, h / 2);
      });
      const labelPlate = new THREE.Mesh(
        new THREE.PlaneGeometry(stepX * 0.92, 0.36),
        new THREE.MeshBasicMaterial({ map: labelTex, transparent: true })
      );
      labelPlate.position.set(0, 0.08, 0.92);
      labelPlate.rotation.x = -Math.PI * 0.24;
      barGroup.add(labelPlate);

      chartRoot.add(barGroup);
      barMeshes.push({
        cfg: b,
        index: i,
        x,
        targetH,
        color: col,
        barGroup,
        mesh,
        cap,
      });
    });
  }

  // --- 3D Animated Line Chart + Translucent Area Ribbon ---
  let lineObj = null;
  if (chartType === 'line' || chartType === 'combo') {
    const pts = lineCfg.points || [];
    const n = pts.length;
    const stepX = chartW / Math.max(1, n);
    const zPos = chartType === 'combo' ? 0.28 : 0.0;
    const lineColor = lineCfg.color || theme.secondary;

    const vecPts = pts.map((p, i) => {
      const x = -chartW / 2 + stepX * (i + 0.5);
      const y = baseY + Math.max(0.14, (p.value / maxVal) * chartH);
      return new THREE.Vector3(x, y, zPos);
    });

    // If pure line chart, draw X-axis labels cleanly too
    if (chartType === 'line') {
      pts.forEach((p, i) => {
        const x = vecPts[i].x;
        const labelTex = makeCanvasTexture(256, 96, (ctx, w, h) => {
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = theme.isDark ? '#e2e8f0' : '#0f172a';
          ctx.font = 'bold 46px "PingFang SC", "Helvetica Neue", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(p.label ?? ''), w / 2, h / 2);
        });
        const plate = new THREE.Mesh(
          new THREE.PlaneGeometry(stepX * 0.9, 0.34),
          new THREE.MeshBasicMaterial({ map: labelTex, transparent: true })
        );
        plate.position.set(x, baseY + 0.08, 0.92);
        plate.rotation.x = -Math.PI * 0.24;
        chartRoot.add(plate);
      });
    }

    const curve = new THREE.CatmullRomCurve3(vecPts, false, 'catmullrom', 0.35);
    const tubularSegments = 140;
    const radialSegments = 12;
    const tubeGeo = new THREE.TubeGeometry(curve, tubularSegments, 0.068, radialSegments, false);
    const totalIndices = tubeGeo.index.count;
    tubeGeo.setDrawRange(0, 0);

    const tubeMat = new THREE.MeshStandardMaterial({
      color: lineColor,
      emissive: new THREE.Color(lineColor),
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.25,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    chartRoot.add(tubeMesh);

    // Translucent area curtain under the curve (pre-built indexed ribbon, revealed with setDrawRange!)
    const ribbonSamples = 140;
    const ribPos = new Float32Array((ribbonSamples + 1) * 2 * 3);
    const ribUv = new Float32Array((ribbonSamples + 1) * 2 * 2);
    const ribIdx = [];
    for (let i = 0; i <= ribbonSamples; i++) {
      const u = i / ribbonSamples;
      const p = curve.getPoint(u);
      // Top vertex
      ribPos[i * 6 + 0] = p.x;
      ribPos[i * 6 + 1] = p.y;
      ribPos[i * 6 + 2] = p.z - 0.02;
      // Bottom vertex
      ribPos[i * 6 + 3] = p.x;
      ribPos[i * 6 + 4] = baseY + 0.01;
      ribPos[i * 6 + 5] = p.z - 0.02;

      ribUv[i * 4 + 0] = u;
      ribUv[i * 4 + 1] = 1;
      ribUv[i * 4 + 2] = u;
      ribUv[i * 4 + 3] = 0;

      if (i < ribbonSamples) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        ribIdx.push(a, b, c, c, b, d);
      }
    }
    const ribGeo = new THREE.BufferGeometry();
    ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
    ribGeo.setAttribute('uv', new THREE.BufferAttribute(ribUv, 2));
    ribGeo.setIndex(ribIdx);
    ribGeo.setDrawRange(0, 0);

    const areaTex = makeCanvasTexture(32, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, lineColor);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const ribMesh = new THREE.Mesh(
      ribGeo,
      new THREE.MeshBasicMaterial({
        map: areaTex,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    chartRoot.add(ribMesh);

    // Glowing data-point spheres
    const nodes = vecPts.map((v, i) => {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 20, 20),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: new THREE.Color(lineColor),
          emissiveIntensity: 0.9,
          roughness: 0.1,
        })
      );
      sp.position.copy(v);
      sp.scale.setScalar(0.001);
      chartRoot.add(sp);
      return { mesh: sp, pos: v, pt: pts[i], frac: i / Math.max(1, n - 1) };
    });

    // Leading tracer orb
    const tracer = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 22, 22),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const tracerGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.17, 0.26, 32),
      new THREE.MeshBasicMaterial({
        color: lineColor,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
      })
    );
    tracer.add(tracerGlow);
    chartRoot.add(tracer);

    lineObj = {
      curve,
      tubeGeo,
      totalIndices,
      ribGeo,
      ribTotalIndices: ribIdx.length,
      nodes,
      tracer,
      tracerGlow,
      pts,
      lineColor,
      suffix: lineCfg.suffix ?? '',
    };
  }

  // --- Optional 3D Mascot Explainer (only when enabled && mode !== '2d_sprite') ---
  let mascot = null;
  const mascotCfg = config.mascot || { enabled: false };
  if (mascotCfg.enabled === true && mascotCfg.mode !== '2d_sprite') {
    mascot = createMascot({
      style: mascotCfg.style || 'bot',
      primary: theme.primary,
      secondary: theme.secondary,
    });
    group.add(mascot.group);
  }

  function update({ t, localT, duration, progress, audio, layout }) {
    // Adaptive framing: when mascot is off, center and enlarge chart cleanly for flagship infographic look
    if (layout.isPortrait) {
      if (mascot) {
        chartRoot.position.set(0, 1.05, -0.5);
        chartRoot.scale.setScalar(0.76);
      } else {
        chartRoot.position.set(0, 0.55, -0.35);
        chartRoot.scale.setScalar(0.84);
      }
      const camX = Math.sin(t * 0.45) * 0.4;
      engine.camera.position.set(camX, 2.75, mascot ? 11.4 : 10.6);
      engine.camera.lookAt(0, mascot ? 1.75 : 1.85, 0);
      if (mascot) {
        mascot.group.position.set(-1.32, -0.45, 2.1);
        mascot.group.rotation.y = 0.48;
        mascot.group.scale.setScalar(0.84);
      }
    } else {
      chartRoot.position.set(mascot ? 0.95 : 0, 0.05, -0.2);
      chartRoot.scale.setScalar(mascot ? 0.88 : 0.96);
      const camX = Math.sin(t * 0.45) * 0.5;
      engine.camera.position.set(camX, 2.65, 8.6);
      engine.camera.lookAt(mascot ? 0.2 : 0, 1.65, 0);
      if (mascot) {
        mascot.group.position.set(-3.15, 0.0, 1.05);
        mascot.group.rotation.y = 0.52;
        mascot.group.scale.setScalar(0.95);
      }
    }

    const floatLabels = [];
    chartRoot.updateMatrixWorld(true);

    // Animate 3D Bars
    barMeshes.forEach((b, idx) => {
      const delay = 0.25 + idx * 0.18;
      const growP = clamp((localT - delay) / 0.85, 0, 1);
      const eased = easeOutBack(growP, 1.15);
      const beatBoost = b.cfg.highlight ? 1 + audio.beatEnergy * 0.05 : 1;
      const curH = Math.max(0.02, b.targetH * eased * beatBoost);
      b.mesh.scale.y = curH;
      b.mesh.position.y = curH / 2;
      b.cap.position.y = curH + 0.024;
      b.cap.visible = growP > 0.05;

      // Floating live count-up badge above each bar
      if (growP > 0.12) {
        const displayVal = lerp(0, b.cfg.value, easeOutCubic(growP));
        const worldTop = new THREE.Vector3(0, curH + 0.26, 0).applyMatrix4(b.barGroup.matrixWorld);
        const scr = engine.projectToScreen(worldTop);
        const decimals = Number.isInteger(b.cfg.value) ? 0 : 1;
        floatLabels.push({
          pos: scr,
          text: `${displayVal.toFixed(decimals)}${b.cfg.suffix ?? ''}`,
          color: b.color,
          opacity: clamp((growP - 0.12) * 3, 0, 1),
          scale: b.cfg.highlight ? 1.12 : 0.94,
          variant: 'pill',
        });
      }
    });

    // Animate 3D Line & Ribbon
    if (lineObj) {
      const lineDelay = chartType === 'combo' ? 0.9 : 0.25;
      const lineDur = Math.min(2.6, Math.max(1.4, duration * 0.52));
      const drawP = easeInOutCubic(clamp((localT - lineDelay) / lineDur, 0, 1));

      // Align draw count to multiples of 3 (triangles)
      const tubeCount = Math.floor((lineObj.totalIndices * drawP) / 3) * 3;
      lineObj.tubeGeo.setDrawRange(0, tubeCount);

      const ribCount = Math.floor((lineObj.ribTotalIndices * drawP) / 6) * 6;
      lineObj.ribGeo.setDrawRange(0, ribCount);

      // Pop nodes as curve passes each point
      lineObj.nodes.forEach((nd) => {
        const nodeP = clamp((drawP - nd.frac + 0.04) / 0.12, 0, 1);
        const s = nodeP > 0 ? easeOutBack(nodeP, 1.8) * (1 + audio.beatEnergy * 0.12) : 0.001;
        nd.mesh.scale.setScalar(s);
      });

      // Moving tracer orb + floating tracer readout
      if (drawP > 0.01) {
        const pt = lineObj.curve.getPoint(drawP);
        lineObj.tracer.visible = true;
        lineObj.tracer.position.copy(pt);
        lineObj.tracerGlow.lookAt(engine.camera.position);
        const pulse = 1 + Math.sin(t * 9) * 0.15;
        lineObj.tracerGlow.scale.setScalar(pulse);

        // Interpolate numeric value at current curve progress
        const nPts = lineObj.pts.length;
        const fIdx = drawP * (nPts - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(nPts - 1, i0 + 1);
        const curVal = lerp(lineObj.pts[i0].value, lineObj.pts[i1].value, fIdx - i0);
        const curLabel = lineObj.pts[Math.round(fIdx)]?.label || '';

        const worldTracer = pt.clone().add(new THREE.Vector3(0, 0.34, 0)).applyMatrix4(chartRoot.matrixWorld);
        floatLabels.push({
          pos: engine.projectToScreen(worldTracer),
          sub: curLabel,
          text: `${curVal.toFixed(curVal % 1 === 0 ? 0 : 1)}${lineObj.suffix}`,
          color: lineObj.lineColor,
          opacity: 1,
          scale: 1.08,
          variant: 'tracer',
        });
      } else {
        lineObj.tracer.visible = false;
      }
    }

    // Update Mascot + optional floating speech bubble
    if (mascot) {
      const pose =
        progress > 0.78
          ? (mascotCfg.endPose || 'celebrate')
          : (mascotCfg.pose || 'point_right');
      mascot.update(t, {
        pose,
        talkEnergy: audio.talkEnergy,
        beatEnergy: audio.beatEnergy,
      });

      if (mascotCfg.bubbleText && localT > 0.45) {
        mascot.group.updateMatrixWorld(true);
        const headWorld = new THREE.Vector3(layout.isPortrait ? 0.65 : 0.72, 1.78, 0.15).applyMatrix4(mascot.group.matrixWorld);
        const bPop = easeOutBack(clamp((localT - 0.45) / 0.4, 0, 1), 1.6);
        floatLabels.push({
          pos: engine.projectToScreen(headWorld),
          text: mascotCfg.bubbleText,
          color: theme.secondary,
          opacity: clamp((localT - 0.45) * 3, 0, 1),
          scale: bPop,
          variant: 'bubble',
        });
      }
    }

    return { floatLabels };
  }

  return { group, update };
}
