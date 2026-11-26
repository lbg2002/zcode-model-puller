'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'zcode-model-puller.js'), 'utf8');
const plain = (v) => (v === null || v === undefined ? v : JSON.parse(JSON.stringify(v)));

function fixture() {
  const storage = new Map();
  const noopEl = {
    id: '',
    textContent: '',
    style: {},
    setAttribute() {},
    appendChild() {},
  };
  const ctx = {
    window: { __ZPULL_TEST_MODE__: true },
    document: {
      createElement: () => ({ ...noopEl }),
      head: { appendChild() {} },
      body: { appendChild() {} },
    },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
    console,
  };
  vm.runInNewContext(SOURCE, ctx, { filename: 'zcode-model-puller.js' });
  assert.ok(ctx.window.__ZPULL_TEST_API__);
  return ctx.window.__ZPULL_TEST_API__;
}

test('parses and normalizes ChatGPT-style reasoning level presets', () => {
  const api = fixture();
  assert.deepEqual(plain(api.parseReasoningLevels('none, low, medium, high, xhigh')), ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.deepEqual(plain(api.parseReasoningLevels('Low, Medium, low, HIGH')), ['low', 'medium', 'high']);
  assert.equal(api.parseReasoningLevels(' , , '), null);
  assert.equal(api.parseReasoningLevels('invalid@token'), null);
  assert.deepEqual(plain(api.resolveReasoningLevels('chatgpt-5', '')), ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.deepEqual(plain(api.resolveReasoningLevels('standard-3', '')), ['low', 'medium', 'high']);
  assert.equal(api.resolveReasoningLevels('keep-native', ''), null);
});

test('sanitizeNewModelTemplate strips inherited enabled: false and preserves defaults', () => {
  const api = fixture();
  const cleaned = plain(api.sanitizeNewModelTemplate({
    enabled: false,
    limit: { context: 1000000, output: 128000 },
    modalities: { input: ['text', 'image'] },
  }));
  assert.equal('enabled' in cleaned, false);
  assert.deepEqual(cleaned.limit, { context: 1000000, output: 128000 });
  assert.deepEqual(cleaned.modalities, { input: ['text', 'image'] });
});

test('applyReasoningLevelsToConfig respects manualProviderModelRules disjointness and preserves existing rules', () => {
  const api = fixture();
  const cfg = {
    config: {
      modelConfigRules: {
        providerModelRules: [
          { providerId: 'p1', modelId: 'm-smart', config: { enabled: true, limit: { context: 100000 } } },
        ],
        manualProviderModelRules: [
          { providerId: 'p1', modelId: 'm-manual', config: { optionSpecs: { reasoningLevel: { values: ['disabled', 'enabled'] } } } },
        ],
      },
    },
  };

  const count = api.applyReasoningLevelsToConfig(
    cfg,
    'p1',
    ['m-smart', 'm-manual', 'm-new'],
    ['none', 'low', 'medium', 'high', 'xhigh'],
    ''
  );
  assert.equal(count, 3);

  const mcr = plain(cfg.config.modelConfigRules);
  // m-smart lives in providerModelRules -> updated in place, NOT duplicated in manualProviderModelRules
  const smartRule = mcr.providerModelRules.find((r) => r.modelId === 'm-smart');
  assert.deepEqual(smartRule.config.optionSpecs.reasoningLevel.values, ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.equal(mcr.manualProviderModelRules.some((r) => r.modelId === 'm-smart'), false);

  // m-manual lives in manualProviderModelRules -> updated in place, NOT duplicated in providerModelRules
  const manualRule = mcr.manualProviderModelRules.find((r) => r.modelId === 'm-manual');
  assert.deepEqual(manualRule.config.optionSpecs.reasoningLevel.values, ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.equal(mcr.providerModelRules.some((r) => r.modelId === 'm-manual'), false);

  // m-new did not exist in either list -> created in providerModelRules without duplicate
  const newRule = mcr.providerModelRules.find((r) => r.modelId === 'm-new');
  assert.deepEqual(newRule.config.optionSpecs.reasoningLevel.values, ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.deepEqual(plain(api.getEffectiveModelReasoningLevels(cfg, 'p1', 'm-smart')), ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.deepEqual(plain(api.getEffectiveModelReasoningLevels(cfg, 'p1', 'm-manual')), ['none', 'low', 'medium', 'high', 'xhigh']);
});
