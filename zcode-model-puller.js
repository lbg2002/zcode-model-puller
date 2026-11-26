/**
 * ZCode 自定义模型供应商 - 自动拉取模型列表插件 (开源旗舰版)
 * 1. 极致现代视觉：精致高级渐变质感按钮（自适应深浅主题、悬停微光与物理动效）
 * 2. 100% 精准识别：外部已展示模型标注「已添加」并不勾选，未展示新模型标注「新模型」并默认勾选
 * 3. 完美交互：滚动位置丝毫不动，搜索就地过滤
 * 4. 自动原生刷新：保存后自动触发官方刷新与组件重新装载，新模型卡片秒级呈现
 * 5. 跨进程安全 IPC 桥梁：原生无 CORS 限制、极速安全持久化
 */
(() => {
  if (window.__ZCODE_MODEL_PULLER_LOADED_PRO__) return;
  window.__ZCODE_MODEL_PULLER_LOADED_PRO__ = true;

  console.log("[ZCode-Model-Puller] 开源旗舰版插件已装载");

  // 样式系统
  const style = document.createElement("style");
  style.id = "zcode-model-puller-style-pro";
  style.textContent = `
    :root {
      --zpull-bg: #ffffff;
      --zpull-fg: #18181b;
      --zpull-fg-muted: #71717a;
      --zpull-border: #e4e4e7;
      --zpull-border-subtle: #f4f4f5;
      --zpull-input-bg: #ffffff;
      --zpull-input-border: #d4d4d8;
      --zpull-list-bg: #fcfcfd;
      --zpull-item-hover: #f4f4f5;
      --zpull-header-bg: #fafafa;
      --zpull-footer-bg: #fafafa;
      --zpull-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
      --zpull-btn-cancel-bg: #f4f4f5;
      --zpull-btn-cancel-border: #e4e4e7;
      --zpull-btn-cancel-fg: #27272a;
      --zpull-btn-cancel-hover: #e4e4e7;
      --zpull-badge-exists-bg: #f4f4f5;
      --zpull-badge-exists-fg: #71717a;
      --zpull-badge-exists-border: #e4e4e7;
      --zpull-badge-new-bg: #ecfdf5;
      --zpull-badge-new-fg: #059669;
      --zpull-badge-new-border: #a7f3d0;

      /* 浅色模式：与官方「添加模型」同族的次级按钮 */
      --zpull-trigger-bg: #f4f4f5;
      --zpull-trigger-fg: #18181b;
      --zpull-trigger-border: transparent;
      --zpull-trigger-hover-bg: #e8e8ea;
      --zpull-trigger-icon: #2563eb;
    }

    .dark, html.dark, body.dark {
      --zpull-bg: #1c1c1e;
      --zpull-fg: #f0f0f0;
      --zpull-fg-muted: #a1a1aa;
      --zpull-border: rgba(255, 255, 255, 0.14);
      --zpull-border-subtle: rgba(255, 255, 255, 0.06);
      --zpull-input-bg: #141416;
      --zpull-input-border: rgba(255, 255, 255, 0.15);
      --zpull-list-bg: #151517;
      --zpull-item-hover: rgba(255, 255, 255, 0.05);
      --zpull-header-bg: #19191b;
      --zpull-footer-bg: #19191b;
      --zpull-shadow: 0 24px 48px rgba(0, 0, 0, 0.6);
      --zpull-btn-cancel-bg: rgba(255, 255, 255, 0.08);
      --zpull-btn-cancel-border: rgba(255, 255, 255, 0.1);
      --zpull-btn-cancel-fg: #eee;
      --zpull-btn-cancel-hover: rgba(255, 255, 255, 0.14);
      --zpull-badge-exists-bg: rgba(107, 114, 128, 0.2);
      --zpull-badge-exists-fg: #9ca3af;
      --zpull-badge-exists-border: rgba(107, 114, 128, 0.25);
      --zpull-badge-new-bg: rgba(16, 185, 129, 0.15);
      --zpull-badge-new-fg: #10b981;
      --zpull-badge-new-border: rgba(16, 185, 129, 0.3);

      /* 暗黑模式：与官方「添加模型」同族的次级按钮 */
      --zpull-trigger-bg: rgba(255, 255, 255, 0.08);
      --zpull-trigger-fg: #ededed;
      --zpull-trigger-border: transparent;
      --zpull-trigger-hover-bg: rgba(255, 255, 255, 0.14);
      --zpull-trigger-icon: #60a5fa;
      --zpull-accent: #2563eb;
      --zpull-accent-fg: #ffffff;
    }

    /* 深度适配中式自定义主题 (ZCode Theme Manager v2.0+) */
    html[data-zpt-theme-active="true"] {
      --zpull-bg: var(--zpt-card);
      --zpull-fg: var(--zpt-foreground);
      --zpull-fg-muted: var(--zpt-foreground-muted);
      --zpull-border: var(--zpt-border);
      --zpull-border-subtle: var(--zpt-border);
      --zpull-input-bg: var(--zpt-background);
      --zpull-input-border: var(--zpt-border);
      --zpull-list-bg: var(--zpt-background);
      --zpull-item-hover: var(--zpt-hover);
      --zpull-header-bg: var(--zpt-panel);
      --zpull-footer-bg: var(--zpt-panel);
      --zpull-btn-cancel-bg: var(--zpt-panel);
      --zpull-btn-cancel-border: var(--zpt-border);
      --zpull-btn-cancel-fg: var(--zpt-foreground);
      --zpull-btn-cancel-hover: var(--zpt-hover);
      --zpull-badge-exists-bg: var(--zpt-panel);
      --zpull-badge-exists-fg: var(--zpt-foreground-muted);
      --zpull-badge-exists-border: var(--zpt-border);
      --zpull-badge-new-bg: var(--zpt-highlight);
      --zpull-badge-new-fg: var(--zpt-accent);
      --zpull-badge-new-border: var(--zpt-accent);
      --zpull-trigger-bg: var(--zpt-card);
      --zpull-trigger-fg: var(--zpt-foreground);
      --zpull-trigger-border: var(--zpt-border);
      --zpull-trigger-hover-bg: var(--zpt-hover);
      --zpull-trigger-icon: var(--zpt-accent);
      --zpull-accent: var(--zpt-accent);
      --zpull-accent-fg: var(--zpt-accent-contrast, #ffffff);
    }

    .zcode-pull-filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .zcode-pull-filter-chip {
      background: var(--zpull-btn-cancel-bg);
      border: 1px solid var(--zpull-btn-cancel-border);
      color: var(--zpull-fg-muted);
      font-size: 11.5px;
      padding: 3px 9px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .zcode-pull-filter-chip:hover {
      color: var(--zpull-fg);
      border-color: var(--zpull-accent, #2563eb);
    }
    .zcode-pull-filter-chip.active {
      background: var(--zpull-badge-new-bg);
      color: var(--zpull-badge-new-fg);
      border-color: var(--zpull-badge-new-border);
      font-weight: 600;
    }
    .zcode-pull-prune-label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--zpull-fg-muted);
      cursor: pointer;
      user-select: none;
    }
    .zcode-pull-prune-label input {
      accent-color: var(--zpull-accent, #2563eb);
      cursor: pointer;
    }

    /* 与官方按钮同族的次级按钮样式（尺寸在注入时向官方按钮同步） */
    #zcode-auto-pull-models-btn,
    #zcode-reasoning-config-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      flex-shrink: 0;
      white-space: nowrap;
      height: 36px;
      padding: 0 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      background: var(--zpull-trigger-bg);
      color: var(--zpull-trigger-fg);
      border: 1px solid var(--zpull-trigger-border);
      cursor: pointer;
      transition: background-color 0.15s ease, opacity 0.15s ease;
      user-select: none;
    }
    #zcode-auto-pull-models-btn:hover,
    #zcode-reasoning-config-btn:hover {
      background: var(--zpull-trigger-hover-bg);
    }
    #zcode-auto-pull-models-btn:active,
    #zcode-reasoning-config-btn:active {
      opacity: 0.85;
    }
    #zcode-auto-pull-models-btn.loading {
      opacity: 0.75;
      cursor: wait;
      pointer-events: none;
    }
    .zcode-pull-reasoning-box {
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid var(--zpull-border);
      background: var(--zpull-header-bg);
      display: flex;
      flex-direction: column;
      gap: 7px;
      font-size: 12px;
    }
    .zcode-pull-reasoning-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .zcode-pull-reasoning-select,
    .zcode-pull-reasoning-input,
    .zcode-pull-reasoning-textarea {
      background: var(--zpull-input-bg);
      border: 1px solid var(--zpull-input-border);
      border-radius: 6px;
      padding: 5px 9px;
      color: var(--zpull-fg);
      font-size: 12px;
      outline: none;
    }
    .zcode-pull-reasoning-select {
      cursor: pointer;
    }
    .zcode-pull-reasoning-input {
      flex: 1;
      min-width: 180px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .zcode-pull-reasoning-textarea {
      width: 100%;
      min-height: 76px;
      resize: vertical;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .zcode-pull-level-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      align-items: center;
    }
    .zcode-pull-level-chip {
      font-size: 11px;
      padding: 1px 7px;
      border-radius: 4px;
      background: var(--zpull-badge-new-bg);
      color: var(--zpull-badge-new-fg);
      border: 1px solid var(--zpull-badge-new-border);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .zcode-pull-bolt-icon {
      width: 15px;
      height: 15px;
      fill: currentColor;
      color: var(--zpull-trigger-icon);
    }

    @keyframes zcodeSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .zcode-spin-icon {
      animation: zcodeSpin 1s linear infinite;
    }

    /* 弹窗遮罩 */
    .zcode-pull-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 999999;
      background: rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: zcodeFadeIn 0.15s ease-out;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    @keyframes zcodeFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .zcode-pull-modal {
      width: 580px;
      max-width: 92vw;
      max-height: 85vh;
      background: var(--zpull-bg);
      color: var(--zpull-fg);
      border: 1px solid var(--zpull-border);
      border-radius: 14px;
      box-shadow: var(--zpull-shadow);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: zcodeScaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes zcodeScaleIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .zcode-pull-header {
      padding: 16px 20px;
      background: var(--zpull-header-bg);
      border-bottom: 1px solid var(--zpull-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .zcode-pull-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--zpull-fg);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .zcode-pull-close {
      background: transparent;
      border: none;
      color: var(--zpull-fg-muted);
      cursor: pointer;
      font-size: 18px;
      padding: 4px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
    }
    .zcode-pull-close:hover {
      background: var(--zpull-item-hover);
      color: var(--zpull-fg);
    }
    .zcode-pull-body {
      padding: 16px 20px;
      overflow-y: hidden;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .zcode-pull-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .zcode-pull-search {
      flex: 1;
      background: var(--zpull-input-bg);
      border: 1px solid var(--zpull-input-border);
      border-radius: 8px;
      padding: 7px 12px;
      color: var(--zpull-fg);
      font-size: 13px;
      outline: none;
      transition: border-color 0.15s;
    }
    .zcode-pull-search:focus {
      border-color: var(--zpull-accent, #3b82f6);
    }
    .zcode-pull-btn-group {
      display: flex;
      gap: 6px;
    }
    .zcode-pull-mini-btn {
      background: var(--zpull-btn-cancel-bg);
      border: 1px solid var(--zpull-btn-cancel-border);
      color: var(--zpull-fg);
      font-size: 12px;
      padding: 5px 10px;
      border-radius: 6px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .zcode-pull-mini-btn:hover {
      background: var(--zpull-btn-cancel-hover);
    }
    .zcode-pull-list {
      flex: 1;
      max-height: 380px;
      overflow-y: auto;
      border: 1px solid var(--zpull-border);
      border-radius: 8px;
      background: var(--zpull-list-bg);
    }
    .zcode-pull-item {
      display: flex;
      align-items: center;
      padding: 9px 12px;
      cursor: pointer;
      user-select: none;
      transition: background 0.1s;
      border-bottom: 1px solid var(--zpull-border-subtle);
    }
    .zcode-pull-item:last-child {
      border-bottom: none;
    }
    .zcode-pull-item:hover {
      background: var(--zpull-item-hover);
    }
    .zcode-pull-item input[type="checkbox"] {
      margin-right: 12px;
      accent-color: var(--zpull-accent, #2563eb);
      width: 16px;
      height: 16px;
      cursor: pointer;
      pointer-events: none;
    }
    .zcode-pull-item-name {
      flex: 1;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      color: var(--zpull-fg);
    }
    .zcode-pull-badge {
      font-size: 11px;
      padding: 2px 7px;
      border-radius: 4px;
      font-weight: 500;
    }
    .zcode-pull-badge-new {
      background: var(--zpull-badge-new-bg);
      color: var(--zpull-badge-new-fg);
      border: 1px solid var(--zpull-badge-new-border);
    }
    .zcode-pull-badge-exists {
      background: var(--zpull-badge-exists-bg);
      color: var(--zpull-badge-exists-fg);
      border: 1px solid var(--zpull-badge-exists-border);
    }
    .zcode-pull-footer {
      padding: 14px 20px;
      background: var(--zpull-footer-bg);
      border-top: 1px solid var(--zpull-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .zcode-pull-count-info {
      font-size: 13px;
      color: var(--zpull-fg-muted);
    }
    .zcode-pull-footer-btns {
      display: flex;
      gap: 10px;
    }
    .zcode-pull-btn-cancel {
      padding: 7px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      background: var(--zpull-btn-cancel-bg);
      border: 1px solid var(--zpull-btn-cancel-border);
      color: var(--zpull-btn-cancel-fg);
      cursor: pointer;
      transition: all 0.15s;
    }
    .zcode-pull-btn-cancel:hover {
      background: var(--zpull-btn-cancel-hover);
    }
    .zcode-pull-btn-submit {
      padding: 7px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      background: var(--zpull-accent, #2563eb);
      border: 1px solid var(--zpull-accent, rgba(59, 130, 246, 0.5));
      color: var(--zpull-accent-fg, #fff);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s;
    }
    .zcode-pull-btn-submit:hover {
      filter: brightness(1.08);
    }
    .zcode-pull-btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .zcode-custom-toast {
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1000000;
      background: var(--zpull-bg);
      color: var(--zpull-fg);
      padding: 10px 20px;
      border-radius: 10px;
      border: 1px solid var(--zpull-border);
      box-shadow: var(--zpull-shadow);
      font-size: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: zcodeToastPop 0.25s ease-out;
    }
    @keyframes zcodeToastPop {
      from { opacity: 0; transform: translate(-50%, -10px); }
      to { opacity: 1; transform: translate(-50%, 0); }
    }
  `;
  if (!window.__ZPULL_TEST_MODE__) {
    document.head.appendChild(style);
  }

  const REASONING_PREF_KEY = "zcode-puller-reasoning-pref-v1";
  const REASONING_PRESETS = Object.freeze({
    "chatgpt-5": {
      id: "chatgpt-5",
      label: "ChatGPT 5档（推荐）",
      desc: "none / low / medium / high / xhigh",
      values: ["none", "low", "medium", "high", "xhigh"],
    },
    "chatgpt-4": {
      id: "chatgpt-4",
      label: "ChatGPT 4档",
      desc: "low / medium / high / xhigh",
      values: ["low", "medium", "high", "xhigh"],
    },
    "standard-3": {
      id: "standard-3",
      label: "经典 3档",
      desc: "low / medium / high",
      values: ["low", "medium", "high"],
    },
    "chatgpt-6": {
      id: "chatgpt-6",
      label: "全档位 6档",
      desc: "none / low / medium / high / xhigh / max",
      values: ["none", "low", "medium", "high", "xhigh", "max"],
    },
    "toggle-2": {
      id: "toggle-2",
      label: "仅开关（原生默认）",
      desc: "disabled / enabled",
      values: ["disabled", "enabled"],
    },
    "keep-native": {
      id: "keep-native",
      label: "不修改（跟随原生）",
      desc: "仅沿用 ZCode 内置模型规则",
      values: null,
    },
    custom: {
      id: "custom",
      label: "自定义档位列表",
      desc: "逗号分隔（从低到高）",
      values: null,
    },
  });

  function parseReasoningLevels(raw) {
    const items = Array.isArray(raw)
      ? raw
      : typeof raw === "string"
        ? raw.split(/[,\s，]+/)
        : [];
    const seen = new Set();
    const out = [];
    for (const item of items) {
      const tok = String(item || "").trim().toLowerCase();
      if (!tok) continue;
      if (!/^[a-z0-9_-]{1,24}$/.test(tok)) return null;
      if (!seen.has(tok)) {
        seen.add(tok);
        out.push(tok);
      }
    }
    return out.length > 0 ? out : null;
  }

  function readReasoningPref() {
    try {
      const raw = localStorage.getItem(REASONING_PREF_KEY);
      if (!raw) return { presetId: "chatgpt-5", customText: "none, low, medium, high, xhigh" };
      const parsed = JSON.parse(raw);
      const pid = parsed && REASONING_PRESETS[parsed.presetId] ? parsed.presetId : "chatgpt-5";
      const customText = typeof parsed?.customText === "string" ? parsed.customText : "none, low, medium, high, xhigh";
      return { presetId: pid, customText };
    } catch (_e) {
      return { presetId: "chatgpt-5", customText: "none, low, medium, high, xhigh" };
    }
  }

  function saveReasoningPref(pref) {
    try {
      localStorage.setItem(REASONING_PREF_KEY, JSON.stringify(pref));
    } catch (_e) {}
  }

  function resolveReasoningLevels(presetId, customText) {
    if (presetId === "keep-native") return null;
    if (presetId === "custom") return parseReasoningLevels(customText);
    const preset = REASONING_PRESETS[presetId];
    return preset && Array.isArray(preset.values) ? [...preset.values] : null;
  }

  function sanitizeNewModelTemplate(template) {
    const cloned = template && typeof template === "object" ? JSON.parse(JSON.stringify(template)) : {};
    if (cloned.enabled === false) delete cloned.enabled;
    return cloned;
  }

  function getEffectiveModelReasoningLevels(cfg, providerId, modelId) {
    const mcr = cfg?.config?.modelConfigRules;
    if (!mcr) return null;
    for (const arr of [mcr.manualProviderModelRules, mcr.providerModelRules]) {
      if (!Array.isArray(arr)) continue;
      const found = arr.find((r) => r?.providerId === providerId && r?.modelId === modelId);
      const vals = found?.config?.optionSpecs?.reasoningLevel?.values;
      if (Array.isArray(vals) && vals.length > 0) return vals;
    }
    return null;
  }

  function applyReasoningLevelsToConfig(cfg, providerId, modelIds, levels, customMap = "") {
    if (!cfg || !cfg.config || !providerId || !Array.isArray(modelIds) || modelIds.length === 0) return 0;
    const cleanLevels = parseReasoningLevels(levels);
    if (!cleanLevels) return 0;
    const mcr = cfg.config.modelConfigRules || (cfg.config.modelConfigRules = {});
    if (!Array.isArray(mcr.providerModelRules)) mcr.providerModelRules = [];
    if (!Array.isArray(mcr.manualProviderModelRules)) mcr.manualProviderModelRules = [];
    const trimmedMap = typeof customMap === "string" ? customMap.trim() : "";

    let updated = 0;
    for (const modelId of modelIds) {
      if (!modelId) continue;
      // ZCode strict Zod validation forbids the same (providerId, modelId) in both arrays.
      const manualRule = mcr.manualProviderModelRules.find(
        (r) => r?.providerId === providerId && r?.modelId === modelId
      );
      if (manualRule) {
        const mc = manualRule.config || (manualRule.config = {});
        const os = mc.optionSpecs || (mc.optionSpecs = {});
        const rl = os.reasoningLevel || (os.reasoningLevel = {});
        rl.values = [...cleanLevels];
        if (trimmedMap) rl.map = trimmedMap;
        updated++;
        continue;
      }

      let smartRule = mcr.providerModelRules.find(
        (r) => r?.providerId === providerId && r?.modelId === modelId
      );
      if (!smartRule) {
        smartRule = { modelId, providerId, config: {} };
        mcr.providerModelRules.push(smartRule);
      }
      const sc = smartRule.config || (smartRule.config = {});
      const os = sc.optionSpecs || (sc.optionSpecs = {});
      const rl = os.reasoningLevel || (os.reasoningLevel = {});
      rl.values = [...cleanLevels];
      if (trimmedMap) rl.map = trimmedMap;
      updated++;
    }
    return updated;
  }

  function showToast(message, duration = 3000) {
    const existing = document.querySelector(".zcode-custom-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "zcode-custom-toast";
    toast.innerHTML = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = "opacity 0.2s, transform 0.2s";
      toast.style.opacity = "0";
      toast.style.transform = "translate(-50%, -10px)";
      setTimeout(() => toast.remove(), 200);
    }, duration);
  }

  function getZCodeApi() {
    return window.zcode;
  }

  // 自定义供应商配置（ZCode 3.12+ 存放于 ~/.zcode/v2/provider_config.json）
  async function readZCodeConfig() {
    const api = getZCodeApi();
    if (api?.readProviderConfigFile) {
      const res = await api.readProviderConfigFile();
      return res?.data ?? null;
    }
    return null;
  }

  async function writeZCodeConfig(data) {
    const api = getZCodeApi();
    if (api?.writeProviderConfigFile) {
      const res = await api.writeProviderConfigFile(data);
      return !!res?.success;
    }
    return false;
  }

  function normalizeUrl(url) {
    return (url || "").trim().replace(/\/+$/, "");
  }

  function getProviderRules(cfg) {
    const rules = cfg?.config?.providerConfigRules?.providerRules;
    return Array.isArray(rules) ? rules : [];
  }

  // 依据 Base URL / API Key / 供应商名称定位当前编辑的供应商规则
  function resolveProviderRule(cfg, baseUrl, apiKey, providerName) {
    const rules = getProviderRules(cfg);
    const cleanBase = normalizeUrl(baseUrl);

    if (cleanBase) {
      const byBase = rules.find((r) => normalizeUrl(r?.config?.api?.baseUrl) === cleanBase);
      if (byBase) return byBase;
    }

    const key = (apiKey || "").trim();
    if (key) {
      const byKey = rules.find((r) => (r?.config?.access?.apiKey || "").trim() === key);
      if (byKey) return byKey;
    }

    const name = (providerName || "").trim();
    if (name) {
      const byName = rules.find((r) => (r?.providerName || "").trim() === name);
      if (byName) return byName;
    }

    if (rules.length === 1) return rules[0];
    return null;
  }

  // 供应商已声明的全部模型 ID
  function getExistingModelIds(rule) {
    const found = new Set();
    const cfg = rule?.config || {};
    for (const list of [cfg.personalModelIds, cfg.modelOrder, cfg.builtinModelIds]) {
      if (!Array.isArray(list)) continue;
      for (const id of list) {
        if (typeof id === "string" && id.trim()) found.add(id.trim());
      }
    }
    return found;
  }

  function getCurrentProviderName() {
    const nameInputs = document.querySelectorAll("input[value]");
    for (const inp of nameInputs) {
      const val = inp.value.trim();
      if (val && !val.startsWith("http") && !val.startsWith("sk-") && !val.includes("/")) {
        return val;
      }
    }
    return "";
  }

  function getFormCredentials() {
    let baseUrl = "";
    let apiKey = "";

    const inputs = Array.from(document.querySelectorAll("input"));
    for (const input of inputs) {
      const val = input.value.trim();
      const placeholder = (input.placeholder || "").toLowerCase();
      const testid = input.getAttribute("data-testid") || "";

      if (
        !apiKey &&
        (input.type === "password" ||
          testid.includes("Pne") ||
          placeholder.includes("key") ||
          placeholder.includes("sk-"))
      ) {
        if (val) apiKey = val;
      }

      if (
        !baseUrl &&
        input.type === "text" &&
        (placeholder.includes("http") ||
          placeholder.includes("v1") ||
          placeholder.includes("api") ||
          val.startsWith("http"))
      ) {
        if (val) baseUrl = val;
      }
    }

    return { baseUrl, apiKey };
  }

  // 精准识别外部已存在的模型列表
  async function getExistingModels(baseUrl, apiKey) {
    const existing = new Set();

    // 1. 扫描页面输入框中的模型 ID
    const inputs = document.querySelectorAll("input");
    for (const inp of inputs) {
      const val = (inp.value || "").trim();
      if (!val) continue;
      if (val.startsWith("http://") || val.startsWith("https://") || val.startsWith("sk-")) {
        continue;
      }

      const isFontMono = inp.classList.contains("font-mono");
      const isModelPlaceholder =
        (inp.placeholder || "").includes("模型") || (inp.placeholder || "").toLowerCase().includes("model");
      const isInsideModelList = inp.closest(".divide-y, .divide-input-border, [class*='divide-']");

      if (isFontMono || isModelPlaceholder || isInsideModelList) {
        existing.add(val);
      }
    }

    // 2. 结合 provider_config.json 辅助校验
    try {
      const cfg = await readZCodeConfig();
      const rule = resolveProviderRule(cfg, baseUrl, apiKey, getCurrentProviderName());
      if (rule) {
        for (const id of getExistingModelIds(rule)) existing.add(id);
      }
    } catch (e) {
      console.warn("[ZCode-Model-Puller] 读取配置辅助识别出错:", e);
    }

    console.log("[ZCode-Model-Puller] 外部已展示模型列表:", Array.from(existing));
    return existing;
  }

  /**
   * 核心突破：百分之百自动触发官方原生刷新
   * 直接联动页面上部的原生刷新按钮与左侧导航，促使 React 立即重新加载模型
   */
  function triggerZCodeUIRefresh() {
    console.log("[ZCode-Model-Puller] 触发原生自动刷新...");

    // 1. 优先点击页面右上方的官方原生刷新按钮
    // 特征：位于“管理自定义模型供应商...”文案同一横向容器右侧
    let refreshClicked = false;
    const descParagraph = Array.from(document.querySelectorAll("p")).find(
      (p) => p.textContent.includes("管理自定义模型供应商") || p.textContent.includes("配置后可在聊天时选择使用")
    );
    if (descParagraph && descParagraph.parentElement) {
      const btn = descParagraph.parentElement.querySelector("button");
      if (btn) {
        console.log("[ZCode-Model-Puller] 点击官方主刷新按钮");
        btn.click();
        refreshClicked = true;
      }
    }

    // 2. 兜底尝试查找右上角带有刷新旋转图标的按钮
    if (!refreshClicked) {
      const buttons = Array.from(document.querySelectorAll("button"));
      for (const b of buttons) {
        const aria = (b.getAttribute("aria-label") || "").toLowerCase();
        const title = (b.getAttribute("title") || "").toLowerCase();
        const rect = b.getBoundingClientRect();
        if (
          (aria.includes("刷新") || aria.includes("refresh") || title.includes("刷新") || title.includes("refresh")) ||
          (rect.top < 180 && rect.right > window.innerWidth - 200 && b.querySelector("svg"))
        ) {
          b.click();
          refreshClicked = true;
          break;
        }
      }
    }

    // 3. 伴随轻点当前选中的供应商项，触发组件重新渲染
    setTimeout(() => {
      const pName = getCurrentProviderName();
      if (pName) {
        const sideItems = Array.from(
          document.querySelectorAll("div[class*='rounded'], button, div[class*='cursor-pointer']")
        );
        for (const item of sideItems) {
          const rect = item.getBoundingClientRect();
          if (rect.left < 360 && item.textContent.includes(pName)) {
            item.click();
            break;
          }
        }
      }
    }, 150);
  }

  // 模型选择弹窗
  async function openModelSelectModal(models, baseUrl, apiKey, modelMeta = {}) {
    const existingModels = await getExistingModels(baseUrl, apiKey);
    const savedPref = readReasoningPref();
    let selectedReasoningPreset = savedPref.presetId;
    let customReasoningText = savedPref.customText;

    const stateMap = new Map();
    let newCount = 0;
    for (const id of models) {
      const exists = existingModels.has(id);
      const selected = !exists; // 仅新模型默认勾选
      stateMap.set(id, { exists, selected });
      if (!exists) newCount++;
    }

    let activeCategory = "all";
    const CATEGORIES = [
      { id: "all", label: `全部 (${models.length})` },
      { id: "new", label: `新模型 (${newCount})` },
      { id: "exists", label: `已添加 (${models.length - newCount})` },
      { id: "glm", label: "GLM / 智谱" },
      { id: "deepseek", label: "DeepSeek" },
      { id: "qwen", label: "Qwen / 通义" },
      { id: "claude", label: "Claude" },
      { id: "gpt", label: "GPT / o1 / o3" },
      { id: "gemini", label: "Gemini" },
    ];

    const overlay = document.createElement("div");
    overlay.className = "zcode-pull-modal-overlay";

    overlay.innerHTML = `
      <div class="zcode-pull-modal">
        <div class="zcode-pull-header">
          <div class="zcode-pull-title">
            <svg class="zcode-pull-bolt-icon" viewBox="0 0 24 24" style="color: var(--zpull-accent, #3b82f6);">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            <span>选择要同步的模型 (共 ${models.length} 个，待添加新模型 ${newCount} 个)</span>
          </div>
          <button class="zcode-pull-close" id="zcode-modal-close-btn" title="关闭">✕</button>
        </div>
        <div class="zcode-pull-body">
          <div class="zcode-pull-toolbar">
            <input type="text" class="zcode-pull-search" id="zcode-modal-search" placeholder="搜索模型名称（支持关键词过滤）..." />
            <div class="zcode-pull-btn-group">
              <button class="zcode-pull-mini-btn" id="zcode-select-all">全选</button>
              <button class="zcode-pull-mini-btn" id="zcode-select-invert">反选</button>
              <button class="zcode-pull-mini-btn" id="zcode-select-filtered">选当前筛选</button>
              <button class="zcode-pull-mini-btn" id="zcode-select-new">仅新模型 (${newCount})</button>
              <button class="zcode-pull-mini-btn" id="zcode-copy-ids" title="复制已勾选的模型 ID">复制ID</button>
              <button class="zcode-pull-mini-btn" id="zcode-select-none">清空</button>
            </div>
          </div>
          <div class="zcode-pull-filter-bar" id="zcode-modal-filters">
            ${CATEGORIES.map(
              (c) =>
                `<button type="button" class="zcode-pull-filter-chip ${c.id === "all" ? "active" : ""}" data-cat="${c.id}">${c.label}</button>`
            ).join("")}
          </div>
          <div class="zcode-pull-list" id="zcode-modal-list">
            ${models
              .map((id) => {
                const info = stateMap.get(id);
                return `
              <div class="zcode-pull-item" data-id="${id}">
                <input type="checkbox" ${info.selected ? "checked" : ""} data-id="${id}" />
                <span class="zcode-pull-item-name">${id}</span>
                ${
                  info.exists
                    ? `<span class="zcode-pull-badge zcode-pull-badge-exists">已添加</span>`
                    : `<span class="zcode-pull-badge zcode-pull-badge-new">新模型</span>`
                }
              </div>
            `;
              })
              .join("")}
          </div>
          <div class="zcode-pull-reasoning-box">
            <div class="zcode-pull-reasoning-row">
              <span style="font-weight:600">🧠 新模型推理等级（从低到高）：</span>
              <select class="zcode-pull-reasoning-select" id="zcode-pull-reasoning-preset">
                ${Object.values(REASONING_PRESETS)
                  .map(
                    (p) =>
                      `<option value="${p.id}" ${p.id === selectedReasoningPreset ? "selected" : ""}>${p.label}</option>`
                  )
                  .join("")}
              </select>
              <input type="text" class="zcode-pull-reasoning-input" id="zcode-pull-reasoning-custom" value="${customReasoningText}" placeholder="逗号分隔，如: none, low, medium, high, xhigh" style="display:${selectedReasoningPreset === "custom" ? "block" : "none"}" />
            </div>
            <div class="zcode-pull-level-chips" id="zcode-pull-reasoning-preview"></div>
            <label class="zcode-pull-prune-label">
              <input type="checkbox" id="zcode-reasoning-apply-existing" />
              <span>同时将上述推理等级应用到已勾选的「已添加」模型</span>
            </label>
          </div>
          <label class="zcode-pull-prune-label">
            <input type="checkbox" id="zcode-prune-unchecked" />
            <span>同步清理：将未勾选的「已添加」模型从当前供应商列表中移除</span>
          </label>
        </div>
        <div class="zcode-pull-footer">
          <div class="zcode-pull-count-info" id="zcode-pull-count-info">
            已选中 <strong style="color: var(--zpull-accent, #2563eb);" id="zcode-selected-num">${newCount}</strong> / ${models.length} 个模型
          </div>
          <div class="zcode-pull-footer-btns">
            <button class="zcode-pull-btn-cancel" id="zcode-modal-cancel">取消</button>
            <button class="zcode-pull-btn-submit" id="zcode-modal-confirm" ${
              newCount === 0 ? "disabled" : ""
            }>
              <span>确认同步并保存 (<span id="zcode-btn-selected-num">${newCount}</span>)</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const pruneCheckbox = overlay.querySelector("#zcode-prune-unchecked");
    const reasoningPresetSelect = overlay.querySelector("#zcode-pull-reasoning-preset");
    const reasoningCustomInput = overlay.querySelector("#zcode-pull-reasoning-custom");
    const reasoningPreviewEl = overlay.querySelector("#zcode-pull-reasoning-preview");
    const applyExistingReasoningCb = overlay.querySelector("#zcode-reasoning-apply-existing");

    function renderReasoningPreview() {
      if (!reasoningPreviewEl) return;
      if (selectedReasoningPreset === "keep-native") {
        reasoningPreviewEl.innerHTML = `<span style="color:var(--zpull-fg-muted)">将保留 ZCode 原生默认规则（如未内置则为 disabled / enabled）</span>`;
        return;
      }
      const levels = resolveReasoningLevels(selectedReasoningPreset, customReasoningText);
      if (!levels) {
        reasoningPreviewEl.innerHTML = `<span style="color:#ef4444">⚠️ 请输入合法的逗号分隔等级（仅限字母/数字/_/-）</span>`;
        return;
      }
      reasoningPreviewEl.innerHTML =
        `<span style="color:var(--zpull-fg-muted)">生效档位：</span>` +
        levels.map((lv) => `<span class="zcode-pull-level-chip">${lv}</span>`).join("<span>→</span>");
    }
    renderReasoningPreview();

    reasoningPresetSelect?.addEventListener("change", () => {
      selectedReasoningPreset = reasoningPresetSelect.value;
      if (reasoningCustomInput) {
        reasoningCustomInput.style.display = selectedReasoningPreset === "custom" ? "block" : "none";
      }
      saveReasoningPref({ presetId: selectedReasoningPreset, customText: customReasoningText });
      renderReasoningPreview();
    });
    reasoningCustomInput?.addEventListener("input", () => {
      customReasoningText = reasoningCustomInput.value;
      saveReasoningPref({ presetId: selectedReasoningPreset, customText: customReasoningText });
      renderReasoningPreview();
    });

    function updateCountsOnly() {
      let selCount = 0;
      let uncheckedExistingCount = 0;
      for (const [_, info] of stateMap) {
        if (info.selected) selCount++;
        else if (info.exists) uncheckedExistingCount++;
      }
      const numSpan = overlay.querySelector("#zcode-selected-num");
      const btnNumSpan = overlay.querySelector("#zcode-btn-selected-num");
      const confirmBtn = overlay.querySelector("#zcode-modal-confirm");
      const pruneMode = !!pruneCheckbox?.checked;

      if (numSpan) numSpan.textContent = selCount;
      if (btnNumSpan) btnNumSpan.textContent = selCount;
      if (confirmBtn) confirmBtn.disabled = selCount === 0 && !(pruneMode && uncheckedExistingCount > 0);
    }

    const listContainer = overlay.querySelector("#zcode-modal-list");
    const searchInput = overlay.querySelector("#zcode-modal-search");

    function matchesCategory(id, info, cat) {
      const lower = id.toLowerCase();
      if (cat === "all") return true;
      if (cat === "new") return !info.exists;
      if (cat === "exists") return info.exists;
      if (cat === "glm") return lower.includes("glm") || lower.includes("chatglm") || lower.includes("zhipu");
      if (cat === "deepseek") return lower.includes("deepseek");
      if (cat === "qwen") return lower.includes("qwen") || lower.includes("qwq");
      if (cat === "claude") return lower.includes("claude");
      if (cat === "gpt") return lower.includes("gpt") || /^o[134]/.test(lower) || lower.includes("/o1") || lower.includes("/o3");
      if (cat === "gemini") return lower.includes("gemini");
      return true;
    }

    function applyFilter() {
      const kw = (searchInput?.value || "").toLowerCase().trim();
      const items = listContainer.querySelectorAll(".zcode-pull-item");
      items.forEach((it) => {
        const id = it.getAttribute("data-id");
        const info = stateMap.get(id);
        const okKw = !kw || id.toLowerCase().includes(kw);
        const okCat = info ? matchesCategory(id, info, activeCategory) : true;
        it.style.display = okKw && okCat ? "flex" : "none";
      });
    }

    function syncCheckboxesFromState() {
      listContainer.querySelectorAll(".zcode-pull-item").forEach((it) => {
        const id = it.getAttribute("data-id");
        const cb = it.querySelector("input[type='checkbox']");
        const info = stateMap.get(id);
        if (cb && info) cb.checked = info.selected;
      });
      updateCountsOnly();
    }

    listContainer.addEventListener("click", (e) => {
      const itemEl = e.target.closest(".zcode-pull-item");
      if (!itemEl) return;
      const id = itemEl.getAttribute("data-id");
      const info = stateMap.get(id);
      if (info) {
        info.selected = !info.selected;
        const checkbox = itemEl.querySelector("input[type='checkbox']");
        if (checkbox) checkbox.checked = info.selected;
        updateCountsOnly();
      }
    });

    searchInput.oninput = () => applyFilter();
    pruneCheckbox?.addEventListener("change", () => updateCountsOnly());

    overlay.querySelector("#zcode-modal-filters")?.addEventListener("click", (e) => {
      const chip = e.target.closest(".zcode-pull-filter-chip");
      if (!chip) return;
      activeCategory = chip.getAttribute("data-cat") || "all";
      overlay.querySelectorAll(".zcode-pull-filter-chip").forEach((c) => {
        c.classList.toggle("active", c === chip);
      });
      applyFilter();
    });

    overlay.querySelector("#zcode-select-all").onclick = () => {
      for (const [_, info] of stateMap) info.selected = true;
      syncCheckboxesFromState();
    };

    overlay.querySelector("#zcode-select-invert").onclick = () => {
      for (const [_, info] of stateMap) info.selected = !info.selected;
      syncCheckboxesFromState();
    };

    overlay.querySelector("#zcode-select-filtered").onclick = () => {
      listContainer.querySelectorAll(".zcode-pull-item").forEach((it) => {
        if (it.style.display !== "none") {
          const id = it.getAttribute("data-id");
          const info = stateMap.get(id);
          if (info) info.selected = true;
        }
      });
      syncCheckboxesFromState();
    };

    overlay.querySelector("#zcode-select-none").onclick = () => {
      for (const [_, info] of stateMap) info.selected = false;
      syncCheckboxesFromState();
    };

    overlay.querySelector("#zcode-select-new").onclick = () => {
      for (const [_, info] of stateMap) info.selected = !info.exists;
      syncCheckboxesFromState();
    };

    overlay.querySelector("#zcode-copy-ids").onclick = async () => {
      const selectedIds = [];
      for (const [id, info] of stateMap) {
        if (info.selected) selectedIds.push(id);
      }
      if (selectedIds.length === 0) {
        showToast("⚠️ 请先勾选要复制的模型");
        return;
      }
      try {
        await navigator.clipboard.writeText(selectedIds.join(", "));
        showToast(`📋 已复制 ${selectedIds.length} 个模型 ID 到剪贴板`);
      } catch (_e) {
        showToast("⚠️ 复制失败，请检查剪贴板权限");
      }
    };

    const closeModal = () => overlay.remove();
    overlay.querySelector("#zcode-modal-close-btn").onclick = closeModal;
    overlay.querySelector("#zcode-modal-cancel").onclick = closeModal;

    const confirmBtn = overlay.querySelector("#zcode-modal-confirm");
    confirmBtn.onclick = async () => {
      const toAdd = [];
      const toPrune = new Set();
      const pruneMode = !!pruneCheckbox?.checked;
      for (const [id, info] of stateMap) {
        if (info.selected) toAdd.push(id);
        else if (pruneMode && info.exists) toPrune.add(id);
      }
      if (toAdd.length === 0 && toPrune.size === 0) return;

      confirmBtn.disabled = true;
      confirmBtn.innerHTML = `<span>⏳ 正在保存...</span>`;

      try {
        console.log("[ZCode-Model-Puller] 通过 IPC 读取供应商配置...");
        const cfg = await readZCodeConfig();
        if (!cfg || !cfg.config) {
          throw new Error("未能获取到 ZCode 供应商配置数据");
        }

        const rule = resolveProviderRule(cfg, baseUrl, apiKey, getCurrentProviderName());
        if (!rule) {
          throw new Error(
            baseUrl
              ? `未在配置中找到与 ${baseUrl} 匹配的供应商，请先保存该供应商后再拉取`
              : "未找到匹配的供应商，请先填写 Base URL 并保存"
          );
        }

        const pcfg = rule.config || (rule.config = {});
        const existingIds = getExistingModelIds(rule);
        const added = toAdd.filter((id) => !existingIds.has(id));

        // 1. 写入模型清单（保持既有顺序，新模型追加在末尾；若开启同步清理则剔除未勾选已有模型）
        let personal = Array.isArray(pcfg.personalModelIds) ? pcfg.personalModelIds.slice() : [];
        if (toPrune.size > 0) personal = personal.filter((id) => !toPrune.has(id));
        for (const id of toAdd) {
          if (!personal.includes(id)) personal.push(id);
        }
        pcfg.personalModelIds = personal;

        let order = Array.isArray(pcfg.modelOrder) ? pcfg.modelOrder.slice() : [];
        if (toPrune.size > 0) order = order.filter((id) => !toPrune.has(id));
        for (const id of toAdd) {
          if (!order.includes(id)) order.push(id);
        }
        pcfg.modelOrder = order;

        // 2. 为新模型补模型规则与推理等级（修复：不复制 disabled 兄弟模型的 enabled: false）
        const mcr = cfg.config.modelConfigRules || (cfg.config.modelConfigRules = {});
        if (!Array.isArray(mcr.providerModelRules)) mcr.providerModelRules = [];
        if (!Array.isArray(mcr.manualProviderModelRules)) mcr.manualProviderModelRules = [];

        if (toPrune.size > 0) {
          mcr.providerModelRules = mcr.providerModelRules.filter(
            (r) => !(r?.providerId === rule.providerId && toPrune.has(r.modelId))
          );
          mcr.manualProviderModelRules = mcr.manualProviderModelRules.filter(
            (r) => !(r?.providerId === rule.providerId && toPrune.has(r.modelId))
          );
        }

        const siblings = mcr.providerModelRules.filter((r) => r?.providerId === rule.providerId && r.config);
        if (siblings.length > 0 && added.length > 0) {
          const template = sanitizeNewModelTemplate(siblings[siblings.length - 1].config);
          const declared = new Set([
            ...mcr.providerModelRules.filter((r) => r?.providerId === rule.providerId).map((r) => r.modelId),
            ...mcr.manualProviderModelRules.filter((r) => r?.providerId === rule.providerId).map((r) => r.modelId),
          ]);
          for (const id of added) {
            if (declared.has(id)) continue;
            if (Object.keys(template).length > 0) {
              mcr.providerModelRules.push({
                modelId: id,
                providerId: rule.providerId,
                config: JSON.parse(JSON.stringify(template)),
              });
            }
          }
        }

        // 3. 写入多档推理等级（优先使用接口返回的 modelMeta，其次使用用户选定预设）
        const chosenLevels = resolveReasoningLevels(selectedReasoningPreset, customReasoningText);
        const reasoningTargets = applyExistingReasoningCb?.checked ? toAdd : added;
        for (const id of reasoningTargets) {
          const apiLevels = parseReasoningLevels(modelMeta?.[id]?.reasoningLevels);
          const lv = apiLevels || chosenLevels;
          if (lv) applyReasoningLevelsToConfig(cfg, rule.providerId, [id], lv);
        }

        console.log(
          `[ZCode-Model-Puller] 成功写入 ${added.length} 个新模型 (清理 ${toPrune.size} 个) 到:`,
          rule.providerName || rule.providerId
        );
        const ok = await writeZCodeConfig(cfg);
        if (!ok) {
          throw new Error("写入配置文件失败");
        }

        const summaryMsg =
          toPrune.size > 0
            ? `🎉 已同步保留 ${toAdd.length} 个模型，清理 ${toPrune.size} 个旧模型！`
            : `🎉 成功同步 ${toAdd.length} 个模型！已自动刷新列表`;
        showToast(summaryMsg);
        closeModal();

        // 自动触发官方原生刷新，新模型卡片即刻展现在列表中！
        setTimeout(() => {
          triggerZCodeUIRefresh();
        }, 120);
      } catch (err) {
        console.error("[ZCode-Model-Puller] 保存失败:", err);
        showToast(`❌ 保存出错: ${err.message}`);
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = `<span>确认同步并保存 (${toAdd.length})</span>`;
      }
    };

    document.body.appendChild(overlay);
  }

  // 独立的「🧠 推理分级」批量配置弹窗
  async function openReasoningConfigModal(baseUrl, apiKey) {
    const cfg = await readZCodeConfig();
    if (!cfg || !cfg.config) {
      showToast("❌ 未能读取 ZCode 供应商配置文件");
      return;
    }
    const rule = resolveProviderRule(cfg, baseUrl, apiKey, getCurrentProviderName());
    if (!rule) {
      showToast("⚠️ 未找到当前供应商规则，请先保存供应商配置");
      return;
    }
    const modelIds = Array.from(getExistingModelIds(rule));
    if (modelIds.length === 0) {
      showToast("⚠️ 当前供应商下暂无模型，请先添加或拉取模型");
      return;
    }

    const savedPref = readReasoningPref();
    let selectedPreset = savedPref.presetId === "keep-native" ? "chatgpt-5" : savedPref.presetId;
    let customText = savedPref.customText;
    const selectedSet = new Set(modelIds);

    const overlay = document.createElement("div");
    overlay.className = "zcode-pull-modal-overlay";
    overlay.innerHTML = `
      <div class="zcode-pull-modal">
        <div class="zcode-pull-header">
          <div class="zcode-pull-title">
            <span>🧠 批量配置推理等级 · ${rule.providerName || rule.providerId}</span>
          </div>
          <button class="zcode-pull-close" id="zcode-rl-close" title="关闭">✕</button>
        </div>
        <div class="zcode-pull-body">
          <div class="zcode-pull-reasoning-box">
            <div class="zcode-pull-reasoning-row">
              <span style="font-weight:600">目标推理等级（从低到高）：</span>
              <select class="zcode-pull-reasoning-select" id="zcode-rl-preset">
                ${Object.values(REASONING_PRESETS)
                  .filter((p) => p.id !== "keep-native")
                  .map((p) => `<option value="${p.id}" ${p.id === selectedPreset ? "selected" : ""}>${p.label}</option>`)
                  .join("")}
              </select>
              <input type="text" class="zcode-pull-reasoning-input" id="zcode-rl-custom" value="${customText}" placeholder="逗号分隔，如: none, low, medium, high, xhigh" style="display:${selectedPreset === "custom" ? "block" : "none"}" />
            </div>
            <div class="zcode-pull-level-chips" id="zcode-rl-preview"></div>
            <details style="margin-top:2px">
              <summary style="cursor:pointer;color:var(--zpull-fg-muted)">高级：自定义推理参数映射 CEL 表达式（留空则自动继承 ZCode 协议映射）</summary>
              <textarea class="zcode-pull-reasoning-textarea" id="zcode-rl-map" placeholder='留空自动匹配 Chat Completions / Responses / Anthropic 协议。示例：\n{\n  "reasoning": {\n    "effort": reasoningLevel == "disabled" ? "none" : reasoningLevel\n  }\n}' style="margin-top:6px"></textarea>
            </details>
          </div>
          <div class="zcode-pull-toolbar">
            <span style="font-size:12px;color:var(--zpull-fg-muted)">选择要应用分级的模型（共 ${modelIds.length} 个）：</span>
            <div class="zcode-pull-btn-group">
              <button class="zcode-pull-mini-btn" id="zcode-rl-all">全选</button>
              <button class="zcode-pull-mini-btn" id="zcode-rl-default-only">仅原生默认</button>
              <button class="zcode-pull-mini-btn" id="zcode-rl-none">清空</button>
            </div>
          </div>
          <div class="zcode-pull-list" id="zcode-rl-list">
            ${modelIds
              .map((id) => {
                const cur = getEffectiveModelReasoningLevels(cfg, rule.providerId, id);
                const badgeText = cur ? cur.join(" · ") : "原生默认";
                return `
                  <div class="zcode-pull-item" data-id="${id}">
                    <input type="checkbox" checked data-id="${id}" />
                    <span class="zcode-pull-item-name">${id}</span>
                    <span class="zcode-pull-badge ${cur ? "zcode-pull-badge-new" : "zcode-pull-badge-exists"}">${badgeText}</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
        <div class="zcode-pull-footer">
          <div class="zcode-pull-count-info">已选择 <strong id="zcode-rl-count">${modelIds.length}</strong> 个模型</div>
          <div class="zcode-pull-footer-btns">
            <button class="zcode-pull-btn-cancel" id="zcode-rl-cancel">取消</button>
            <button class="zcode-pull-btn-submit" id="zcode-rl-save">应用推理分级</button>
          </div>
        </div>
      </div>
    `;

    const presetSel = overlay.querySelector("#zcode-rl-preset");
    const customInp = overlay.querySelector("#zcode-rl-custom");
    const previewEl = overlay.querySelector("#zcode-rl-preview");
    const mapInp = overlay.querySelector("#zcode-rl-map");
    const listEl = overlay.querySelector("#zcode-rl-list");
    const countEl = overlay.querySelector("#zcode-rl-count");
    const saveBtn = overlay.querySelector("#zcode-rl-save");

    function renderPreview() {
      const levels = resolveReasoningLevels(selectedPreset, customText);
      if (!levels) {
        previewEl.innerHTML = `<span style="color:#ef4444">⚠️ 请输入合法的逗号分隔等级（如 none, low, medium, high, xhigh）</span>`;
        saveBtn.disabled = true;
        return;
      }
      saveBtn.disabled = selectedSet.size === 0;
      previewEl.innerHTML =
        `<span style="color:var(--zpull-fg-muted)">生效档位：</span>` +
        levels.map((lv) => `<span class="zcode-pull-level-chip">${lv}</span>`).join("<span>→</span>");
    }

    function syncCheckboxes() {
      listEl.querySelectorAll(".zcode-pull-item").forEach((it) => {
        const id = it.getAttribute("data-id");
        const cb = it.querySelector("input[type='checkbox']");
        if (cb) cb.checked = selectedSet.has(id);
      });
      if (countEl) countEl.textContent = String(selectedSet.size);
      saveBtn.disabled = selectedSet.size === 0 || !resolveReasoningLevels(selectedPreset, customText);
    }

    renderPreview();
    presetSel?.addEventListener("change", () => {
      selectedPreset = presetSel.value;
      if (customInp) customInp.style.display = selectedPreset === "custom" ? "block" : "none";
      saveReasoningPref({ presetId: selectedPreset, customText });
      renderPreview();
    });
    customInp?.addEventListener("input", () => {
      customText = customInp.value;
      saveReasoningPref({ presetId: selectedPreset, customText });
      renderPreview();
    });

    listEl?.addEventListener("click", (e) => {
      const item = e.target.closest(".zcode-pull-item");
      if (!item) return;
      const id = item.getAttribute("data-id");
      if (selectedSet.has(id)) selectedSet.delete(id);
      else selectedSet.add(id);
      syncCheckboxes();
    });

    overlay.querySelector("#zcode-rl-all")?.addEventListener("click", () => {
      modelIds.forEach((id) => selectedSet.add(id));
      syncCheckboxes();
    });
    overlay.querySelector("#zcode-rl-default-only")?.addEventListener("click", () => {
      selectedSet.clear();
      modelIds.forEach((id) => {
        if (!getEffectiveModelReasoningLevels(cfg, rule.providerId, id)) selectedSet.add(id);
      });
      syncCheckboxes();
    });
    overlay.querySelector("#zcode-rl-none")?.addEventListener("click", () => {
      selectedSet.clear();
      syncCheckboxes();
    });

    const close = () => overlay.remove();
    overlay.querySelector("#zcode-rl-close")?.addEventListener("click", close);
    overlay.querySelector("#zcode-rl-cancel")?.addEventListener("click", close);
    saveBtn?.addEventListener("click", async () => {
      const levels = resolveReasoningLevels(selectedPreset, customText);
      if (!levels || selectedSet.size === 0) return;
      saveBtn.disabled = true;
      saveBtn.textContent = "⏳ 保存中...";
      try {
        const freshCfg = (await readZCodeConfig()) || cfg;
        const freshRule = resolveProviderRule(freshCfg, baseUrl, apiKey, getCurrentProviderName()) || rule;
        const cnt = applyReasoningLevelsToConfig(
          freshCfg,
          freshRule.providerId,
          Array.from(selectedSet),
          levels,
          mapInp?.value || ""
        );
        const ok = await writeZCodeConfig(freshCfg);
        if (!ok) throw new Error("写入 provider_config.json 失败");
        showToast(`🧠 已为 ${cnt} 个模型配置 ${levels.length} 档推理等级（${levels.join(" / ")}）`);
        close();
        setTimeout(() => triggerZCodeUIRefresh(), 120);
      } catch (err) {
        showToast(`❌ 保存失败: ${err.message}`);
        saveBtn.disabled = false;
        saveBtn.textContent = "应用推理分级";
      }
    });

    document.body.appendChild(overlay);
  }

  // 尺寸与圆角向官方「添加模型」按钮对齐，各版本都能自动贴合
  function syncButtonMetrics(pullBtn, addModelBtn) {
    try {
      const cs = getComputedStyle(addModelBtn);
      pullBtn.style.height = cs.height;
      pullBtn.style.padding = cs.padding;
      pullBtn.style.borderRadius = cs.borderRadius;
      pullBtn.style.fontSize = cs.fontSize;
      pullBtn.style.fontWeight = cs.fontWeight;
    } catch (e) {
      /* 忽略：样式同步失败时退回 CSS 默认值 */
    }
  }

  // 注入与官方「添加模型」并排的「自动拉取模型」与「推理分级」按钮
  function checkAndInject() {
    if (!document.querySelector('[data-active-section]') && !document.querySelector('input[type="password"]')) return;
    let addModelBtn = document.querySelector('[data-testid="Goe"]');
    if (!addModelBtn) {
      const btns = Array.from(document.querySelectorAll("button"));
      addModelBtn = btns.find(
        (b) =>
          b.textContent.includes("添加模型") &&
          b.getAttribute("id") !== "zcode-auto-pull-models-btn" &&
          b.getAttribute("id") !== "zcode-reasoning-config-btn"
      );
    }

    if (!addModelBtn) return;

    const parent = addModelBtn.parentElement;
    if (!parent) return;

    // 官方该行是 space-between，按钮会被顶到两端；用自动外边距把按钮收拢到右侧
    parent.style.display = "flex";
    parent.style.alignItems = "center";
    parent.style.gap = "8px";
    parent.style.flexWrap = "wrap";
    addModelBtn.style.marginLeft = "auto";

    let pullBtn = parent.querySelector("#zcode-auto-pull-models-btn");
    if (pullBtn) {
      syncButtonMetrics(pullBtn, addModelBtn);
    } else {
      pullBtn = document.createElement("button");
      pullBtn.id = "zcode-auto-pull-models-btn";
      pullBtn.type = "button";
      pullBtn.setAttribute("title", "根据当前 Base URL 和 API Key 自动拉取所有可用模型");
      syncButtonMetrics(pullBtn, addModelBtn);

      pullBtn.innerHTML = `
        <svg class="zcode-pull-bolt-icon" viewBox="0 0 24 24">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
        </svg>
        <span>自动拉取模型</span>
      `;

      pullBtn.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const { baseUrl, apiKey } = getFormCredentials();
        console.log("[ZCode-Model-Puller] 点击拉取，凭据:", { baseUrl, hasKey: !!apiKey });

        if (!baseUrl) {
          showToast("⚠️ 请先在上方填写 Base URL");
          return;
        }

        pullBtn.classList.add("loading");
        pullBtn.innerHTML = `
          <svg class="zcode-spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px;">
            <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
            <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"></path>
          </svg>
          <span>正在拉取模型...</span>
        `;

        try {
          let result = null;
          const api = getZCodeApi();
          if (api?.fetchModelsFromUrl) {
            result = await api.fetchModelsFromUrl(baseUrl, apiKey);
          } else {
            try {
              const cleanUrl = baseUrl.replace(/\/+$/, "");
              const candidates = [
                cleanUrl.endsWith("/v1") ? `${cleanUrl}/models` : `${cleanUrl}/v1/models`,
                `${cleanUrl}/models`,
              ];
              if (cleanUrl.endsWith("/api")) candidates.unshift(`${cleanUrl}/v1/models`);

              for (const u of candidates) {
                try {
                  const headers = { Accept: "application/json" };
                  if (apiKey) {
                    headers["Authorization"] = `Bearer ${apiKey}`;
                    headers["x-api-key"] = apiKey;
                  }
                  const res = await fetch(u, { headers });
                  if (res.ok) {
                    const data = await res.json();
                    const list = (data.data || data.models || data).map((m) =>
                      typeof m === "string" ? m : m.id || m.name
                    );
                    result = { success: true, models: list.filter(Boolean), modelMeta: {} };
                    break;
                  }
                } catch (e) {}
              }
            } catch (fetchErr) {
              result = { success: false, error: fetchErr.message };
            }
          }

          if (result?.success && result.models?.length > 0) {
            await openModelSelectModal(result.models, baseUrl, apiKey, result.modelMeta || {});
          } else {
            showToast(`❌ 拉取失败: ${result?.error || "未获取到模型，请检查地址和 Key"}`);
          }
        } catch (err) {
          showToast(`❌ 请求异常: ${err.message}`);
        } finally {
          pullBtn.classList.remove("loading");
          pullBtn.innerHTML = `
            <svg class="zcode-pull-bolt-icon" viewBox="0 0 24 24">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            <span>自动拉取模型</span>
          `;
        }
      };

      addModelBtn.after(pullBtn);
    }

    let reasonBtn = parent.querySelector("#zcode-reasoning-config-btn");
    if (reasonBtn) {
      syncButtonMetrics(reasonBtn, addModelBtn);
    } else {
      reasonBtn = document.createElement("button");
      reasonBtn.id = "zcode-reasoning-config-btn";
      reasonBtn.type = "button";
      reasonBtn.setAttribute("title", "批量配置当前供应商模型的推理等级（如 none / low / medium / high / xhigh）");
      syncButtonMetrics(reasonBtn, addModelBtn);
      reasonBtn.innerHTML = `<span>🧠 推理分级</span>`;
      reasonBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const { baseUrl, apiKey } = getFormCredentials();
        openReasoningConfigModal(baseUrl, apiKey);
      };
      pullBtn.after(reasonBtn);
    }
  }

  if (window.__ZPULL_TEST_MODE__) {
    window.__ZPULL_TEST_API__ = {
      REASONING_PRESETS,
      parseReasoningLevels,
      resolveReasoningLevels,
      sanitizeNewModelTemplate,
      getEffectiveModelReasoningLevels,
      applyReasoningLevelsToConfig,
    };
    return;
  }

  let zpullTimer = null;
  const observer = new MutationObserver(() => {
    if (zpullTimer) return;
    zpullTimer = setTimeout(() => {
      zpullTimer = null;
      checkAndInject();
    }, 250);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  checkAndInject();
})();
