import * as THREE from 'three';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 25: biz_radar_matrix (3D 多维能力雷达台底座 · 旗舰精修版)
 * - 黑曜石拉丝六角展台底盘 + 发光全息蛛网环
 * - 双方案磨砂水晶倒角多面体叠加 + 发光金属顶点能量珠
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

  // 底部黑曜石圆盘展台 + 金属外圈
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(maxR + 0.25, maxR + 0.42, 0.14, 72),
    new THREE.MeshPhysicalMaterial({
      color: '#0d1729',
      roughness: 0.22,
      metalness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
  );
  disc.position.y = -0.04;
  disc.name = '雷达全息展台';
  stage.add(disc);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(maxR + 0.28, 0.025, 14, 84),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.15, metalness: 0.85, roughness: 0.16 }),
  );
  outerRim.rotation.x = Math.PI / 2;
  outerRim.position.y = 0.038;
  outerRim.name = '展台发光外环';
  stage.add(outerRim);

  // 同心发光多边形蛛网环
  [0.33, 0.66, 1.0].forEach((ratio) => {
    const pts = [];
    for (let i = 0; i <= n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * maxR * ratio, 0.045, Math.sin(a) * maxR * ratio));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    stage.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48 })));
  });

  // 放射轴线
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.045, 0),
      new THREE.Vector3(Math.cos(a) * maxR, 0.045, Math.sin(a) * maxR),
    ]);
    stage.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 })));
  }

  function buildRadarPrism(series, height, yBase, isPrimary) {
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

    const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 });
    geo.rotateX(-Math.PI / 2);
    const col = series.color || '#22d3ee';
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: isPrimary ? 0.24 : 0.58,
        roughness: 0.14,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: isPrimary ? 0.34 : 0.82,
        depthWrite: !isPrimary,
      }),
    );
    mesh.position.y = yBase;
    mesh.name = `${series.name || '雷达方案'}_水晶多面体`;
    stage.add(mesh);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo, 22),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: isPrimary ? 0.88 : 0.72 }),
    );
    edges.position.y = yBase;
    edges.userData.__ignoreInteract = true;
    stage.add(edges);

    const orbs = nodes.map((nd, idx) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 22, 22),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: new THREE.Color(col),
          emissiveIntensity: 1.45,
          metalness: 0.5,
          roughness: 0.15,
        }),
      );
      orb.position.set(nd.x, yBase + height + 0.09, nd.z);
      orb.name = `${series.name || '方案'}_${axes[idx] || idx}`;
      stage.add(orb);
      return { orb, nd };
    });
    return { mesh, edges, orbs, col, name: series.name };
  }

  const prismB = buildRadarPrism(sB, 0.36, 0.06, false);
  const prismA = buildRadarPrism(sA, 0.62, 0.08, true);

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
    prismA.mesh.scale.set(popA, popA * (1 + audio.beatEnergy * 0.12), popA);
    prismA.edges.scale.copy(prismA.mesh.scale);
    prismB.mesh.scale.set(popB, popB, popB);
    prismB.edges.scale.copy(prismB.mesh.scale);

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
          pos: engine.projectToScreen(new THREE.Vector3(0, 0.82, 0).applyMatrix4(stage.matrixWorld)),
          sub: '3D RADAR MATRIX',
          text: `${sA.name} vs ${sB.name}`,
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
