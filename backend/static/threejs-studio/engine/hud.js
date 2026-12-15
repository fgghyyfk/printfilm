import { clamp, easeOutBack, easeOutCubic, lerp } from './core.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeColor(val, fallback = '#22d3ee') {
  const s = String(val ?? '').trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s;
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(\s*,\s*(0|1|0?\.\d+))?\s*\)$/.test(s)) return s;
  return fallback;
}

function formatNumber(val, decimals = 0, useGrouping = true) {
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val);
  if (useGrouping) {
    return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }
  return num.toFixed(decimals);
}

/**
 * Renders caption text where [[keyword]] turns into an animated neon highlight capsule
 */
function renderRichCaption(text, accentColor) {
  if (!text) return '';
  const parts = String(text).split(/(\[\[[^\]]+\]\])/g);
  return parts
    .map((part) => {
      if (part.startsWith('[[') && part.endsWith(']]')) {
        const inner = escapeHtml(part.slice(2, -2));
        return `<span class="cap-hl" style="--hl:${safeColor(accentColor)}">${inner}</span>`;
      }
      return escapeHtml(part);
    })
    .join('');
}

export class StudioHUD {
  constructor(rootEl) {
    this.root = rootEl;
    this.root.innerHTML = `
      <svg class="hud-svg" id="hud-svg"></svg>
      <div class="hud-callouts" id="hud-callouts"></div>
      <div class="hud-floats" id="hud-floats"></div>
      <div class="hud-mascot-2d" id="hud-mascot-2d"></div>

      <div class="hud-top">
        <div class="hud-top-row">
          <div class="hud-series-pill" id="hud-series"></div>
          <div class="hud-step-pill" id="hud-step"></div>
        </div>
        <div class="hud-title-wrap">
          <div class="hud-title" id="hud-title" data-hud-target="title" title="点击编辑幕标题"></div>
          <div class="hud-subtitle" id="hud-subtitle" data-hud-target="subtitle" title="点击编辑副标题"></div>
        </div>
        <div class="hud-progress-track">
          <div class="hud-progress-fill" id="hud-progress-fill"></div>
        </div>
      </div>

      <div class="hud-kpi-dock" id="hud-kpi-dock"></div>

      <div class="hud-bottom">
        <div class="hud-caption-wrap" id="hud-caption-wrap">
          <div class="hud-caption" id="hud-caption" data-hud-target="caption" title="点击编辑旁白字幕"></div>
        </div>
        <div class="hud-spectrum" id="hud-spectrum"></div>
      </div>

      <div class="hud-interstitial" id="hud-interstitial">
        <div class="inter-kicker" id="inter-kicker"></div>
        <div class="inter-big" id="inter-big"></div>
        <div class="inter-sub" id="inter-sub"></div>
      </div>

      <div class="hud-flash" id="hud-flash"></div>
    `;

    this.elSvg = this.root.querySelector('#hud-svg');
    this.elCallouts = this.root.querySelector('#hud-callouts');
    this.elFloats = this.root.querySelector('#hud-floats');
    this.elMascot2D = this.root.querySelector('#hud-mascot-2d');
    this.elSeries = this.root.querySelector('#hud-series');
    this.elStep = this.root.querySelector('#hud-step');
    this.elTitle = this.root.querySelector('#hud-title');
    this.elSubtitle = this.root.querySelector('#hud-subtitle');
    this.elProgress = this.root.querySelector('#hud-progress-fill');
    this.elKpiDock = this.root.querySelector('#hud-kpi-dock');
    this.elCaptionWrap = this.root.querySelector('#hud-caption-wrap');
    this.elCaption = this.root.querySelector('#hud-caption');
    this.elSpectrum = this.root.querySelector('#hud-spectrum');
    this.elInter = this.root.querySelector('#hud-interstitial');
    this.elInterKicker = this.root.querySelector('#inter-kicker');
    this.elInterBig = this.root.querySelector('#inter-big');
    this.elInterSub = this.root.querySelector('#inter-sub');
    this.elFlash = this.root.querySelector('#hud-flash');

    // Create 32 spectrum bars once
    this.specBars = [];
    for (let i = 0; i < 32; i++) {
      const b = document.createElement('div');
      b.className = 'spec-bar';
      this.elSpectrum.appendChild(b);
      this.specBars.push(b);
    }

    this._lastCaptionKey = '';
  }

  applyTheme(theme, isPortrait, opts = {}) {
    this.root.style.setProperty('--primary', theme.primary);
    this.root.style.setProperty('--secondary', theme.secondary);
    this.root.style.setProperty('--accent', theme.accent);
    this.root.style.setProperty('--text', theme.text);
    this.root.style.setProperty('--muted', theme.muted);
    this.root.classList.toggle('portrait', isPortrait);
    this.root.classList.toggle('landscape', !isPortrait);
    this.root.classList.toggle('theme-light', !theme.isDark);
    this.root.classList.toggle('story-clean', Boolean(opts.minimalHud));
  }

  updateTop({ series, stepLabel, title, subtitle, globalProgress, enterP = 1 }) {
    this.elSeries.textContent = series || '';
    this.elSeries.style.display = series ? 'inline-flex' : 'none';
    this.elStep.textContent = stepLabel || '';
    this.elStep.style.display = stepLabel ? 'inline-flex' : 'none';
    this.elTitle.textContent = title || '';
    this.elSubtitle.textContent = subtitle || '';
    this.elSubtitle.style.display = subtitle ? 'block' : 'none';
    this.elProgress.style.width = `${clamp(globalProgress, 0, 1) * 100}%`;

    const yOff = lerp(-14, 0, easeOutCubic(enterP));
    this.elTitle.style.opacity = String(clamp(enterP * 1.4, 0, 1));
    this.elTitle.style.transform = `translateY(${yOff}px)`;
  }

  /**
   * Animated Jumping Big Numbers (数字跳动特效)
   * kpis: [{ label, from, to, prefix, suffix, decimals, badge, delay, duration, color }]
   */
  updateKPIs(kpis, localT, theme) {
    if (!kpis || kpis.length === 0) {
      this.elKpiDock.innerHTML = '';
      this.elKpiDock.style.display = 'none';
      return;
    }
    this.elKpiDock.style.display = 'flex';
    const html = kpis
      .map((k, i) => {
        const delay = k.delay ?? i * 0.22;
        const dur = k.duration ?? 1.25;
        const rawP = clamp((localT - delay) / dur, 0, 1);
        const popP = clamp((localT - delay) / 0.45, 0, 1);
        const scale = popP <= 0 ? 0.5 : lerp(0.55, 1.0, easeOutBack(popP, 1.8));
        const opacity = clamp(popP * 2.2, 0, 1);
        const val = lerp(k.from ?? 0, k.to ?? 100, easeOutCubic(rawP));
        const pulse = rawP >= 0.99 ? 1 + Math.sin((localT - delay - dur) * 5) * 0.025 : 1;
        const accent = safeColor(k.color || (i % 2 === 0 ? theme.primary : theme.secondary));
        const numStr = `${escapeHtml(k.prefix || '')}${formatNumber(val, k.decimals ?? 0)}${escapeHtml(k.suffix || '')}`;
        const badgeHtml = k.badge
          ? `<span class="kpi-badge" style="background:${accent}">${escapeHtml(k.badge)}</span>`
          : '';
        return `
          <div class="kpi-card ${kpis.length === 1 ? 'kpi-hero' : ''}"
               data-hud-target="kpi" data-idx="${i}" title="点击编辑此 KPI 指标"
               style="--kpi-accent:${accent}; opacity:${opacity}; transform:scale(${(scale * pulse).toFixed(4)})">
            <div class="kpi-head">
              <span class="kpi-label">${escapeHtml(k.label || '')}</span>
              ${badgeHtml}
            </div>
            <div class="kpi-num">${numStr}</div>
            ${k.note ? `<div class="kpi-note">${escapeHtml(k.note)}</div>` : ''}
          </div>
        `;
      })
      .join('');
    this.elKpiDock.innerHTML = html;
  }

  updateCaption(text, cueProgress, theme, visible = true) {
    if (!visible || !text) {
      this.elCaptionWrap.style.opacity = '0';
      return;
    }
    this.elCaptionWrap.style.opacity = '1';
    const key = `${text}|${theme.secondary}`;
    if (key !== this._lastCaptionKey) {
      this._lastCaptionKey = key;
      this.elCaption.innerHTML = renderRichCaption(text, theme.secondary);
    }
    const pop = easeOutBack(clamp(cueProgress / 0.22, 0, 1), 1.4);
    const y = lerp(18, 0, clamp(cueProgress / 0.18, 0, 1));
    this.elCaption.style.transform = `translateY(${y.toFixed(1)}px) scale(${lerp(0.92, 1.0, pop).toFixed(4)})`;
  }

  updateSpectrum(bands32, visible = true, theme) {
    this.elSpectrum.style.display = visible ? 'flex' : 'none';
    if (!visible) return;
    for (let i = 0; i < 32; i++) {
      const v = clamp(bands32?.[i] ?? 0, 0, 1);
      const hPct = 14 + v * 86;
      const bar = this.specBars[i];
      bar.style.height = `${hPct.toFixed(1)}%`;
      bar.style.opacity = (0.38 + v * 0.62).toFixed(2);
      if (i % 2 === 0) bar.style.background = theme.primary;
      else bar.style.background = theme.secondary;
    }
  }

  /**
   * 3D-Projected Callouts with SVG elbow leader lines
   */
  updateCallouts(callouts, width, height) {
    if (!callouts || callouts.length === 0) {
      this.elSvg.innerHTML = '';
      this.elCallouts.innerHTML = '';
      return;
    }
    this.elSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    let svgParts = '';
    let htmlParts = '';

    let calloutIdx = 0;
    for (const c of callouts) {
      const curIdx = calloutIdx++;
      if (!c.anchor || !c.anchor.visible || (c.opacity ?? 1) <= 0.02) continue;
      const ax = clamp(c.anchor.x, 12, width - 12);
      const ay = clamp(c.anchor.y, 12, height - 12);
      const side = c.side || (ax < width * 0.5 ? 'left' : 'right');
      const cardW = c.cardWidth || (width < height ? 210 : 250);
      const lx =
        c.labelX !== undefined
          ? c.labelX
          : side === 'left'
            ? Math.max(18, Math.min(ax - 70, 26))
            : Math.min(width - cardW - 18, Math.max(ax + 70, width - cardW - 26));
      const ly = clamp(c.labelY !== undefined ? c.labelY : ay - 26, 130, height - 220);
      const elbowX = side === 'left' ? lx + cardW : lx;
      const elbowY = ly + 22;
      const midX = (ax + elbowX) * 0.5;
      const color = safeColor(c.color, '#22d3ee');
      const op = clamp(c.opacity ?? 1, 0, 1);

      svgParts += `
        <g opacity="${op.toFixed(3)}">
          <polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${midX.toFixed(1)},${elbowY.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)}"
            fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="9" fill="${color}" opacity="0.25" />
          <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${color}" stroke-width="2.5" />
        </g>
      `;

      htmlParts += `
        <div class="callout-card ${c.active ? 'active' : ''}"
             data-hud-target="callout" data-idx="${curIdx}" title="点击编辑此标注模块"
             style="left:${lx.toFixed(1)}px; top:${ly.toFixed(1)}px; width:${cardW}px; --co:${color}; opacity:${op.toFixed(3)}">
          <div class="callout-head">
            <span class="callout-title">${escapeHtml(c.title || '')}</span>
            ${c.value ? `<span class="callout-val">${escapeHtml(c.value)}</span>` : ''}
          </div>
          ${c.desc ? `<div class="callout-desc">${escapeHtml(c.desc)}</div>` : ''}
        </div>
      `;
    }

    this.elSvg.innerHTML = svgParts;
    this.elCallouts.innerHTML = htmlParts;
  }

  /**
   * Floating 3D-anchored badges (bar values, moving line tracer, mascot speech bubble)
   */
  updateFloatLabels(floats, width, height) {
    if (!floats || floats.length === 0) {
      this.elFloats.innerHTML = '';
      return;
    }
    this.elFloats.innerHTML = floats
      .filter((f) => f.pos && f.pos.visible && (f.opacity ?? 1) > 0.02)
      .map((f) => {
        const x = clamp(f.pos.x, 36, width - 36);
        const y = clamp(f.pos.y, 40, height - 40);
        const cls = f.variant === 'bubble' ? 'float-bubble' : f.variant === 'tracer' ? 'float-tracer' : 'float-pill';
        const color = safeColor(f.color, '#22d3ee');
        const scale = f.scale ?? 1;
        return `
          <div class="${cls}" style="left:${x.toFixed(1)}px; top:${y.toFixed(1)}px; --fl:${color}; opacity:${clamp(f.opacity ?? 1).toFixed(3)}; transform:translate(-50%, -100%) scale(${scale.toFixed(3)})">
            ${f.sub ? `<span class="float-sub">${escapeHtml(f.sub)}</span>` : ''}
            <span class="float-main">${escapeHtml(f.text || '')}</span>
          </div>
        `;
      })
      .join('');
  }

  /**
   * High-impact Freeze-Frame / Chorus Poster takeover (念白骤停 / 爆梗反转)
   */
  updateInterstitial(inter) {
    if (!inter || !inter.active) {
      this.elInter.style.opacity = '0';
      this.elInter.style.pointerEvents = 'none';
      return;
    }
    this.elInter.style.opacity = String(clamp(inter.opacity ?? 1));
    this.elInter.style.background = inter.bg || 'rgba(6, 8, 15, 0.94)';
    this.elInter.style.setProperty('--inter-accent', inter.accent || '#ffe600');
    this.elInterKicker.textContent = inter.kicker || '';
    this.elInterBig.textContent = inter.bigText || '';
    this.elInterSub.textContent = inter.subText || '';
    const s = easeOutBack(clamp(inter.popP ?? 1, 0, 1), 1.6);
    this.elInterBig.style.transform = `scale(${lerp(0.65, 1.0, s).toFixed(4)})`;
  }

  /**
   * Optional 2D Sprite Mascot Slot (transparent PNG/WebP sticker pack with speech bounce)
   * mascot2d: { imageUrl, talkImageUrl, side: 'left'|'right', bubbleText }
   */
  updateMascot2D(mascot2d, talkEnergy = 0, beatEnergy = 0, t = 0) {
    if (!mascot2d || !mascot2d.imageUrl) {
      this.elMascot2D.style.display = 'none';
      this.elMascot2D.innerHTML = '';
      return;
    }
    this.elMascot2D.style.display = 'flex';
    this.elMascot2D.className = `hud-mascot-2d ${mascot2d.side === 'right' ? 'right' : 'left'}`;
    const src = talkEnergy > 0.25 && mascot2d.talkImageUrl ? mascot2d.talkImageUrl : mascot2d.imageUrl;
    const bobY = Math.sin(t * 3.2) * 4 - talkEnergy * 8 - beatEnergy * 5;
    const rot = Math.sin(t * 2.1) * 1.8 + talkEnergy * 2.2 * Math.sin(t * 14);
    const scale = 1 + talkEnergy * 0.045;
    this.elMascot2D.innerHTML = `
      ${mascot2d.bubbleText ? `<div class="m2d-bubble">${escapeHtml(mascot2d.bubbleText)}</div>` : ''}
      <img class="m2d-img" src="${escapeHtml(src)}" style="transform:translateY(${bobY.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})" />
    `;
  }

  setFlash(alpha, color = '#ffffff') {
    this.elFlash.style.background = color;
    this.elFlash.style.opacity = String(clamp(alpha, 0, 0.85));
  }
}
