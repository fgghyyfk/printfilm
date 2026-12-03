import * as THREE from 'three';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 25: biz_radar_matrix (3D 多维能力雷达台底座)
 * 支持：六维发光雷达蛛网底盘 + 双方案立体半透明能量多面体叠加对比 + 顶点能量柱。
 */
export async function createBizRadarMatrixBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const axes = Array.isArray(config.axes) && config.axes.length >= 4
    ? config.axes.slice(0, 6)
    : ['核心性能', '续航表现', '性价比', '生态联动', '工业设计', '售后体验'];
  const n = axes.length;
  const sA = config.seriesA || { name: '旗舰方案', color: '#22d3ee', values: [95, 92, 84, 96, 90, 94] };
  const sB = config.seriesB || { name: '传统方案', color: '#f97316', values: [68, 62, 75, 58, 66, 60] };
  const maxR = 2.35;

  // 同心多边形蛛网环
  [0.33, 0.66, 1.0].forEach((ratio) => {
    const pts = [];
    for (let i = 0; i <= n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * maxR * ratio, 0.04, Math.sin(a) * maxR * ratio));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    stage.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })));
  });

  // 放射轴线
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(Math.cos(a) * maxR, 0.04, Math.sin(a) * maxR),
    ]);
    stage.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })));
  }

  function buildRadarPrism(series, height, yBase) {
    const vals = series.values || [];
    const shape = new THREE.Shape();
    const nodes = [];
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const r = (clamp(Number(vals[i] || 60) / 100, 0.15, 1.0)) * maxR;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
      nodes.push({ x, z: -y, val: Number(vals[i] || 60), a });
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    const col = series.color || '#22d3ee';
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.38,
        roughness: 0.2,
        transparent: true,
        opacity: 0.52,
      }),
    );
    mesh.position.y = yBase;
    stage.add(mesh);

    const orbs = nodes.map((nd) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        new THREE.MeshBasicMaterial({ color: col }),
      );
      orb.position.set(nd.x, yBase + height + 0.08, nd.z);
      stage.add(orb);
      return { orb, nd };
    });
    return { mesh, orbs, col, name: series.name };
  }

  const prismB = buildRadarPrism(sB, 0.32, 0.06);
  const prismA = buildRadarPrism(sA, 0.56, 0.08);

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 1.55, 0);
      stage.scale.setScalar(0.74);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.7, 5.1, 7.6);
      engine.camera.lookAt(0, 1.45, 0);
    } else {
      stage.position.set(0, 1.25, 0);
      stage.scale.setScalar(0.95);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.9, 4.3, 6.2);
      engine.camera.lookAt(0, 1.25, 0);
    }

    stage.rotation.y = t * 0.26;
    const popA = easeOutBack(clamp((localT - 0.15) / 0.6, 0, 1), 1.4);
    const popB = easeOutBack(clamp(localT / 0.55, 0, 1), 1.3);
    prismA.mesh.scale.set(popA, popA * (1 + audio.beatEnergy * 0.14), popA);
    prismB.mesh.scale.set(popB, popB, popB);

    const activeIdx = Math.min(n - 1, Math.floor(clamp(progress, 0, 0.999) * n));
    stage.updateMatrixWorld(true);
    const focusOrb = prismA.orbs[activeIdx];
    const focusPos = focusOrb.orb.getWorldPosition(new THREE.Vector3());

    return {
      callouts: [
        {
          anchor: engine.projectToScreen(focusPos),
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.27 : 230,
          cardWidth: layout.isPortrait ? 196 : 238,
          title: `${axes[activeIdx]} · 维度实测`,
          value: `${sA.name} ${focusOrb.nd.val} 分`,
          desc: `对比 ${sB.name} ${prismB.orbs[activeIdx].nd.val} 分`,
          color: prismA.col,
          active: true,
          opacity: clamp(localT * 2, 0, 1),
        },
      ],
      floatLabels: [
        {
          pos: engine.projectToScreen(new THREE.Vector3(0, 1.35, 0).applyMatrix4(stage.matrixWorld)),
          sub: `${sA.name} vs ${sB.name}`,
          text: `${n} 维能力雷达对比`,
          color: prismA.col,
          opacity: clamp(localT * 2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
