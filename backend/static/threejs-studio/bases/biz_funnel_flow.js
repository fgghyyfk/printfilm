import * as THREE from 'three';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 23: biz_funnel_flow (3D 转化漏斗与流量瀑布底座 · 旗舰精修版)
 * - 物理磨砂亚克力玻璃圆台 + 上下双道拉丝金属发光圈口
 * - 底部黑曜石成交汇集展台 + 拉长流光胶囊流量粒子瀑布
 */
export async function createBizFunnelFlowBase({ engine, config }) {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  group.add(stage);

  const stagesCfg = config.stages?.length >= 3 ? config.stages.slice(0, 5) : [
    { label: '全网曝光', value: '100万', rate: '100%', color: '#38bdf8', desc: '短视频内容冷启动触达' },
    { label: '点击进店', value: '18万', rate: '18%', color: '#6366f1', desc: '封面钩子 + 痛点标题拉升点击' },
    { label: '加购咨询', value: '4.5万', rate: '25%', color: '#f59e0b', desc: '场景痛点演示建立强信任' },
    { label: '成交复购', value: '1.2万', rate: '26.7%', color: '#10b981', desc: '私域承接拉高 LTV 复购率' },
  ];

  // 底部黑曜石成交汇集圆盘
  const collector = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.38, 0.18, 64),
    new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      roughness: 0.2,
      metalness: 0.78,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
  );
  collector.position.y = 0.09;
  collector.name = '成交汇集底座';
  stage.add(collector);

  const collectorRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.028, 16, 72),
    new THREE.MeshStandardMaterial({
      color: '#10b981',
      emissive: '#10b981',
      emissiveIntensity: 1.25,
      metalness: 0.85,
      roughness: 0.15,
    }),
  );
  collectorRing.rotation.x = Math.PI / 2;
  collectorRing.position.y = 0.19;
  collectorRing.name = '底盘发光环';
  stage.add(collectorRing);

  const count = stagesCfg.length;
  const rings = stagesCfg.map((st, idx) => {
    const t0 = idx / count;
    const t1 = (idx + 1) / count;
    const rTop = 1.98 - t0 * 1.15;
    const rBot = 1.98 - t1 * 1.15;
    const h = 0.64;
    const y = (count - 1 - idx) * 0.78 + 0.68;
    const col = st.color || '#38bdf8';

    const holder = new THREE.Group();
    holder.position.y = y;

    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, h, 64, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.28,
        roughness: 0.12,
        metalness: 0.18,
        transmission: 0.42,
        ior: 1.46,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.76,
        side: THREE.DoubleSide,
      }),
    );
    cone.name = `${st.label || `漏斗层${idx + 1}`}_玻璃体`;

    const rimMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: new THREE.Color(col),
      emissiveIntensity: 1.15,
      metalness: 0.82,
      roughness: 0.16,
    });
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(rTop, 0.036, 16, 72), rimMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = h * 0.5;
    topRim.name = `${st.label || `漏斗层${idx + 1}`}_上金属环`;

    const botRim = new THREE.Mesh(
      new THREE.TorusGeometry(rBot, 0.022, 12, 64),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.2 }),
    );
    botRim.rotation.x = Math.PI / 2;
    botRim.position.y = -h * 0.5;
    botRim.name = `${st.label || `漏斗层${idx + 1}`}_下金属环`;

    holder.add(cone, topRim, botRim);
    stage.add(holder);
    return { cfg: st, holder, cone, col, y, rTop };
  });

  // 发光流光胶囊粒子（比普通圆球更具现代动效质感）
  const streakGeo = new THREE.CapsuleGeometry(0.034, 0.14, 6, 12);
  const particles = Array.from({ length: 44 }, (_, i) => {
    const col = i % 3 === 0 ? '#fef08a' : '#38bdf8';
    const m = new THREE.Mesh(
      streakGeo,
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 1.45,
        roughness: 0.15,
      }),
    );
    m.userData.__ignoreInteract = true;
    stage.add(m);
    return {
      mesh: m,
      phase: i / 44,
      ang: i * 2.399,
      radial: 0.22 + (i % 5) * 0.14,
    };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 0.52, 0);
      stage.scale.setScalar(0.76);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.8, 3.35, 8.6);
      engine.camera.lookAt(0, 2.05, 0);
    } else {
      stage.position.set(0, 0.3, 0);
      stage.scale.setScalar(0.92);
      engine.camera.position.set(Math.sin(t * 0.3) * 1.0, 2.95, 7.1);
      engine.camera.lookAt(0, 1.95, 0);
    }

    const activeIdx = Math.min(rings.length - 1, Math.floor(clamp(progress, 0, 0.999) * rings.length));
    rings.forEach((r, idx) => {
      const pop = easeOutBack(clamp((localT - idx * 0.14) / 0.55, 0, 1), 1.4);
      const isFocus = idx === activeIdx;
      r.holder.scale.setScalar(Math.max(0.01, pop) * (isFocus ? 1.07 + audio.beatEnergy * 0.05 : 0.98));
      r.holder.rotation.y = t * (0.24 + idx * 0.07);
      r.cone.material.emissiveIntensity = isFocus ? 0.52 : 0.22;
    });

    const topY = count * 0.78 + 0.95;
    particles.forEach((p) => {
      const u = (p.phase + t * 0.42) % 1;
      const py = topY * (1 - u) + 0.24;
      const funnelR = (1.65 - u * 1.12) * p.radial;
      const a = p.ang + t * 1.85;
      p.mesh.position.set(Math.cos(a) * funnelR, py, Math.sin(a) * funnelR);
    });

    stage.updateMatrixWorld(true);
    const callouts = rings.map((r, idx) => {
      const isFocus = idx === activeIdx;
      const side = idx % 2 === 0 ? 'left' : 'right';
      const anchor = engine.projectToScreen(
        new THREE.Vector3(side === 'left' ? -r.rTop : r.rTop, r.y, 0).applyMatrix4(stage.matrixWorld),
      );
      return {
        anchor,
        side,
        labelY: layout.isPortrait ? layout.height * 0.23 + idx * 124 : 185 + idx * 108,
        cardWidth: layout.isPortrait ? 194 : 235,
        title: `${r.cfg.label} · ${r.cfg.rate || ''}`,
        value: r.cfg.value || '',
        desc: r.cfg.desc || '',
        color: r.col,
        active: isFocus,
        opacity: isFocus ? 1.0 : 0.65,
      };
    });

    return { callouts, floatLabels: [] };
  }

  return { group, update };
}
