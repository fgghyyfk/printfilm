import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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

export const THEMES = {
  cyber_lab: {
    bgTop: '#071326',
    bgBottom: '#0d2240',
    fog: 0x091930,
    floor: 0x0b1c36,
    gridMain: 0x22d3ee,
    gridSub: 0x163459,
    primary: '#22d3ee',
    secondary: '#f59e0b',
    accent: '#a855f7',
    rimA: 0x38bdf8,
    rimB: 0xf472b6,
    keyColor: 0xfff8ef,
    text: '#f8fafc',
    muted: '#94a3b8',
    isDark: true,
  },
  neon_pk: {
    bgTop: '#120824',
    bgBottom: '#230b38',
    fog: 0x160a2b,
    floor: 0x170c2e,
    gridMain: 0xf43f5e,
    gridSub: 0x3b1d5e,
    primary: '#ff2e63',
    secondary: '#00f5d4',
    accent: '#ffe600',
    rimA: 0xff2e63,
    rimB: 0x00f5d4,
    keyColor: 0xffffff,
    text: '#ffffff',
    muted: '#cbd5e1',
    isDark: true,
  },
  emerald_bio: {
    bgTop: '#041d1a',
    bgBottom: '#0a332d',
    fog: 0x062521,
    floor: 0x082a25,
    gridMain: 0x34d399,
    gridSub: 0x134e4a,
    primary: '#34d399',
    secondary: '#38bdf8',
    accent: '#fbbf24',
    rimA: 0x2dd4bf,
    rimB: 0x60a5fa,
    keyColor: 0xf7fffc,
    text: '#ecfdf5',
    muted: '#99f6e4',
    isDark: true,
  },
  warm_studio: {
    bgTop: '#1b1429',
    bgBottom: '#2d1e3e',
    fog: 0x211730,
    floor: 0x241936,
    gridMain: 0xfbbf24,
    gridSub: 0x4c2d6e,
    primary: '#fbbf24',
    secondary: '#fb7185',
    accent: '#38bdf8',
    rimA: 0xf59e0b,
    rimB: 0xf472b6,
    keyColor: 0xfff5e4,
    text: '#fffbeb',
    muted: '#e2d9f3',
    isDark: true,
  },
  clean_light: {
    bgTop: '#e8f1fb',
    bgBottom: '#d7e6f7',
    fog: 0xdfebf8,
    floor: 0xdce7f5,
    gridMain: 0x2563eb,
    gridSub: 0xb6cde8,
    primary: '#2563eb',
    secondary: '#f97316',
    accent: '#10b981',
    rimA: 0x60a5fa,
    rimB: 0xfb923c,
    keyColor: 0xffffff,
    text: '#0f172a',
    muted: '#475569',
    isDark: false,
  },
  // ---------- 卡通微缩风白天主题：柔和浅色天空、暖阳主光、干净地面 ----------
  pastel_sky: {
    bgTop: '#dbeafe',
    bgBottom: '#fef3c7',
    fog: 0xeaf1fb,
    floor: 0xf1f5f9,
    gridMain: 0xbfd7ee,
    gridSub: 0xe2ebf5,
    primary: '#0284c7',
    secondary: '#f97316',
    accent: '#10b981',
    rimA: 0x93c5fd,
    rimB: 0xfdba74,
    keyColor: 0xfff1d6,
    text: '#0f2a44',
    muted: '#475569',
    isDark: false,
    cartoon: true,
  },
  candy_clay: {
    bgTop: '#fce7f3',
    bgBottom: '#fef9c3',
    fog: 0xfbeef4,
    floor: 0xfdf2f8,
    gridMain: 0xf5c6dc,
    gridSub: 0xfbe4ee,
    primary: '#ec4899',
    secondary: '#f59e0b',
    accent: '#06b6d4',
    rimA: 0xf9a8d4,
    rimB: 0xfde68a,
    keyColor: 0xfff3e0,
    text: '#4a1d36',
    muted: '#6b4b5e',
    isDark: false,
    cartoon: true,
  },
  sunny_meadow: {
    bgTop: '#dcfce7',
    bgBottom: '#fef3c7',
    fog: 0xecfbe9,
    floor: 0xf0fdf4,
    gridMain: 0xbbe5c6,
    gridSub: 0xe0f5e5,
    primary: '#16a34a',
    secondary: '#f59e0b',
    accent: '#0ea5e9',
    rimA: 0x86efac,
    rimB: 0xfcd34d,
    keyColor: 0xfff0cf,
    text: '#14351f',
    muted: '#4b5f50',
    isDark: false,
    cartoon: true,
  },
  // ---------- 小学数学动画解法主题：方格练习本亮色 / 护眼绿板教室 ----------
  math_notebook: {
    bgTop: '#f4f8ff',
    bgBottom: '#e7f1ff',
    fog: 0xedf4ff,
    floor: 0xf8fbff,
    gridMain: 0x93c5fd,
    gridSub: 0xdbeafe,
    primary: '#2563eb',
    secondary: '#f97316',
    accent: '#10b981',
    rimA: 0x93c5fd,
    rimB: 0xfdba74,
    keyColor: 0xfff6e5,
    text: '#0f2a5c',
    muted: '#475569',
    isDark: false,
    cartoon: true,
  },
  math_chalkboard: {
    bgTop: '#0f2f24',
    bgBottom: '#194636',
    fog: 0x13382b,
    floor: 0x143b2d,
    gridMain: 0x34d399,
    gridSub: 0x1e5642,
    primary: '#fbbf24',
    secondary: '#38bdf8',
    accent: '#fb7185',
    rimA: 0x34d399,
    rimB: 0xfbbf24,
    keyColor: 0xfff8e7,
    text: '#f0fdf4',
    muted: '#a7f3d0',
    isDark: true,
  },
  // ---------- 理化生实验室 / 商业财经主题 ----------
  science_obsidian: {
    bgTop: '#061224',
    bgBottom: '#0e2545',
    fog: 0x081930,
    floor: 0x0b1f3a,
    gridMain: 0x38bdf8,
    gridSub: 0x163459,
    primary: '#38bdf8',
    secondary: '#f59e0b',
    accent: '#a855f7',
    rimA: 0x22d3ee,
    rimB: 0xf59e0b,
    keyColor: 0xf8fafc,
    text: '#f8fafc',
    muted: '#94a3b8',
    isDark: true,
  },
  finance_gold: {
    bgTop: '#14100a',
    bgBottom: '#241b0e',
    fog: 0x18130c,
    floor: 0x1d160d,
    gridMain: 0xeab308,
    gridSub: 0x453415,
    primary: '#facc15',
    secondary: '#10b981',
    accent: '#38bdf8',
    rimA: 0xfbbf24,
    rimB: 0x34d399,
    keyColor: 0xfff8e1,
    text: '#fefce8',
    muted: '#d6c7a1',
    isDark: true,
  },
};

export function resolveTheme(themeName, overrides = {}) {
  const base = THEMES[themeName] || THEMES.cyber_lab;
  return { ...base, ...overrides };
}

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
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.65;
    pmrem.dispose();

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

    this.currentThemeKey = '';
    this.applyTheme(THEMES.cyber_lab);

    window.addEventListener('resize', () => this.resize());
  }

  _initLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff8ef, 2.1);
    this.keyLight.position.set(6, 11, 8);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 36;
    const d = 10;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.rimLightA = new THREE.DirectionalLight(0x38bdf8, 1.35);
    this.rimLightA.position.set(-8, 5, -6);
    this.scene.add(this.rimLightA);

    this.rimLightB = new THREE.DirectionalLight(0xf472b6, 0.95);
    this.rimLightB.position.set(8, 4, -7);
    this.scene.add(this.rimLightB);
  }

  _initStage() {
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    const floorGeo = new THREE.CircleGeometry(28, 64);
    this.floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b1c36,
      roughness: 0.52,
      metalness: 0.28,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.y = -0.01;
    this.floorMesh.receiveShadow = true;
    this.stageGroup.add(this.floorMesh);

    this.gridHelper = new THREE.GridHelper(32, 32, 0x22d3ee, 0x163459);
    this.gridHelper.position.y = 0.002;
    this.gridHelper.material.transparent = true;
    this.gridHelper.material.opacity = 0.28;
    this.stageGroup.add(this.gridHelper);

    const ringGeo = new THREE.RingGeometry(4.6, 4.72, 96);
    this.stageRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.25,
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
    this.scene.background = makeBackdropTexture(theme.bgTop, theme.bgBottom);
    this.scene.fog = new THREE.FogExp2(theme.fog, 0.032);

    this.floorMat.color.setHex(theme.floor);
    this.stageRingMat.color.set(theme.primary);
    this.particleMat.color.set(theme.primary);
    this.particleMat.blending = theme.isDark ? THREE.AdditiveBlending : THREE.NormalBlending;

    this.stageGroup.remove(this.gridHelper);
    this.gridHelper.geometry.dispose();
    this.gridHelper = new THREE.GridHelper(32, 32, theme.gridMain, theme.gridSub);
    this.gridHelper.position.y = 0.002;
    this.gridHelper.material.transparent = true;
    this.gridHelper.material.opacity = theme.cartoon ? 0.16 : theme.isDark ? 0.24 : 0.32;
    this.stageGroup.add(this.gridHelper);

    this.keyLight.color.setHex(theme.keyColor);
    this.rimLightA.color.setHex(theme.rimA);
    this.rimLightB.color.setHex(theme.rimB);
    this.hemiLight.intensity = theme.isDark ? 0.85 : 1.25;
    // 卡通白天主题：哑光干净地面、柔和舞台圈、略降曝光避免浅色粘土过曝
    this.floorMat.setValues({ roughness: theme.cartoon ? 0.92 : 0.52, metalness: theme.cartoon ? 0 : 0.28 });
    this.hemiLight.color.setHex(theme.cartoon ? 0xfffbeb : 0xdbeafe);
    this.hemiLight.groundColor.setHex(theme.cartoon ? 0xc7d2fe : 0x0f172a);
    this.renderer.toneMappingExposure = theme.cartoon ? 1.02 : 1.12;
    this.scene.fog.density = theme.cartoon ? 0.022 : 0.032;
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
    this.renderer.render(this.scene, this.camera);
  }
}
