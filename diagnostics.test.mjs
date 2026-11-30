import test from 'node:test';
import assert from 'node:assert/strict';
import { games, launchMethods, scenarios } from '../src/config.mjs';
import { compareDiagnostics, getRecommendation } from '../src/recommendation.mjs';
import { demoControls, dialogContent, tariffScreen } from '../src/views.mjs';

test('F–H isolate network causes even with 100 Mbps', () => {
  for (const [id, cause] of [['F', 'ping'], ['G', 'jitter'], ['H', 'loss']]) {
    const result = getRecommendation(scenarios[id]);
    assert.equal(result.status, 'unstable');
    assert.equal(result.mode, undefined);
    assert.deepEqual(result.assessments.at(-1).reasons, [cause]);
    assert.equal(result.recommendations.find(item => item.id === cause).nextAction, 'retry');
    assert.match(demoControls(id), new RegExp(`value="${id}" selected`));
  }
});

test('I keeps missing measurements explicit in the model and UI', () => {
  const result = getRecommendation(scenarios.I);
  assert.equal(result.status, 'offline');
  assert.equal(result.mode, undefined);
  assert.ok(result.assessments.every(item => !item.checks.network && item.reasons.includes('connection')));
  const markup = dialogContent('result', result);
  assert.match(markup, /Нет соединения/);
  assert.match(markup, /Получить измерения не удалось/);
  assert.doesNotMatch(markup, /main-metrics|quality-mode|stream-preview/);
  assert.doesNotMatch(markup, /null|>0%/);
  assert.match(markup, /Повторить проверку/);
});

test('per-mode assessment keeps simultaneous independent blockers', () => {
  const network = { ...scenarios.C, device: scenarios.E.device };
  const result = getRecommendation(network, { game: { ...games.dota, confirmedTariffs: ['light'] }, context: 'general' });
  assert.deepEqual(result.assessments[0].checks, { network: false, device: false, launch: false, tariff: false });
  assert.deepEqual(result.assessments[0].reasons, ['mbps', 'ping', 'jitter', 'loss', 'device', 'launch', 'tariff']);
  const light = getRecommendation(scenarios.A, { context: 'general', game: { ...games.dota, confirmedTariffs: ['light'] }, launch: launchMethods.game });
  assert.deepEqual(light.assessments.find(item => item.recommended).compatibleTariffs, ['light']);
});

test('each core mode uses its configured bandwidth floor', () => {
  for (const [height, fps, mbps] of [[720, 30, 10], [1080, 30, 15], [1080, 60, 20], [1080, 120, 25]]) {
    const assess = speed => getRecommendation({ ...scenarios.A, mbps: speed, device: { maxHeight: 1080, maxFps: 120 } })
      .assessments.find(item => item.mode.height === height && item.mode.fps === fps);
    assert.equal(assess(mbps).recommended, true);
    assert.equal(assess(mbps - 1).checks.network, false);
    assert.ok(assess(mbps - 1).reasons.includes('mbps'));
  }
});

test('diagnostic comparison tracks direction, mode, and missing values', () => {
  const a = getRecommendation(scenarios.A);
  const b = getRecommendation(scenarios.B);
  const f = getRecommendation(scenarios.F);
  const i = getRecommendation(scenarios.I);
  assert.equal(compareDiagnostics(b, a).trend, 'improved');
  assert.equal(compareDiagnostics(a, b).trend, 'worsened');
  assert.equal(compareDiagnostics(a, a).trend, 'unchanged');
  const mixed = compareDiagnostics(a, f);
  assert.equal(mixed.trend, 'mixed');
  assert.deepEqual(mixed.metrics, { mbps: 14, ping: 121, jitter: 0, loss: 0 });
  assert.equal(mixed.mode.change, -1);
  assert.deepEqual(compareDiagnostics(a, i), {
    metrics: { mbps: null, ping: null, jitter: null, loss: null },
    mode: { before: a.mode, after: null, change: null },
    trend: 'unavailable',
  });
});

test('failed retry shows the previous result as history', () => {
  const a = getRecommendation(scenarios.A);
  assert.match(dialogContent('error', a), /Последний завершённый результат сохранён/);
  assert.match(tariffScreen('launch', a, 'error'), /Новая проверка завершилась ошибкой. Показан предыдущий результат/);
  assert.match(tariffScreen('launch', a, 'cancelled'), /Новая проверка отменена. Показан предыдущий результат/);
});
