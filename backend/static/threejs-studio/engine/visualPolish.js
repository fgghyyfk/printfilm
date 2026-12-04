import * as THREE from 'three';
import { getBrushedRoughnessMap } from './studioEnv.js';

/**
 * 全局 3D 场景视觉精修器（自动作用于全部 27 套底座 + 全部 Blender .glb 精模）：
 * 1. 自动为所有实体网格开启 castShadow / receiveShadow，彻底消除“物体飘浮无阴影”的廉价感
 * 2. 自动校准 PBR 材质的环境反射强度（envMapIntensity）、拉丝微粗糙度与清漆高光
 * 3. 自动为场景底部铺设柔和接触环境光遮蔽（Soft Contact AO）阴影贴片，增强落地厚重感
 */

let _contactShadowTex = null;

function getContactShadowTexture() {
  if (_contactShadowTex) return _contactShadowTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
  g.addColorStop(0.42, 'rgba(0, 0, 0, 0.24)');
  g.addColorStop(0.76, 'rgba(0, 0, 0, 0.06)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  _contactShadowTex = tex;
  return tex;
}

/** 对刚创建的底座场景组进行统一高级感增强（幂等，只执行一次）。 */
export function polishSceneGroup(group, theme) {
  if (!group || group.userData.__visualPolished) return;
  group.userData.__visualPolished = true;

  const isDark = theme?.isDark !== false;
  const isCartoon = Boolean(theme?.cartoon);
  const brushed = getBrushedRoughnessMap();

  group.traverse((node) => {
    if (!node.isMesh || node.userData.__ignoreInteract) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    const primary = mats[0];
    if (!primary) return;

    const isOverlay =
      primary.wireframe ||
      primary.blending === THREE.AdditiveBlending ||
      (primary.transparent && (primary.opacity ?? 1) < 0.35);

    // 实体与半透明玻璃自动参与影棚软阴影
    if (!isOverlay) {
      node.castShadow = true;
      node.receiveShadow = true;
    }

    mats.forEach((m) => {
      if (!m) return;
      if (m.isMeshPhysicalMaterial || m.isMeshStandardMaterial) {
        if (m.envMapIntensity === undefined || m.envMapIntensity <= 1.05) {
          m.envMapIntensity = isCartoon ? 0.95 : isDark ? 1.45 : 1.25;
        }
        // 高金属度部件未带粗糙度贴图时注入细腻拉丝微纹理，避免塑料死板反光
        if (!isCartoon && !m.roughnessMap && (m.metalness ?? 0) >= 0.45 && (m.roughness ?? 0.5) <= 0.45) {
          m.roughnessMap = brushed;
          m.needsUpdate = true;
        }
        // 清漆表面收紧高光范围，呈现陶瓷/阳极铝质感
        if (m.isMeshPhysicalMaterial && (m.clearcoat ?? 0) > 0.2 && (m.clearcoatRoughness ?? 0) === 0) {
          m.clearcoatRoughness = isCartoon ? 0.22 : 0.12;
        }
      }
    });
  });

  // 铺设柔和底部接触阴影贴片（不干扰射线点选）
  const contactDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      opacity: isDark ? 0.55 : 0.28,
      depthWrite: false,
    }),
  );
  contactDisc.rotation.x = -Math.PI / 2;
  contactDisc.position.y = 0.009;
  contactDisc.userData.__ignoreInteract = true;
  group.add(contactDisc);
}
