import * as THREE from 'three';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

/**
 * BASE 21: sci_molecule_bond (3D 分子化学反应底座)
 * 支持：反应物球棍分子碰撞 → 中心能量环爆发断键 → 重组为立体产物分子（如 2H₂ + O₂ → 2H₂O）。
 */
export async function createSciMoleculeBondBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const equation = String(config.equation || '2H₂ + O₂ → 2H₂O');
  const energyLabel = String(config.energyLabel || '放热重组反应');

  function makeAtom(radius, color) {
    return new THREE.Mesh(
      new THREE.SphereGeometry(radius, 28, 28),
      new THREE.MeshPhysicalMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.28,
        roughness: 0.16,
        clearcoat: 1.0,
      }),
    );
  }

  function makeBond(len = 0.72) {
    return new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, len, 14),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.55, roughness: 0.25 }),
    );
  }

  // 2 个氧原子（红）+ 4 个氢原子（蓝）演示 2H2 + O2 -> 2H2O
  const oxygens = [makeAtom(0.42, '#ef4444'), makeAtom(0.42, '#ef4444')];
  const hydrogens = [
    makeAtom(0.26, '#38bdf8'),
    makeAtom(0.26, '#38bdf8'),
    makeAtom(0.26, '#38bdf8'),
    makeAtom(0.26, '#38bdf8'),
  ];
  oxygens.forEach((a) => stage.add(a));
  hydrogens.forEach((a) => stage.add(a));

  const bonds = Array.from({ length: 4 }, () => {
    const b = makeBond(0.76);
    stage.add(b);
    return b;
  });

  // 反应激活能发光环
  const flashRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.05, 14, 64),
    new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: 0.0 }),
  );
  stage.add(flashRing);

  // 起点（反应物分居左右）→ 终点（两个 H2O 分子居中呈 V 形键角 104.5°）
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
    flashRing.material.opacity = flash * 0.85;
    flashRing.scale.setScalar(0.65 + flash * 1.1 + audio.beatEnergy * 0.15);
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

    const scrCenter = engine.projectToScreen(new THREE.Vector3(0, 1.2, 0).applyMatrix4(stage.matrixWorld));
    const scrRight = engine.projectToScreen(oxygens[1].getWorldPosition(new THREE.Vector3()));
    return {
      callouts: [
        {
          anchor: scrRight,
          side: 'right',
          labelY: layout.isPortrait ? layout.height * 0.30 : 250,
          cardWidth: layout.isPortrait ? 196 : 238,
          title: react > 0.5 ? '产物稳定重组' : '旧键断裂碰撞',
          value: equation,
          desc: energyLabel,
          color: react > 0.5 ? '#34d399' : '#f59e0b',
          active: true,
          opacity: clamp(localT * 2, 0, 1),
        },
      ],
      floatLabels: [
        {
          pos: scrCenter,
          sub: react > 0.5 ? 'PRODUCTS · 104.5°' : 'REACTANTS',
          text: equation,
          color: '#38bdf8',
          opacity: clamp(localT * 2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
