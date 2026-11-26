'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'zcode-token-stats.js'), 'utf8');

function makeNode(tag, attrs = {}) {
  const children = [];
  const listeners = {};
  const attrMap = new Map(Object.entries(attrs));
  const node = {
    tagName: String(tag).toUpperCase(),
    id: attrs.id || '',
    className: attrs.className || '',
    innerHTML: '',
    textContent: '',
    hidden: false,
    parentNode: null,
    children,
    style: {},
    setAttribute(k, v) {
      attrMap.set(k, String(v));
      if (k === 'id') this.id = String(v);
      if (k === 'class') this.className = String(v);
      if (k === 'hidden') this.hidden = true;
    },
    getAttribute(k) {
      return attrMap.has(k) ? attrMap.get(k) : null;
    },
    removeAttribute(k) {
      attrMap.delete(k);
      if (k === 'hidden') this.hidden = false;
    },
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    appendChild(child) {
      if (child.parentNode) {
        const idx = child.parentNode.children.indexOf(child);
        if (idx >= 0) child.parentNode.children.splice(idx, 1);
      }
      child.parentNode = this;
      children.push(child);
      return child;
    },
    insertBefore(child, ref) {
      if (child.parentNode) {
        const idx = child.parentNode.children.indexOf(child);
        if (idx >= 0) child.parentNode.children.splice(idx, 1);
      }
      child.parentNode = this;
      const refIdx = ref ? children.indexOf(ref) : -1;
      if (refIdx >= 0) children.splice(refIdx, 0, child);
      else children.push(child);
      return child;
    },
    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.children.indexOf(this);
      if (idx >= 0) this.parentNode.children.splice(idx, 1);
      this.parentNode = null;
    },
    querySelector(sel) {
      return this.querySelectorAll(sel)[0] || null;
    },
    querySelectorAll(sel) {
      const out = [];
      const walk = (el) => {
        for (const ch of el.children) {
          if (matches(ch, sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    },
  };
  return node;
}

function matches(el, sel) {
  if (sel.startsWith('#')) return el.id === sel.slice(1);
  if (sel.startsWith('.')) return (el.className || '').split(/\s+/).includes(sel.slice(1));
  if (sel === '[data-testid="v4-composer"]') return el.getAttribute('data-testid') === 'v4-composer';
  if (sel === '[data-testid="chat-context-usage-trigger"]') return el.getAttribute('data-testid') === 'chat-context-usage-trigger';
  if (sel === 'section[data-turn-id]') return el.tagName === 'SECTION' && el.getAttribute('data-turn-id') !== null;
  return false;
}

function fixture(store = {}) {
  const storage = new Map(Object.entries(store));
  const body = makeNode('body');
  const head = makeNode('head');
  const docEl = makeNode('html');
  docEl.appendChild(head);
  docEl.appendChild(body);
  const composer = makeNode('div', { 'data-testid': 'v4-composer' });
  const surface = makeNode('div', { className: 'chat-composer-input-surface' });
  composer.appendChild(surface);
  body.appendChild(composer);

  const doc = {
    documentElement: docEl,
    head,
    body,
    createElement: (tag) => makeNode(tag),
    getElementById: (id) => docEl.querySelector(`#${id}`),
    querySelector: (sel) => docEl.querySelector(sel),
    querySelectorAll: (sel) => docEl.querySelectorAll(sel),
    addEventListener: () => {},
  };

  const ctx = {
    window: { __ZPT_STATS_TEST_MODE__: true, innerWidth: 1280, innerHeight: 800 },
    document: doc,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };
  vm.runInNewContext(SOURCE, ctx, { filename: 'zcode-token-stats.js' });
  assert.ok(ctx.window.__ZPT_STATS_TEST_API__);
  return { api: ctx.window.__ZPT_STATS_TEST_API__, doc, body, composer, surface, storage };
}

test('formats tokens, speed, duration, context limits, and cache rate accurately', () => {
  const { api } = fixture();
  assert.equal(api.formatTokens(0), '0');
  assert.equal(api.formatTokens(842), '842');
  assert.equal(api.formatTokens(1250), '1.3K');
  assert.equal(api.formatTokens(22499), '22.5K');
  assert.equal(api.formatTokens(125400), '125K');
  assert.equal(api.formatTokens(1500000), '1.5M');

  assert.equal(api.formatSpeed(0), '— tok/s');
  assert.equal(api.formatSpeed(63.42), '63.4 tok/s');
  assert.equal(api.formatSpeed(125.7), '126 tok/s');

  assert.equal(api.computeCacheRate(19618, 19456), 99);
  assert.equal(api.computeCacheRate(500, 1500), 75);
  assert.equal(api.computeCacheRate(1000, 0), 0);

  assert.equal(api.formatDuration(450), '450ms');
  assert.equal(api.formatDuration(9171), '9.2s');
  assert.equal(api.formatDuration(125000), '2m 5s');

  assert.equal(api.estimateContextLimit('gemini-3-pro'), 1000000);
  assert.equal(api.estimateContextLimit('gpt-6.1-terra'), 272000);
  assert.equal(api.estimateContextLimit('deepseek-chat'), 128000);
});

test('mounts telemetry bar after composer surface, hides when empty, and renders metrics', () => {
  const { api, composer, surface } = fixture();
  const bar = api.ensureBarMounted();
  assert.ok(bar);
  assert.equal(bar.id, 'zpt-token-stats-bar');
  assert.equal(composer.children[0], surface);
  assert.equal(composer.children[1], bar);
  // Idempotent on repeated mount calls
  assert.equal(api.ensureBarMounted(), bar);
  assert.equal(composer.children.length, 2);

  api.setStatsForTest({
    success: true,
    turns: 0,
    steps: 0,
    totalTokens: 0,
    isRunning: false,
  });
  assert.equal(bar.hidden, true);

  api.setStatsForTest({
    success: true,
    turns: 2,
    steps: 5,
    inputTokens: 50000,
    outputTokens: 600,
    cacheReadTokens: 32500,
    totalTokens: 32300,
    cacheHitRate: 65,
    tokensPerSecond: 63.4,
    contextPercent: 12,
    isRunning: false,
  });
  assert.equal(bar.hidden, false);
  assert.match(bar.innerHTML, /2 轮 5 步 · 63\.4 tok\/s/);
  assert.match(bar.innerHTML, /32\.3K tok · 缓存命中/);
  assert.match(bar.innerHTML, />65%</);
  assert.match(bar.innerHTML, />12%</);

  api.setPrefs({ ...api.getPrefs(), showContextPct: false });
  assert.doesNotMatch(bar.innerHTML, />12%</);

  api.setPrefs({ ...api.getPrefs(), showComposerBar: false });
  assert.equal(composer.children.length, 1);
});

test('does not mount per-turn usage badges and cleans up any stale pills', () => {
  const { api, body } = fixture();
  const sec1 = makeNode('section', { 'data-turn-id': 'turn_a' });
  const stalePill = makeNode('div', { class: 'zpt-turn-usage-pill' });
  stalePill.textContent = 'old badge';
  sec1.appendChild(stalePill);
  body.appendChild(sec1);

  assert.equal(api.DEFAULT_PREFS.showTurnBadge, undefined);
  api.setStatsForTest({
    success: true,
    turns: 1,
    steps: 1,
    totalTokens: 22500,
    turnsBreakdown: [
      { turnIndex: 1, turnId: 'turn_a', totalTokens: 22500, inputTokens: 22344, cacheReadTokens: 0, cacheHitRate: 0, tokensPerSecond: 16.8, steps: 1 },
    ],
  });
  api.cleanupTurnBadges();
  assert.equal(sec1.querySelectorAll('.zpt-turn-usage-pill').length, 0);
});

test('main-process telemetry patch aggregates SQLite + rollout JSONL accurately', async () => {
  const { DatabaseSync } = require('node:sqlite');
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'zpt-stats-test-'));
  try {
    const dbDir = path.join(tmpHome, '.zcode', 'cli', 'db');
    const rolloutDir = path.join(tmpHome, '.zcode', 'cli', 'rollout');
    const v2Dir = path.join(tmpHome, '.zcode', 'v2');
    fs.mkdirSync(dbDir, { recursive: true });
    fs.mkdirSync(rolloutDir, { recursive: true });
    fs.mkdirSync(v2Dir, { recursive: true });

    const sid = 'sess_test_123';
    const db = new DatabaseSync(path.join(dbDir, 'db.sqlite'));
    db.exec(`
      CREATE TABLE message (id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, time_updated INTEGER, data TEXT, sequence INTEGER);
      CREATE TABLE part (id TEXT PRIMARY KEY, message_id TEXT, session_id TEXT, time_created INTEGER, time_updated INTEGER, data TEXT, sequence INTEGER);
    `);
    const insMsg = db.prepare('INSERT INTO message VALUES (?, ?, ?, ?, ?, ?)');
    const insPart = db.prepare('INSERT INTO part VALUES (?, ?, ?, ?, ?, ?, ?)');

    insMsg.run('m1', sid, 1000, 1000, JSON.stringify({
      role: 'user',
      semantics: { origin: 'real_user' },
      anchor: { turnId: 'turn_1' },
      modelSelection: { modelId: 'gpt-6.1-terra' },
    }), 1);
    insMsg.run('m2', sid, 1010, 5010, JSON.stringify({
      role: 'assistant',
      time: { created: 1010, completed: 5010 },
      finish: 'tool-calls',
      tokens: { input: 20000, output: 100, reasoning: 20, total: 20120, cache: { read: 18000, write: 0 } },
    }), 2);
    insPart.run('p1', 'm2', sid, 5000, 5000, JSON.stringify({
      type: 'step-finish',
      tokens: { input: 20000, output: 100, reasoning: 20, total: 20120, cache: { read: 18000, write: 0 } },
    }), 1);

    insMsg.run('m3', sid, 6000, 8000, JSON.stringify({
      role: 'assistant',
      time: { created: 6000, completed: 8000 },
      finish: 'stop',
      tokens: { input: 21000, output: 80, reasoning: 0, total: 21080, cache: { read: 20000, write: 0 } },
    }), 3);
    insPart.run('p2', 'm3', sid, 7990, 7990, JSON.stringify({
      type: 'step-finish',
      tokens: { input: 21000, output: 80, reasoning: 0, total: 21080, cache: { read: 20000, write: 0 } },
    }), 2);
    db.close();

    fs.writeFileSync(
      path.join(rolloutDir, `model-io-${sid}.jsonl`),
      [
        JSON.stringify({ durationMs: 2000, model: { modelId: 'gpt-6.1-terra' }, response: { usage: { inputTokens: 20000, outputTokens: 100, reasoningTokens: 20, cacheReadTokens: 18000, totalTokens: 20120 } } }),
        JSON.stringify({ durationMs: 2000, model: { modelId: 'gpt-6.1-terra' }, response: { usage: { inputTokens: 21000, outputTokens: 80, reasoningTokens: 0, cacheReadTokens: 20000, totalTokens: 21080 } } }),
      ].join('\n'),
      'utf8'
    );

    const patchCode = execFileSync('python3', [
      '-c',
      'import sys; sys.path.insert(0, sys.argv[1]); import inject_tool; print(inject_tool.build_main_stats_patch("ipc", "IPC"))',
      path.join(__dirname, '..'),
    ], { encoding: 'utf8' });

    const handlers = {};
    const listeners = {};
    const ipc = {
      on: (ch, fn) => { listeners[ch] = fn; },
      handle: (ch, fn) => { handlers[ch] = fn; },
    };
    const IPC = { SyncActiveTaskSession: 'sync-active', SaveMcpToUserDirectory: 'save-mcp' };
    const prevHome = process.env.HOME;
    process.env.HOME = tmpHome;
    try {
      const fn = new Function('ipc', 'IPC', `return (${patchCode} null);`);
      fn(ipc, IPC);
      const res = await handlers['zcode:puller:get-session-stats']({ sender: { id: 1, send: () => {} } }, { sessionId: sid });
      assert.equal(res.success, true);
      assert.equal(res.turns, 1);
      assert.equal(res.steps, 2);
      assert.equal(res.totalTokens, 41200);
      assert.equal(res.inputTokens, 41000);
      assert.equal(res.outputTokens, 180);
      assert.equal(res.reasoningTokens, 20);
      assert.equal(res.cacheReadTokens, 38000);
      assert.equal(res.cacheHitRate, 92.7);
      assert.equal(res.durationMs, 4000);
      assert.equal(res.tokensPerSecond, 50);
      assert.equal(res.lastStepTps, 40);
      assert.equal(res.modelId, 'gpt-6.1-terra');
      assert.equal(res.contextLimit, 272000);
      assert.equal(res.contextPercent, 8);
      assert.equal(res.isRunning, false);
      assert.equal(res.turnsBreakdown.length, 1);
      assert.equal(res.recentSteps.length, 2);
      assert.equal(res.speedMode, 'e2e');
    } finally {
      process.env.HOME = prevHome;
    }
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});

test('main-process telemetry computes DSH pure-decode speed from ttft.model.* logs and tool time', async () => {
  const { DatabaseSync } = require('node:sqlite');
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'zpt-ttft-test-'));
  try {
    const dbDir = path.join(tmpHome, '.zcode', 'cli', 'db');
    const rolloutDir = path.join(tmpHome, '.zcode', 'cli', 'rollout');
    const logDir = path.join(tmpHome, '.zcode', 'cli', 'log');
    fs.mkdirSync(dbDir, { recursive: true });
    fs.mkdirSync(rolloutDir, { recursive: true });
    fs.mkdirSync(logDir, { recursive: true });

    const sid = 'sess_ttft_999';
    const db = new DatabaseSync(path.join(dbDir, 'db.sqlite'));
    db.exec(`
      CREATE TABLE message (id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, time_updated INTEGER, data TEXT, sequence INTEGER);
      CREATE TABLE part (id TEXT PRIMARY KEY, message_id TEXT, session_id TEXT, time_created INTEGER, time_updated INTEGER, data TEXT, sequence INTEGER);
    `);
    const insMsg = db.prepare('INSERT INTO message VALUES (?, ?, ?, ?, ?, ?)');
    const insPart = db.prepare('INSERT INTO part VALUES (?, ?, ?, ?, ?, ?, ?)');

    insMsg.run('u1', sid, 1000, 1000, JSON.stringify({
      role: 'user',
      semantics: { origin: 'real_user' },
      anchor: { turnId: 'turn_1' },
      modelSelection: { modelId: 'gpt-6.1-terra' },
    }), 1);
    insMsg.run('a1', sid, 1010, 10010, JSON.stringify({
      role: 'assistant',
      time: { created: 1010, completed: 10010 },
      finish: 'stop',
      tokens: { input: 10000, output: 150, reasoning: 50, total: 10200, cache: { read: 8000, write: 0 } },
    }), 2);
    insPart.run('t1', 'a1', sid, 5000, 6200, JSON.stringify({
      type: 'tool',
      state: { time: { start: 5000, end: 6200 } },
    }), 1);
    insPart.run('s1', 'a1', sid, 10000, 10000, JSON.stringify({
      type: 'step-finish',
      tokens: { input: 10000, output: 150, reasoning: 50, total: 10200, cache: { read: 8000, write: 0 } },
    }), 2);
    db.close();

    fs.writeFileSync(
      path.join(rolloutDir, `model-io-${sid}.jsonl`),
      JSON.stringify({
        requestId: 'req_1',
        durationMs: 6000,
        model: { modelId: 'gpt-6.1-terra' },
        response: { usage: { inputTokens: 10000, outputTokens: 150, reasoningTokens: 50, cacheReadTokens: 8000, totalTokens: 10200 } },
      }) + '\n',
      'utf8'
    );

    fs.writeFileSync(
      path.join(logDir, 'zcode-2026-11-26.jsonl'),
      [
        JSON.stringify({ event: 'ttft.model.first_content', sessionId: sid, durationMs: 2000, context: { querySource: 'main_turn', requestId: 'req_1' } }),
        JSON.stringify({ event: 'ttft.model.completed', sessionId: sid, durationMs: 6000, context: { querySource: 'main_turn', requestId: 'req_1' } }),
      ].join('\n'),
      'utf8'
    );

    const patchCode = execFileSync('python3', [
      '-c',
      'import sys; sys.path.insert(0, sys.argv[1]); import inject_tool; print(inject_tool.build_main_stats_patch("ipc", "IPC"))',
      path.join(__dirname, '..'),
    ], { encoding: 'utf8' });

    const handlers = {};
    const ipc = { on: () => {}, handle: (ch, fn) => { handlers[ch] = fn; } };
    const IPC = { SyncActiveTaskSession: 'sync-active', SaveMcpToUserDirectory: 'save-mcp' };
    const prevHome = process.env.HOME;
    process.env.HOME = tmpHome;
    try {
      const fn = new Function('ipc', 'IPC', `return (${patchCode} null);`);
      fn(ipc, IPC);
      const res = await handlers['zcode:puller:get-session-stats']({ sender: { id: 1, send: () => {} } }, { sessionId: sid });
      assert.equal(res.success, true);
      assert.equal(res.speedMode, 'decode');
      assert.equal(res.avgTtftMs, 2000);
      assert.equal(res.llmMs, 6000);
      assert.equal(res.decodeMs, 4000);
      assert.equal(res.toolMs, 1200);
      // 200 generated tokens (150 + 50) over 4000ms pure decode = 50 tok/s
      assert.equal(res.tokensPerSecond, 50);

      // Re-reading with unchanged log file exercises TTFT file cache without changing metrics
      const cachedRes = await handlers['zcode:puller:get-session-stats']({ sender: { id: 1, send: () => {} } }, { sessionId: sid });
      assert.equal(cachedRes.tokensPerSecond, 50);
      assert.equal(cachedRes.avgTtftMs, 2000);
    } finally {
      process.env.HOME = prevHome;
    }
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});

test('main-process telemetry extracts nested cacheReadTokens fallback from rollout usage', async () => {
  const { DatabaseSync } = require('node:sqlite');
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'zpt-nested-cache-'));
  try {
    const dbDir = path.join(tmpHome, '.zcode', 'cli', 'db');
    const rolloutDir = path.join(tmpHome, '.zcode', 'cli', 'rollout');
    fs.mkdirSync(dbDir, { recursive: true });
    fs.mkdirSync(rolloutDir, { recursive: true });

    const sid = 'sess_nested_cache_1';
    const db = new DatabaseSync(path.join(dbDir, 'db.sqlite'));
    db.exec(`
      CREATE TABLE message (id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, time_updated INTEGER, data TEXT, sequence INTEGER);
      CREATE TABLE part (id TEXT PRIMARY KEY, message_id TEXT, session_id TEXT, time_created INTEGER, time_updated INTEGER, data TEXT, sequence INTEGER);
    `);
    db.prepare('INSERT INTO message VALUES (?, ?, ?, ?, ?, ?)').run(
      'u1', sid, 1000, 1000, JSON.stringify({ role: 'user', semantics: { origin: 'real_user' }, anchor: { turnId: 't1' } }), 1
    );
    db.prepare('INSERT INTO message VALUES (?, ?, ?, ?, ?, ?)').run(
      'a1', sid, 1100, 2100, JSON.stringify({
        role: 'assistant',
        time: { created: 1100, completed: 2100 },
        finish: 'stop',
        tokens: { input: 10000, output: 100, reasoning: 0, total: 10100, cache: { read: 0, write: 0 } },
      }), 2
    );
    db.prepare('INSERT INTO part VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      's1', 'a1', sid, 2100, 2100, JSON.stringify({
        type: 'step-finish',
        tokens: { input: 10000, output: 100, reasoning: 0, total: 10100, cache: { read: 0, write: 0 } },
      }), 1
    );
    db.close();

    fs.writeFileSync(
      path.join(rolloutDir, `model-io-${sid}.jsonl`),
      JSON.stringify({
        requestId: 'req_nc',
        durationMs: 1000,
        model: { modelId: 'gpt-6-luna' },
        response: { usage: { input_tokens: 10000, output_tokens: 100, input_tokens_details: { cached_tokens: 8500 } } },
      }) + '\n',
      'utf8'
    );

    const patchCode = execFileSync('python3', [
      '-c',
      'import sys; sys.path.insert(0, sys.argv[1]); import inject_tool; print(inject_tool.build_main_stats_patch("ipc", "IPC"))',
      path.join(__dirname, '..'),
    ], { encoding: 'utf8' });

    const handlers = {};
    const ipc = { on: () => {}, handle: (ch, fn) => { handlers[ch] = fn; } };
    const IPC = { SyncActiveTaskSession: 'sync-active', SaveMcpToUserDirectory: 'save-mcp' };
    const prevHome = process.env.HOME;
    process.env.HOME = tmpHome;
    try {
      new Function('ipc', 'IPC', `return (${patchCode} null);`)(ipc, IPC);
      const res = await handlers['zcode:puller:get-session-stats']({ sender: { id: 1, send: () => {} } }, { sessionId: sid });
      assert.equal(res.success, true);
      assert.equal(res.cacheReadTokens, 8500);
      assert.equal(res.cacheHitRate, 85);
    } finally {
      process.env.HOME = prevHome;
    }
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});
