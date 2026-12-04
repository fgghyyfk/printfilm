import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

/**
 * BASE 24: biz_compound_tower (3D 复利阶梯与资产雪球底座 · 旗舰精修版)
 * - 倒角黑金阳极氧化立柱 + 底部台阶展台 + 顶面发光金属镶边
 * - 双层材质鎏金财富雪球（高光金属核 + 通透清漆玻璃外层）沿阶梯滚大登顶
 */
export async function createBizCompoundTowerBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const rateLabel = String(config.rateLabel || '年化复利 15%');
  const stepsCfg = config.steps?.length >= 3 ? config.steps.slice(0, 7) : [
    { year: '第1年', value: 10, unit: '万' },
    { year: '第3年', value: 15, unit: '万' },
    { year: '第5年', value: 24, unit: '万' },
    { year: '第8年', value: 45, unit: '万' },
    { year: '第10年', value: 78, unit: '万' },
    { year: '第15年', value: 165, unit: '万', highlight: true },
  ];

  const maxVal = Math.max(...stepsCfg.map((s) => Number(s.value || 1)), 1);
  const spacing = 0.88;
  const totalW = (stepsCfg.length - 1) * spacing + 1.5;
  const startX = -((stepsCfg.length - 1) * spacing) / 2;

  // 底部倒角黑曜石展台底座 + 金色微镶边
  const plinth = new THREE.Mesh(
    new RoundedBoxGeometry(totalW, 0.16, 1.48, 4, 0.045),
    new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      roughness: 0.24,
      metalness: 0.72,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
  );
  plinth.position.y = 0.08;
  plinth.name = '黑曜石展台基座';
  stage.add(plinth);

  const plinthTrim = new THREE.Mesh(
    new RoundedBoxGeometry(totalW + 0.04, 0.025, 1.52, 2, 0.01),
    new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#f59e0b',
      emissiveIntensity: 0.65,
      metalness: 0.9,
      roughness: 0.18,
    }),
  );
  plinthTrim.position.y = 0.165;
  plinthTrim.name = '鎏金装饰镶边';
  stage.add(plinthTrim);

  const towers = stepsCfg.map((st, idx) => {
    const val = Number(st.value || 1);
    const h = 0.48 + (val / maxVal) * 2.9;
    const isHi = Boolean(st.highlight) || idx === stepsCfg.length - 1;
    const col = isHi ? '#facc15' : (theme.primary || '#eab308');

    const mat = new THREE.MeshPhysicalMaterial({
      color: isHi ? '#d97706' : '#162032',
      emissive: new THREE.Color(col),
      emissiveIntensity: isHi ? 0.42 : 0.12,
      roughness: isHi ? 0.16 : 0.24,
      metalness: isHi ? 0.88 : 0.78,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(0.62, h, 0.62, 4, 0.065), mat);
    mesh.name = `${st.year || `柱${idx + 1}`}_阶梯柱`;
    const x = startX + idx * spacing;
    mesh.position.set(x, 0.16 + h * 0.5, 0);
    stage.add(mesh);

    const cap = new THREE.Mesh(
      new RoundedBoxGeometry(0.66, 0.075, 0.66, 3, 0.028),
      new THREE.MeshStandardMaterial({
        color: isHi ? '#fef08a' : col,
        emissive: new THREE.Color(isHi ? '#fde047' : col),
        emissiveIntensity: isHi ? 1.15 : 0.72,
        metalness: 0.75,
        roughness: 0.18,
      }),
    );
    cap.name = `${st.year || `柱${idx + 1}`}_顶盖`;
    cap.position.set(x, 0.16 + h + 0.035, 0);
    stage.add(cap);
    return { cfg: st, mesh, cap, x, h, col, isHi };
  });

  // 双层鎏金复利雪球（内核高光纯金 + 外层晶透护壳）
  const snowballGroup = new THREE.Group();
  const snowballCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 36, 36),
    new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.62,
      roughness: 0.12,
      metalness: 0.92,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
  );
  snowballCore.name = '鎏金财富雪球';
  const snowballAura = new THREE.Mesh(
    new THREE.SphereGeometry(0.295, 32, 32),
    new THREE.MeshPhysicalMaterial({
      color: '#fef08a',
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.65,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1.0,
    }),
  );
  snowballAura.userData.__ignoreInteract = true;
  snowballGroup.add(snowballCore, snowballAura);
  stage.add(snowballGroup);

  // 顶峰双层轨道光环
  const topTower = towers[towers.length - 1];
  const crownRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.028, 16, 64),
    new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#facc15',
      emissiveIntensity: 1.3,
      metalness: 0.85,
      roughness: 0.15,
    }),
  );
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.set(topTower.x, 0.16 + topTower.h + 0.52, 0);
  crownRing.name = '巅峰复利光环';
  stage.add(crownRing);

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 0.72, 0);
      stage.scale.setScalar(0.72);
      engine.camera.position.set(Math.sin(t * 0.28) * 0.8, 3.25, 8.8);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      stage.position.set(0, 0.22, 0);
      stage.scale.setScalar(0.88);
      engine.camera.position.set(Math.sin(t * 0.28) * 1.1, 2.95, 7.85);
      engine.camera.lookAt(0, 1.85, 0);
    }

    towers.forEach((tw, idx) => {
      const grow = easeOutBack(clamp((localT - idx * 0.1) / 0.55, 0, 1), 1.35);
      const sy = Math.max(0.02, grow);
      tw.mesh.scale.set(1, sy, 1);
      tw.mesh.position.y = 0.16 + (tw.h * sy) * 0.5;
      tw.cap.position.y = 0.16 + tw.h * sy + 0.035;
    });

    const climb = smoothstep(0.15, 0.85, progress);
    const fIdx = climb * (towers.length - 1);
    const lo = Math.floor(fIdx);
    const hi = Math.min(towers.length - 1, lo + 1);
    const frac = fIdx - lo;
    const sx = THREE.MathUtils.lerp(towers[lo].x, towers[hi].x, frac);
    const sh = 0.16 + THREE.MathUtils.lerp(towers[lo].h, towers[hi].h, frac);
    const ballScale = 0.72 + climb * 1.12 + audio.beatEnergy * 0.1;
    snowballGroup.scale.setScalar(ballScale);
    snowballGroup.position.set(sx, sh + 0.28 * ballScale + Math.abs(Math.sin(frac * Math.PI)) * 0.26, 0);
    snowballCore.rotation.z = -t * 3.5;

    crownRing.rotation.z = t * 1.2;
    crownRing.scale.setScalar(0.95 + Math.sin(t * 3) * 0.07);

    stage.updateMatrixWorld(true);
    const pFirst = engine.projectToScreen(new THREE.Vector3(towers[0].x, 0.16 + towers[0].h + 0.35, 0).applyMatrix4(stage.matrixWorld));
    const pTop = engine.projectToScreen(new THREE.Vector3(topTower.x, 0.16 + topTower.h + 0.75, 0).applyMatrix4(stage.matrixWorld));

    return {
      callouts: [
        {
          anchor: pTop,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.25 : 210,
          cardWidth: layout.isPortrait ? 196 : 235,
          title: `${topTower.cfg.year} · 复利爆发`,
          value: `${topTower.cfg.value}${topTower.cfg.unit || ''}`,
          desc: `${rateLabel} 持续滚雪球`,
          color: '#facc15',
          active: true,
          opacity: clamp(localT * 2, 0, 1),
        },
      ],
      floatLabels: [
        {
          pos: pFirst,
          sub: towers[0].cfg.year,
          text: `${towers[0].cfg.value}${towers[0].cfg.unit || ''}`,
          color: '#94a3b8',
          opacity: clamp(localT * 2, 0, 1),
          scale: 0.9,
          variant: 'pill',
        },
        {
          pos: engine.projectToScreen(snowballGroup.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.55, 0))),
          sub: rateLabel,
          text: '复利雪球',
          color: '#facc15',
          opacity: clamp(localT * 2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
