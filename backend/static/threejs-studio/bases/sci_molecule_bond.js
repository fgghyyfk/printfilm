import * as THREE from 'three';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

/**
 * BASE 21: sci_molecule_bond (3D 分子化学反应底座 · 旗舰精修版)
 * - 陶瓷清漆高光原子球（内置半透明电子云外晕）+ 镀铬拉丝金属共价键
 * - 激活能双层爆发辉光环 + 底部科技实验光圈
 */
export async function createSciMoleculeBondBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const equation = String(config.equation || '2H₂ + O₂ → 2H₂O');
  const energyLabel = String(config.energyLabel || '放热重组反应');

  function makeAtom(radius, color, name) {
    const holder = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 36, 36),
      new THREE.MeshPhysicalMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.34,
        roughness: 0.1,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    );
    core.name = name;

    // 柔光电子云壳
    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.24, 24, 24),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    cloud.userData.__ignoreInteract = true;
    holder.add(core, cloud);
    return holder;
  }

  function makeBond(len = 0.76, idx = 0) {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.062, len, 20),
      new THREE.MeshPhysicalMaterial({
        color: '#e2e8f0',
        metalness: 0.9,
        roughness: 0.18,
        clearcoat: 0.85,
      }),
    );
    b.name = `共价化学键_${idx + 1}`;
    return b;
  }

  const oxygens = [makeAtom(0.42, '#ef4444', '氧原子 O₁'), makeAtom(0.42, '#ef4444', '氧原子 O₂')];
  const hydrogens = [
    makeAtom(0.26, '#38bdf8', '氢原子 H₁'),
    makeAtom(0.26, '#38bdf8', '氢原子 H₂'),
    makeAtom(0.26, '#38bdf8', '氢原子 H₃'),
    makeAtom(0.26, '#38bdf8', '氢原子 H₄'),
  ];
  oxygens.forEach((a) => stage.add(a));
  hydrogens.forEach((a) => stage.add(a));

  const bonds = Array.from({ length: 4 }, (_, i) => {
    const b = makeBond(0.76, i);
    stage.add(b);
    return b;
  });

  // 反应激活能强发光环（触发 HDR 电影辉光）
  const flashRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.048, 16, 72),
    new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#facc15',
      emissiveIntensity: 2.0,
      transparent: true,
      opacity: 0.0,
    }),
  );
  flashRing.userData.__ignoreInteract = true;
  stage.add(flashRing);

  const oStart = [new THREE.Vector3(1.65, 0.32, 0), new THREE.Vector3(1.65, -0.32, 0)];
  const oEnd = [new THREE.Vector3(-1.1, 0.22, 0), new THREE.Vector3(1.1, -0.18, 0)];

  const hStart = [
    new THREE.Vector3(-1.85, 0.65, 0.2),
    new THREE.Vector3(-1.25, 0.65, 0.2),
    new THREE.Vector3(-1.85, -0.65, -0.2),
    new THREE.Vector3(-1.25, -0.65, -0.2),
  ];
  const hEnd = [
    new THREE.Vector3(-1.62, -0.26, 0.12),
    new THREE.Vector3(-0.58, -0.26, -0.12),
    new THREE.Vector3(0.58, 0.30, 0.12),
    new THREE.Vector3(1.62, 0.30, -0.12),
  ];

  function alignBond(bond, a, b) {
    bond.position.copy(a).add(b).multiplyScalar(0.5);
    const dist = a.distanceTo(b);
    bond.scale.set(1, Math.max(0.05, dist / 0.76), 1);
    bond.lookAt(stage.localToWorld(b.clone()));
    bond.rotateX(Math.PI / 2);
  }

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 2.0, 0);
      stage.scale.setScalar(0.84);
      engine.camera.position.set(Math.sin(t * 0.4) * 0.7, 2.5, 7.6);
      engine.camera.lookAt(0, 1.9, 0);
    } else {
      stage.position.set(0, 1.85, 0);
      stage.scale.setScalar(1.0);
      engine.camera.position.set(Math.sin(t * 0.4) * 0.9, 2.3, 6.2);
      engine.camera.lookAt(0, 1.8, 0);
    }

    const pop = easeOutBack(clamp(localT / 0.6, 0, 1), 1.35);
    stage.scale.multiplyScalar(pop);
    stage.rotation.y = Math.sin(t * 0.55) * 0.26;

    const react = smoothstep(0.28, 0.68, progress);
    const flash = Math.sin(clamp((progress - 0.35) / 0.28, 0, 1) * Math.PI);
    flashRing.material.opacity = flash * 0.9;
    flashRing.scale.setScalar(0.65 + flash * 1.15 + audio.beatEnergy * 0.14);
    flashRing.rotation.z = t * 1.8;

    oxygens.forEach((o, i) => {
      o.position.lerpVectors(oStart[i], oEnd[i], react);
      o.position.y += Math.sin(t * 2.2 + i) * 0.08;
    });
    hydrogens.forEach((h, i) => {
      h.position.lerpVectors(hStart[i], hEnd[i], react);
      h.position.y += Math.cos(t * 2.5 + i) * 0.08;
    });

    stage.updateMatrixWorld(true);
    if (react < 0.48) {
      alignBond(bonds[0], oxygens[0].position, oxygens[1].position);
      alignBond(bonds[1], hydrogens[0].position, hydrogens[1].position);
      alignBond(bonds[2], hydrogens[2].position, hydrogens[3].position);
      bonds[3].visible = false;
    } else {
      bonds[3].visible = true;
      alignBond(bonds[0], oxygens[0].position, hydrogens[0].position);
      alignBond(bonds[1], oxygens[0].position, hydrogens[1].position);
      alignBond(bonds[2], oxygens[1].position, hydrogens[2].position);
      alignBond(bonds[3], oxygens[1].position, hydrogens[3].position);
    }

    const pLeft = engine.projectToScreen(stage.localToWorld(oxygens[0].position.clone().add(new THREE.Vector3(0, 0.6, 0))));
    const pRight = engine.projectToScreen(stage.localToWorld(oxygens[1].position.clone().add(new THREE.Vector3(0, 0.6, 0))));
    return {
      callouts: [
        {
          anchor: pLeft,
          side: 'left',
          labelY: layout.isPortrait ? layout.height * 0.26 : 230,
          cardWidth: layout.isPortrait ? 194 : 232,
          title: react < 0.5 ? '反应物分子碰撞' : '新共价键重组',
          value: react < 0.5 ? '2H₂ + O₂' : '2H₂O',
          desc: energyLabel,
          color: react < 0.5 ? '#38bdf8' : '#10b981',
          active: true,
          opacity: clamp(localT * 2, 0, 1),
        },
        {
          anchor: pRight,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.38 : 265,
          cardWidth: layout.isPortrait ? 194 : 232,
          title: '立体键角结构',
          value: '104.5°',
          desc: '旧键断裂吸热 · 新键生成放热',
          color: '#facc15',
          active: react >= 0.5,
          opacity: clamp(react * 2, 0.25, 1),
        },
      ],
      floatLabels: [
        {
          pos: engine.projectToScreen(new THREE.Vector3(0, 1.3, 0).applyMatrix4(stage.matrixWorld)),
          sub: 'MOLECULAR REACTION',
          text: equation,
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
