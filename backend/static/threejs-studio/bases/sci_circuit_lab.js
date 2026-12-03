import * as THREE from 'three';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

/**
 * BASE 19: sci_circuit_lab (3D 电路实验室底座)
 * 支持：串联/并联电路板、电源模块、闭合开关、玻璃发光灯泡与真实流动电荷粒子。
 */
export async function createSciCircuitLabBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const mode = config.mode === 'parallel' ? 'parallel' : 'series';
  const voltage = Number(config.voltage || 12);
  const resistance = Number(config.resistance || 4);
  const current = +(voltage / Math.max(0.5, resistance)).toFixed(1);
  const formula = String(config.formula || `I = U / R = ${voltage}V / ${resistance}Ω = ${current}A`);

  // 绝缘实验底板
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.2, 3.6),
    new THREE.MeshPhysicalMaterial({ color: 0x0f1f38, roughness: 0.42, metalness: 0.25, clearcoat: 0.4 }),
  );
  board.position.y = 0.1;
  stage.add(board);

  // 电源箱（左侧）
  const battery = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.72, 1.35),
    new THREE.MeshPhysicalMaterial({ color: '#1e293b', roughness: 0.28, metalness: 0.5, clearcoat: 0.6 }),
  );
  battery.position.set(-2.1, 0.56, 0);
  stage.add(battery);

  const posTerm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.26, 20),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.5 }),
  );
  posTerm.position.set(-2.1, 1.02, -0.35);
  const negTerm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.26, 20),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.5 }),
  );
  negTerm.position.set(-2.1, 1.02, 0.35);
  stage.add(posTerm, negTerm);

  // 金属导线路径（矩形主回路）
  const wireMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.82, roughness: 0.22 });
  const loopPts = [
    new THREE.Vector3(-2.1, 0.36, -1.25),
    new THREE.Vector3(2.1, 0.36, -1.25),
    new THREE.Vector3(2.1, 0.36, 1.25),
    new THREE.Vector3(-2.1, 0.36, 1.25),
  ];
  const loopCurve = new THREE.CatmullRomCurve3(loopPts, true, 'catmullrom', 0.05);
  stage.add(new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 80, 0.045, 10, true), wireMat));

  // 并联中桥
  if (mode === 'parallel') {
    const midWire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 10), wireMat);
    midWire.rotation.x = Math.PI / 2;
    midWire.position.set(0.15, 0.36, 0);
    stage.add(midWire);
  }

  // 闸刀开关（底边中央）
  const switchPivot = new THREE.Group();
  switchPivot.position.set(-0.6, 0.42, 1.25);
  const lever = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.08, 0.12),
    new THREE.MeshStandardMaterial({ color: '#f97316', metalness: 0.65, roughness: 0.25 }),
  );
  lever.position.x = 0.46;
  switchPivot.add(lever);
  stage.add(switchPivot);

  // 灯泡组（串联 2 盏放顶边，并联 1 盏放中桥 1 盏放右边）
  const bulbPositions = mode === 'parallel' ? [[0.15, 0.45, 0], [2.1, 0.45, 0]] : [[-0.4, 0.45, -1.25], [1.1, 0.45, -1.25]];
  const bulbs = bulbPositions.map(([x, y, z]) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.28, 24),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.75, roughness: 0.25 }),
    );
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#fde047',
      emissive: new THREE.Color('#facc15'),
      emissiveIntensity: 0.1,
      roughness: 0.12,
      transmission: 0.45,
      transparent: true,
      opacity: 0.9,
    });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), glassMat);
    glass.position.y = 0.44;
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 20, 20),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.0 }),
    );
    halo.position.y = 0.44;
    g.add(sock, glass, halo);
    stage.add(g);
    return { g, glassMat, halo };
  });

  // 流动电子粒子（24 颗沿主回路流动）
  const electrons = Array.from({ length: 24 }, (_, i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      new THREE.MeshBasicMaterial({ color: theme.primary || '#22d3ee' }),
    );
    stage.add(m);
    return { mesh: m, offset: i / 24 };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 1.45, 0);
      stage.scale.setScalar(0.74);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.7, 5.2, 7.6);
      engine.camera.lookAt(0, 1.35, 0);
    } else {
      stage.position.set(0, 1.15, 0);
      stage.scale.setScalar(0.95);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.9, 4.4, 6.2);
      engine.camera.lookAt(0, 1.15, 0);
    }

    const pop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.35);
    stage.scale.multiplyScalar(pop);

    // 开关前 18% 打开，随后合闸通电
    const closed = smoothstep(0.16, 0.28, progress);
    switchPivot.rotation.z = (1 - closed) * 0.75;

    bulbs.forEach(({ glassMat, halo }, idx) => {
      const pulse = 1 + Math.sin(t * 6 + idx) * 0.08 + audio.beatEnergy * 0.2;
      glassMat.emissiveIntensity = 0.1 + closed * 1.45 * pulse;
      halo.material.opacity = closed * 0.28;
      halo.scale.setScalar(0.95 + closed * 0.18 * pulse);
    });

    electrons.forEach(({ mesh, offset }) => {
      mesh.visible = closed > 0.25;
      const u = (offset + t * 0.32 * (0.4 + closed * 0.8)) % 1;
      mesh.position.copy(loopCurve.getPointAt(u));
      mesh.position.y += 0.06;
    });

    stage.updateMatrixWorld(true);
    const pPower = engine.projectToScreen(new THREE.Vector3(-2.1, 1.35, 0).applyMatrix4(stage.matrixWorld));
    const pBulb = engine.projectToScreen(new THREE.Vector3(bulbPositions[0][0], 1.35, bulbPositions[0][2]).applyMatrix4(stage.matrixWorld));

    return {
      callouts: [
        {
          anchor: pPower,
          side: 'left',
          labelY: layout.isPortrait ? layout.height * 0.26 : 250,
          cardWidth: layout.isPortrait ? 196 : 235,
          title: mode === 'parallel' ? '并联实验电源' : '串联实验电源',
          value: `${voltage} V`,
          desc: `总电阻 ${resistance} Ω · 电流 ${current} A`,
          color: '#38bdf8',
          active: true,
          opacity: clamp(localT * 2, 0, 1),
        },
        {
          anchor: pBulb,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.35 : 275,
          cardWidth: layout.isPortrait ? 196 : 235,
          title: closed > 0.5 ? '开关闭合 · 通电发光' : '等待合闸通电',
          value: formula,
          desc: mode === 'parallel' ? '各支路独立电压相等' : '串联电路电流处处相等',
          color: '#facc15',
          active: closed > 0.5,
          opacity: clamp(localT * 2, 0, 1),
        },
      ],
      floatLabels: [],
    };
  }

  return { group, update };
}
