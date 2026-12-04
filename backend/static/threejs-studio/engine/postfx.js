import * as THREE from 'three';

/**
 * 零外部依赖的 HDR 选择性电影辉光（Selective Bloom）+ 影棚柔光暗角后处理管线：
 * - 主场景渲染至 4x MSAA HalfFloatType 离屏缓冲，保留锐利边缘抗锯齿
 * - 亮部提取（带平滑膝部过渡）→ 半分辨率水平/垂直 9-tap 高斯模糊 → 叠加合成 + ACES Filmic 色调映射
 * - 自动按深浅主题调节辉光阈值与暗角强度：深色科技/财经光晕通透，浅色卡通/数学画面清透不发灰
 */

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BRIGHT_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uThreshold;
  uniform float uKnee;
  varying vec2 vUv;
  void main() {
    vec3 col = texture2D(tDiffuse, vUv).rgb;
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    float soft = clamp((lum - uThreshold + uKnee) / max(2.0 * uKnee, 0.0001), 0.0, 1.0);
    float weight = max(lum - uThreshold, 0.0) + soft * soft * uKnee;
    float factor = weight / max(lum, 0.0001);
    gl_FragColor = vec4(col * clamp(factor, 0.0, 2.5), 1.0);
  }
`;

const BLUR_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uDir;
  varying vec2 vUv;
  void main() {
    vec4 sum = texture2D(tDiffuse, vUv) * 0.227027;
    sum += texture2D(tDiffuse, vUv + uDir * 1.384615) * 0.316216;
    sum += texture2D(tDiffuse, vUv - uDir * 1.384615) * 0.316216;
    sum += texture2D(tDiffuse, vUv + uDir * 3.230769) * 0.070270;
    sum += texture2D(tDiffuse, vUv - uDir * 3.230769) * 0.070270;
    gl_FragColor = sum;
  }
`;

const COMPOSITE_FRAG = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tBloom;
  uniform float uBloomStrength;
  uniform float uExposure;
  uniform float uVignette;
  varying vec2 vUv;

  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    vec3 sceneCol = texture2D(tScene, vUv).rgb;
    vec3 bloomCol = texture2D(tBloom, vUv).rgb;
    vec3 hdr = (sceneCol + bloomCol * uBloomStrength) * uExposure;
    vec3 mapped = acesFilm(hdr);

    // 轻微影棚镜头暗角，突出视觉中心
    vec2 centered = vUv - 0.5;
    float distSq = dot(centered, centered);
    mapped *= 1.0 - distSq * uVignette;

    // 线性空间 → sRGB 输出
    vec3 srgb = pow(max(mapped, vec3(0.0)), vec3(1.0 / 2.2));
    gl_FragColor = vec4(srgb, 1.0);
  }
`;

export class StudioPostFX {
  constructor(renderer, width, height) {
    this.renderer = renderer;
    this.enabled = false;
    this.isDark = true;

    try {
      const caps = renderer.capabilities;
      if (!caps?.isWebGL2) return;

      const dpr = Math.min(renderer.getPixelRatio(), 2);
      const pw = Math.max(2, Math.floor(width * dpr));
      const ph = Math.max(2, Math.floor(height * dpr));

      this.rtScene = new THREE.WebGLRenderTarget(pw, ph, {
        type: THREE.HalfFloatType,
        samples: Math.min(4, caps.maxSamples || 0),
        depthBuffer: true,
      });

      const bw = Math.max(2, Math.floor(pw * 0.5));
      const bh = Math.max(2, Math.floor(ph * 0.5));
      const bloomOpts = {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: false,
      };
      this.rtBloomA = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);
      this.rtBloomB = new THREE.WebGLRenderTarget(bw, bh, bloomOpts);

      this.quadScene = new THREE.Scene();
      this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const quadGeo = new THREE.PlaneGeometry(2, 2);

      this.brightMat = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: BRIGHT_FRAG,
        uniforms: {
          tDiffuse: { value: null },
          uThreshold: { value: 0.78 },
          uKnee: { value: 0.35 },
        },
        depthTest: false,
        depthWrite: false,
      });

      this.blurMat = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: BLUR_FRAG,
        uniforms: {
          tDiffuse: { value: null },
          uDir: { value: new THREE.Vector2(1 / bw, 0) },
        },
        depthTest: false,
        depthWrite: false,
      });

      this.compMat = new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: COMPOSITE_FRAG,
        uniforms: {
          tScene: { value: this.rtScene.texture },
          tBloom: { value: this.rtBloomA.texture },
          uBloomStrength: { value: 0.42 },
          uExposure: { value: 1.08 },
          uVignette: { value: 0.28 },
        },
        depthTest: false,
        depthWrite: false,
      });

      this.quad = new THREE.Mesh(quadGeo, this.brightMat);
      this.quadScene.add(this.quad);
      this.enabled = true;
    } catch (err) {
      console.warn('[StudioPostFX] fallback to direct render:', err);
      this.enabled = false;
    }
  }

  /** 按当前场景深浅主题动态调整辉光阈值、强度与暗角。 */
  setTheme(theme) {
    if (!this.enabled) return;
    const dark = theme?.isDark !== false;
    this.isDark = dark;
    this.brightMat.uniforms.uThreshold.value = dark ? 0.78 : 0.96;
    this.brightMat.uniforms.uKnee.value = dark ? 0.36 : 0.22;
    this.compMat.uniforms.uBloomStrength.value = dark ? 0.44 : 0.14;
    this.compMat.uniforms.uExposure.value = theme?.cartoon ? 1.02 : dark ? 1.12 : 1.04;
    this.compMat.uniforms.uVignette.value = dark ? 0.32 : 0.08;
  }

  resize(width, height) {
    if (!this.enabled) return;
    const dpr = Math.min(this.renderer.getPixelRatio(), 2);
    const pw = Math.max(2, Math.floor(width * dpr));
    const ph = Math.max(2, Math.floor(height * dpr));
    this.rtScene.setSize(pw, ph);
    const bw = Math.max(2, Math.floor(pw * 0.5));
    const bh = Math.max(2, Math.floor(ph * 0.5));
    this.rtBloomA.setSize(bw, bh);
    this.rtBloomB.setSize(bw, bh);
  }

  render(scene, camera) {
    if (!this.enabled) {
      this.renderer.render(scene, camera);
      return;
    }

    const r = this.renderer;
    const prevTM = r.toneMapping;
    const prevOut = r.outputColorSpace;

    // 1. 线性 HDR 渲染主场景（关闭内置色调映射，留给最终合成 pass 统一做 ACES）
    r.toneMapping = THREE.NoToneMapping;
    r.setRenderTarget(this.rtScene);
    r.render(scene, camera);

    // 2. 亮部提取
    this.brightMat.uniforms.tDiffuse.value = this.rtScene.texture;
    this.quad.material = this.brightMat;
    r.setRenderTarget(this.rtBloomA);
    r.render(this.quadScene, this.quadCam);

    // 3. 两轮可分离高斯模糊（大半径丝滑辉光）
    const bw = this.rtBloomA.width;
    const bh = this.rtBloomA.height;
    this.quad.material = this.blurMat;

    for (let pass = 0; pass < 2; pass += 1) {
      const spread = pass === 0 ? 1.15 : 2.15;
      this.blurMat.uniforms.tDiffuse.value = this.rtBloomA.texture;
      this.blurMat.uniforms.uDir.value.set(spread / bw, 0);
      r.setRenderTarget(this.rtBloomB);
      r.render(this.quadScene, this.quadCam);

      this.blurMat.uniforms.tDiffuse.value = this.rtBloomB.texture;
      this.blurMat.uniforms.uDir.value.set(0, spread / bh);
      r.setRenderTarget(this.rtBloomA);
      r.render(this.quadScene, this.quadCam);
    }

    // 4. 合成输出至屏幕
    this.compMat.uniforms.tScene.value = this.rtScene.texture;
    this.compMat.uniforms.tBloom.value = this.rtBloomA.texture;
    this.quad.material = this.compMat;
    r.setRenderTarget(null);
    r.render(this.quadScene, this.quadCam);

    r.toneMapping = prevTM;
    r.outputColorSpace = prevOut;
  }
}
