import test from 'node:test';
import assert from 'node:assert/strict';
import { hourlyPackages, defaultHourlyPackageIndex } from '../src/config.mjs';
import { tariffScreen, dialogContent } from '../src/views.mjs';

const expected = [
  [1, 80, 80, 0], [3, 240, 229, 5], [5, 400, 359, 10],
  [8, 640, 559, 13], [10, 800, 669, 16], [20, 1600, 1279, 20],
  [30, 2400, 1799, 25], [50, 4000, 2799, 30], [100, 8000, 5199, 35],
];
const rubles = value => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;

test('all nine configurations match the observed package prices', () => {
  assert.deepEqual(hourlyPackages.map(({ hours, basePrice, displayPrice, discount }) =>
    [hours, basePrice, displayPrice, discount]), expected);
  assert.equal(hourlyPackages[defaultHourlyPackageIndex].hours, 5);
});

test('each package renders the same price in both tariff contexts and the purchase dialog', () => {
  for (const [index, [hours, base, price, discount]] of expected.entries()) {
    for (const context of ['launch', 'general']) {
      const card = tariffScreen(context, undefined, false, index);
      assert.ok(card.includes(`<strong>${rubles(price)}</strong>`));
      assert.ok(card.includes(`aria-valuetext="${hours} час`));
      assert.ok(card.includes(`>Купить ${hours} час`));
      assert.equal(card.includes('<del '), discount > 0);
      assert.equal(card.includes('id="hourly-terms" hidden'), discount === 0);
      if (discount) assert.ok(card.includes(`−${discount}%`) && card.includes(rubles(base)));
    }
    const dialog = dialogContent('purchase', undefined, undefined, 'hourly', false, index);
    assert.ok(dialog.includes(`<strong>${hours} час`));
    assert.ok(dialog.includes(`<strong>${rubles(price)}</strong>`));
    assert.ok(dialog.includes('Оплата не производится.'));
    assert.equal(dialog.includes('с автопродлением'), discount > 0);
    if (discount) assert.ok(dialog.includes(`Скидка ${discount}%`) && dialog.includes(rubles(base)));
  }
});
