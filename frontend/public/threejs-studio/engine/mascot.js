import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp } from './core.js';

/**
 * Reusable 3D Chibi / Pop-Mart Style Explainer Mascot
 * Archetypes: 'bot' (科技科普小智), 'dr_cube' (盲盒博士), 'cat' (科普橘喵)
 */
export function createMascot(opts = {}) {
  const style = opts.style || 'bot';
  const primary = opts.primary || '#22d3ee';
  const secondary = opts.secondary || '#f59e0b';
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const refs = {
    root,
    bodyPivot,
    headGroup: new THREE.Group(),
    leftArm: new THREE.Group(),
    rightArm: new THREE.Group(),
    mouth: null,
    leftEye: null,
    rightEye: null,
    antennaBall: null,
    pointerTip: null,
    ringHalo: null,
  };

  // Glossy pedestal shadow ring under mascot
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 40),
    new THREE.MeshBasicMaterial({
      color: primary,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.y = 0.02;
  root.add(hoverRing);
  refs.ringHalo = hoverRing;

  const whiteGloss = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: primary,
    roughness: 0.25,
    metalness: 0.15,
    clearcoat: 0.7,
    emissive: new THREE.Color(primary),
    emissiveIntensity: 0.18,
  });
  const warmMat = new THREE.MeshPhysicalMaterial({
    color: secondary,
    roughness: 0.28,
    metalness: 0.12,
    clearcoat: 0.65,
  });
  const darkVisor = new THREE.MeshPhysicalMaterial({
    color: 0x0b1220,
    roughness: 0.08,
    metalness: 0.3,
    clearcoat: 1.0,
  });
  const glowEyeMat = new THREE.MeshBasicMaterial({ color: primary });

  if (style === 'bot') {
    // --- Cute AI Science Bot ---
    // Torso (rounded pill/capsule)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.26, 12, 24), whiteGloss);
    torso.position.y = 0.56;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Chest glowing core badge
    const chestBadge = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.18, 0.08, 4, 0.03),
      darkVisor
    );
    chestBadge.position.set(0, 0.58, 0.29);
    bodyPivot.add(chestBadge);

    const coreDot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20), glowEyeMat);
    coreDot.rotation.x = Math.PI / 2;
    coreDot.position.set(0, 0.58, 0.335);
    bodyPivot.add(coreDot);

    // Cute stubby floating boots
    [-0.14, 0.14].forEach((x) => {
      const foot = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.14, 0.24, 4, 0.05), accentMat);
      foot.position.set(x, 0.16, 0.02);
      foot.castShadow = true;
      bodyPivot.add(foot);
    });

    // Big Chibi Head
    refs.headGroup.position.set(0, 1.24, 0);
    bodyPivot.add(refs.headGroup);

    const headShell = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.72, 0.76, 6, 0.24), whiteGloss);
    headShell.castShadow = true;
    refs.headGroup.add(headShell);

    // Side ear pods
    [-0.49, 0.49].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 20), accentMat);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(x, 0, 0);
      refs.headGroup.add(ear);
    });

    // Glossy black face visor
    const visor = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.48, 0.16, 5, 0.12), darkVisor);
    visor.position.set(0, 0.01, 0.33);
    refs.headGroup.add(visor);

    // Glowing oval eyes
    const eyeGeo = new THREE.CapsuleGeometry(0.055, 0.06, 8, 16);
    refs.leftEye = new THREE.Mesh(eyeGeo, glowEyeMat);
    refs.leftEye.position.set(-0.17, 0.05, 0.415);
    refs.rightEye = new THREE.Mesh(eyeGeo, glowEyeMat);
    refs.rightEye.position.set(0.17, 0.05, 0.415);
    refs.headGroup.add(refs.leftEye, refs.rightEye);

    // Animated glowing mouth bar (scales vertically with speech energy)
    refs.mouth = new THREE.Mesh(
      new RoundedBoxGeometry(0.18, 0.055, 0.02, 3, 0.02),
      new THREE.MeshBasicMaterial({ color: secondary })
    );
    refs.mouth.position.set(0, -0.11, 0.416);
    refs.headGroup.add(refs.mouth);

    // Spring Antenna
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.24, 12), accentMat);
    stem.position.set(0, 0.46, 0);
    refs.headGroup.add(stem);
    refs.antennaBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 20, 20),
      new THREE.MeshStandardMaterial({
        color: secondary,
        emissive: new THREE.Color(secondary),
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );
    refs.antennaBall.position.set(0, 0.61, 0);
    refs.headGroup.add(refs.antennaBall);

    // Articulated arms + laser pointer wand in right hand
    refs.leftArm.position.set(-0.39, 0.72, 0);
    const lArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 8, 16), whiteGloss);
    lArmMesh.position.set(0, -0.14, 0);
    lArmMesh.castShadow = true;
    refs.leftArm.add(lArmMesh);
    bodyPivot.add(refs.leftArm);

    refs.rightArm.position.set(0.39, 0.72, 0);
    const rArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 8, 16), whiteGloss);
    rArmMesh.position.set(0, -0.14, 0);
    rArmMesh.castShadow = true;
    refs.rightArm.add(rArmMesh);

    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.65, 10), warmMat);
    wand.rotation.x = Math.PI / 2;
    wand.position.set(0, -0.26, 0.34);
    refs.rightArm.add(wand);

    refs.pointerTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 14, 14),
      new THREE.MeshBasicMaterial({ color: secondary })
    );
    refs.pointerTip.position.set(0, -0.26, 0.67);
    refs.rightArm.add(refs.pointerTip);
    bodyPivot.add(refs.rightArm);
  } else if (style === 'cat') {
    // --- Cute Pop-Mart Orange Science Kitty ---
    const furMat = new THREE.MeshPhysicalMaterial({
      color: 0xffb366,
      roughness: 0.42,
      clearcoat: 0.35,
    });
    const creamMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff5e6,
      roughness: 0.45,
    });
    const darkEye = new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: 0.08, clearcoat: 1.0 });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.55 });

    // Coat / Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.55, 24), whiteGloss);
    torso.position.y = 0.48;
    torso.castShadow = true;
    bodyPivot.add(torso);

    // Bow tie
    const bow = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.08, 0.06, 3, 0.02), accentMat);
    bow.position.set(0, 0.72, 0.25);
    bodyPivot.add(bow);

    // Feet
    [-0.14, 0.14].forEach((x) => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), creamMat);
      paw.scale.set(1, 0.72, 1.25);
      paw.position.set(x, 0.12, 0.05);
      bodyPivot.add(paw);
    });

    // Head
    refs.headGroup.position.set(0, 1.18, 0);
    bodyPivot.add(refs.headGroup);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 24), furMat);
    head.scale.set(1.08, 0.94, 0.96);
    head.castShadow = true;
    refs.headGroup.add(head);

    // Cream muzzle
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), creamMat);
    muzzle.scale.set(1.25, 0.82, 0.75);
    muzzle.position.set(0, -0.09, 0.34);
    refs.headGroup.add(muzzle);

    // Ears
    [-0.27, 0.27].forEach((x) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.28, 16), furMat);
      ear.position.set(x, 0.39, 0);
      ear.rotation.z = x < 0 ? 0.32 : -0.32;
      refs.headGroup.add(ear);
    });

    // Glossy eyes + catchlights
    [-0.17, 0.17].forEach((x, idx) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(x, 0.04, 0.39);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), darkEye);
      const spec = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      spec.position.set(0.022, 0.024, 0.055);
      eyeGroup.add(ball, spec);
      refs.headGroup.add(eyeGroup);
      if (idx === 0) refs.leftEye = eyeGroup;
      else refs.rightEye = eyeGroup;

      const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), blushMat);
      cheek.position.set(x * 1.48, -0.05, 0.405);
      refs.headGroup.add(cheek);
    });

    // Nose & animated mouth
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    nose.position.set(0, -0.04, 0.46);
    refs.headGroup.add(nose);

    refs.mouth = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0x9f1239 })
    );
    refs.mouth.scale.set(1.1, 0.35, 0.5);
    refs.mouth.position.set(0, -0.14, 0.44);
    refs.headGroup.add(refs.mouth);

    // Arms + wand
    refs.leftArm.position.set(-0.34, 0.65, 0);
    const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 8, 16), whiteGloss);
    lArm.position.y = -0.13;
    refs.leftArm.add(lArm);
    bodyPivot.add(refs.leftArm);

    refs.rightArm.position.set(0.34, 0.65, 0);
    const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 8, 16), whiteGloss);
    rArm.position.y = -0.13;
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.58, 10), accentMat);
    wand.rotation.x = Math.PI / 2;
    wand.position.set(0, -0.22, 0.3);
    refs.rightArm.add(rArm, wand);
    bodyPivot.add(refs.rightArm);
  } else {
    // --- Dr. Cube (盲盒博士) ---
    const skinMat = new THREE.MeshPhysicalMaterial({ color: 0xffdfc4, roughness: 0.38, clearcoat: 0.25 });
    const hairMat = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.5 });

    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.36, 0.58, 24), whiteGloss);
    coat.position.y = 0.48;
    coat.castShadow = true;
    bodyPivot.add(coat);

    const tie = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.28, 0.05, 3, 0.01), accentMat);
    tie.position.set(0, 0.56, 0.28);
    bodyPivot.add(tie);

    [-0.14, 0.14].forEach((x) => {
      const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.12, 0.22, 4, 0.04), hairMat);
      shoe.position.set(x, 0.11, 0.03);
      bodyPivot.add(shoe);
    });

    refs.headGroup.position.set(0, 1.18, 0);
    bodyPivot.add(refs.headGroup);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 24), skinMat);
    head.castShadow = true;
    refs.headGroup.add(head);

    // Back hair hemisphere (positioned safely behind face at z = -0.12)
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.43, 24, 20), hairMat);
    hairBack.position.set(0, 0.05, -0.12);
    refs.headGroup.add(hairBack);

    // Graduation / Lab cap
    const capBoard = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.06, 0.72, 3, 0.02), hairMat);
    capBoard.position.set(0, 0.43, -0.02);
    capBoard.rotation.z = -0.08;
    refs.headGroup.add(capBoard);
    const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), warmMat);
    tassel.position.set(0.32, 0.34, 0.24);
    refs.headGroup.add(tassel);

    // Round glasses frames
    [-0.15, 0.15].forEach((x, idx) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 12, 24), warmMat);
      frame.position.set(x, 0.04, 0.4);
      refs.headGroup.add(frame);

      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0x0f172a })
      );
      eye.position.set(x, 0.04, 0.38);
      refs.headGroup.add(eye);
      if (idx === 0) refs.leftEye = eye;
      else refs.rightEye = eye;
    });

    refs.mouth = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.05, 8, 12),
      new THREE.MeshBasicMaterial({ color: 0xe11d48 })
    );
    refs.mouth.rotation.z = Math.PI / 2;
    refs.mouth.position.set(0, -0.16, 0.39);
    refs.headGroup.add(refs.mouth);

    refs.leftArm.position.set(-0.35, 0.66, 0);
    const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 8, 16), whiteGloss);
    lArm.position.y = -0.14;
    refs.leftArm.add(lArm);
    bodyPivot.add(refs.leftArm);

    refs.rightArm.position.set(0.35, 0.66, 0);
    const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.24, 8, 16), whiteGloss);
    rArm.position.y = -0.14;
    const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.62, 10), accentMat);
    wand.rotation.x = Math.PI / 2;
    wand.position.set(0, -0.22, 0.32);
    refs.rightArm.add(rArm, wand);
    bodyPivot.add(refs.rightArm);
  }

  function update(t, state = {}) {
    const talk = clamp(state.talkEnergy ?? 0, 0, 1);
    const beat = clamp(state.beatEnergy ?? 0, 0, 1);
    const pose = state.pose || 'explain';

    // Gentle hover / breathing bob + beat bounce
    const bob = Math.sin(t * 2.8) * 0.045 + beat * 0.08;
    bodyPivot.position.y = bob;

    // Natural head sway + emphasis nod when speaking
    refs.headGroup.rotation.y = Math.sin(t * 1.6) * 0.14 + (pose === 'point_left' ? -0.26 : pose === 'point_right' ? 0.26 : 0);
    refs.headGroup.rotation.x = Math.sin(t * 3.2) * 0.05 + talk * 0.12 * Math.sin(t * 14);
    refs.headGroup.rotation.z = Math.cos(t * 1.4) * 0.05;

    // Periodic blink every ~3.4s
    const blinkCycle = t % 3.4;
    const blinkScaleY = blinkCycle > 3.22 && blinkCycle < 3.34 ? 0.12 : 1.0;
    if (refs.leftEye && refs.rightEye) {
      const shockBoost = pose === 'shock' ? 1.35 : 1.0;
      refs.leftEye.scale.set(shockBoost, blinkScaleY * shockBoost, 1);
      refs.rightEye.scale.set(shockBoost, blinkScaleY * shockBoost, 1);
    }

    // Audio-driven lip-sync / mouth animation (or synthesized lively cadence if talk > 0)
    if (refs.mouth) {
      const liveMouth = talk > 0.02
        ? 0.45 + talk * 2.15
        : 0.45 + Math.max(0, Math.sin(t * 9.5) * 0.15);
      if (style === 'bot') {
        refs.mouth.scale.set(1 + talk * 0.35, clamp(liveMouth, 0.4, 2.8), 1);
      } else {
        refs.mouth.scale.set(1.0 + talk * 0.25, clamp(liveMouth * 0.75, 0.3, 1.9), 0.6);
      }
    }

    // Pose-driven articulated arms
    let lRotZ = 0.28 + Math.sin(t * 2.4) * 0.08;
    let lRotX = -0.15;
    let rRotZ = -0.28 - Math.sin(t * 2.4) * 0.08;
    let rRotX = -0.55 - talk * 0.35 * Math.abs(Math.sin(t * 5.2));

    if (pose === 'point_up') {
      rRotX = -1.65;
      rRotZ = -0.25;
      lRotZ = 0.35;
    } else if (pose === 'point_left') {
      rRotX = -1.15;
      rRotZ = 0.45;
      lRotZ = 0.55;
    } else if (pose === 'point_right') {
      rRotX = -1.1;
      rRotZ = -0.65;
    } else if (pose === 'celebrate') {
      lRotZ = 2.4 + Math.sin(t * 10) * 0.2;
      rRotZ = -2.4 - Math.sin(t * 10) * 0.2;
      lRotX = -0.3;
      rRotX = -0.3;
    } else if (pose === 'shock') {
      lRotZ = 1.65;
      rRotZ = -1.65;
      lRotX = -0.9;
      rRotX = -0.9;
    }

    refs.leftArm.rotation.set(lRotX, 0, lRotZ);
    refs.rightArm.rotation.set(rRotX, 0, rRotZ);

    if (refs.antennaBall) {
      const s = 1 + beat * 0.35 + talk * 0.2;
      refs.antennaBall.scale.setScalar(s);
    }
    if (refs.ringHalo) {
      const hs = 1 + beat * 0.14;
      refs.ringHalo.scale.set(hs, hs, 1);
      refs.ringHalo.material.opacity = 0.35 + beat * 0.35;
    }
  }

  return { group: root, refs, update };
}
