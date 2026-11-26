/**
 * ZCode Token Telemetry Module (v3.0.0)
 * Displays DSH-style real-time token speed (tok/s), cache hit rate (%),
 * total token usage, turns/steps, context usage %, and per-turn usage badges.
 * Zero idle CPU/GPU: no infinite CSS animations, no idle polling timers.
 * MIT. Part of lbg2002/zcode-model-puller.
 */
(() => {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const VERSION = '3.0.0';
  const STORAGE_KEY = 'zcode-puller-stats-prefs-v1';
  const STYLE_ID = 'zpt-token-stats-styles';
  const BAR_ID = 'zpt-token-stats-bar';
  const POPOVER_ID = 'zpt-token-stats-popover';
  const TURN_BADGE_CLASS = 'zpt-turn-usage-pill';

  const DEFAULT_PREFS = Object.freeze({
    enabled: true,
    showComposerBar: true,
    showContextPct: true,
  });

  function sanitizePrefs(raw) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    return {
      enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_PREFS.enabled,
      showComposerBar: typeof src.showComposerBar === 'boolean' ? src.showComposerBar : DEFAULT_PREFS.showComposerBar,
      showContextPct: typeof src.showContextPct === 'boolean' ? src.showContextPct : DEFAULT_PREFS.showContextPct,
    };
  }

  function readPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? sanitizePrefs(JSON.parse(raw)) : { ...DEFAULT_PREFS };
    } catch (_e) {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(next) {
    const clean = sanitizePrefs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (_e) {}
    return clean;
  }

  function formatTokens(n) {
    const num = Number(n);
    if (!Number.isFinite(num) || num <= 0) return '0';
    if (num < 1000) return String(Math.round(num));
    if (num < 1_000_000) {
      const decimals = num >= 100_000 ? 0 : 1;
      return `${(num / 1000).toFixed(decimals).replace(/\.0$/, '')}K`;
    }
    return `${(num / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  }

  function formatSpeed(tps) {
    const num = Number(tps);
    if (!Number.isFinite(num) || num <= 0) return '— tok/s';
    if (num >= 100) return `${Math.round(num)} tok/s`;
    return `${num.toFixed(1).replace(/\.0$/, '')} tok/s`;
  }

  function computeCacheRate(inputTokens, cacheReadTokens) {
    const inp = Number(inputTokens) || 0;
    const cr = Number(cacheReadTokens) || 0;
    if (cr <= 0) return 0;
    const denom = cr > inp ? inp + cr : inp;
    if (denom <= 0) return 0;
    return Math.min(100, Math.round((cr / denom) * 100));
  }

  function formatDuration(ms) {
    const val = Number(ms);
    if (!Number.isFinite(val) || val <= 0) return '0ms';
    if (val < 1000) return `${Math.round(val)}ms`;
    if (val < 60_000) return `${(val / 1000).toFixed(1).replace(/\.0$/, '')}s`;
    const totalSec = Math.round(val / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }

  function estimateContextLimit(modelId) {
    const m = String(modelId || '').toLowerCase();
    if (!m) return 200000;
    if (m.includes('gemini')) return 1000000;
    if (m.includes('claude')) return 200000;
    if (m.includes('gpt-5') || m.includes('gpt-6')) return 272000;
    if (
      m.includes('gpt-4') ||
      /\bo[134]\b/.test(m) ||
      m.includes('o1-') ||
      m.includes('o3-') ||
      m.includes('o4-') ||
      m.includes('deepseek') ||
      m.includes('glm') ||
      m.includes('qwen')
    ) {
      return 128000;
    }
    return 200000;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const STYLES = `
    #${BAR_ID} {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 10px 14px;
      margin: 6px auto 0;
      padding: 2px 10px;
      width: fit-content;
      max-width: 100%;
      font-size: 11.5px;
      line-height: 1.4;
      color: var(--color-foreground-subtle, #8c929d);
      user-select: none;
      cursor: pointer;
      border-radius: 999px;
      transition: background-color 140ms ease, color 140ms ease;
      position: relative;
      z-index: 15;
    }
    html[data-zpt-theme-active="true"] #${BAR_ID} {
      color: var(--zpt-foreground-muted, var(--color-foreground-subtle, #8c929d));
    }
    #${BAR_ID}:hover {
      background: color-mix(in srgb, var(--color-foreground, #888) 7%, transparent);
      color: var(--color-foreground, #e5e7eb);
    }
    html[data-zpt-theme-active="true"] #${BAR_ID}:hover {
      background: var(--zpt-hover, rgba(255,255,255,0.06));
      color: var(--zpt-foreground, #e5e7eb);
    }
    #${BAR_ID}[hidden] {
      display: none !important;
    }
    .zpt-stats-seg {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .zpt-stats-seg svg {
      width: 12px;
      height: 12px;
      flex: none;
      opacity: 0.82;
    }
    .zpt-stats-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--color-brand, #3b82f6);
      flex: none;
    }
    html[data-zpt-theme-active="true"] .zpt-stats-dot {
      background: var(--zpt-accent, #3b82f6);
    }
    .zpt-stats-cache-hot {
      color: #10b981;
      font-weight: 500;
    }
    html[data-zpt-theme-active="true"] .zpt-stats-cache-hot {
      color: var(--zpt-accent, #10b981);
    }

    /* Click-to-open Detail Popover */
    #${POPOVER_ID} {
      position: fixed;
      z-index: 940000;
      width: min(368px, calc(100vw - 24px));
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid var(--color-border, #3f4450);
      background: var(--color-card, #1d2026);
      color: var(--color-foreground, #e8ecf2);
      box-shadow: 0 18px 44px rgba(0, 0, 0, 0.42);
      font-size: 12px;
      line-height: 1.45;
      font-variant-numeric: tabular-nums;
    }
    html[data-zpt-theme-active="true"] #${POPOVER_ID} {
      border-color: var(--zpt-border, #3f4450);
      background: var(--zpt-card, #1d2026);
      color: var(--zpt-foreground, #e8ecf2);
    }
    #${POPOVER_ID}[hidden] {
      display: none !important;
    }
    .zpt-pop-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 8px;
      margin-bottom: 9px;
      border-bottom: 1px solid var(--color-border, #3f4450);
    }
    html[data-zpt-theme-active="true"] .zpt-pop-head {
      border-color: var(--zpt-border, #3f4450);
    }
    .zpt-pop-title {
      font-weight: 600;
      font-size: 12.5px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .zpt-pop-sub {
      font-size: 11px;
      color: var(--color-foreground-subtle, #9ca3af);
    }
    html[data-zpt-theme-active="true"] .zpt-pop-sub {
      color: var(--zpt-foreground-muted, #9ca3af);
    }
    .zpt-pop-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px 10px;
      margin-bottom: 10px;
    }
    .zpt-pop-metric {
      display: flex;
      flex-direction: column;
      padding: 5px 8px;
      border-radius: 7px;
      background: color-mix(in srgb, var(--color-foreground, #888) 5%, transparent);
    }
    .zpt-pop-metric span {
      font-size: 10.5px;
      color: var(--color-foreground-subtle, #9ca3af);
    }
    html[data-zpt-theme-active="true"] .zpt-pop-metric span {
      color: var(--zpt-foreground-muted, #9ca3af);
    }
    .zpt-pop-metric strong {
      font-size: 12.5px;
      font-weight: 600;
      margin-top: 1px;
    }
    .zpt-pop-steps {
      margin-bottom: 10px;
      border-top: 1px dashed var(--color-border, #3f4450);
      padding-top: 7px;
    }
    .zpt-pop-step-row {
      display: grid;
      grid-template-columns: 36px 1fr 56px 46px 56px;
      gap: 4px;
      font-size: 11px;
      padding: 2px 0;
      color: var(--color-foreground-subtle, #9ca3af);
    }
    .zpt-pop-step-row.is-head {
      font-weight: 600;
      opacity: 0.85;
    }
    .zpt-pop-toggles {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 12px;
      align-items: center;
      padding-top: 8px;
      border-top: 1px solid var(--color-border, #3f4450);
      font-size: 11px;
    }
    .zpt-pop-toggles label {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
    }
    .zpt-pop-refresh {
      margin-left: auto;
      padding: 2px 8px;
      border-radius: 6px;
      border: 1px solid var(--color-border, #3f4450);
      background: transparent;
      color: inherit;
      font-size: 11px;
      cursor: pointer;
    }
    .zpt-pop-refresh:hover {
      border-color: var(--color-brand, #3b82f6);
    }
  `;

  function setupCss() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = STYLES;
    (document.head || document.documentElement).appendChild(style);
  }

  const SVG_BOLT =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 1.8L3.8 9.1h4.1l-1.1 5.1 5.4-7.3H8.1z"/></svg>';
  const SVG_LAYERS =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2l5.5 3-5.5 3-5.5-3z"/><path d="M2.5 8l5.5 3 5.5-3"/><path d="M2.5 10.8l5.5 3 5.5-3"/></svg>';
  const SVG_RING =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5" opacity="0.3"/><path d="M8 2.5A5.5 5.5 0 1 1 3 10.2"/></svg>';

  let prefs = readPrefs();
  let activeSessionId = '';
  let lastStats = null;
  let barEl = null;
  let popoverEl = null;
  let popoverOpen = false;
  let pollTimer = null;
  let boostUntil = 0;
  let fetchInFlight = false;
  let lastFetchAt = 0;
  let pendingFetchTimer = null;

  function readNativeContextPct() {
    if (typeof document.querySelector !== 'function') return null;
    const trigger = document.querySelector('[data-testid="chat-context-usage-trigger"]');
    if (!trigger) return null;
    const label = trigger.getAttribute?.('aria-label') || trigger.getAttribute?.('title') || '';
    const m = /(\d+(?:\.\d+)?)\s*%/.exec(label);
    return m ? Math.min(100, Math.round(Number(m[1]))) : null;
  }

  function findComposerMount() {
    if (typeof document.querySelector !== 'function') return null;
    const composer =
      document.querySelector('[data-testid="v4-composer"]') ||
      document.querySelector('.chat-composer-region');
    if (!composer) return null;
    const surface = composer.querySelector?.('.chat-composer-input-surface') || null;
    return { composer, surface };
  }

  function ensureBarMounted() {
    if (!prefs.enabled || !prefs.showComposerBar) {
      if (barEl && barEl.parentNode) barEl.remove();
      barEl = null;
      return null;
    }
    const target = findComposerMount();
    if (!target) return null;
    const { composer, surface } = target;
    let existing = composer.querySelector?.(`#${BAR_ID}`) || document.getElementById(BAR_ID);
    if (!existing) {
      existing = document.createElement('div');
      existing.id = BAR_ID;
      existing.setAttribute('role', 'button');
      existing.setAttribute('tabindex', '0');
      existing.setAttribute('title', '点击查看当前会话 Token 用量、缓存率与生成速度详情');
      existing.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePopover();
      });
      existing.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          togglePopover();
        }
      });
    }
    if (existing.parentNode !== composer) {
      if (surface && surface.parentNode === composer) {
        composer.insertBefore(existing, surface.nextSibling || null);
      } else {
        composer.appendChild(existing);
      }
    }
    barEl = existing;
    return existing;
  }

  function renderBar() {
    const bar = ensureBarMounted();
    if (!bar) return;

    const stats = lastStats;
    const hasActivity = stats && (stats.steps > 0 || stats.totalTokens > 0 || stats.isRunning);
    if (!hasActivity) {
      bar.hidden = true;
      bar.setAttribute('hidden', '');
      return;
    }

    bar.hidden = false;
    bar.removeAttribute('hidden');

    const turns = Number(stats.turns) || 0;
    const steps = Number(stats.steps) || 0;
    const tpsText = formatSpeed(stats.tokensPerSecond);
    const totalText = formatTokens(stats.totalTokens);
    const cacheRate = Number.isFinite(Number(stats.cacheHitRate))
      ? Math.round(Number(stats.cacheHitRate))
      : computeCacheRate(stats.inputTokens, stats.cacheReadTokens);
    const ctxPct =
      stats.contextPercent != null && Number.isFinite(Number(stats.contextPercent))
        ? Math.round(Number(stats.contextPercent))
        : readNativeContextPct();

    const runningDot = stats.isRunning ? '<span class="zpt-stats-dot" aria-hidden="true"></span>' : '';
    const cacheClass = cacheRate >= 50 ? 'zpt-stats-cache-hot' : '';
    const ctxPart =
      prefs.showContextPct && ctxPct != null
        ? `<span class="zpt-stats-seg" title="当前上下文窗口占用">${SVG_RING}<span>${ctxPct}%</span></span>`
        : '';

    bar.innerHTML =
      `<span class="zpt-stats-seg" title="会话轮次、模型步数与平均生成速度">${runningDot}${SVG_BOLT}<span>${turns} 轮 ${steps} 步 · ${tpsText}</span></span>` +
      `<span class="zpt-stats-seg" title="累计总 Token 与提示词缓存命中率">${SVG_LAYERS}<span>${totalText} tok · 缓存命中 <span class="${cacheClass}">${cacheRate}%</span></span></span>` +
      ctxPart;
  }

  function cleanupTurnBadges() {
    if (typeof document.querySelectorAll !== 'function') return;
    for (const node of [...document.querySelectorAll(`.${TURN_BADGE_CLASS}`)]) {
      node.remove();
    }
  }

  function ensurePopover() {
    if (popoverEl && popoverEl.isConnected) return popoverEl;
    popoverEl = document.getElementById(POPOVER_ID);
    if (!popoverEl) {
      popoverEl = document.createElement('div');
      popoverEl.id = POPOVER_ID;
      popoverEl.setAttribute('role', 'dialog');
      popoverEl.setAttribute('aria-label', 'Token 用量与缓存详情');
      popoverEl.hidden = true;
      popoverEl.setAttribute('hidden', '');
      document.body.appendChild(popoverEl);
    }
    return popoverEl;
  }

  function positionPopover() {
    if (!popoverEl || !barEl || typeof barEl.getBoundingClientRect !== 'function') return;
    const rect = barEl.getBoundingClientRect();
    const popW = Math.min(368, (window.innerWidth || 1280) - 24);
    const left = Math.max(12, Math.min((window.innerWidth || 1280) - popW - 12, rect.left + rect.width / 2 - popW / 2));
    const bottom = Math.max(12, (window.innerHeight || 800) - rect.top + 8);
    popoverEl.style.left = `${Math.round(left)}px`;
    popoverEl.style.bottom = `${Math.round(bottom)}px`;
  }

  function renderPopover() {
    const pop = ensurePopover();
    if (!popoverOpen) {
      pop.hidden = true;
      pop.setAttribute('hidden', '');
      return;
    }
    pop.hidden = false;
    pop.removeAttribute('hidden');
    positionPopover();

    const s = lastStats || {};
    const sidShort = s.sessionId ? String(s.sessionId).slice(0, 22) : '未检测到会话';
    const modelLabel = s.modelId ? escapeHtml(s.modelId) : '默认模型';
    const cacheRate = Number.isFinite(Number(s.cacheHitRate))
      ? Math.round(Number(s.cacheHitRate))
      : computeCacheRate(s.inputTokens, s.cacheReadTokens);
    const ctxLimit = s.contextLimit || estimateContextLimit(s.modelId);
    const ctxPct =
      s.contextPercent != null ? `${Math.round(s.contextPercent)}%` : `${readNativeContextPct() ?? '—'}%`;
    const recent = Array.isArray(s.recentSteps) ? s.recentSteps.slice(-5).reverse() : [];

    const stepsHtml = recent.length
      ? `<div class="zpt-pop-steps">
          <div class="zpt-pop-step-row is-head"><span>步次</span><span>总用量</span><span>输出</span><span>缓存</span><span>速度</span></div>
          ${recent
            .map(
              (st) =>
                `<div class="zpt-pop-step-row"><span>#${st.step}</span><span>${formatTokens(st.totalTokens)}</span><span>${formatTokens(st.outputTokens)}</span><span>${Math.round(st.cacheHitRate || 0)}%</span><span>${formatSpeed(st.tokensPerSecond)}</span></div>`
            )
            .join('')}
        </div>`
      : '';

    const speedLabel = s.speedMode === 'decode' ? '平均生成速度（纯解码 · 同 DSH）' : '平均生成速度（端到端含首字）';
    const ttftText = s.avgTtftMs != null ? formatDuration(s.avgTtftMs) : '—';
    const llmDurText = formatDuration(s.llmMs || s.durationMs);
    const toolDurText = s.toolMs > 0 ? formatDuration(s.toolMs) : '0ms';

    pop.innerHTML = `
      <div class="zpt-pop-head">
        <div>
          <div class="zpt-pop-title">会话遥测 · ${modelLabel}</div>
          <div class="zpt-pop-sub">${escapeHtml(sidShort)} · ${s.turns || 0} 轮 / ${s.steps || 0} 步</div>
        </div>
        <button type="button" class="zpt-pop-refresh" id="zpt-pop-close-btn" aria-label="关闭详情">×</button>
      </div>
      <div class="zpt-pop-grid">
        <div class="zpt-pop-metric"><span>累计总 Token</span><strong>${formatTokens(s.totalTokens)} (${(s.totalTokens || 0).toLocaleString()})</strong></div>
        <div class="zpt-pop-metric"><span>${speedLabel}</span><strong>${formatSpeed(s.tokensPerSecond)}</strong></div>
        <div class="zpt-pop-metric"><span>输入 / 缓存命中</span><strong>${formatTokens(s.inputTokens)} / ${formatTokens(s.cacheReadTokens)} (${cacheRate}%)</strong></div>
        <div class="zpt-pop-metric"><span>输出 / 推理 Token</span><strong>${formatTokens(s.outputTokens)} / ${formatTokens(s.reasoningTokens)}</strong></div>
        <div class="zpt-pop-metric"><span>首字延迟 (TTFT) / 末步</span><strong>${ttftText} · ${formatSpeed(s.lastStepTps)}</strong></div>
        <div class="zpt-pop-metric" title="上下文占用：${formatTokens(s.lastInputTokens)} / ${formatTokens(ctxLimit)}"><span>LLM / 工具耗时 · 上下文</span><strong>${llmDurText} / ${toolDurText} · ${ctxPct}</strong></div>
      </div>
      ${stepsHtml}
      <div class="zpt-pop-toggles">
        <label><input type="checkbox" data-zpt-pref="showComposerBar" ${prefs.showComposerBar ? 'checked' : ''}>状态栏</label>
        <label><input type="checkbox" data-zpt-pref="showContextPct" ${prefs.showContextPct ? 'checked' : ''}>上下文%</label>
        <button type="button" class="zpt-pop-refresh" id="zpt-pop-refresh-btn">刷新</button>
      </div>
    `;

    pop.querySelector('#zpt-pop-close-btn')?.addEventListener('click', () => {
      popoverOpen = false;
      renderPopover();
    });
    pop.querySelector('#zpt-pop-refresh-btn')?.addEventListener('click', () => {
      refreshStats(true);
    });
    pop.querySelectorAll('[data-zpt-pref]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const key = cb.getAttribute('data-zpt-pref');
        if (!key) return;
        setPrefs({ ...prefs, [key]: Boolean(cb.checked) });
      });
    });
  }

  function togglePopover(force) {
    popoverOpen = force === undefined ? !popoverOpen : Boolean(force);
    renderPopover();
  }

  function syncPolling() {
    const shouldPoll = prefs.enabled && (Boolean(lastStats?.isRunning) || Date.now() < boostUntil);
    if (shouldPoll && !pollTimer) {
      pollTimer = setInterval(() => {
        if (!prefs.enabled || (!lastStats?.isRunning && Date.now() >= boostUntil)) {
          clearInterval(pollTimer);
          pollTimer = null;
          return;
        }
        refreshStats(false);
      }, 2500);
    } else if (!shouldPoll && pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  async function refreshStats(force = false) {
    if (!prefs.enabled) {
      renderBar();
      return null;
    }
    const now = Date.now();
    if (!force && (fetchInFlight || now - lastFetchAt < 600)) return lastStats;
    const getter = window.zcode?.getSessionTokenStats;
    if (typeof getter !== 'function') {
      renderBar();
      return null;
    }
    fetchInFlight = true;
    lastFetchAt = now;
    try {
      const res = await getter({ sessionId: activeSessionId || undefined });
      if (res && res.success) {
        lastStats = res;
        if (res.sessionId && !activeSessionId) activeSessionId = res.sessionId;
      }
    } catch (_e) {
    } finally {
      fetchInFlight = false;
      renderBar();
      if (popoverOpen) renderPopover();
      syncPolling();
    }
    return lastStats;
  }

  function scheduleRefresh(delayMs = 450) {
    if (pendingFetchTimer) return;
    pendingFetchTimer = setTimeout(() => {
      pendingFetchTimer = null;
      refreshStats(false);
    }, delayMs);
  }

  function setPrefs(next) {
    prefs = savePrefs(next);
    renderBar();
    if (popoverOpen) renderPopover();
    syncPolling();
    try {
      window.dispatchEvent(new CustomEvent('zpt:stats-prefs-changed', { detail: { ...prefs } }));
    } catch (_e) {}
    return { ...prefs };
  }

  function start() {
    if (window.__ZCODE_TOKEN_STATS_LOADED__) return;
    window.__ZCODE_TOKEN_STATS_LOADED__ = VERSION;
    setupCss();
    cleanupTurnBadges();
    ensureBarMounted();
    refreshStats(true);

    if (typeof window.zcode?.onActiveSessionChanged === 'function') {
      window.zcode.onActiveSessionChanged((sid) => {
        const clean = typeof sid === 'string' ? sid.trim() : '';
        if (clean !== activeSessionId) {
          activeSessionId = clean;
          refreshStats(true);
        }
      });
    }

    if (typeof window.addEventListener === 'function') {
      window.addEventListener('zpt:stats-prefs-changed', () => {
        prefs = readPrefs();
        renderBar();
        syncPolling();
      });
    }

    document.addEventListener('click', (e) => {
      if (!popoverOpen || !popoverEl) return;
      if (popoverEl.contains(e.target) || (barEl && barEl.contains(e.target))) return;
      popoverOpen = false;
      renderPopover();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popoverOpen) {
        popoverOpen = false;
        renderPopover();
      }
      if (e.key === 'Enter' && !e.shiftKey && e.target?.closest?.('[data-testid="v4-composer-input"]')) {
        boostUntil = Date.now() + 8000;
        syncPolling();
      }
    });

    document.addEventListener('click', (e) => {
      if (e.target?.closest?.('[data-testid="v4-composer-send"]')) {
        boostUntil = Date.now() + 8000;
        syncPolling();
      }
    });

    let domTimer = null;
    const observer = new MutationObserver(() => {
      if (domTimer) return;
      domTimer = setTimeout(() => {
        domTimer = null;
        if (!barEl || barEl.isConnected === false) {
          ensureBarMounted();
          renderBar();
        }
        if (prefs.enabled && Date.now() - lastFetchAt >= 2500) {
          scheduleRefresh(450);
        }
      }, 500);
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.__ZPT_STATS_API__ = {
    getPrefs: () => ({ ...prefs }),
    setPrefs,
    refresh: () => refreshStats(true),
    getLastStats: () => lastStats,
  };

  if (window.__ZPT_STATS_TEST_MODE__) {
    window.__ZPT_STATS_TEST_API__ = {
      DEFAULT_PREFS,
      readPrefs,
      savePrefs,
      sanitizePrefs,
      formatTokens,
      formatSpeed,
      computeCacheRate,
      formatDuration,
      estimateContextLimit,
      ensureBarMounted,
      renderBar,
      cleanupTurnBadges,
      setStatsForTest: (s) => {
        lastStats = s;
        renderBar();
      },
      setPrefs,
      getPrefs: () => ({ ...prefs }),
    };
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
