import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, makeCanvasTexture } from './core.js';
import { clayMat, makeStarGeometry, shade } from './cartoon_kit.js';

/**
 * Q 版办公室 3D 角色工厂（Chibi Actor Rig）
 * 内置 4 套软萌盲盒/皮克斯粘土风角色：
 * - tangerine_hippo : 头顶小橘子的黄胖萌兽（打工人主角，还原软陶绒面 + 可翻白眼大眼睛 + 焦糖短裤）
 * - boss_bear       : 穿西装戴金丝眼镜的圆胖老板熊
 * - colleague_cat   : 戴耳机的摸鱼同事猫
 * - intern_bunny    : 戴黑框眼镜挂工牌的实习生萌兔
 * 同时支持传入 glbUrl 挂载外部 Blender / 图生 3D `.glb` 角色，自动启用 AnimationMixer 骨骼动画与口型弹跳。
 */

/** 生成柔和微绒颗粒粗糙度贴图（让粘土/毛绒角色有细腻的哑光软陶手感）。 */
let _plushNoiseTex = null;
function getPlushBumpTex() {
  if (_plushNoiseTex) return _plushNoiseTex;
  _plushNoiseTex = makeCanvasTexture(128, 128, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    let seed = 1337;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = 115 + (seed % 32);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  _plushNoiseTex.wrapS = THREE.RepeatWrapping;
  _plushNoiseTex.wrapT = THREE.RepeatWrapping;
  _plushNoiseTex.repeat.set(3, 3);
  return _plushNoiseTex;
}

/** 软陶/短绒材质（温润哑光粘土 + 适度暖色绒面边缘光，避免强光下发白）。 */
export function plushMat(color, opts = {}) {
  const baseCol = new THREE.Color(color);
  const sheenCol = baseCol.clone().lerp(new THREE.Color(0xfff1c9), 0.38);
  return new THREE.MeshPhysicalMaterial({
    color: baseCol,
    roughness: 0.66,
    metalness: 0.0,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
    sheen: 0.48,
    sheenRoughness: 0.62,
    sheenColor: sheenCol,
    bumpMap: getPlushBumpTex(),
    bumpScale: 0.008,
    ...opts,
  });
}

/** 构造头身一体的圆润梨形软萌机身（LatheGeometry 零接缝）。 */
function makePearBodyGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.24, 0.16),
    new THREE.Vector2(0.42, 0.28),
    new THREE.Vector2(0.50, 0.46),
    new THREE.Vector2(0.51, 0.64),
    new THREE.Vector2(0.47, 0.84),
    new THREE.Vector2(0.44, 1.02),
    new THREE.Vector2(0.42, 1.18),
    new THREE.Vector2(0.35, 1.32),
    new THREE.Vector2(0.22, 1.41),
    new THREE.Vector2(0.0, 1.44),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.computeVertexNormals();
  return geo;
}

/** 构造贴合下身的焦糖短裤（LatheGeometry 包裹臀部与腰线）。 */
function makeShortsGeometry() {
  const pts = [
    new THREE.Vector2(0.23, 0.15),
    new THREE.Vector2(0.435, 0.27),
    new THREE.Vector2(0.518, 0.45),
    new THREE.Vector2(0.525, 0.54),
    new THREE.Vector2(0.495, 0.555),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();
  return geo;
}

/** 构造头顶饱满小橘子（微扁果形 + 顶部果蒂凹陷 + 绿叶）。 */
function makeTangerineProp() {
  const g = new THREE.Group();
  g.name = '头顶小橘子';
  const fruitMat = plushMat('#ff4800', {
    roughness: 0.34,
    clearcoat: 0.46,
    clearcoatRoughness: 0.24,
    sheen: 0.2,
    bumpScale: 0.014,
  });
  const fruit = shade(new THREE.Mesh(new THREE.SphereGeometry(0.185, 28, 22), fruitMat));
  fruit.scale.set(1.18, 0.74, 1.16);
  fruit.name = '橘子果身';
  g.add(fruit);

  // 顶部小果蒂
  const calyx = shade(new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.052, 0.024, 12),
    clayMat('#2f5d2c', { roughness: 0.65 }),
  ));
  calyx.position.y = 0.135;
  g.add(calyx);

  const stem = shade(new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.016, 0.075, 10),
    clayMat('#4d3319', { roughness: 0.7 }),
  ));
  stem.position.set(0.008, 0.17, 0);
  stem.rotation.z = -0.22;
  g.add(stem);

  const leaf = shade(new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 14, 10),
    clayMat('#4ade80', { roughness: 0.48 }),
  ));
  leaf.scale.set(1.35, 0.32, 0.65);
  leaf.position.set(0.062, 0.175, 0.01);
  leaf.rotation.set(0.15, 0.25, 0.36);
  g.add(leaf);
  return g;
}

/** 构造可独立转动眼珠 + 眨眼上眼皮 + 高光 catchlight 的 Q 版大眼睛。 */
function makeExpressiveEye(skinMat, radius = 0.108, side = -1) {
  const eyeRoot = new THREE.Group();
  eyeRoot.name = side < 0 ? '左眼' : '右眼';

  // 略微扁圆的温润眼白
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 20), scleraMat);
  sclera.scale.set(0.96, 1.06, 0.74);
  eyeRoot.add(sclera);

  // 眼珠容器：绕眼球中心旋转即可精准实现翻白眼、斜眼瞥人、左右偷瞄
  const pupilPivot = new THREE.Group();
  eyeRoot.add(pupilPivot);

  const irisMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b1f0b,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const iris = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.56, 20, 16), irisMat);
  iris.scale.set(1.0, 1.06, 0.42);
  iris.position.set(0, 0, radius * 0.63);
  pupilPivot.add(iris);

  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.33, 16, 14),
    new THREE.MeshBasicMaterial({ color: 0x09090b }),
  );
  pupil.scale.set(1.0, 1.05, 0.32);
  pupil.position.set(0, 0, radius * 0.77);
  pupilPivot.add(pupil);

  // 两颗明亮高光点（动漫感灵魂）
  const specMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const specA = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.16, 12, 10), specMat);
  specA.position.set(-radius * 0.17, radius * 0.18, radius * 0.84);
  const specB = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.08, 10, 8), specMat);
  specB.position.set(radius * 0.16, -radius * 0.14, radius * 0.82);
  pupilPivot.add(specA, specB);

  // 上眼皮穹盖（旋转 x 控制睁眼 / 半眯打盹 / 眨眼）
  const eyelidPivot = new THREE.Group();
  const lidGeo = new THREE.SphereGeometry(radius * 1.07, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const lid = new THREE.Mesh(lidGeo, skinMat);
  lid.scale.set(0.99, 1.08, 0.78);
  eyelidPivot.add(lid);
  eyelidPivot.rotation.x = -0.92; // 默认完全睁开
  eyeRoot.add(eyelidPivot);

  return { eyeRoot, pupilPivot, eyelidPivot, iris, pupil };
}

/** 构造挂胸前的打工人小工牌。 */
function makeWorkBadge(accentColor = '#38bdf8') {
  const g = new THREE.Group();
  g.name = '打工人工牌';
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.015, 8, 24, Math.PI),
    clayMat(accentColor, { roughness: 0.5 }),
  );
  strap.rotation.z = Math.PI;
  strap.position.y = 0.14;
  g.add(strap);

  const card = shade(new THREE.Mesh(
    new RoundedBoxGeometry(0.18, 0.22, 0.025, 3, 0.01),
    clayMat('#ffffff', { roughness: 0.35 }),
  ));
  card.position.set(0, -0.05, 0.02);
  g.add(card);

  const strip = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.05, 0.03, 2, 0.008),
    clayMat(accentColor, { roughness: 0.35 }),
  );
  strip.position.set(0, 0.01, 0.024);
  g.add(strip);
  return g;
}

/** 构造小咖啡杯（手握道具）。 */
function makeHandMug(color = '#f8fafc') {
  const g = new THREE.Group();
  g.name = '手握咖啡杯';
  const cup = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.16, 20), clayMat(color, { roughness: 0.26 })));
  g.add(cup);
  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.02, 18),
    clayMat('#5c3317', { roughness: 0.18, clearcoat: 0.9 }),
  );
  coffee.position.y = 0.072;
  g.add(coffee);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.014, 8, 16, Math.PI),
    clayMat(color, { roughness: 0.26 }),
  );
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.08, 0, 0);
  g.add(handle);
  return g;
}

/** 构造头顶 3D 情绪漫画符号组（按当前 expression 自动显隐并播动效）。 */
function makeEmotionFX() {
  const fx = new THREE.Group();
  fx.position.set(0, 1.72, 0.05);
  fx.userData.__ignoreInteract = true;

  // 1. 汗滴（awkward）
  const sweat = new THREE.Group();
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    clearcoat: 1.0,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 0.25,
  });
  const dropBall = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 14), dropMat);
  const dropTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.14, 16), dropMat);
  dropTip.position.y = 0.08;
  sweat.add(dropBall, dropTip);
  sweat.position.set(0.46, -0.45, 0.25);
  sweat.visible = false;
  fx.add(sweat);

  // 2. 震惊感叹号（shock）
  const shock = new THREE.Group();
  const bangMat = clayMat('#facc15', { emissive: new THREE.Color('#f59e0b'), emissiveIntensity: 0.45 });
  const bangBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22, 8, 12), bangMat);
  bangBar.position.y = 0.18;
  const bangDot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), bangMat);
  shock.add(bangBar, bangDot);
  shock.position.set(0.42, 0.05, 0.05);
  shock.rotation.z = -0.18;
  shock.visible = false;
  fx.add(shock);

  // 3. 怒气符号（angry）
  const angry = new THREE.Group();
  const angerMat = clayMat('#ef4444', { emissive: new THREE.Color('#dc2626'), emissiveIntensity: 0.5 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 8, 14, Math.PI * 0.72), angerMat);
    arc.position.set(Math.cos(a) * 0.105, Math.sin(a) * 0.105, 0);
    arc.rotation.z = a + Math.PI * 0.64;
    angry.add(arc);
  }
  angry.position.set(-0.44, -0.15, 0.22);
  angry.visible = false;
  fx.add(angry);

  // 4. 困倦摸鱼泡泡（sleepy）
  const sleepy = new THREE.Group();
  const zMat = clayMat('#a5b4fc', { emissive: new THREE.Color('#818cf8'), emissiveIntensity: 0.35 });
  const zOrbs = [];
  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.045 + i * 0.022, 14, 12), zMat);
    orb.position.set(0.28 + i * 0.14, -0.05 + i * 0.16, 0.05);
    sleepy.add(orb);
    zOrbs.push(orb);
  }
  sleepy.visible = false;
  fx.add(sleepy);

  // 5. 开心星星（happy）
  const happy = new THREE.Group();
  const starGeo = makeStarGeometry(0.11, 0.052, 0.036);
  const starA = new THREE.Mesh(starGeo, clayMat('#fde047', { emissive: new THREE.Color('#facc15'), emissiveIntensity: 0.5 }));
  starA.position.set(-0.42, 0.02, 0.08);
  const starB = new THREE.Mesh(starGeo, clayMat('#f472b6', { emissive: new THREE.Color('#ec4899'), emissiveIntensity: 0.45 }));
  starB.scale.setScalar(0.75);
  starB.position.set(0.45, 0.12, 0.08);
  happy.add(starA, starB);
  happy.visible = false;
  fx.add(happy);

  // 6. 无语翻白眼三连点（eye_roll）
  const eyeRollDots = new THREE.Group();
  const dotMat = clayMat('#94a3b8', { roughness: 0.35 });
  for (let i = 0; i < 3; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), dotMat);
    d.position.set((i - 1) * 0.14, 0.08, 0);
    eyeRollDots.add(d);
  }
  eyeRollDots.position.set(-0.34, 0.12, 0.1);
  eyeRollDots.visible = false;
  fx.add(eyeRollDots);

  return { fx, sweat, shock, angry, sleepy, zOrbs, happy, eyeRollDots };
}

/** 构建单个内置 Q 版角色网格层级。 */
function buildProceduralArchetype(archetype, opts = {}) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const headPivot = new THREE.Group();
  const faceGroup = new THREE.Group();
  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  let topProp = null;
  let mouth = null;
  let leftEyeObj = null;
  let rightEyeObj = null;
  let leftBrow = null;
  let rightBrow = null;
  let cheekL = null;
  let cheekR = null;

  if (archetype === 'tangerine_hippo') {
    // === 角色 1：橘子兽（高饱和皮克斯软陶暖黄 + 鲜橙大鼻吻 + 焦糖棕红短裤 + 头顶亮橘，与冷蓝背景强对比） ===
    const skinHex = opts.color || '#ffb81c';
    const skinMat = plushMat(skinHex, { roughness: 0.62, sheen: 0.35 });
    const muzzleMat = plushMat('#ff6d00', { roughness: 0.56, sheen: 0.25 });
    const shortsMat = plushMat('#b53d0c', { roughness: 0.64, sheen: 0.22 });
    const innerEarMat = plushMat('#6b2d06', { roughness: 0.82, sheen: 0.12 });
    const browMat = plushMat('#b85d08', { roughness: 0.58 });

    const body = shade(new THREE.Mesh(makePearBodyGeometry(), skinMat));
    body.name = '橘子兽胖身';
    bodyPivot.add(body);

    const shorts = shade(new THREE.Mesh(makeShortsGeometry(), shortsMat));
    shorts.name = '焦糖短裤';
    bodyPivot.add(shorts);

    // 两条小短腿
    [-0.17, 0.17].forEach((x, idx) => {
      const foot = shade(new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 16), skinMat));
      foot.scale.set(1.02, 0.76, 1.24);
      foot.position.set(x, 0.1, 0.04);
      foot.name = idx === 0 ? '左小脚' : '右小脚';
      bodyPivot.add(foot);
    });

    // 头部微动 pivot（位于颈肩中心，确保脸、耳朵、橘子同步歪头）
    headPivot.position.set(0, 0.96, 0);
    bodyPivot.add(headPivot);

    // 暖橘色圆润大鼻吻/嘟嘟脸（参考图核心特征）
    const muzzle = shade(new THREE.Mesh(new THREE.SphereGeometry(0.285, 30, 24), muzzleMat));
    muzzle.scale.set(1.26, 0.78, 0.66);
    muzzle.position.set(0, -0.14, 0.31);
    muzzle.name = '暖橘大鼻吻';
    headPivot.add(muzzle);

    // 两个圆润小耳朵
    [-0.31, 0.31].forEach((x, idx) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(x, 0.39, -0.02);
      earGroup.rotation.z = x < 0 ? 0.36 : -0.36;
      const outer = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.055, 10, 18), skinMat));
      outer.scale.set(1.0, 1.0, 0.72);
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.032, 8, 14), innerEarMat);
      inner.position.set(0, 0, 0.032);
      earGroup.add(outer, inner);
      earGroup.name = idx === 0 ? '左小耳' : '右小耳';
      headPivot.add(earGroup);
    });

    // 头顶标志性歪戴小橘子
    topProp = makeTangerineProp();
    topProp.position.set(0.11, 0.49, 0.02);
    topProp.rotation.set(0.08, -0.2, -0.24);
    headPivot.add(topProp);

    // 标志性可翻白眼大眼睛
    faceGroup.position.set(0, 0.06, 0.355);
    headPivot.add(faceGroup);

    leftEyeObj = makeExpressiveEye(skinMat, 0.112, -1);
    leftEyeObj.eyeRoot.position.set(-0.145, 0.055, 0.02);
    leftEyeObj.eyeRoot.rotation.y = -0.18;
    rightEyeObj = makeExpressiveEye(skinMat, 0.112, 1);
    rightEyeObj.eyeRoot.position.set(0.155, 0.045, 0.01);
    rightEyeObj.eyeRoot.rotation.y = 0.22;
    faceGroup.add(leftEyeObj.eyeRoot, rightEyeObj.eyeRoot);

    // 软萌小眉毛
    leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.075, 6, 12), browMat);
    leftBrow.rotation.z = Math.PI / 2;
    leftBrow.position.set(-0.145, 0.195, 0.05);
    rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.075, 6, 12), browMat);
    rightBrow.rotation.z = Math.PI / 2;
    rightBrow.position.set(0.155, 0.19, 0.045);
    faceGroup.add(leftBrow, rightBrow);

    // 嘴巴（藏在鼻吻下缘，说话时随音频自然张合）
    mouth = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 16, 14),
      clayMat('#9f1239', { roughness: 0.42 }),
    );
    mouth.scale.set(1.05, 0.22, 0.45);
    mouth.position.set(0, -0.31, 0.16);
    mouth.name = '嘴巴';
    faceGroup.add(mouth);

    // 害羞/生气腮红
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.22 });
    cheekL = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18), blushMat);
    cheekL.position.set(-0.30, -0.05, 0.02);
    cheekL.rotation.y = -0.45;
    cheekR = new THREE.Mesh(new THREE.CircleGeometry(0.068, 18), blushMat);
    cheekR.position.set(0.30, -0.05, 0.02);
    cheekR.rotation.y = 0.45;
    faceGroup.add(cheekL, cheekR);

    // 两条短胖小胳膊
    leftArm.position.set(-0.46, 0.72, 0.04);
    const lArmMesh = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 10, 18), skinMat));
    lArmMesh.position.set(0, -0.14, 0);
    lArmMesh.scale.set(1.0, 1.0, 0.86);
    lArmMesh.name = '左小手';
    leftArm.add(lArmMesh);
    bodyPivot.add(leftArm);

    rightArm.position.set(0.46, 0.72, 0.04);
    const rArmMesh = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 10, 18), skinMat));
    rArmMesh.position.set(0, -0.14, 0);
    rArmMesh.scale.set(1.0, 1.0, 0.86);
    rArmMesh.name = '右小手';
    rightArm.add(rArmMesh);
    bodyPivot.add(rightArm);

    if (opts.accessory === 'badge') {
      const badge = makeWorkBadge('#0ea5e9');
      badge.position.set(0, 0.56, 0.49);
      bodyPivot.add(badge);
    }
  } else if (archetype === 'boss_bear') {
    // === 角色 2：老板熊（棕熊头 + 深蓝小西装 + 红领带 + 金丝圆框眼镜） ===
    const furMat = plushMat(opts.color || '#9a6338', { roughness: 0.76 });
    const muzzleMat = plushMat('#f3d5b5', { roughness: 0.7 });
    const suitMat = clayMat('#1e293b', { roughness: 0.45, clearcoat: 0.15 });
    const shirtMat = clayMat('#f8fafc', { roughness: 0.38 });
    const tieMat = clayMat('#ef4444', { roughness: 0.35 });
    const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.2 });

    const torso = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.43, 0.64, 28), suitMat));
    torso.position.y = 0.46;
    torso.name = '老板西装';
    bodyPivot.add(torso);

    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.1), shirtMat);
    shirt.position.set(0, 0.56, 0.32);
    bodyPivot.add(shirt);

    const tie = shade(new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.32, 0.05, 3, 0.015), tieMat));
    tie.position.set(0, 0.52, 0.37);
    tie.name = '红领带';
    bodyPivot.add(tie);

    [-0.16, 0.16].forEach((x) => {
      const shoe = shade(new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.13, 0.26, 4, 0.05), suitMat));
      shoe.position.set(x, 0.1, 0.04);
      bodyPivot.add(shoe);
    });

    headPivot.position.set(0, 1.08, 0);
    bodyPivot.add(headPivot);

    const head = shade(new THREE.Mesh(new THREE.SphereGeometry(0.44, 30, 24), furMat));
    head.scale.set(1.08, 0.96, 0.95);
    head.name = '老板熊头';
    headPivot.add(head);

    [-0.32, 0.32].forEach((x) => {
      const ear = shade(new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 16), furMat));
      ear.position.set(x, 0.35, -0.02);
      headPivot.add(ear);
    });

    const snout = shade(new THREE.Mesh(new THREE.SphereGeometry(0.18, 22, 18), muzzleMat));
    snout.scale.set(1.22, 0.82, 0.72);
    snout.position.set(0, -0.1, 0.34);
    headPivot.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), clayMat('#1e1b18'));
    nose.scale.set(1.3, 0.85, 0.8);
    nose.position.set(0, -0.04, 0.46);
    headPivot.add(nose);

    faceGroup.position.set(0, 0.04, 0.355);
    headPivot.add(faceGroup);

    leftEyeObj = makeExpressiveEye(furMat, 0.092, -1);
    leftEyeObj.eyeRoot.position.set(-0.155, 0.05, 0.02);
    rightEyeObj = makeExpressiveEye(furMat, 0.092, 1);
    rightEyeObj.eyeRoot.position.set(0.155, 0.05, 0.02);
    faceGroup.add(leftEyeObj.eyeRoot, rightEyeObj.eyeRoot);

    // 金丝圆框眼镜
    [-0.155, 0.155].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 10, 24), goldMat);
      rim.position.set(x, 0.05, 0.095);
      faceGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), goldMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.06, 0.095);
    faceGroup.add(bridge);

    const browMat = plushMat('#2b170b');
    leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.095, 6, 12), browMat);
    leftBrow.rotation.z = Math.PI / 2;
    leftBrow.position.set(-0.155, 0.185, 0.065);
    rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.095, 6, 12), browMat);
    rightBrow.rotation.z = Math.PI / 2;
    rightBrow.position.set(0.155, 0.185, 0.065);
    faceGroup.add(leftBrow, rightBrow);

    mouth = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), clayMat('#7f1d1d'));
    mouth.scale.set(1.2, 0.25, 0.45);
    mouth.position.set(0, -0.22, 0.08);
    faceGroup.add(mouth);

    leftArm.position.set(-0.4, 0.68, 0.02);
    const lArm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 8, 16), suitMat));
    lArm.position.y = -0.15;
    leftArm.add(lArm);
    bodyPivot.add(leftArm);

    rightArm.position.set(0.4, 0.68, 0.02);
    const rArm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 8, 16), suitMat));
    rArm.position.y = -0.15;
    rightArm.add(rArm);
    bodyPivot.add(rightArm);
  } else if (archetype === 'colleague_cat') {
    // === 角色 3：摸鱼橘猫（奶油橘猫 + 薄荷卫衣 + 头戴式大耳机） ===
    const furMat = plushMat(opts.color || '#ffb469', { roughness: 0.72 });
    const creamMat = plushMat('#fff7ed', { roughness: 0.75 });
    const hoodieMat = plushMat('#38bdf8', { roughness: 0.68 });
    const hpMat = clayMat('#1e293b', { roughness: 0.28, clearcoat: 0.6 });
    const hpAccent = clayMat('#f472b6', { roughness: 0.3 });

    const torso = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.58, 26), hoodieMat));
    torso.position.y = 0.45;
    torso.name = '摸鱼卫衣';
    bodyPivot.add(torso);

    [-0.14, 0.14].forEach((x) => {
      const paw = shade(new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), creamMat));
      paw.scale.set(1, 0.72, 1.25);
      paw.position.set(x, 0.1, 0.05);
      bodyPivot.add(paw);
    });

    headPivot.position.set(0, 1.06, 0);
    bodyPivot.add(headPivot);

    const head = shade(new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 24), furMat));
    head.scale.set(1.08, 0.94, 0.96);
    head.name = '摸鱼猫头';
    headPivot.add(head);

    [-0.25, 0.25].forEach((x) => {
      const ear = shade(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.27, 16), furMat));
      ear.position.set(x, 0.36, 0);
      ear.rotation.z = x < 0 ? 0.32 : -0.32;
      headPivot.add(ear);
    });

    // 头戴式摸鱼耳机
    topProp = new THREE.Group();
    topProp.name = '摸鱼耳机';
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.036, 10, 28, Math.PI), hpMat);
    band.position.y = 0.04;
    topProp.add(band);
    [-0.45, 0.45].forEach((x) => {
      const cup = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 20), hpAccent));
      cup.rotation.z = Math.PI / 2;
      cup.position.set(x, 0.02, 0);
      topProp.add(cup);
    });
    headPivot.add(topProp);

    const muzzle = shade(new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), creamMat));
    muzzle.scale.set(1.24, 0.78, 0.72);
    muzzle.position.set(0, -0.09, 0.34);
    headPivot.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), clayMat('#fb7185'));
    nose.position.set(0, -0.04, 0.455);
    headPivot.add(nose);

    faceGroup.position.set(0, 0.04, 0.355);
    headPivot.add(faceGroup);

    leftEyeObj = makeExpressiveEye(furMat, 0.096, -1);
    leftEyeObj.eyeRoot.position.set(-0.155, 0.045, 0.02);
    rightEyeObj = makeExpressiveEye(furMat, 0.096, 1);
    rightEyeObj.eyeRoot.position.set(0.155, 0.045, 0.02);
    faceGroup.add(leftEyeObj.eyeRoot, rightEyeObj.eyeRoot);

    const browMat = plushMat('#c2410c');
    leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.072, 6, 12), browMat);
    leftBrow.rotation.z = Math.PI / 2;
    leftBrow.position.set(-0.155, 0.17, 0.05);
    rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.072, 6, 12), browMat);
    rightBrow.rotation.z = Math.PI / 2;
    rightBrow.position.set(0.155, 0.17, 0.05);
    faceGroup.add(leftBrow, rightBrow);

    mouth = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), clayMat('#be123c'));
    mouth.scale.set(1.08, 0.28, 0.45);
    mouth.position.set(0, -0.18, 0.1);
    faceGroup.add(mouth);

    leftArm.position.set(-0.36, 0.64, 0.02);
    const lArm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 8, 16), hoodieMat));
    lArm.position.y = -0.13;
    leftArm.add(lArm);
    bodyPivot.add(leftArm);

    rightArm.position.set(0.36, 0.64, 0.02);
    const rArm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.22, 8, 16), hoodieMat));
    rArm.position.y = -0.13;
    rightArm.add(rArm);
    bodyPivot.add(rightArm);
  } else {
    // === 角色 4：实习生兔（奶白长耳兔 + 鹅黄工牌 + 黑框眼镜） ===
    const furMat = plushMat(opts.color || '#fff9f0', { roughness: 0.72 });
    const pinkMat = plushMat('#fda4af', { roughness: 0.7 });
    const vestMat = plushMat('#a78bfa', { roughness: 0.65 });
    const glassesMat = clayMat('#1e293b', { roughness: 0.25 });

    const torso = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.56, 26), vestMat));
    torso.position.y = 0.44;
    torso.name = '实习生马甲';
    bodyPivot.add(torso);

    const badge = makeWorkBadge('#facc15');
    badge.position.set(0, 0.52, 0.34);
    bodyPivot.add(badge);

    [-0.14, 0.14].forEach((x) => {
      const paw = shade(new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), furMat));
      paw.scale.set(1, 0.72, 1.28);
      paw.position.set(x, 0.1, 0.05);
      bodyPivot.add(paw);
    });

    headPivot.position.set(0, 1.04, 0);
    bodyPivot.add(headPivot);

    const head = shade(new THREE.Mesh(new THREE.SphereGeometry(0.41, 28, 24), furMat));
    head.scale.set(1.05, 0.96, 0.95);
    head.name = '实习生兔头';
    headPivot.add(head);

    topProp = new THREE.Group();
    topProp.name = '长兔耳';
    [-0.17, 0.17].forEach((x, idx) => {
      const ear = new THREE.Group();
      ear.position.set(x, 0.44, -0.02);
      ear.rotation.z = idx === 0 ? 0.14 : -0.22;
      const outer = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 10, 16), furMat));
      outer.scale.set(1, 1, 0.6);
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.26, 8, 12), pinkMat);
      inner.position.z = 0.036;
      ear.add(outer, inner);
      topProp.add(ear);
    });
    headPivot.add(topProp);

    faceGroup.position.set(0, 0.04, 0.355);
    headPivot.add(faceGroup);

    leftEyeObj = makeExpressiveEye(furMat, 0.095, -1);
    leftEyeObj.eyeRoot.position.set(-0.145, 0.04, 0.02);
    rightEyeObj = makeExpressiveEye(furMat, 0.095, 1);
    rightEyeObj.eyeRoot.position.set(0.145, 0.04, 0.02);
    faceGroup.add(leftEyeObj.eyeRoot, rightEyeObj.eyeRoot);

    [-0.145, 0.145].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 10, 22), glassesMat);
      rim.position.set(x, 0.04, 0.09);
      faceGroup.add(rim);
    });

    const browMat = plushMat('#94a3b8');
    leftBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.07, 6, 12), browMat);
    leftBrow.rotation.z = Math.PI / 2;
    leftBrow.position.set(-0.145, 0.165, 0.05);
    rightBrow = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.07, 6, 12), browMat);
    rightBrow.rotation.z = Math.PI / 2;
    rightBrow.position.set(0.145, 0.165, 0.05);
    faceGroup.add(leftBrow, rightBrow);

    mouth = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), clayMat('#f43f5e'));
    mouth.scale.set(1.0, 0.28, 0.45);
    mouth.position.set(0, -0.15, 0.08);
    faceGroup.add(mouth);

    leftArm.position.set(-0.35, 0.62, 0.02);
    const lArm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.22, 8, 16), furMat));
    lArm.position.y = -0.13;
    leftArm.add(lArm);
    bodyPivot.add(leftArm);

    rightArm.position.set(0.35, 0.62, 0.02);
    const rArm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.22, 8, 16), furMat));
    rArm.position.y = -0.13;
    rightArm.add(rArm);
    bodyPivot.add(rightArm);
  }

  // 右手预挂咖啡杯（sip_coffee 或 accessory==='coffee' 时显示）
  const handMug = makeHandMug('#fef3c7');
  handMug.position.set(0, -0.25, 0.12);
  handMug.visible = opts.accessory === 'coffee';
  rightArm.add(handMug);

  const emotionFX = makeEmotionFX();
  bodyPivot.add(emotionFX.fx);

  return {
    root,
    bodyPivot,
    headPivot,
    leftArm,
    rightArm,
    topProp,
    mouth,
    leftEyeObj,
    rightEyeObj,
    leftBrow,
    rightBrow,
    cheekL,
    cheekR,
    handMug,
    emotionFX,
    mixer: null,
    morphMeshes: [],
  };
}

/**
 * 创建 Q 版 3D 角色实例（支持内置 4 大办公原型或自定义 `.glb` 模型替身）。
 * @param {object} opts { archetype, name, color, accessory, glbUrl, scale }
 */
export async function createChibiActor(opts = {}) {
  const archetype = opts.archetype || 'tangerine_hippo';
  const glbUrl = String(opts.glbUrl || '').trim();
  const baseScale = Number(opts.scale) || 1.0;

  let refs;
  if (glbUrl) {
    // 尝试加载用户上传/图生 3D `.glb` 角色，自动归一化高度并驱动 AnimationMixer
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);
    const emotionFX = makeEmotionFX();
    bodyPivot.add(emotionFX.fx);

    let mixer = null;
    const morphMeshes = [];
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(glbUrl);
      const model = gltf.scene || gltf.scenes?.[0];
      if (model) {
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = 1.56 / Math.max(size.y, size.x, size.z, 0.001);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        model.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.morphTargetInfluences && node.morphTargetInfluences.length > 0) {
              morphMeshes.push(node);
            }
          }
        });
        bodyPivot.add(model);
        if (Array.isArray(gltf.animations) && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          const clipAction = mixer.clipAction(gltf.animations[0]);
          clipAction.play();
        }
      }
    } catch (err) {
      console.warn('[chibi_actor] GLB load failed, falling back to procedural:', glbUrl, err);
      refs = buildProceduralArchetype(archetype, opts);
    }
    if (!refs) {
      refs = {
        root,
        bodyPivot,
        headPivot: bodyPivot,
        leftArm: null,
        rightArm: null,
        topProp: null,
        mouth: null,
        leftEyeObj: null,
        rightEyeObj: null,
        leftBrow: null,
        rightBrow: null,
        cheekL: null,
        cheekR: null,
        handMug: null,
        emotionFX,
        mixer,
        morphMeshes,
        isGlb: true,
      };
    }
  } else {
    refs = buildProceduralArchetype(archetype, opts);
  }

  refs.root.scale.setScalar(baseScale);
  refs.root.name = opts.name || `角色_${archetype}`;

  const phaseOffset = Math.random() * Math.PI * 2;

  function update(t, state = {}) {
    const speaking = Boolean(state.speaking);
    const talk = speaking ? clamp(state.talkEnergy ?? 0.55, 0, 1) : 0;
    const beat = clamp(state.beatEnergy ?? 0, 0, 1);
    const expr = state.expression || 'neutral';
    const action = state.action || (speaking ? 'talk' : 'idle');

    // 若为带骨骼动画的 GLB 模型，按绝对时间 t 精确 seek，保证离线逐帧渲染确定性
    if (refs.mixer) {
      refs.mixer.setTime(t);
    }
    if (refs.morphMeshes?.length) {
      for (const m of refs.morphMeshes) {
        if (m.morphTargetInfluences.length > 0) {
          m.morphTargetInfluences[0] = speaking ? clamp(talk * 0.85, 0, 1) : 0;
        }
      }
    }

    // 1. 整体呼吸与动作律动（挤压拉伸带来皮克斯弹润感）
    let bobY = Math.sin(t * 2.6 + phaseOffset) * 0.025 + beat * 0.035;
    let bodyTiltX = 0;
    let bodyTiltZ = Math.sin(t * 1.4 + phaseOffset) * 0.03;
    let squashY = 1 + Math.sin(t * 2.6 + phaseOffset) * 0.015;

    if (action === 'celebrate') {
      bobY = Math.abs(Math.sin(t * 7.5)) * 0.26;
      squashY = 1 + Math.sin(t * 15) * 0.06;
    } else if (action === 'bang_desk') {
      const slam = Math.pow(Math.max(0, Math.sin(t * 6.5)), 4);
      bobY = -slam * 0.07;
      bodyTiltX = 0.14 + slam * 0.16;
      squashY = 1 - slam * 0.08;
    } else if (action === 'slump') {
      bobY = -0.1;
      bodyTiltX = 0.24;
      bodyTiltZ = 0.14;
      squashY = 0.92;
    } else if (action === 'typing') {
      bodyTiltX = 0.1;
      bobY = Math.sin(t * 12) * 0.015;
    } else if (speaking) {
      bobY += talk * 0.04;
      squashY += talk * 0.035;
    }

    refs.bodyPivot.position.y = bobY;
    refs.bodyPivot.rotation.set(bodyTiltX, 0, bodyTiltZ);
    refs.bodyPivot.scale.set(1 / Math.sqrt(squashY), squashY, 1 / Math.sqrt(squashY));

    // 2. 头部歪头与表情驱动
    if (refs.headPivot && !refs.isGlb) {
      let headRotX = Math.sin(t * 2.1 + phaseOffset) * 0.04;
      let headRotY = Math.sin(t * 1.2 + phaseOffset) * 0.09;
      let headRotZ = Math.cos(t * 1.1 + phaseOffset) * 0.04;

      if (expr === 'eye_roll') {
        // 还原参考图灵魂微倾歪头 + 淡淡无语感
        headRotZ = -0.14 + Math.sin(t * 1.6) * 0.03;
        headRotX = -0.06;
        headRotY = 0.12;
      } else if (expr === 'sleepy') {
        headRotX = 0.22 + Math.sin(t * 1.5) * 0.12;
        headRotZ = 0.1;
      } else if (expr === 'shock') {
        headRotX = -0.12;
        headRotZ = Math.sin(t * 24) * 0.03;
      } else if (expr === 'angry') {
        headRotX = 0.12;
        headRotZ = Math.sin(t * 16) * 0.025;
      } else if (speaking) {
        headRotX += talk * 0.09 * Math.sin(t * 12);
      }

      refs.headPivot.rotation.set(headRotX, headRotY, headRotZ);
    }

    // 头顶小橘子/兔耳弹性晃动
    if (refs.topProp) {
      refs.topProp.rotation.z = (archetype === 'tangerine_hippo' ? -0.24 : 0) + Math.sin(t * 4.2 + phaseOffset) * 0.06 + (speaking ? talk * 0.08 : 0);
    }

    // 3. 眼珠视线 + 上眼皮眨眼 + 眉毛表情
    const blinkCycle = (t + phaseOffset) % 3.6;
    const isBlinking = expr !== 'shock' && expr !== 'sleepy' && blinkCycle > 3.42 && blinkCycle < 3.54;

    let lookX = Math.sin(t * 0.9 + phaseOffset) * 0.08;
    let lookY = 0;
    let lidRotX = -0.92; // 睁开
    let browTilt = 0;
    let browYOff = 0;
    let pupilScale = 1.0;

    if (expr === 'eye_roll') {
      // 参考图核心灵魂：眼珠大幅度上翻并偏向左上角！
      lookY = -0.44;
      lookX = -0.34 + Math.sin(t * 1.8) * 0.05;
      lidRotX = -0.76;
      browYOff = 0.025;
      browTilt = 0.16;
    } else if (expr === 'shock') {
      lookY = 0;
      lookX = 0;
      lidRotX = -1.05;
      browYOff = 0.045;
      pupilScale = 0.68;
    } else if (expr === 'angry') {
      lookY = 0.05;
      lidRotX = -0.52;
      browTilt = -0.42;
      browYOff = -0.02;
    } else if (expr === 'sleepy') {
      lookY = 0.18;
      lidRotX = -0.18 + Math.sin(t * 1.4) * 0.08;
      browTilt = 0.18;
      browYOff = -0.015;
    } else if (expr === 'happy') {
      lookY = -0.06;
      lidRotX = -0.82;
      browYOff = 0.02;
    } else if (expr === 'awkward') {
      lookX = Math.sin(t * 3.8) * 0.34;
      lookY = -0.08;
      lidRotX = -0.68;
      browTilt = 0.25;
    }

    if (isBlinking) {
      lidRotX = 0.22; // 闭眼瞬间
    }

    if (refs.leftEyeObj && refs.rightEyeObj) {
      refs.leftEyeObj.pupilPivot.rotation.set(lookY, lookX, 0);
      refs.rightEyeObj.pupilPivot.rotation.set(lookY, lookX, 0);
      refs.leftEyeObj.iris.scale.set(pupilScale, pupilScale * 1.06, 0.42);
      refs.rightEyeObj.iris.scale.set(pupilScale, pupilScale * 1.06, 0.42);
      refs.leftEyeObj.eyelidPivot.rotation.x = lidRotX;
      refs.rightEyeObj.eyelidPivot.rotation.x = lidRotX;
    }

    if (refs.leftBrow && refs.rightBrow) {
      const baseY = archetype === 'tangerine_hippo' ? 0.195 : 0.175;
      refs.leftBrow.position.y = baseY + browYOff;
      refs.rightBrow.position.y = baseY + browYOff;
      refs.leftBrow.rotation.z = Math.PI / 2 + browTilt;
      refs.rightBrow.rotation.z = Math.PI / 2 - browTilt;
    }

    if (refs.cheekL && refs.cheekR) {
      const blushOp = expr === 'happy' || expr === 'angry' ? 0.52 : expr === 'awkward' ? 0.36 : 0.2;
      refs.cheekL.material.opacity = blushOp;
      refs.cheekR.material.opacity = blushOp;
    }

    // 4. 嘴巴口型同步
    if (refs.mouth) {
      let mouthW = 1.1;
      let mouthH = 0.22;
      if (speaking) {
        const wave = talk > 0.05 ? talk : 0.35 + Math.abs(Math.sin(t * 11)) * 0.45;
        mouthH = lerp(0.28, 1.35, clamp(wave, 0, 1));
        mouthW = 1.05 + wave * 0.3;
      } else if (expr === 'shock') {
        mouthW = 0.82;
        mouthH = 1.25;
      } else if (expr === 'happy') {
        mouthW = 1.35;
        mouthH = 0.65;
      } else if (expr === 'sleepy') {
        mouthW = 0.65;
        mouthH = 0.55;
      }
      refs.mouth.scale.set(mouthW, mouthH, 0.45);
    }

    // 5. 手臂办公室动作状态机
    if (refs.leftArm && refs.rightArm) {
      let lX = -0.12;
      let lZ = 0.22 + Math.sin(t * 2.2 + phaseOffset) * 0.06;
      let rX = -0.12;
      let rZ = -0.22 - Math.sin(t * 2.2 + phaseOffset) * 0.06;

      if (action === 'typing') {
        lX = -1.15 + Math.sin(t * 18) * 0.24;
        rX = -1.15 + Math.cos(t * 18) * 0.24;
        lZ = -0.15;
        rZ = 0.15;
      } else if (action === 'bang_desk') {
        const slam = Math.pow(Math.max(0, Math.sin(t * 6.5)), 4);
        lX = lerp(-1.85, -0.55, slam);
        rX = lerp(-1.85, -0.55, slam);
        lZ = 0.25;
        rZ = -0.25;
      } else if (action === 'sip_coffee') {
        rX = -1.42 + Math.sin(t * 2.2) * 0.18;
        rZ = 0.22;
        lX = -0.25;
      } else if (action === 'point') {
        rX = -1.35 + Math.sin(t * 5) * 0.1;
        rZ = -0.18;
        lX = -0.2;
        lZ = 0.35;
      } else if (action === 'celebrate') {
        lZ = 2.55 + Math.sin(t * 9) * 0.22;
        rZ = -2.55 - Math.sin(t * 9) * 0.22;
        lX = -0.2;
        rX = -0.2;
      } else if (action === 'slump') {
        lX = -0.95;
        rX = -0.95;
        lZ = 0.45;
        rZ = -0.45;
      } else if (speaking) {
        rX = -0.55 - talk * 0.45 * Math.abs(Math.sin(t * 6.5));
        lX = -0.35 - talk * 0.25 * Math.abs(Math.cos(t * 5.2));
      }

      refs.leftArm.rotation.set(lX, 0, lZ);
      refs.rightArm.rotation.set(rX, 0, rZ);
      if (refs.handMug) {
        refs.handMug.visible = action === 'sip_coffee' || opts.accessory === 'coffee';
      }
    }

    // 6. 3D 情绪漫画符号更新
    const fx = refs.emotionFX;
    if (fx) {
      fx.sweat.visible = expr === 'awkward';
      if (fx.sweat.visible) {
        fx.sweat.position.y = -0.38 - ((t * 0.35) % 0.26);
      }
      fx.shock.visible = expr === 'shock';
      if (fx.shock.visible) {
        fx.shock.scale.setScalar(1 + Math.sin(t * 14) * 0.16);
      }
      fx.angry.visible = expr === 'angry';
      if (fx.angry.visible) {
        fx.angry.scale.setScalar(1 + Math.sin(t * 12) * 0.18);
      }
      fx.sleepy.visible = expr === 'sleepy';
      if (fx.sleepy.visible) {
        fx.zOrbs.forEach((orb, idx) => {
          const cyc = (t * 0.65 + idx * 0.33) % 1;
          orb.position.y = -0.05 + cyc * 0.46;
          orb.scale.setScalar(0.55 + Math.sin(cyc * Math.PI) * 0.65);
        });
      }
      fx.happy.visible = expr === 'happy';
      if (fx.happy.visible) {
        fx.happy.rotation.y = t * 1.8;
        fx.happy.position.y = Math.sin(t * 5) * 0.08;
      }
      fx.eyeRollDots.visible = expr === 'eye_roll';
      if (fx.eyeRollDots.visible) {
        fx.eyeRollDots.children.forEach((dot, idx) => {
          dot.position.y = 0.08 + Math.sin(t * 5 - idx * 0.9) * 0.04;
        });
      }
    }
  }

  return { group: refs.root, refs, update };
}
