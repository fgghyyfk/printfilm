import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, easeOutBack, smoothstep } from '../engine/core.js';

const DEFAULT_MODEL_URL = '/static/threejs-studio/models/brass_orrery_astrolabe.glb';

/**
 * BASE 27: glb_showcase (Blender 精模 / 自定义 .glb 在线 3D 展台底座)
 * 支持：
 * - 加载任意 Blender 导出的 .glb 模型（内置官方 4 款精模 + 用户在线上传 .glb / .blend 自动转换）
 * - 4 种影棚展示动画：turntable（360°展台）/ explode（多部件爆炸拆解）/ floating_scan（全息扫描）/ hero_orbit（电影环绕）
 * - 自动居中、归一化尺寸与 PBR 反射增强
 */
export async function createGlbShowcaseBase({ engine, config, theme }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const modelUrl = String(config.modelUrl || DEFAULT_MODEL_URL).trim() || DEFAULT_MODEL_URL;
  const animMode = ['turntable', 'explode', 'floating_scan', 'hero_orbit', 'chibi_idle'].includes(config.animationMode)
    ? config.animationMode
    : 'turntable';
  const modelName = String(config.modelName || 'Blender 精模 3D 展台');
  const annotations = Array.isArray(config.annotations) && config.annotations.length > 0
    ? config.annotations.slice(0, 4)
    : [
        { title: 'Blender 4.5 PBR 建模', metric: '金属 / 玻璃质感', desc: '离线精雕导出轻量化 .glb', color: theme.primary || '#38bdf8' },
        { title: 'Three.js 实时驱动', metric: '60fps 在线交互', desc: '浏览器秒开预览，一键支持爆炸拆解', color: theme.secondary || '#f59e0b' },
      ];

  // 博物馆级三层拉丝钛金 + 黑曜石镜面圆盘展台
  const pedLower = new THREE.Mesh(
    new THREE.CylinderGeometry(1.98, 2.15, 0.12, 72),
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1220,
      roughness: 0.26,
      metalness: 0.8,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
  );
  pedLower.position.y = 0.06;
  pedLower.name = '黑曜石外圈展台';
  stage.add(pedLower);

  const pedMat = new THREE.MeshPhysicalMaterial({
    color: 0x111827,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.78, 0.16, 72), pedMat);
  pedestal.position.y = 0.2;
  pedestal.name = '镜面核心展台';
  stage.add(pedestal);

  const rimColor = theme.primary || '#22d3ee';
  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.74, 0.028, 16, 84),
    new THREE.MeshStandardMaterial({
      color: rimColor,
      emissive: new THREE.Color(rimColor),
      emissiveIntensity: 1.35,
      metalness: 0.85,
      roughness: 0.15,
    }),
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.285;
  rimRing.name = '展台发光光环';
  stage.add(rimRing);

  // 全息扫描环（floating_scan 模式启用）
  const scanRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.028, 16, 72),
    new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#22d3ee',
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.0,
    }),
  );
  scanRing.rotation.x = Math.PI / 2;
  scanRing.position.y = 1.4;
  scanRing.userData.__ignoreInteract = true;
  stage.add(scanRing);

  const modelPivot = new THREE.Group();
  modelPivot.position.y = 0.28;
  stage.add(modelPivot);

  // 记录可爆炸拆分的子部件及其原始位置与展开向量，并兼容带骨骼/表情变形的 GLB 角色动画
  const parts = [];
  let loadedModel = null;
  let mixer = null;
  const morphMeshes = [];

  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(modelUrl);
    loadedModel = gltf.scene || gltf.scenes?.[0] || null;
    if (loadedModel && Array.isArray(gltf.animations) && gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(loadedModel);
      mixer.clipAction(gltf.animations[0]).play();
    }
  } catch (err) {
    console.warn('[glb_showcase] load failed, using fallback:', modelUrl, err);
  }

  if (loadedModel) {
    // 归一化尺寸并底部贴合展台
    const box = new THREE.Box3().setFromObject(loadedModel);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 2.45 / maxDim;

    loadedModel.scale.setScalar(scale);
    loadedModel.position.set(-center.x * scale, -box.min.y * scale + 0.08, -center.z * scale);
    modelPivot.add(loadedModel);
    modelPivot.updateMatrixWorld(true);

    // 收集子网格用于爆炸视图动画，同时微调 PBR 环境反射强度与 BlendShape 列表
    const meshes = [];
    loadedModel.traverse((node) => {
      if (node.isMesh) {
        meshes.push(node);
        if (node.morphTargetInfluences && node.morphTargetInfluences.length > 0) {
          morphMeshes.push(node);
        }
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          if (m && 'envMapIntensity' in m) m.envMapIntensity = 1.35;
        });
      }
    });

    const total = Math.max(1, meshes.length);
    meshes.forEach((mesh, idx) => {
      const origin = mesh.position.clone();
      const frac = total > 1 ? idx / (total - 1) - 0.5 : 0;
      const radialAngle = idx * 2.399;
      const explodeDir = new THREE.Vector3(
        Math.cos(radialAngle) * 0.28,
        frac * 1.15 + 0.25,
        Math.sin(radialAngle) * 0.28,
      );
      parts.push({ mesh, origin, explodeDir });
    });
  } else {
    // 兜底优雅几何体（离线或 URL 失效时不白屏）
    const fallback = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.72, 0.24, 96, 20),
      new THREE.MeshPhysicalMaterial({ color: rimColor, metalness: 0.75, roughness: 0.18, clearcoat: 1.0 }),
    );
    fallback.position.y = 1.25;
    modelPivot.add(fallback);
  }

  function update({ t, localT, progress, audio, layout }) {
    const isPortrait = layout.isPortrait;
    stage.position.set(0, isPortrait ? 0.85 : 0.45, 0);
    stage.scale.setScalar(isPortrait ? 0.82 : 0.98);

    if (animMode === 'hero_orbit') {
      const ang = -0.5 + progress * 1.4;
      const dist = (isPortrait ? 7.6 : 6.1) - progress * 0.85;
      engine.camera.position.set(Math.sin(ang) * dist, isPortrait ? 2.4 : 2.0, Math.cos(ang) * dist);
      engine.camera.lookAt(0, isPortrait ? 1.85 : 1.65, 0);
    } else {
      engine.camera.position.set(Math.sin(t * 0.28) * 0.75, isPortrait ? 3.2 : 2.75, isPortrait ? 7.8 : 6.2);
      engine.camera.lookAt(0, isPortrait ? 1.9 : 1.65, 0);
    }

    if (mixer) {
      mixer.setTime(t);
    }
    if (morphMeshes.length > 0) {
      const talk = clamp(audio.talkEnergy ?? 0, 0, 1);
      for (const m of morphMeshes) {
        if (m.morphTargetInfluences.length > 0) m.morphTargetInfluences[0] = talk * 0.85;
      }
    }

    const pop = easeOutBack(clamp(localT / 0.65, 0, 1), 1.35);
    if (animMode === 'chibi_idle') {
      const squash = 1 + Math.sin(t * 3.0) * 0.03 + audio.talkEnergy * 0.04;
      modelPivot.scale.set(
        Math.max(0.01, pop) / Math.sqrt(squash),
        Math.max(0.01, pop) * squash,
        Math.max(0.01, pop) / Math.sqrt(squash),
      );
      modelPivot.rotation.y = Math.sin(t * 0.85) * 0.32;
      modelPivot.rotation.z = Math.sin(t * 1.4) * 0.045;
      modelPivot.position.y = 0.28 + Math.abs(Math.sin(t * 2.4)) * 0.05;
    } else {
      modelPivot.scale.setScalar(Math.max(0.01, pop) * (1 + audio.beatEnergy * 0.04));
      modelPivot.rotation.y = animMode === 'hero_orbit' ? t * 0.35 : t * 0.68;
      modelPivot.rotation.z = 0;
      modelPivot.position.y = 0.28 + Math.sin(t * 2.1) * 0.06;
    }

    // 多部件一键爆炸拆解动画（前段展开 → 中段展示内部结构 → 尾段平滑合拢）
    if (animMode === 'explode' && parts.length > 1) {
      const expand = smoothstep(0.14, 0.42, progress) * (1 - smoothstep(0.78, 0.96, progress));
      parts.forEach(({ mesh, origin, explodeDir }) => {
        mesh.position.copy(origin).addScaledVector(explodeDir, expand);
      });
    } else if (parts.length > 0) {
      parts.forEach(({ mesh, origin }) => mesh.position.copy(origin));
    }

    // 全息激光扫描光环
    if (animMode === 'floating_scan') {
      scanRing.material.opacity = 0.88;
      scanRing.position.y = 0.45 + (Math.sin(t * 2.4) * 0.5 + 0.5) * 2.3;
      scanRing.scale.setScalar(0.95 + Math.sin(t * 4.8) * 0.08);
    } else {
      scanRing.material.opacity = 0.0;
    }

    rimRing.rotation.z = t * 0.9;
    stage.updateMatrixWorld(true);

    const activeIdx = Math.min(annotations.length - 1, Math.floor(clamp(progress, 0, 0.999) * annotations.length));
    const callouts = annotations.map((ann, idx) => {
      const side = idx % 2 === 0 ? 'left' : 'right';
      const yAnchor = 0.95 + (idx / Math.max(1, annotations.length - 1)) * 1.45;
      const anchor = engine.projectToScreen(
        new THREE.Vector3(side === 'left' ? -1.05 : 1.05, yAnchor, 0).applyMatrix4(stage.matrixWorld),
      );
      return {
        anchor,
        side,
        labelY: isPortrait ? layout.height * 0.26 + idx * 130 : 215 + idx * 125,
        cardWidth: isPortrait ? 196 : 238,
        title: ann.title || modelName,
        value: ann.metric || '',
        desc: ann.desc || '',
        color: ann.color || rimColor,
        active: idx === activeIdx,
        opacity: idx === activeIdx ? 1.0 : 0.68,
      };
    });

    return {
      callouts,
      floatLabels: [
        {
          pos: engine.projectToScreen(new THREE.Vector3(0, 3.05, 0).applyMatrix4(stage.matrixWorld)),
          sub: animMode === 'explode' ? 'EXPLODED VIEW' : animMode === 'floating_scan' ? '3D SCAN' : 'BLENDER PBR · GLB',
          text: modelName,
          color: rimColor,
          opacity: clamp(localT * 2, 0, 1),
          scale: 1.0,
          variant: 'tracer',
        },
      ],
    };
  }

  return { group, update };
}
