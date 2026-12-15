import { clamp, resolveTheme } from './core.js';
import { applyPartOverrides, revertFrameDeltas, tagSceneMeshes } from './partOverrides.js';
import { polishSceneGroup } from './visualPolish.js';

/**
 * Multi-Base Scene Orchestrator
 * Allows a single JSON spec to either stay inside one base OR seamlessly cut between
 * any combination of bases (knowledge_charts, stage_pk, exploded_anatomy, factory_pipeline).
 */
export class StudioOrchestrator {
  constructor(engine, hud, baseRegistry) {
    this.engine = engine;
    this.hud = hud;
    this.baseRegistry = baseRegistry;
    this.spec = null;
    this.audioFeatures = null;
    this.sceneInstances = [];
    this.activeScene = null;
    this.lastRenderTime = 0;
    this.cameraModifier = null;
    this.afterRenderHook = null;
  }

  async load(spec, audioFeatures = null) {
    this.spec = spec;
    this.audioFeatures = audioFeatures;
    this.sceneInstances = [];

    // Compute normalized scene timeline (supports explicit start/duration OR sequential duration)
    let cursor = 0;
    const rawScenes = spec.scenes || [];
    for (let i = 0; i < rawScenes.length; i++) {
      const sc = rawScenes[i];
      const start = sc.start !== undefined ? sc.start : cursor;
      const duration = sc.duration ?? 6.0;
      const end = start + duration;
      cursor = end;

      const baseFactory = this.baseRegistry[sc.base];
      if (!baseFactory) {
        throw new Error(`Unknown Three.js base "${sc.base}". Available: ${Object.keys(this.baseRegistry).join(', ')}`);
      }

      const theme = resolveTheme(sc.theme || spec.theme || 'cyber_lab', sc.themeOverrides || {});
      const instance = await baseFactory({
        engine: this.engine,
        config: sc.config || {},
        theme,
        sceneMeta: sc,
        spec,
      });
      instance.group.visible = false;
      polishSceneGroup(instance.group, theme);
      tagSceneMeshes(instance.group);
      this.engine.scene.add(instance.group);

      this.sceneInstances.push({
        index: i,
        id: sc.id || `scene_${i + 1}`,
        base: sc.base,
        start,
        duration,
        end,
        theme,
        meta: sc,
        instance,
      });
    }

    this.totalDuration = spec.total_duration || cursor || 10;
  }

  _sampleAudio(t) {
    const af = this.audioFeatures;
    if (af && af.frames && af.frames.length > 0) {
      const fps = af.fps || 30;
      const idx = clamp(Math.floor(t * fps), 0, af.frames.length - 1);
      const fr = af.frames[idx];
      return {
        bands: fr.bands || new Array(32).fill(0),
        beatEnergy: fr.bass ?? fr.energy ?? 0,
        talkEnergy: fr.vocal ?? fr.energy ?? 0,
      };
    }

    // Procedural lively fallback when previewing without audio file yet
    const bands = new Array(32);
    const beat = Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 2.0), 3);
    const talk = clamp(
      0.32 + 0.38 * Math.sin(t * 7.3) * Math.cos(t * 3.1) + 0.25 * Math.abs(Math.sin(t * 13.7)),
      0,
      1
    );
    for (let i = 0; i < 32; i++) {
      const freq = 0.8 + i * 0.22;
      const env = Math.exp(-Math.pow((i - 10) / 14, 2));
      bands[i] = clamp(
        (0.18 + 0.55 * Math.abs(Math.sin(t * (3.2 + freq) + i * 0.7)) + beat * 0.28) * (0.45 + 0.65 * env),
        0.04,
        1
      );
    }
    return { bands, beatEnergy: beat * 0.75, talkEnergy: talk };
  }

  _resolveSubtitle(sc, localT) {
    const subs = sc.meta.subtitles;
    if (Array.isArray(subs) && subs.length > 0) {
      for (const s of subs) {
        const sStart = s.start ?? 0;
        const sEnd = s.end ?? (sStart + (s.duration ?? sc.duration));
        if (localT >= sStart && localT <= sEnd) {
          return {
            text: s.text,
            cueProgress: clamp((localT - sStart) / Math.max(0.05, sEnd - sStart), 0, 1),
            cueLocalT: localT - sStart,
          };
        }
      }
      return { text: '', cueProgress: 1, cueLocalT: 0 };
    }
    if (sc.meta.narration) {
      return {
        text: sc.meta.narration,
        cueProgress: clamp(localT / Math.max(0.1, sc.duration), 0, 1),
        cueLocalT: localT,
      };
    }
    return { text: '', cueProgress: 1, cueLocalT: 0 };
  }

  renderAt(t, frameIdx = 0) {
    if (this.sceneInstances.length === 0) return;

    const clampedT = clamp(t, 0, Math.max(0.001, this.totalDuration - 0.0001));
    let active = this.sceneInstances[this.sceneInstances.length - 1];
    for (const sc of this.sceneInstances) {
      if (clampedT >= sc.start && clampedT < sc.end) {
        active = sc;
        break;
      }
    }

    // Toggle scene visibility cleanly
    for (const sc of this.sceneInstances) {
      sc.instance.group.visible = sc === active;
    }
    this.activeScene = active;
    this.lastRenderTime = clampedT;

    const localT = clamp(clampedT - active.start, 0, active.duration);
    const progress = clamp(localT / Math.max(0.001, active.duration), 0, 1);
    const audio = this._sampleAudio(clampedT);
    const layout = this.engine.getLayout();

    // Apply scene theme & ambient stage updates
    this.engine.applyTheme(active.theme);
    this.engine.setStageVisible(active.meta.showStage !== false);
    this.engine.updateAmbient(clampedT, audio.beatEnergy);

    // 先还原上一帧的部件覆写偏移，再运行底座动画，再叠加 scene.config.partOverrides（预览与导出统一生效）
    revertFrameDeltas(active.instance.group);

    // Update active 3D base
    const hudSignals = active.instance.update({
      t: clampedT,
      localT,
      duration: active.duration,
      progress,
      frameIdx,
      audio,
      layout,
      theme: active.theme,
    }) || {};

    applyPartOverrides(active.instance.group, active.meta.config?.partOverrides);
    if (this.cameraModifier) this.cameraModifier(this.engine.camera);
    if (this.afterRenderHook) this.afterRenderHook();

    // Render Three.js frame BEFORE projecting 3D callouts so camera matrices are 100% up-to-date
    this.engine.camera.updateMatrixWorld(true);
    this.engine.render();

    // Update 2D HUD overlays
    this.hud.applyTheme(active.theme, layout.isPortrait, { minimalHud: Boolean(hudSignals.minimalHud) });
    this.hud.updateTop({
      series: this.spec.series || active.meta.series || 'THREE.JS 科普底座',
      stepLabel:
        active.meta.stepLabel ||
        `0${active.index + 1} / 0${this.sceneInstances.length}`,
      title: active.meta.title || '',
      subtitle: active.meta.subtitle || '',
      globalProgress: clampedT / this.totalDuration,
      enterP: clamp(localT / 0.45, 0, 1),
    });

    const kpis = hudSignals.kpis !== undefined ? hudSignals.kpis : active.meta.kpis;
    this.hud.updateKPIs(kpis, localT, active.theme);

    const sub = this._resolveSubtitle(active, localT);
    this.hud.updateCaption(
      hudSignals.captionOverride ?? sub.text,
      sub.cueLocalT,
      active.theme,
      !hudSignals.interstitial?.active
    );

    const showSpectrum =
      hudSignals.showSpectrum !== undefined
        ? hudSignals.showSpectrum
        : (active.meta.showSpectrum ?? this.spec.showSpectrum ?? true);
    this.hud.updateSpectrum(audio.bands, showSpectrum && !hudSignals.interstitial?.active, active.theme);

    this.hud.updateCallouts(hudSignals.callouts || [], layout.width, layout.height);
    this.hud.updateFloatLabels(hudSignals.floatLabels || [], layout.width, layout.height);
    this.hud.updateInterstitial(hudSignals.interstitial || null);

    // Optional 2D sprite mascot slot (when config.mascot.mode === '2d_sprite')
    const mCfg = active.meta.config?.mascot;
    const mascot2d = mCfg?.enabled && mCfg?.mode === '2d_sprite' ? mCfg : null;
    this.hud.updateMascot2D(mascot2d, audio.talkEnergy, audio.beatEnergy, clampedT);

    // Subtle crisp scene-transition flash
    let flash = 0;
    if (active.index > 0 && localT < 0.14) {
      flash = (1 - localT / 0.14) * 0.32;
    }
    this.hud.setFlash(flash, active.theme.primary);
  }
}
