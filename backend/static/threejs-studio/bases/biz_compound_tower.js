import * as THREE from 'three';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

/**
 * BASE 24: biz_compound_tower (3D 复利阶梯与资产雪球底座)
 * 支持：指数级攀升的黑金发光柱阶梯 + 沿阶梯越滚越大的金色财富雪球 + 顶峰里程碑光环。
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
  const startX = -((stepsCfg.length - 1) * spacing) / 2;

  const towers = stepsCfg.map((st, idx) => {
    const val = Number(st.value || 1);
    const h = 0.45 + (val / maxVal) * 2.95;
    const isHi = Boolean(st.highlight) || idx === stepsCfg.length - 1;
    const col = isHi ? '#facc15' : (theme.primary || '#eab308');

    const mat = new THREE.MeshPhysicalMaterial({
      color: isHi ? '#f59e0b' : '#1e293b',
      emissive: new THREE.Color(col),
      emissiveIntensity: isHi ? 0.55 : 0.18,
      roughness: 0.22,
      metalness: 0.65,
      clearcoat: 0.9,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, h, 0.62), mat);
    const x = startX + idx * spacing;
    mesh.position.set(x, h * 0.5, 0);
    stage.add(mesh);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.06, 0.66),
      new THREE.MeshBasicMaterial({ color: isHi ? '#fef08a' : col }),
    );
    cap.position.set(x, h + 0.03, 0);
    stage.add(cap);
    return { cfg: st, mesh, cap, x, h, col, isHi };
  });

  // 金色复利雪球（沿阶梯顶部滚大攀升）
  const snowball = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 28, 28),
    new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.78,
      clearcoat: 1.0,
    }),
  );
  stage.add(snowball);

  // 顶峰能量光环
  const topTower = towers[towers.length - 1];
  const crownRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.03, 12, 48),
    new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.75 }),
  );
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.set(topTower.x, topTower.h + 0.45, 0);
  stage.add(crownRing);

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 0.75, 0);
      stage.scale.setScalar(0.72);
      engine.camera.position.set(Math.sin(t * 0.28) * 0.8, 3.2, 8.8);
      engine.camera.lookAt(0, 1.85, 0);
    } else {
      stage.position.set(0, 0.45, 0);
      stage.scale.setScalar(0.95);
      engine.camera.position.set(Math.sin(t * 0.28) * 1.1, 2.8, 7.2);
      engine.camera.lookAt(0, 1.75, 0);
    }

    towers.forEach((tw, idx) => {
      const grow = easeOutBack(clamp((localT - idx * 0.1) / 0.55, 0, 1), 1.35);
      const sy = Math.max(0.02, grow);
      tw.mesh.scale.set(1, sy, 1);
      tw.mesh.position.y = (tw.h * sy) * 0.5;
      tw.cap.position.y = tw.h * sy + 0.03;
    });

    // 雪球按进度沿阶梯攀升并体积倍增
    const climb = smoothstep(0.15, 0.85, progress);
    const fIdx = climb * (towers.length - 1);
    const lo = Math.floor(fIdx);
    const hi = Math.min(towers.length - 1, lo + 1);
    const frac = fIdx - lo;
    const sx = THREE.MathUtils.lerp(towers[lo].x, towers[hi].x, frac);
    const sh = THREE.MathUtils.lerp(towers[lo].h, towers[hi].h, frac);
    const ballScale = 0.7 + climb * 1.15 + audio.beatEnergy * 0.12;
    snowball.scale.setScalar(ballScale);
    snowball.position.set(sx, sh + 0.24 * ballScale + Math.abs(Math.sin(frac * Math.PI)) * 0.28, 0);
    snowball.rotation.z = -t * 3.5;

    crownRing.rotation.z = t * 1.2;
    crownRing.scale.setScalar(0.95 + Math.sin(t * 3) * 0.08);

    stage.updateMatrixWorld(true);
    const pFirst = engine.projectToScreen(new THREE.Vector3(towers[0].x, towers[0].h + 0.3, 0).applyMatrix4(stage.matrixWorld));
    const pTop = engine.projectToScreen(new THREE.Vector3(topTower.x, topTower.h + 0.7, 0).applyMatrix4(stage.matrixWorld));

    return {
      callouts: [
        {
          anchor: pFirst,
          side: 'left',
          labelY: layout.isPortrait ? layout.height * 0.28 : 265,
          cardWidth: layout.isPortrait ? 190 : 225,
          title: `${towers[0].cfg.year} 起步本金`,
          value: `${towers[0].cfg.value}${towers[0].cfg.unit || ''}`,
          desc: rateLabel,
          color: '#38bdf8',
          active: climb < 0.4,
          opacity: clamp(localT * 2, 0, 1),
        },
        {
          anchor: pTop,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.26 : 215,
          cardWidth: layout.isPortrait ? 196 : 235,
          title: `${topTower.cfg.year} 复利跃升`,
          value: `${topTower.cfg.value}${topTower.cfg.unit || ''}`,
          desc: '时间越长，后半段斜率越陡峭',
          color: '#facc15',
          active: climb >= 0.4,
          opacity: clamp(localT * 2, 0, 1),
        },
      ],
      floatLabels: [],
    };
  }

  return { group, update };
}
