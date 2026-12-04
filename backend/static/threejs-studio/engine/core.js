import * as THREE from 'three';
import { buildStudioPMREM, makeStudioBackdrop, makeStudioFloorTextures } from './studioEnv.js';
import { StudioPostFX } from './postfx.js';
import { THEMES, resolveTheme } from './themes.js';

export { THEMES, resolveTheme };

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (x) => {
  const t = clamp(x);
  return 1 - Math.pow(1 - t, 3);
};
export const easeInOutCubic = (x) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutBack = (x, s = 1.55) => {
  const t = clamp(x);
  return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};
export const easeOutElastic = (x) => {
  const t = clamp(x);
  if (t === 0 || t === 1) return t;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

export function makeSoftParticleTexture(size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const r = size / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeCanvasTexture(width, height, drawFn) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function makeBackdropTexture(topHex, bottomHex) {
  return makeCanvasTexture(32, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, topHex);
    g.addColorStop(0.55, bottomHex);
    g.addColorStop(1, topHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

export class StudioEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isPortrait = this.height > this.width;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this._envDark = buildStudioPMREM(this.renderer, true);
    this._envLight = buildStudioPMREM(this.renderer, false);
    this.scene.environment = this._envDark;
    this.scene.environmentIntensity = 1.15;

    this.camera = new THREE.PerspectiveCamera(
      this.isPortrait ? 44 : 38,
      this.width / this.height,
      0.1,
      160
    );
    this.camera.position.set(0, 2.4, this.isPortrait ? 11.5 : 8.5);
    this.camera.lookAt(0, 1.0, 0);

    this._initLights();
    this._initStage();
    this._initParticles();
    this.postfx = new StudioPostFX(this.renderer, this.width, this.height);

    this.currentThemeKey = '';
    this.applyTheme(THEMES.cyber_lab);

    window.addEventListener('resize', () => this.resize());
  }

  _initLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.72);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff8ef, 2.35);
    this.keyLight.position.set(6.5, 12.5, 8.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 38;
    const d = 10.5;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0003;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLightA = new THREE.DirectionalLight(0x38bdf8, 1.65);
    this.rimLightA.position.set(-8.5, 5.5, -6.5);
    this.scene.add(this.rimLightA);

    this.rimLightB = new THREE.DirectionalLight(0xf472b6, 1.25);
    this.rimLightB.position.set(8.5, 4.5, -7.2);
    this.scene.add(this.rimLightB);

    // 柔和底部轮廓补光，突出倒角与玻璃厚边
    this.fillLight = new THREE.PointLight(0x38bdf8, 1.2, 18, 1.6);
    this.fillLight.position.set(0, 2.2, 6.2);
    this.scene.add(this.fillLight);
  }

  _initStage() {
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    const floorGeo = new THREE.CircleGeometry(30, 96);
    this.floorMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.25,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.25,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.y = -0.01;
    this.floorMesh.receiveShadow = true;
    this.stageGroup.add(this.floorMesh);

    const ringGeo = new THREE.RingGeometry(4.55, 4.64, 128);
    this.stageRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });
    this.stageRing = new THREE.Mesh(ringGeo, this.stageRingMat);
    this.stageRing.rotation.x = -Math.PI / 2;
    this.stageRing.position.y = 0.006;
    this.stageGroup.add(this.stageRing);
  }

  _initParticles() {
    const count = 140;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3.5 + Math.random() * 11;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.3 + Math.random() * 7.5;
      positions[i * 3 + 2] = Math.sin(a) * r - 2.0;
      seeds[i * 3] = Math.random() * Math.PI * 2;
      seeds[i * 3 + 1] = 0.4 + Math.random() * 0.8;
      seeds[i * 3 + 2] = positions[i * 3 + 1];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleSeeds = seeds;
    this.particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.16,
      map: makeSoftParticleTexture(64),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.particles = new THREE.Points(geo, this.particleMat);
    this.scene.add(this.particles);
  }

  applyTheme(theme) {
    const key = `${theme.bgTop}|${theme.bgBottom}|${theme.primary}|${theme.floor}`;
    if (key === this.currentThemeKey) return;
    this.currentThemeKey = key;
    this.lightTheme = !theme.isDark;

    if (this.scene.background && this.scene.background.dispose) {
      this.scene.background.dispose();
    }
    this.scene.background = makeStudioBackdrop(theme);
    this.scene.environment = theme.isDark ? this._envDark : this._envLight;
    this.scene.environmentIntensity = theme.cartoon ? 0.92 : theme.isDark ? 1.25 : 1.05;
    this.scene.fog = new THREE.FogExp2(theme.fog, theme.cartoon ? 0.018 : 0.026);

    if (this.floorMat.map) this.floorMat.map.dispose();
    if (this.floorMat.roughnessMap) this.floorMat.roughnessMap.dispose();
    const floorTex = makeStudioFloorTextures(theme);
    this.floorMat.map = floorTex.map;
    this.floorMat.roughnessMap = floorTex.roughnessMap;
    this.floorMat.color.setHex(0xffffff);
    this.floorMat.roughness = theme.cartoon ? 0.88 : 0.48;
    this.floorMat.metalness = theme.cartoon ? 0.02 : 0.16;
    this.floorMat.clearcoat = theme.cartoon ? 0.06 : 0.42;
    this.floorMat.envMapIntensity = theme.cartoon ? 0.45 : 0.42;
    this.floorMat.needsUpdate = true;

    this.stageRingMat.color.set(theme.primary);
    this.particleMat.color.set(theme.primary);
    this.particleMat.blending = theme.isDark ? THREE.AdditiveBlending : THREE.NormalBlending;

    this.keyLight.color.setHex(theme.keyColor);
    this.rimLightA.color.setHex(theme.rimA);
    this.rimLightB.color.setHex(theme.rimB);
    this.fillLight.color.set(theme.primary);
    this.fillLight.intensity = theme.isDark ? 1.15 : 0.45;
    this.hemiLight.intensity = theme.isDark ? 0.72 : 1.15;
    this.hemiLight.color.setHex(theme.cartoon ? 0xfffbeb : 0xdbeafe);
    this.hemiLight.groundColor.setHex(theme.cartoon ? 0xc7d2fe : 0x0f172a);
    this.renderer.toneMappingExposure = theme.cartoon ? 1.02 : 1.12;
    this.postfx?.setTheme(theme);
  }

  setStageVisible(visible) {
    this.stageGroup.visible = visible;
  }

  updateAmbient(t, beatEnergy = 0) {
    const pos = this.particles.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const phase = this.particleSeeds[i * 3];
      const speed = this.particleSeeds[i * 3 + 1];
      const baseY = this.particleSeeds[i * 3 + 2];
      pos.setY(i, baseY + Math.sin(t * speed + phase) * 0.35);
    }
    pos.needsUpdate = true;
    this.particles.rotation.y = t * 0.04;
    const ringScale = 1 + beatEnergy * 0.06;
    this.stageRing.scale.set(ringScale, ringScale, 1);
    this.stageRingMat.opacity = (this.lightTheme ? 0.12 : 0.2) + beatEnergy * 0.28;
  }

  resize(width = window.innerWidth, height = window.innerHeight) {
    this.width = width;
    this.height = height;
    this.isPortrait = height > width;
    this.camera.aspect = width / height;
    this.camera.fov = this.isPortrait ? 45 : 38;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.postfx?.resize(width, height);
  }

  getLayout() {
    return {
      width: this.width,
      height: this.height,
      isPortrait: this.isPortrait,
      // In portrait 9:16, pull camera slightly back and shift target slightly up/down to frame nicely between top HUD & bottom subtitles
      camDistScale: this.isPortrait ? 1.48 : 1.0,
      stageScale: this.isPortrait ? 0.92 : 1.0,
    };
  }

  projectToScreen(worldPos) {
    this.camera.updateMatrixWorld(true);
    const v = worldPos.clone().project(this.camera);
    const visible = v.z >= -1 && v.z <= 1;
    return {
      x: (v.x * 0.5 + 0.5) * this.width,
      y: (-v.y * 0.5 + 0.5) * this.height,
      visible,
      ndcX: v.x,
      ndcY: v.y,
    };
  }

  render() {
    if (this.postfx?.enabled && !this.lightTheme) {
      this.postfx.render(this.scene, this.camera);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
