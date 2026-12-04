import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeOutBack, makeCanvasTexture, makeSoftParticleTexture, smoothstep } from '../engine/core.js';

/**
 * BASE 19: sci_circuit_lab (3D 电路实验室底座 · 旗舰精修版)
 * - 倒角蚀刻电路板实验台 + 阳极氧化电源箱（含发光电压条与黄铜接线柱）
 * - 晶透玻璃灯泡内置炽热钨丝灯芯 + 发光脉冲电子流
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

  // 程序化蚀刻 PCB 电路纹路贴图
  const pcbTex = makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0d1b30';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 1.5;
    for (let x = 24; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, h - 12);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(w - 12, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);
  });

  // 倒角绝缘实验底板
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(5.65, 0.22, 3.65, 4, 0.06),
    new THREE.MeshPhysicalMaterial({
      map: pcbTex,
      roughness: 0.34,
      metalness: 0.38,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    }),
  );
  board.position.y = 0.11;
  board.name = '电路实验台底板';
  stage.add(board);

  // 倒角阳极氧化电源箱 + 顶部电压状态光条
  const battery = new THREE.Mesh(
    new RoundedBoxGeometry(0.98, 0.74, 1.38, 4, 0.07),
    new THREE.MeshPhysicalMaterial({
      color: '#1e293b',
      roughness: 0.22,
      metalness: 0.78,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
  );
  battery.position.set(-2.1, 0.59, 0);
  battery.name = '直流稳压电源箱';
  stage.add(battery);

  const voltLed = new THREE.Mesh(
    new RoundedBoxGeometry(0.12, 0.08, 0.85, 2, 0.02),
    new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 1.4,
      roughness: 0.15,
    }),
  );
  voltLed.position.set(-1.6, 0.64, 0);
  voltLed.name = '电压指示灯条';
  stage.add(voltLed);

  const collarGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.08, 24);
  const collarMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.18 });
  const posTerm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.28, 24),
    new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.75, metalness: 0.5, roughness: 0.22 }),
  );
  posTerm.position.set(-2.1, 1.08, -0.35);
  posTerm.name = '电源正极柱';
  const posCollar = new THREE.Mesh(collarGeo, collarMat);
  posCollar.position.set(-2.1, 0.98, -0.35);

  const negTerm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.28, 24),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 0.75, metalness: 0.5, roughness: 0.22 }),
  );
  negTerm.position.set(-2.1, 1.08, 0.35);
  negTerm.name = '电源负极柱';
  const negCollar = new THREE.Mesh(collarGeo, collarMat);
  negCollar.position.set(-2.1, 0.98, 0.35);
  stage.add(posTerm, posCollar, negTerm, negCollar);

  // 拉丝紫铜导线路径
  const wireMat = new THREE.MeshPhysicalMaterial({ color: '#f59e0b', metalness: 0.92, roughness: 0.18, clearcoat: 0.6 });
  const loopPts = [
    new THREE.Vector3(-2.1, 0.38, -1.25),
    new THREE.Vector3(2.1, 0.38, -1.25),
    new THREE.Vector3(2.1, 0.38, 1.25),
    new THREE.Vector3(-2.1, 0.38, 1.25),
  ];
  const loopCurve = new THREE.CatmullRomCurve3(loopPts, true, 'catmullrom', 0.06);
  const mainWire = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 96, 0.048, 14, true), wireMat);
  mainWire.name = '紫铜主回路导线';
  stage.add(mainWire);

  if (mode === 'parallel') {
    const midWire = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.5, 14), wireMat);
    midWire.rotation.x = Math.PI / 2;
    midWire.position.set(0.15, 0.38, 0);
    midWire.name = '并联支路导线';
    stage.add(midWire);
  }

  // 闸刀开关（带绝缘手柄）
  const switchPivot = new THREE.Group();
  switchPivot.position.set(-0.6, 0.44, 1.25);
  const lever = new THREE.Mesh(
    new RoundedBoxGeometry(0.94, 0.085, 0.13, 3, 0.025),
    new THREE.MeshPhysicalMaterial({ color: '#f97316', metalness: 0.72, roughness: 0.22, clearcoat: 0.8 }),
  );
  lever.position.x = 0.47;
  lever.name = '电路闸刀开关';
  switchPivot.add(lever);
  stage.add(switchPivot);

  // 高透水晶玻璃灯泡 + 内部炽热发光钨丝环
  const bulbPositions = mode === 'parallel' ? [[0.15, 0.46, 0], [2.1, 0.46, 0]] : [[-0.4, 0.46, -1.25], [1.1, 0.46, -1.25]];
  const bulbs = bulbPositions.map(([x, y, z], bIdx) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const sock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.27, 0.3, 32),
      new THREE.MeshPhysicalMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.2, clearcoat: 0.6 }),
    );
    sock.name = `灯泡底座_${bIdx + 1}`;

    const filamentMat = new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#f59e0b',
      emissiveIntensity: 0.2,
      roughness: 0.15,
    });
    const filament = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 12, 32), filamentMat);
    filament.position.y = 0.42;
    filament.name = `钨丝灯芯_${bIdx + 1}`;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#facc15'),
      emissiveIntensity: 0.08,
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.74,
      ior: 1.5,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 32), glassMat);
    glass.position.y = 0.45;
    glass.name = `玻璃泡壳_${bIdx + 1}`;

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeSoftParticleTexture(128),
        color: '#fde047',
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.position.y = 0.45;
    halo.scale.setScalar(1.35);
    halo.userData.__ignoreInteract = true;

    g.add(sock, filament, glass, halo);
    stage.add(g);
    return { g, glassMat, filamentMat, halo };
  });

  // 发光电子脉冲粒子
  const eCol = theme.primary || '#22d3ee';
  const electrons = Array.from({ length: 24 }, (_, i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 16, 16),
      new THREE.MeshStandardMaterial({
        color: eCol,
        emissive: new THREE.Color(eCol),
        emissiveIntensity: 1.65,
        roughness: 0.12,
      }),
    );
    m.userData.__ignoreInteract = true;
    stage.add(m);
    return { mesh: m, offset: i / 24 };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 1.45, 0);
      stage.scale.setScalar(0.74);
      engine.camera.position.set(Math.sin(t * 0.35) * 0.8, 4.9, 8.6);
      engine.camera.lookAt(0, 1.45, 0);
    } else {
      stage.position.set(0, 1.15, 0);
      stage.scale.setScalar(0.95);
      engine.camera.position.set(Math.sin(t * 0.35) * 1.1, 4.2, 6.8);
      engine.camera.lookAt(0, 1.2, 0);
    }

    const pop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.3);
    stage.scale.multiplyScalar(pop);

    const closed = smoothstep(0.14, 0.32, progress);
    switchPivot.rotation.z = THREE.MathUtils.lerp(0.85, 0.0, closed);

    const power = closed * (0.85 + audio.beatEnergy * 0.45);
    bulbs.forEach((b) => {
      b.glassMat.emissiveIntensity = 0.08 + power * 1.15;
      b.filamentMat.emissiveIntensity = 0.2 + power * 2.6;
      b.halo.material.opacity = power * 0.58;
      b.halo.scale.setScalar(1.25 + power * 0.55);
    });

    const speed = 0.25 + clamp(current / 8, 0.1, 0.6);
    electrons.forEach((e) => {
      const u = (e.offset + t * speed * closed) % 1;
      const pt = loopCurve.getPointAt(u);
      e.mesh.position.copy(pt);
      e.mesh.visible = closed > 0.05;
      e.mesh.scale.setScalar(0.7 + closed * 0.45);
    });

    stage.updateMatrixWorld(true);
    const pBattery = engine.projectToScreen(new THREE.Vector3(-2.1, 1.35, 0).applyMatrix4(stage.matrixWorld));
    const pBulb = engine.projectToScreen(new THREE.Vector3(bulbPositions[0][0], 1.25, bulbPositions[0][2]).applyMatrix4(stage.matrixWorld));

    return {
      callouts: [
        {
          anchor: pBattery,
          side: 'left',
          labelY: layout.isPortrait ? layout.height * 0.25 : 225,
          cardWidth: layout.isPortrait ? 196 : 235,
          title: `电源输出 ${voltage}V`,
          value: `${mode === 'parallel' ? '并联' : '串联'}回路`,
          desc: `负载总电阻 ${resistance}Ω`,
          color: '#38bdf8',
          active: progress < 0.45,
          opacity: clamp(localT * 2, 0, 1),
        },
        {
          anchor: pBulb,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.37 : 265,
          cardWidth: layout.isPortrait ? 196 : 235,
          title: `实测电流 ${current}A`,
          value: '合闸点亮',
          desc: formula,
          color: '#facc15',
          active: progress >= 0.45,
          opacity: clamp((progress - 0.15) * 4, 0.35, 1),
        },
      ],
      floatLabels: [
        {
          pos: engine.projectToScreen(new THREE.Vector3(0, 1.65, 0).applyMatrix4(stage.matrixWorld)),
          sub: 'OHM LAW · 3D LAB',
          text: formula,
          color: '#38bdf8',
          opacity: clamp((progress - 0.2) * 3, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
