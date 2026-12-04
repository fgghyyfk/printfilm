import * as THREE from 'three';

/**
 * 影棚级环境贴图（柔光箱 PMREM）、大气渐变环幕背景、丝缎反射地板贴图与拉丝金属微纹理。
 * 全部纯程序化生成，零外部 CDN 依赖，毫秒级缓存复用，一次性拉升全部 27 套底座 + Blender .glb 质感。
 */

let _brushedTex = null;

/** 生成并缓存拉丝金属微粗糙度贴图（赋予金属与阳极氧化表面真实细微高光变化）。 */
export function getBrushedRoughnessMap() {
  if (_brushedTex) return _brushedTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 1) {
    const base = 116 + Math.sin(y * 0.9) * 14 + Math.cos(y * 2.3) * 10;
    const v = Math.max(70, Math.min(185, Math.round(base)));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  _brushedTex = tex;
  return tex;
}

/**
 * 生成虚拟商业影棚柔光箱环境贴图（PMREM）：
 * 顶部大面积柔光箱 + 左侧冷青轮廓灯带 + 右侧暖金轮廓灯带 + 柔和漫反射顶棚，
 * 让金属、玻璃、清漆和 Blender 精模表面产生苹果发布会般的流光高光带。
 */
export function buildStudioPMREM(renderer, isDark = true) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isDark ? 0x090f1d : 0xdbeafe);

  const addPanel = (color, intensity, w, h, pos, rot) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      }),
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  // 顶部主柔光箱（形成顶部流畅高光条）
  addPanel(0xfffaf0, isDark ? 4.2 : 3.2, 14, 5.5, [0, 9.5, 1.5], [Math.PI / 2, 0, 0]);
  // 左侧冷色轮廓条光
  addPanel(isDark ? 0x38bdf8 : 0x93c5fd, isDark ? 3.4 : 2.2, 10, 4.5, [-9.5, 4.0, -1.5], [0, Math.PI / 2, 0]);
  // 右侧暖金/珊瑚轮廓条光
  addPanel(isDark ? 0xfbbf24 : 0xfed7aa, isDark ? 2.8 : 2.0, 9, 4.2, [9.5, 3.8, -1.0], [0, -Math.PI / 2, 0]);
  // 正前方柔和补光卡（避免正面暗沉）
  addPanel(0xe2e8f0, isDark ? 1.5 : 2.1, 10, 4.0, [0, 3.2, 10.5], [0, Math.PI, 0]);
  // 背后氛围灯带
  addPanel(isDark ? 0x818cf8 : 0xe0f2fe, isDark ? 2.2 : 1.6, 12, 3.0, [0, 5.5, -10.5], [0, 0, 0]);
  // 地面微弱反弹光
  addPanel(isDark ? 0x1e293b : 0xf8fafc, isDark ? 0.7 : 1.5, 18, 18, [0, -6.5, 0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose();
      o.material?.dispose();
    }
  });
  return rt.texture;
}

/** 生成带中心影棚聚光光晕与电影暗角的环幕背景纹理。 */
export function makeStudioBackdrop(theme) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // 基础纵深渐变
  const lin = ctx.createLinearGradient(0, 0, 0, 512);
  lin.addColorStop(0, theme.bgTop);
  lin.addColorStop(0.58, theme.bgBottom);
  lin.addColorStop(1, theme.bgTop);
  ctx.fillStyle = lin;
  ctx.fillRect(0, 0, 512, 512);

  // 中央柔光影棚背光晕（让 3D 主体立体浮现）
  const glow = ctx.createRadialGradient(256, 230, 12, 256, 240, 290);
  const pCol = new THREE.Color(theme.primary || '#38bdf8');
  const sCol = new THREE.Color(theme.secondary || '#f59e0b');
  const pr = Math.round(pCol.r * 255);
  const pg = Math.round(pCol.g * 255);
  const pb = Math.round(pCol.b * 255);
  const sr = Math.round(sCol.r * 255);
  const sg = Math.round(sCol.g * 255);
  const sb = Math.round(sCol.b * 255);

  if (theme.isDark) {
    glow.addColorStop(0, `rgba(${pr},${pg},${pb},0.22)`);
    glow.addColorStop(0.45, `rgba(${sr},${sg},${sb},0.08)`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    glow.addColorStop(0, 'rgba(255,255,255,0.58)');
    glow.addColorStop(0.55, `rgba(${pr},${pg},${pb},0.08)`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
  }
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  // 轻微四周暗角压边（深色主题更有影棚纵深）
  if (theme.isDark) {
    const vig = ctx.createRadialGradient(256, 256, 150, 256, 256, 360);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,6,16,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 生成高级丝缎反射影棚地板贴图（颜色贴图 + 径向粗糙度贴图）：
 * 中心高光丝缎聚光区 + 极细腻渐隐建筑微网格 + 同心刻度圆环，彻底取代生硬的 GridHelper 线框。
 */
export function makeStudioFloorTextures(theme) {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d');

  const floorCol = new THREE.Color(theme.floor);
  const mainCol = new THREE.Color(theme.gridMain);
  const subCol = new THREE.Color(theme.gridSub);
  const fr = Math.round(floorCol.r * 255);
  const fg = Math.round(floorCol.g * 255);
  const fb = Math.round(floorCol.b * 255);
  const mr = Math.round(mainCol.r * 255);
  const mg = Math.round(mainCol.g * 255);
  const mb = Math.round(mainCol.b * 255);

  ctx.fillStyle = `rgb(${fr},${fg},${fb})`;
  ctx.fillRect(0, 0, size, size);

  // 中心影棚聚光灯池
  const cx = size / 2;
  const cy = size / 2;
  const pool = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.44);
  if (theme.isDark) {
    pool.addColorStop(0, `rgba(${mr},${mg},${mb},0.22)`);
    pool.addColorStop(0.38, `rgba(${mr},${mg},${mb},0.07)`);
    pool.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    pool.addColorStop(0, 'rgba(255,255,255,0.65)');
    pool.addColorStop(0.5, `rgba(${mr},${mg},${mb},0.05)`);
    pool.addColorStop(1, 'rgba(255,255,255,0)');
  }
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, size, size);

  // 极细腻建筑网格（用径向遮罩实现边缘自然羽化消失）
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = size;
  gridCanvas.height = size;
  const gctx = gridCanvas.getContext('2d');
  const step = size / 32;
  gctx.lineWidth = 1;
  for (let i = 0; i <= 32; i += 1) {
    const pos = i * step;
    const isMajor = i % 4 === 0;
    gctx.strokeStyle = isMajor
      ? `rgba(${mr},${mg},${mb},${theme.isDark ? 0.24 : 0.18})`
      : `rgba(${Math.round(subCol.r * 255)},${Math.round(subCol.g * 255)},${Math.round(subCol.b * 255)},${theme.isDark ? 0.16 : 0.12})`;
    gctx.beginPath();
    gctx.moveTo(pos, 0);
    gctx.lineTo(pos, size);
    gctx.stroke();
    gctx.beginPath();
    gctx.moveTo(0, pos);
    gctx.lineTo(size, pos);
    gctx.stroke();
  }
  // 同心精密刻度环
  [size * 0.085, size * 0.155, size * 0.24].forEach((rad, i) => {
    gctx.strokeStyle = `rgba(${mr},${mg},${mb},${i === 1 ? 0.34 : 0.16})`;
    gctx.lineWidth = i === 1 ? 1.8 : 1;
    gctx.beginPath();
    gctx.arc(cx, cy, rad, 0, Math.PI * 2);
    gctx.stroke();
  });
  // 径向羽化遮罩
  gctx.globalCompositeOperation = 'destination-in';
  const mask = gctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.42);
  mask.addColorStop(0, 'rgba(255,255,255,0.95)');
  mask.addColorStop(0.55, 'rgba(255,255,255,0.45)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  gctx.fillStyle = mask;
  gctx.fillRect(0, 0, size, size);
  ctx.drawImage(gridCanvas, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  // 径向粗糙度贴图：中心低粗糙丝缎反光，外圈哑光柔和过渡
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rctx = roughCanvas.getContext('2d');
  const rg = rctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  rg.addColorStop(0, theme.cartoon ? '#b8b8b8' : '#3a3a3a');
  rg.addColorStop(0.5, theme.cartoon ? '#d4d4d4' : '#7a7a7a');
  rg.addColorStop(1, '#e8e8e8');
  rctx.fillStyle = rg;
  rctx.fillRect(0, 0, 256, 256);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.needsUpdate = true;

  return { map, roughnessMap };
}
