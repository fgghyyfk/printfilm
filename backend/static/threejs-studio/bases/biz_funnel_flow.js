import * as THREE from 'three';
import { clamp, easeOutBack } from '../engine/core.js';

/**
 * BASE 23: biz_funnel_flow (3D 转化漏斗与流量瀑布底座)
 * 支持：4~5 层发光透明圆台漏斗 + 金色/青色流量粒子持续下落 + 逐层转化率呼出卡。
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

  const count = stagesCfg.length;
  const rings = stagesCfg.map((st, idx) => {
    const t0 = idx / count;
    const t1 = (idx + 1) / count;
    const rTop = 1.95 - t0 * 1.15;
    const rBot = 1.95 - t1 * 1.15;
    const h = 0.68;
    const y = (count - 1 - idx) * 0.78 + 0.55;
    const col = st.color || '#38bdf8';

    const holder = new THREE.Group();
    holder.position.y = y;

    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, h, 48, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: new THREE.Color(col),
        emissiveIntensity: 0.35,
        roughness: 0.16,
        metalness: 0.15,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
      }),
    );
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(rTop, 0.032, 12, 64),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = h * 0.5;
    holder.add(cone, rim);
    stage.add(holder);
    return { cfg: st, holder, col, y, rTop };
  });

  // 下落流量粒子
  const particles = Array.from({ length: 42 }, (_, i) => {
    const col = i % 3 === 0 ? '#fde047' : '#38bdf8';
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 10),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    stage.add(m);
    return {
      mesh: m,
      phase: i / 42,
      ang: i * 2.399,
      radial: 0.25 + (i % 5) * 0.14,
    };
  });

  function update({ t, localT, progress, audio, layout }) {
    if (layout.isPortrait) {
      stage.position.set(0, 0.55, 0);
      stage.scale.setScalar(0.76);
      engine.camera.position.set(Math.sin(t * 0.3) * 0.8, 3.3, 8.6);
      engine.camera.lookAt(0, 2.0, 0);
    } else {
      stage.position.set(0, 0.35, 0);
      stage.scale.setScalar(0.92);
      engine.camera.position.set(Math.sin(t * 0.3) * 1.0, 2.9, 7.1);
      engine.camera.lookAt(0, 1.9, 0);
    }

    const activeIdx = Math.min(rings.length - 1, Math.floor(clamp(progress, 0, 0.999) * rings.length));
    rings.forEach((r, idx) => {
      const pop = easeOutBack(clamp((localT - idx * 0.14) / 0.55, 0, 1), 1.4);
      const isFocus = idx === activeIdx;
      r.holder.scale.setScalar(Math.max(0.01, pop) * (isFocus ? 1.08 + audio.beatEnergy * 0.06 : 0.98));
      r.holder.rotation.y = t * (0.25 + idx * 0.08);
    });

    const topY = count * 0.78 + 0.8;
    particles.forEach((p) => {
      const u = (p.phase + t * 0.42) % 1;
      const py = topY * (1 - u) + 0.15;
      const funnelR = (1.65 - u * 1.1) * p.radial;
      const a = p.ang + t * 1.8;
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
