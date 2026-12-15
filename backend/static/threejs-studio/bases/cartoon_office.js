import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, easeInOutCubic, easeOutBack, lerp, makeCanvasTexture } from '../engine/core.js';
import { clayMat, roundedBlock, shade } from '../engine/cartoon_kit.js';
import { createChibiActor } from '../engine/chibi_actor.js';

/**
 * BASE 28: cartoon_office（Q 版办公室小剧场底座）
 * 支持：
 * - 3 套卡通粘土实景：cubicle（打工人格子间）/ meeting（会议室甩锅现场）/ boss_room（老板办公室）
 * - 1~3 位 Q 版 3D 角色同台演戏（橘子兽 / 老板熊 / 摸鱼橘猫 / 实习兔，或自定义 .glb 替身）
 * - 7 种表情（含灵魂翻白眼 eye_roll）+ 7 种办公动作 + 说话人自动口型与对白气泡 + 4 种导演机位
 */

const DEFAULT_ACTORS = [
  {
    id: 'orange',
    name: '小橘',
    archetype: 'tangerine_hippo',
    position: 'left',
    expression: 'eye_roll',
    action: 'typing',
    accessory: 'badge',
    bubble: '周五五点半还要改需求？',
  },
  {
    id: 'boss',
    name: '王总',
    archetype: 'boss_bear',
    position: 'right',
    expression: 'happy',
    action: 'point',
    accessory: 'coffee',
    bubble: '简单改一版，很快的！',
  },
];

/** 绘制背景蓝天白云落地窗贴图（零文字干扰，让画面有通透纵深感）。 */
function makeWindowSkyTexture() {
  return makeCanvasTexture(512, 360, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#38bdf8');
    g.addColorStop(0.62, '#bae6fd');
    g.addColorStop(1, '#fef3c7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // 蓬松软云
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const drawCloud = (cx, cy, s) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 32 * s, 0, Math.PI * 2);
      ctx.arc(cx + 28 * s, cy - 8 * s, 26 * s, 0, Math.PI * 2);
      ctx.arc(cx - 28 * s, cy + 2 * s, 24 * s, 0, Math.PI * 2);
      ctx.arc(cx + 52 * s, cy + 4 * s, 20 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(130, 125, 1.15);
    drawCloud(365, 92, 0.9);
    // 远处暖色城市天际线剪影
    ctx.fillStyle = 'rgba(56, 108, 148, 0.25)';
    [[20, 245, 58, 115], [90, 215, 72, 145], [176, 255, 64, 105], [260, 205, 80, 155], [358, 238, 66, 122], [438, 222, 56, 138]]
      .forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));
  });
}

/** 绘制电脑屏幕贴图（无多余小字，干净配色图表）。 */
function makeScreenTexture(title, accent = '#38bdf8') {
  return makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, w, 44);
    ['#ef4444', '#facc15', '#22c55e'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(28 + i * 24, 22, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    const bars = [0.42, 0.72, 0.36, 0.88, 0.62];
    bars.forEach((v, i) => {
      ctx.fillStyle = i === 3 ? '#fb923c' : accent;
      const bh = v * 165;
      ctx.fillRect(46 + i * 86, 272 - bh, 52, bh);
    });
  });
}

/** 构造一套卡通工位电脑（显示器 + 支架 + 机械键盘 + 鼠标）。 */
function makeDeskComputer(screenTitle, accent = '#38bdf8') {
  const g = new THREE.Group();
  g.name = '工位电脑';
  const frameMat = clayMat('#334155', { roughness: 0.32 });
  const standMat = clayMat('#cbd5e1', { roughness: 0.28, metalness: 0.35 });

  const monitor = roundedBlock(0.96, 0.62, 0.08, 0.04, frameMat);
  monitor.position.set(0, 0.44, 0);
  g.add(monitor);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.52),
    new THREE.MeshBasicMaterial({ map: makeScreenTexture(screenTitle, accent) }),
  );
  screen.position.set(0, 0.44, 0.045);
  g.add(screen);

  const neck = roundedBlock(0.12, 0.22, 0.08, 0.02, standMat);
  neck.position.set(0, 0.13, -0.02);
  const foot = roundedBlock(0.38, 0.04, 0.24, 0.02, standMat);
  foot.position.set(0, 0.02, 0.02);
  g.add(neck, foot);

  const kb = roundedBlock(0.62, 0.04, 0.22, 0.015, clayMat('#f8fafc', { roughness: 0.36 }));
  kb.position.set(-0.06, 0.02, 0.34);
  const mouse = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.05, 8, 12), clayMat('#f8fafc')));
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.36, 0.03, 0.34);
  g.add(kb, mouse);
  return g;
}

/** 构造办公桌绿植小盆栽。 */
function makePottedPlant(scale = 1) {
  const g = new THREE.Group();
  g.name = '桌面盆栽';
  const pot = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 20), clayMat('#e07a5f', { roughness: 0.52 })));
  pot.position.y = 0.12;
  g.add(pot);
  const leafMat = clayMat('#22c55e', { roughness: 0.46 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 8, 12), leafMat));
    leaf.position.set(Math.cos(a) * 0.07, 0.32, Math.sin(a) * 0.07);
    leaf.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
    g.add(leaf);
  }
  g.scale.setScalar(scale);
  return g;
}

/** 构造带可走动指针的卡通办公墙钟。 */
function makeOfficeClock() {
  const g = new THREE.Group();
  g.name = '下班倒计时挂钟';
  const rim = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.09, 32), clayMat('#f97316', { roughness: 0.32 })));
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 32), clayMat('#fffbeb', { roughness: 0.3 }));
  face.rotation.x = Math.PI / 2;
  g.add(rim, face);

  const hourHand = new THREE.Group();
  const hBar = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.18, 0.03, 2, 0.01), clayMat('#1e293b'));
  hBar.position.y = 0.08;
  hourHand.add(hBar);
  hourHand.position.z = 0.06;

  const minHand = new THREE.Group();
  const mBar = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.27, 0.03, 2, 0.01), clayMat('#ef4444'));
  mBar.position.y = 0.12;
  minHand.add(mBar);
  minHand.position.z = 0.075;

  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), clayMat('#f59e0b'));
  pin.position.z = 0.085;
  g.add(hourHand, minHand, pin);
  return { group: g, hourHand, minHand };
}

/** 构建冷暖对比鲜明的卡通办公室微缩场景（海盐莫兰迪蓝绿墙面 + 胡桃木桌 + 蓝天大窗，突出暖黄橘子兽）。 */
function buildOfficeDiorama(roomPreset, wallSign, screenTitle, theme) {
  const room = new THREE.Group();
  room.name = `办公场景_${roomPreset}`;

  const floorCarpet = clayMat('#2a455e', { roughness: 0.72, clearcoat: 0.06 });
  const wallUpper = clayMat(roomPreset === 'boss_room' ? '#2c4a63' : '#356a88', { roughness: 0.66, clearcoat: 0.06 });
  const wallLower = clayMat(roomPreset === 'boss_room' ? '#1d3448' : '#234a63', { roughness: 0.62, clearcoat: 0.08 });
  const trimWhite = clayMat('#e6f0f7', { roughness: 0.36, clearcoat: 0.2 });
  const deskOak = clayMat(roomPreset === 'boss_room' ? '#6b3b1b' : '#9c5c2d', { roughness: 0.4, clearcoat: 0.28 });
  const metalLeg = clayMat('#1e293b', { roughness: 0.3, metalness: 0.55 });

  // 深蓝灰圆角地毯地板岛（与暖色桌子和角色强烈对比）
  const floor = roundedBlock(7.8, 0.28, 4.9, 0.14, floorCarpet);
  floor.position.set(0, -0.14, 0.1);
  floor.name = '蓝灰办公地板';
  room.add(floor);

  // 冷调海盐蓝绿双段护墙板背景墙（零文字、高层次感）
  const backWall = roundedBlock(7.6, 3.6, 0.22, 0.1, wallUpper);
  backWall.position.set(0, 1.75, -2.18);
  backWall.name = '海盐蓝背景墙';
  room.add(backWall);

  const wainscot = roundedBlock(7.56, 1.15, 0.08, 0.03, wallLower);
  wainscot.position.set(0, 0.56, -2.06);
  wainscot.name = '深蓝护墙板';
  room.add(wainscot);

  const chairRail = roundedBlock(7.58, 0.08, 0.12, 0.02, trimWhite);
  chairRail.position.set(0, 1.15, -2.05);
  room.add(chairRail);

  // 正中通透蓝天白云落地窗（替代原大字标语，彻底告别文字打架）
  const winFrame = roundedBlock(2.85, 1.78, 0.14, 0.06, trimWhite);
  winFrame.position.set(0.0, 2.28, -2.04);
  winFrame.name = '蓝天风景窗';
  room.add(winFrame);

  const skyPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.58, 1.52),
    new THREE.MeshBasicMaterial({ map: makeWindowSkyTexture() }),
  );
  skyPane.position.set(0.0, 2.28, -1.96);
  room.add(skyPane);

  // 十字窗格木条
  const mullionV = roundedBlock(0.06, 1.56, 0.06, 0.01, trimWhite);
  mullionV.position.set(0.0, 2.28, -1.94);
  const mullionH = roundedBlock(2.6, 0.06, 0.06, 0.01, trimWhite);
  mullionH.position.set(0.0, 2.28, -1.94);
  room.add(mullionV, mullionH);

  // 左侧纯几何艺术挂画（无杂乱文字，暖橙/湖蓝呼应角色色彩）
  const artFrame = roundedBlock(1.12, 1.32, 0.08, 0.04, trimWhite);
  artFrame.position.set(-2.35, 2.28, -2.04);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 1.14),
    new THREE.MeshBasicMaterial({ color: '#1d4ed8' }),
  );
  artCanvas.position.set(-2.35, 2.28, -1.99);
  const artSun = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 24),
    new THREE.MeshBasicMaterial({ color: '#fb923c' }),
  );
  artSun.position.set(-2.35, 2.42, -1.985);
  room.add(artFrame, artCanvas, artSun);

  // 右侧圆挂钟
  const clock = makeOfficeClock();
  clock.group.position.set(2.35, 2.32, -2.02);
  room.add(clock.group);

  // 角落大盆栽
  const bigPlant = makePottedPlant(1.65);
  bigPlant.position.set(-3.1, 0, -1.35);
  room.add(bigPlant);

  if (roomPreset === 'meeting') {
    // 会议室：椭圆会议桌（后缘 z ≈ +0.15，与站在 z=-0.78 的角色完全分离零穿模）
    const top = shade(new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.13, 40), deskOak));
    top.scale.set(1.22, 1, 0.48);
    top.position.set(0, 0.60, 0.96);
    top.name = '会议长桌';
    room.add(top);

    [-1.1, 1.1].forEach((x) => {
      const leg = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.58, 18), metalLeg));
      leg.position.set(x, 0.29, 0.96);
      room.add(leg);
    });

    const laptop = makeDeskComputer(screenTitle, theme.primary || '#38bdf8');
    laptop.scale.setScalar(0.76);
    laptop.position.set(-1.35, 0.665, 0.86);
    laptop.rotation.y = 0.48;
    room.add(laptop);

    const plant = makePottedPlant(0.78);
    plant.position.set(1.42, 0.665, 0.92);
    room.add(plant);
  } else if (roomPreset === 'boss_room') {
    // 老板办公室：胡桃木大班台（后缘 z = +0.20，角色零穿模）
    const deskTop = roundedBlock(3.8, 0.14, 1.12, 0.06, deskOak);
    deskTop.position.set(0, 0.62, 0.76);
    deskTop.name = '老板大班台';
    room.add(deskTop);

    const frontPanel = roundedBlock(3.5, 0.56, 0.12, 0.04, clayMat('#522c13', { roughness: 0.48 }));
    frontPanel.position.set(0, 0.29, 1.24);
    room.add(frontPanel);

    const pc = makeDeskComputer(screenTitle || 'Q4 翻倍计划', '#f59e0b');
    pc.scale.setScalar(0.84);
    pc.position.set(-1.38, 0.69, 0.72);
    pc.rotation.y = 0.46;
    room.add(pc);

    const plant = makePottedPlant(1.35);
    plant.position.set(3.05, 0, -1.25);
    room.add(plant);
  } else {
    // 打工人格子间：圆角木桌（z ∈ [+0.18, +1.26]，与站在 z=-0.78 的角色彻底错开零穿模）
    const deskTop = roundedBlock(4.6, 0.13, 1.08, 0.06, deskOak);
    deskTop.position.set(0, 0.56, 0.72);
    deskTop.name = '打工人办公桌';
    room.add(deskTop);

    [[-2.05, 0.30], [2.05, 0.30], [-2.05, 1.14], [2.05, 1.14]].forEach(([x, z]) => {
      const leg = roundedBlock(0.11, 0.54, 0.11, 0.02, metalLeg);
      leg.position.set(x, 0.27, z);
      room.add(leg);
    });

    const divider = roundedBlock(0.1, 1.05, 1.2, 0.04, clayMat('#254c66', { roughness: 0.52 }));
    divider.position.set(-2.34, 0.92, 0.72);
    divider.name = '工位隔板';
    room.add(divider);

    // 显示器放在最左侧斜向摆放，完整露出小橘正脸与短裤
    const pc = makeDeskComputer(screenTitle, theme.primary || '#38bdf8');
    pc.scale.setScalar(0.86);
    pc.position.set(-1.72, 0.63, 0.68);
    pc.rotation.y = 0.52;
    room.add(pc);

    const plant = makePottedPlant(0.86);
    plant.position.set(1.88, 0.63, 0.58);
    room.add(plant);

    // 桌面珊瑚红咖啡杯（提亮桌面跳色）
    const mug = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.17, 20), clayMat('#e11d48')));
    mug.position.set(-0.18, 0.71, 0.88);
    mug.name = '桌面续命美式';
    room.add(mug);
  }

  return { room, clock };
}

/** 计算角色在办公场景中的自然站位与朝向（统一站于桌后 z ≈ -0.78，与桌沿保持 >0.35 安全间距）。 */
function resolveActorSlot(posHint, idx, total) {
  if (Array.isArray(posHint) && posHint.length >= 3) {
    return { pos: [Number(posHint[0]) || 0, Number(posHint[1]) || 0, Number(posHint[2]) || 0], rotY: 0 };
  }
  if (total === 4) {
    const xs = [-1.52, -0.50, 0.52, 1.54];
    const rots = [0.22, 0.08, -0.08, -0.22];
    const i = Math.min(3, Math.max(0, idx));
    return { pos: [xs[i], 0.04, i === 0 || i === 3 ? -0.74 : -0.82], rotY: rots[i] };
  }
  if (total === 3) {
    const xs = [-1.22, 0.02, 1.24];
    const rots = [0.2, 0.0, -0.2];
    const i = Math.min(2, Math.max(0, idx));
    return { pos: [xs[i], 0.04, -0.78], rotY: rots[i] };
  }
  if (total === 1 || posHint === 'center') {
    return { pos: [0.06, 0.04, -0.78], rotY: 0.06 };
  }
  if (posHint === 'left' || (posHint !== 'right' && idx === 0)) {
    return { pos: [-0.78, 0.04, -0.78], rotY: 0.18 };
  }
  if (posHint === 'right' || idx === 1) {
    return { pos: [0.96, 0.04, -0.74], rotY: -0.24 };
  }
  return { pos: [0.1, 0.04, -1.15], rotY: 0 };
}

export async function createCartoonOfficeBase({ engine, config, theme, sceneMeta }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const roomPreset = ['cubicle', 'meeting', 'boss_room'].includes(config.roomPreset)
    ? config.roomPreset
    : 'cubicle';
  const cameraMode = ['wide', 'speaker_closeup', 'over_shoulder', 'orbit'].includes(config.cameraMode)
    ? config.cameraMode
    : 'wide';
  const wallSign = String(config.wallSign || (roomPreset === 'boss_room' ? '今年必翻倍' : roomPreset === 'meeting' ? '快速对齐' : '准点下班'));
  const screenTitle = String(config.screenTitle || '需求终版_v99.ppt');

  const rawActors = Array.isArray(config.actors) && config.actors.length > 0
    ? config.actors.slice(0, 4)
    : DEFAULT_ACTORS;

  const { room, clock } = buildOfficeDiorama(roomPreset, wallSign, screenTitle, theme);
  stage.add(room);

  // 并发创建所有 3D Q 版角色
  const actorEntries = await Promise.all(
    rawActors.map(async (item, idx) => {
      const slot = resolveActorSlot(item.position, idx, rawActors.length);
      const actor = await createChibiActor({
        archetype: item.archetype || 'tangerine_hippo',
        name: item.name || `角色 ${idx + 1}`,
        color: item.color,
        accessory: item.accessory || (idx === 0 ? 'badge' : ''),
        glbUrl: item.glbUrl || '',
        scale: Number(item.scale) || (rawActors.length === 1 ? 1.28 : 1.08),
      });
      actor.group.position.set(slot.pos[0], slot.pos[1], slot.pos[2]);
      actor.group.rotation.y = slot.rotY;
      stage.add(actor.group);
      return {
        cfg: item,
        actor,
        basePos: new THREE.Vector3(slot.pos[0], slot.pos[1], slot.pos[2]),
      };
    }),
  );

  // 确定当前说话角色索引
  const activeSpeakerKey = config.activeSpeaker ?? rawActors[0]?.id ?? 0;
  function resolveSpeakerIndex(localT) {
    // 若字幕条带 speaker 字段，按当前播放时间动态切换说话人！
    const subs = sceneMeta?.subtitles;
    if (Array.isArray(subs) && subs.length > 0) {
      const curCue = subs.find((s) => typeof s.start === 'number' && localT >= s.start && localT <= (s.end ?? s.start + 4));
      if (curCue?.speaker !== undefined && curCue.speaker !== '') {
        const idx = actorEntries.findIndex(
          (e, i) => String(i) === String(curCue.speaker) || e.cfg.id === curCue.speaker || e.cfg.name === curCue.speaker,
        );
        if (idx >= 0) return idx;
      }
    }
    const found = actorEntries.findIndex(
      (e, i) => String(i) === String(activeSpeakerKey) || e.cfg.id === activeSpeakerKey || e.cfg.name === activeSpeakerKey,
    );
    return found >= 0 ? found : 0;
  }

  function update({ t, localT, progress, audio, layout }) {
    const isPortrait = layout.isPortrait;
    stage.position.set(0, isPortrait ? 0.35 : -0.05, 0);
    stage.scale.setScalar(isPortrait ? 0.84 : 1.0);

    // 墙钟指针走动（模拟焦灼等待下班的五点半）
    clock.minHand.rotation.z = -(Math.PI + t * 0.45);
    clock.hourHand.rotation.z = -(Math.PI * 0.88 + t * 0.035);

    const speakerIdx = resolveSpeakerIndex(localT);
    const activeEntry = actorEntries[speakerIdx] || actorEntries[0];

    // 更新所有角色表情、动作与口型
    actorEntries.forEach((entry, idx) => {
      const pop = easeOutBack(clamp((localT - idx * 0.14) / 0.55, 0, 1), 1.35);
      const baseScale = Number(entry.cfg.scale) || (actorEntries.length === 1 ? 1.28 : 1.08);
      entry.actor.group.scale.setScalar(Math.max(0.01, pop) * baseScale);
      const isSpeaking = idx === speakerIdx;
      entry.actor.update(t, {
        speaking: isSpeaking,
        talkEnergy: isSpeaking ? audio.talkEnergy : 0,
        beatEnergy: audio.beatEnergy,
        expression: entry.cfg.expression || 'neutral',
        action: entry.cfg.action || (isSpeaking ? 'talk' : 'idle'),
      });
    });

    // 导演运镜机位控制（配合角色站于 z=-0.78 的无穿模构图）
    const spPos = activeEntry ? activeEntry.basePos : new THREE.Vector3(0, 0, -0.78);
    const camIn = easeInOutCubic(clamp(localT / 1.1, 0, 1));
    if (cameraMode === 'speaker_closeup' && activeEntry) {
      const targetX = spPos.x * stage.scale.x;
      const targetY = stage.position.y + 1.16 * stage.scale.y;
      const dist = isPortrait ? 4.1 : 2.95;
      engine.camera.position.set(
        lerp(0, targetX + Math.sin(t * 0.45) * 0.25, camIn),
        lerp(2.4, targetY + 0.42, camIn),
        lerp(isPortrait ? 8.6 : 6.4, spPos.z + dist, camIn),
      );
      engine.camera.lookAt(targetX, targetY - 0.06, spPos.z);
    } else if (cameraMode === 'over_shoulder' && actorEntries.length >= 2) {
      const side = spPos.x < 0 ? 1 : -1;
      engine.camera.position.set(
        side * 2.55 + Math.sin(t * 0.35) * 0.22,
        isPortrait ? 2.5 : 2.05,
        isPortrait ? 6.0 : 4.4,
      );
      engine.camera.lookAt(spPos.x * 0.55, stage.position.y + 1.05, -0.45);
    } else if (cameraMode === 'orbit') {
      const ang = -0.48 + progress * 1.12;
      const dist = isPortrait ? 7.0 : 5.4;
      engine.camera.position.set(Math.sin(ang) * dist, isPortrait ? 2.45 : 2.05, Math.cos(ang) * dist);
      engine.camera.lookAt(0, stage.position.y + 1.0, -0.25);
    } else {
      // wide：温馨全景工位
      engine.camera.position.set(
        Math.sin(t * 0.25) * 0.45,
        isPortrait ? 2.75 : 2.32,
        isPortrait ? 8.5 : 6.2,
      );
      engine.camera.lookAt(0, stage.position.y + 1.08, -0.35);
    }

    stage.updateMatrixWorld(true);

    // 极简气泡策略：同一画面最多只显示「当前说话人」1 个短反应气泡，绝不叠满屏幕或压住脸部
    const floatLabels = [];
    if (activeEntry) {
      const bubble = String(activeEntry.cfg.bubble || '').trim();
      if (bubble) {
        const isCloseup = cameraMode === 'speaker_closeup';
        const sideOffset = isCloseup
          ? (activeEntry.basePos.x > 0 ? -0.92 : 0.92)
          : (activeEntry.basePos.x < 0 ? -0.64 : activeEntry.basePos.x > 0 ? 0.64 : 0.78);
        const worldTop = new THREE.Vector3(
          activeEntry.basePos.x + sideOffset,
          isCloseup ? 1.84 : 1.78,
          activeEntry.basePos.z,
        ).applyMatrix4(stage.matrixWorld);
        floatLabels.push({
          pos: engine.projectToScreen(worldTop),
          text: bubble,
          color: theme.secondary || '#fb923c',
          opacity: clamp(localT * 2.2, 0, 1),
          scale: 1.0,
          variant: 'bubble',
        });
      }
    }

    return {
      callouts: [],
      floatLabels,
      minimalHud: true,
      kpis: config.showKpis ? undefined : [],
    };
  }

  return { group, update };
}
