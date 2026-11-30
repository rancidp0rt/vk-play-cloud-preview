import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarios } from '../src/config.mjs';
import { compareDiagnostics, getRecommendation } from '../src/recommendation.mjs';
import { dialogContent, qualityDetails, tariffScreen } from '../src/views.mjs';

test('quality picker lists four inspectable modes and explains the selected blockers', () => {
  const result = getRecommendation(scenarios.B);
  const html = dialogContent('result', result);
  assert.match(html, /value="1080-30" checked/);
  assert.equal((html.match(/type="radio"/g) ?? []).length, 4);
  assert.doesNotMatch(html, /2K|4K/);
  const details = qualityDetails(result, '1080-120');
  assert.match(details, /Недоступен при текущих условиях/);
  assert.match(details, /Измерено 19 Мбит\/с, требуется от 25 Мбит\/с/);
  assert.match(details, /Предел устройства — Full HD, 60 FPS/);
  assert.match(details, /Почасовой, Комфорт, Премиум/);
  assert.equal(qualityDetails(result, '2160-120'), '');
});

test('advice is specific, deduplicated and paired with a demo retry', () => {
  const render = id => dialogContent('result', getRecommendation(scenarios[id]), undefined, undefined, undefined, undefined, id);
  assert.doesNotMatch(render('A'), /Что можно попробовать/);
  const c = render('C');
  assert.doesNotMatch(c, /Попробуйте режим с меньшим разрешением/);
  const adviceActions = id => getRecommendation(scenarios[id]).recommendations.flatMap(issue => issue.actions);
  assert.ok(!adviceActions('C').includes('Попробуйте режим с меньшим разрешением.'));
  assert.ok(adviceActions('B').includes('Попробуйте режим с меньшим разрешением.'));
  assert.match(render('G'), /<h2[^>]*>Джиттер 35 мс<\/h2>/);
  assert.equal((c.match(/Попробуйте подключиться по кабелю/g) ?? []).length, 1);
  assert.match(c, /Потери пакетов[\s\S]*Высокий пинг[\s\S]*Высокий джиттер/);
  assert.equal((c.match(/<option value="[A-I]"/g) ?? []).length, 9);
  assert.match(c, /value="C" selected/);
  assert.match(c, /data-action="retry"/);
  assert.match(render('E'), /Смена тарифа этот предел не повысит/);
});

test('comparison shows values and signed differences with correct direction and unknowns', () => {
  const previous = getRecommendation(scenarios.F);
  const render = id => {
    const current = getRecommendation(scenarios[id]);
    return dialogContent('result', { ...current, comparison: {
      ...compareDiagnostics(previous, current), previousNetwork: previous.network,
    } });
  };
  assert.match(render('A'), /145 мс<\/td><td>24 мс<\/td><td>-121 мс<small>Лучше/);
  assert.match(render('A'), /100 Мбит\/с<\/td><td>86 Мбит\/с<\/td><td>-14 Мбит\/с<small>Хуже/);
  assert.match(render('A'), /Изменения разнонаправленные/);
  assert.match(render('I'), /145 мс<\/td><td>Нет данных<\/td><td>—<\/td>/);
});

test('tariffs distinguish compatibility, entry price and lack of a recommended mode', () => {
  const a = getRecommendation(scenarios.A);
  assert.match(tariffScreen('launch', a), /Режим Full HD, 60 FPS технически поддерживают/);
  assert.match(tariffScreen('launch', a), /Минимальная стоимость входа · 80 ₽ за 1 час/);
  const general = tariffScreen('general', a);
  assert.equal((general.match(/Поддерживает рекомендуемый режим/g) ?? []).length, 3);
  assert.match(general, /Совместимость с этим режимом и запуском Dota 2 не подтверждена/);
  assert.doesNotMatch(tariffScreen('launch', getRecommendation(scenarios.F)), /Минимальная стоимость входа|Поддерживает рекомендуемый режим/);
});

test('tariffs keep the inspected mode separate from the recommendation in either context', () => {
  const result = { ...getRecommendation(scenarios.A), inspectedModeKey: '1080-120' };
  for (const context of ['launch', 'general']) {
    const markup = tariffScreen(context, result);
    assert.match(markup, /Для Dota 2 рекомендовано: Full HD, 60 FPS/);
    assert.match(markup, /Вы изучали: Full HD, 120 FPS — недоступно при текущих условиях/);
    assert.match(markup, /Технически поддерживают режим: Почасовой, Комфорт, Премиум/);
    assert.match(markup, /Предел устройства — Full HD, 60 FPS/);
  }
  assert.match(dialogContent('result', result), /value="1080-120" checked/);
  assert.doesNotMatch(tariffScreen('launch', { ...result, inspectedModeKey: '1080-60' }), /Изученный режим ·/);
});

test('comparison leads with mode outcome without claiming a gain from missing measurements', () => {
  const render = (before, after) => {
    const previous = getRecommendation(scenarios[before]);
    const current = getRecommendation(scenarios[after]);
    return dialogContent('result', { ...current, comparison: {
      ...compareDiagnostics(previous, current), previousNetwork: previous.network,
    } });
  };
  assert.match(render('F', 'A'), /Стал доступен режим Full HD, 60 FPS<\/h3>\s*<p role="status">Изменения разнонаправленные/);
  assert.match(render('A', 'F'), /Режим Full HD, 60 FPS больше не рекомендован/);
  assert.match(render('B', 'A'), /Рекомендуемое качество выше · Full HD, 60 FPS/);
  assert.match(render('A', 'B'), /Рекомендуемое качество ниже · Full HD, 30 FPS/);
  assert.match(render('A', 'A'), /Рекомендация сохранилась · Full HD, 60 FPS/);
  assert.match(render('F', 'G'), /Подходящий режим по-прежнему не определён/);
  assert.doesNotMatch(render('I', 'A'), /Стал доступен/);
  assert.match(render('I', 'A'), /Текущая рекомендация — Full HD, 60 FPS/);
});

test('retry summary surfaces the limiting measurement before the detailed table', () => {
  const previous = getRecommendation(scenarios.F);
  const result = getRecommendation(scenarios.A);
  result.comparison = { ...compareDiagnostics(previous, result), previousNetwork: previous.network };
  const brief = dialogContent('result', result).split('<details')[0];
  assert.match(brief, /Стал доступен режим Full HD, 60 FPS/);
  assert.match(brief, /Пинг: 145 → 24 мс/);
});

test('a failed attempt links to an existing result only', () => {
  assert.doesNotMatch(dialogContent('error'), /data-action="saved-result"/);
  assert.match(dialogContent('error', getRecommendation(scenarios.E)), /data-action="saved-result"/);
});
