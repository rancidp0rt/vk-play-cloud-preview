import test from 'node:test';
import assert from 'node:assert/strict';
import { scenarios } from '../src/config.mjs';
import { getRecommendation, modeLabel } from '../src/recommendation.mjs';
import { dialogContent, tariffScreen } from '../src/views.mjs';

for (const id of ['B', 'E']) {
  test(`После ${id} видны измерения, причина и независимый предел запуска`, () => {
    const network = scenarios[id];
    const result = getRecommendation(network);
    const markup = dialogContent('result', result);
    assert.ok(markup.includes('>' + modeLabel(result.mode) + '</h2>'));
    for (const value of [`${network.mbps} Мбит/с`, `${network.ping} мс`, `${new Intl.NumberFormat('ru-RU').format(network.loss)}%`]) {
      assert.ok(markup.includes(value), value);
    }
    if (id === 'B') {
      assert.match(markup, /Альтернатива — HD, 30 FPS/);
      assert.match(markup, /Почему недоступен Full HD, 60 FPS/);
      for (const reason of ['Высокий пинг', 'Высокий джиттер', 'Потери пакетов']) assert.ok(markup.includes(reason));
    } else {
      assert.match(markup, /Смена тарифа этот предел не повысит/);
    }
    const launch = tariffScreen('launch', result);
    assert.match(launch, /При запуске из карточки Dota 2 максимальное разрешение — Full HD/);
    assert.ok(launch.includes(network.explanation));
    assert.match(launch, /до 4K, 120 FPS при подходящем способе запуска/);
  });
}
