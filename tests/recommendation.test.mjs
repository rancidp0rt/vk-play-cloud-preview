import test from 'node:test';
import assert from 'node:assert/strict';
import { games, launchMethods, scenarios, tariffContexts, tariffs } from '../src/config.mjs';
import { getRecommendation, modeLabel } from '../src/recommendation.mjs';

test('A: Full HD 60 from the cheapest confirmed tariff', () => {
  const result = getRecommendation(scenarios.A);
  assert.equal(result.status, 'good');
  assert.equal(modeLabel(result.mode), 'Full HD, 60 FPS');
  assert.equal(result.plan, 'hourly');
});

test('B: Full HD 30 with HD 30 as an alternative', () => {
  const result = getRecommendation(scenarios.B);
  assert.equal(result.status, 'limited');
  assert.equal(modeLabel(result.mode), 'Full HD, 30 FPS');
  assert.equal(modeLabel(result.fallback), 'HD, 30 FPS');
});

test('C: no comfortable mode, even with fast but unstable bandwidth', () => {
  for (const speed of [7, 86]) {
    const result = getRecommendation({ ...scenarios.C, mbps: speed });
    assert.equal(result.status, 'unstable');
    assert.equal(result.mode, undefined);
    assert.equal(result.plan, undefined);
  }
});

test('D: deterministic diagnostic error', () => {
  assert.deepEqual(getRecommendation(scenarios.D), { status: 'error' });
});

test('launch method limits resolution independently of network and device', () => {
  const network = { ...scenarios.A, device: { maxHeight: 2160, maxFps: 120 } };
  assert.equal(modeLabel(getRecommendation(network).mode), 'Full HD, 120 FPS');
  assert.equal(modeLabel(getRecommendation(network, { launch: launchMethods.allLaunchers }).mode), '2K, 120 FPS');
  assert.equal(modeLabel(getRecommendation(network, { launch: launchMethods.steam }).mode), '4K, 120 FPS');
});

test('device caps the stream even with fast, stable network', () => {
  const network = { ...scenarios.A, device: { maxHeight: 720, maxFps: 30 } };
  assert.equal(modeLabel(getRecommendation(network).mode), 'HD, 30 FPS');
});

test('E: device limits quality to HD 30 with a stable network', () => {
  const result = getRecommendation(scenarios.E);
  assert.equal(result.status, 'device');
  assert.equal(result.title, 'Возможности устройства ограничены');
  assert.equal(modeLabel(result.mode), 'HD, 30 FPS');
  assert.equal(result.reason, 'Интернет-соединение подходит для более высокого качества, но возможности устройства ограничивают режим трансляции.');
  assert.equal(getRecommendation({ ...scenarios.E, mbps: 7 }).status, 'unstable');
});

test('a confirmed plan caps stream quality and cannot be used for an unsupported launcher', () => {
  const network = { ...scenarios.A, device: { maxHeight: 2160, maxFps: 120 } };
  const game = { ...games.dota, confirmedTariffs: ['light'] };
  const options = { game, context: 'general' };
  const result = getRecommendation(network, options);
  assert.equal(result.plan, 'light');
  assert.equal(modeLabel(result.mode), 'Full HD, 60 FPS');
  assert.equal(getRecommendation(network, { ...options, launch: launchMethods.steam }).status, 'unavailable');
});

test('tariff contexts preserve observed sets and confirmed package prices', () => {
  assert.deepEqual(tariffContexts.launch, ['hourly', 'comfort', 'premium']);
  assert.deepEqual(tariffContexts.general, ['hourly', 'light', 'comfort', 'premium']);
  assert.equal(getRecommendation(scenarios.A, { context: 'general' }).plan, 'hourly');
  assert.equal(tariffs.hourly.price, 80);
});
