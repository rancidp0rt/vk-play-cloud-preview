import { defaultHourlyPackageIndex, hourlyPackages, imageComparison, media, previewClips, resolutions, scenarios, diagnosticSteps, tariffContexts, tariffs } from './config.mjs?v=20261130-v15-preview';
import { getRecommendation, modeLabel, networkLimits } from './recommendation.mjs?v=20261130-v15-preview';

const glyphs = {
  cloud: '<path d="M6.5 18a4.5 4.5 0 1 1 .5-9 5.5 5.5 0 0 1 10.7 1.7A3.7 3.7 0 1 1 18 18Z"/>',
  game: '<path d="M7.5 7h9a4.5 4.5 0 0 1 4.4 3.6l1 5a2.6 2.6 0 0 1-4.5 2.2L15 15H9l-2.4 2.8a2.6 2.6 0 0 1-4.5-2.2l1-5A4.5 4.5 0 0 1 7.5 7Z"/><path d="M8 9.5v5M5.5 12h5m5.5 0h.01m3-1h.01"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>',
  signal: '<path d="M5 19v-3m4 3v-6m4 6v-9m4 9V7m4 12V4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5L19 8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-8z"/>',
  moon: '<path d="M20.7 13.3A9 9 0 0 1 10.7 3.3a9 9 0 1 0 10 10Z"/>',
  crown: '<path d="m3 7 4 4 5-6 5 6 4-4-2 11H5zm2 14h14"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-4 4 3 4-6 5 6"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8m-8 11a2 2 0 0 0 4 0"/>',
  bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
  bag: '<path d="M4 8h16l1 12H3zM8 9V6a4 4 0 0 1 8 0v3"/>',
  stream: '<circle cx="12" cy="12" r="2"/><path d="M8 7a7 7 0 0 0 0 10m8-10a7 7 0 0 1 0 10M5 4a11 11 0 0 0 0 16M19 4a11 11 0 0 1 0 16"/>',
  news: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 2h8"/>',
  download: '<path d="M12 3v11m-4-4 4 4 4-4M5 16v4h14v-4"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
};

const icon = (name, size = 20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
const button = (action, label, style = 'secondary') => `<button type="button" class="button ${style}" data-action="${action}">${label}</button>`;
const navLink = (action, label, symbol, current) => `<button type="button" class="nav-link" data-action="${action}" ${current ? 'aria-current="page"' : ''}>${icon(symbol)}${label}</button>`;
const number = new Intl.NumberFormat('ru-RU');
const inactive = (label, className, contents = label) => `<button type="button" class="${className}" disabled aria-label="${label} · Демо" title="Вне сценария прототипа">${contents}</button>`;

const sections = [
  ['Каталог игр', 'game'], ['Облачный гейминг', 'cloud'], ['Маркет', 'bag'],
  ['Стримы', 'stream'], ['Медиа', 'news'], ['Турниры', 'trophy'],
];

function sidebar(page) {
  return `<aside class="sidebar">
      <div class="wordmark"><span class="brand-icon">${icon('cloud', 22)}</span><span>VK Play<small>Облачный гейминг</small></span></div>
      <nav aria-label="Разделы прототипа">
        ${sections.map(([label, glyph]) => glyph === 'cloud'
          ? navLink('game', label, glyph, page !== 'general')
          : inactive(label, 'nav-link rail-context', `${icon(glyph)}${label}`)).join('')}
        <div class="rail-tariffs">${navLink('general', 'Тарифы', 'card', page === 'general')}</div>
      </nav>
      ${inactive('Пополнить Steam', 'button steam-button')}
      <div class="launcher"><span class="launcher-icon">${icon('download', 27)}</span><span>Лаунчер для Windows</span>${inactive('Скачать', 'button secondary', `${icon('download', 15)}Скачать`)}</div>
      <div class="sidebar-note">${icon('info', 16)}<span>Неофициальный продуктовый прототип.<br>Демонстрационные данные</span></div>
    </aside>`;
}

function header(page) {
  const location = { game: 'Dota 2', launch: 'Запуск Dota 2', general: 'Тарифы' }[page];
  return `<header class="topbar"><div class="topbar-inner">
    <form role="search" class="search-form">${icon('search', 18)}<input type="search" aria-label="Поиск игры" placeholder="Поиск по играм" autocomplete="off"><button class="search-submit" type="submit">Найти</button><span class="search-feedback" role="status"></span></form>
    <div class="top-tools">${inactive('Уведомления', 'icon-button', icon('bell', 19))}${inactive('Закладки', 'icon-button', icon('bookmark', 19))}</div>
    <span class="profile" aria-label="Демонстрационный профиль"><span>Гость</span><span class="guest-avatar">${icon('user', 17)}</span></span>
  </div><div class="context-line">${page === 'general' ? `<nav class="cloud-nav" aria-label="Облачный гейминг">${button('game', 'Каталог игр', 'text-button')}<span aria-current="page">Тарифы</span>${inactive('Личный кабинет', 'game-tab')}${inactive('Скачать', 'game-tab')}</nav>` : `<nav class="crumbs" aria-label="Хлебные крошки"><span>Облачный гейминг</span>${icon('chevron', 13)}<span aria-current="page">${location}</span></nav>`}<span class="mobile-disclaimer">Неофициальный прототип</span></div></header>`;
}

export function appShell(page, content, demo) {
  return `<div class="layout layout-${page}">${page === 'launch' ? '' : sidebar(page)}<div class="shell-main">${page === 'launch' ? '' : header(page)}
    <main id="main" tabindex="-1" class="main-content ${page !== 'game' ? 'tariff-content' : ''}">${demo}${content}
      <footer class="site-footer">Неофициальный продуктовый прототип. Демонстрационные данные</footer>
    </main></div></div>`;
}

const tabs = ['Информация', 'Новости', 'Отзывы', 'Публикации'];
const gameDescription = 'Dota 2 — командная стратегия Valve. Две команды по пять игроков сражаются на карте, выбирают героев со своими способностями и пытаются уничтожить крепость соперника.';

function gameMedia(frame) {
  const current = media.frames[frame];
  if (!current) return '<p class="media-empty">Скриншоты пока недоступны.</p>';

  return `<figure class="game-media"><div class="media-frame"><img src="${current.src}" alt="${current.alt}"></div>
    <figcaption>${icon('image', 15)} Dota 2 <span aria-live="polite">· ${current.label}</span></figcaption></figure>
    <div class="gallery" role="group" aria-label="Скриншоты Dota 2">${media.frames.map((item, index) => `<button type="button" class="gallery-item" data-action="frame-${index}" aria-label="${item.label}" aria-pressed="${frame === index}"><span class="media-frame"><img src="${item.src}" alt=""></span><span>${item.label}</span></button>`).join('')}</div>`;
}

export function gamePage(frame, result) {
  return `<section class="hero ${media.hero ? '' : 'hero-text'}" aria-labelledby="game-title">
      ${media.hero ? `<img class="hero-art" src="${media.hero}" alt="" fetchpriority="high">` : ''}
      <div class="hero-copy">
        <div><span class="cloud-label">${icon('cloud', 14)} Облачная</span><h1 id="game-title">Dota 2</h1></div>
        <div class="hero-actions">${button('launch', `${icon('cloud', 17)}Играть в облаке`, 'primary')}${button('preview', `${icon('signal', 15)}${result ? 'Результат проверки' : 'Проверить соединение'}`, 'hero-secondary')}
          ${inactive('В закладки', 'icon-button hero-icon', icon('bookmark', 18))}${inactive('Дополнительные действия', 'icon-button hero-icon', icon('more', 18))}</div>
      </div>
    <nav class="game-tabs" aria-label="Разделы страницы игры"><span class="game-tab" aria-current="page">${tabs[0]}</span>${tabs.slice(1).map(label => inactive(label, 'game-tab')).join('')}</nav></section>
    <div class="game-grid">
      <section class="game-content" aria-label="Материалы игры">${gameMedia(frame)}</section>
      <aside class="game-info" aria-label="Информация об игре"><div class="rating"><span class="rating-value">8,6</span><div><strong>Оценка игроков</strong><small>Демонстрационные данные</small></div></div>
        <ul class="genres" aria-label="Жанры"><li>Экшен</li><li>MOBA</li><li>Стратегия</li></ul>
        <p>${gameDescription}</p><a class="ref-link" href="#game-about">Подробнее об игре</a>
        <div class="game-details">${media.cover ? `<img class="game-cover" src="${media.cover}" alt="Обложка Dota 2" width="300" height="450">` : ''}
          <dl><div><dt>Разработчик</dt><dd>Valve</dd></div><div><dt>Облачный запуск</dt><dd>До Full HD</dd></div></dl>
        </div>
      </aside>
    </div>
    <section class="game-about" id="game-about" aria-labelledby="about-title"><h2 id="about-title">Об игре</h2><img class="about-logo" src="${media.logo}" alt="Логотип Dota 2" loading="lazy"><p>${gameDescription}</p><p>Игра распространяется бесплатно. Для облачного запуска требуется игровое время по тарифу.</p></section>`;
}

const hourlyDiscountTerms = 'Скидка будет действовать постоянно, если включено автопродление тарифа';
const rubles = price => `${number.format(price)} ₽`;
export const hourlyDuration = hours => `${hours} ${hours === 1 ? 'час' : hours === 3 ? 'часа' : 'часов'}`;

export function hourlyPrice(pack) {
  return `<strong>${rubles(pack.displayPrice)}</strong>${pack.discount ? `<del aria-label="Без автопродления: ${rubles(pack.basePrice)}">${rubles(pack.basePrice)}</del><span class="hourly-discount">−${pack.discount}%</span>` : ''}`;
}

function hourlySelector(index, pack) {
  return `<div class="hourly-selector">
    <label id="hourly-duration" for="hourly-package">${hourlyDuration(pack.hours)}</label>
    <input type="range" id="hourly-package" min="0" max="${hourlyPackages.length - 1}" step="1" value="${index}" aria-label="Количество игровых часов" aria-valuetext="${hourlyDuration(pack.hours)}" style="--hourly-fill:${index / (hourlyPackages.length - 1) * 100}%">
    <div class="hourly-ticks" aria-hidden="true">${hourlyPackages.map((item, i) => `<span class="${i === index ? 'selected' : ''}">${item.hours}</span>`).join('')}</div>
    <p>Чем больше часов, тем выгоднее</p>
  </div>`;
}

function tariffCard(id, packageIndex, compatibility) {
  const tariff = tariffs[id];
  const pack = id === 'hourly' ? hourlyPackages[packageIndex] : undefined;
  return `<article class="tariff-card ${tariff.featured ? 'featured' : ''}">
    <div class="tariff-heading"><h2>${tariff.name}</h2>${tariff.featured ? `<span class="tariff-hit">${icon('bolt', 14)}Хит</span>` : ''}${id === 'premium' ? `<span class="premium-crown">${icon('crown', 46)}</span>` : ''}</div>
    ${pack ? `<div class="price price-package"><div id="hourly-price" class="${pack.discount ? 'discounted' : ''}" aria-live="polite">${hourlyPrice(pack)}</div><p id="hourly-terms" ${pack.discount ? '' : 'hidden'}>${hourlyDiscountTerms}</p></div>` : `<div class="price"><strong>${number.format(tariff.price)} ₽</strong><span>${tariff.unit}</span></div>`}
    <div class="tariff-actions">${button(`buy-${id}`, pack ? `Купить ${hourlyDuration(pack.hours)}` : 'Купить', 'light')}${inactive('Добавить опции', 'button secondary tariff-options')}</div>
    <div class="tariff-body">
      ${pack ? hourlySelector(packageIndex, pack) : ''}
      <p class="tariff-time">${tariff.time}${id === 'comfort' ? ' и безлимит ночью' : ''}</p>
      <p class="tariff-access"><strong>${tariff.games}</strong><br>${tariff.externalLaunchers ? 'Доступ к сторонним лаунчерам' : 'Без сторонних лаунчеров'}</p>
      ${tariff.externalLaunchers ? '<ul class="launcher-list" aria-label="Сторонние лаунчеры"><li>Steam</li><li>Epic Games</li><li>EA</li><li>Battle.net</li><li>Ubisoft</li><li>Xbox</li></ul>' : ''}
      <span class="tariff-quality">Возможности тарифа · до ${resolutions[tariff.maxHeight]}, ${tariff.maxFps} FPS при подходящем способе запуска</span>
      ${compatibility ?? ''}
      ${['comfort', 'premium'].includes(id) ? `<div class="tariff-included"><p>Включённые опции</p><span class="included-icon ${id}">${icon(id === 'comfort' ? 'clock' : 'crown', 17)}</span><span>${id === 'comfort' ? 'Сохранение игрового времени' : tariff.extra}</span></div>` : ''}
    </div>
  </article>`;
}

const interruptionMessage = interruption => interruption === 'error'
  ? 'Новая проверка завершилась ошибкой. Показан предыдущий результат.'
  : 'Новая проверка отменена. Показан предыдущий результат.';

export function tariffScreen(page, result, interruption, packageIndex = defaultHourlyPackageIndex) {
  const plans = tariffContexts[page];
  const contextResult = result && getRecommendation(result.network, { context: page });
  const assessed = result?.mode && contextResult.assessments.find(item => modeKey(item.mode) === modeKey(result.mode));
  const inspected = result?.inspectedModeKey && result.inspectedModeKey !== (result.mode && modeKey(result.mode))
    ? selectableModes(contextResult).find(item => modeKey(item.mode) === result.inspectedModeKey) : undefined;
  const compatible = assessed?.compatibleTariffs ?? [];
  const entry = compatible[0];
  const entryText = entry && (entry === 'hourly' ? `${rubles(hourlyPackages[0].basePrice)} за 1 час`
    : `${rubles(tariffs[entry].price)} ${tariffs[entry].unit}`);
  const status = result ? `<div class="tariff-result"><span class="result-icon ${result.status}">${icon(result.mode ? 'signal' : 'info')}</span><div>
      <span class="overline">Последний завершённый результат · Dota 2 · Демо</span><strong>${result.mode ? `Для Dota 2 рекомендовано: ${modeLabel(result.mode)}` : result.title}</strong>
      ${inspected ? `<p>Вы изучали: ${modeLabel(inspected.mode)} — ${inspected.reasons.length ? 'недоступно при текущих условиях' : 'доступно по оценке'}.</p>` : ''}
      ${entry ? `<p>Минимальная стоимость входа · ${entryText} в тарифе «${tariffs[entry].name}».</p>` : ''}
      <details class="technical"><summary>Условия для Dota 2</summary>
        <p>${resultSummary(result)}</p>
        ${assessed ? `<p>Режим ${modeLabel(assessed.mode)} технически поддерживают: ${compatible.map(id => tariffs[id].name).join(', ')}.</p>` : ''}
        ${inspected ? tariffInspectedMode(contextResult, inspected) : ''}
      </details>
      <p class="result-history" role="status" ${interruption ? '' : 'hidden'}>${interruption ? interruptionMessage(interruption) : ''}</p>
    </div><div class="tariff-result-actions">${button('preview-retry', 'Повторить проверку', 'secondary')}${result.comparison ? button('open-diagnostic-comparison', 'Сравнить проверки', 'text-button') : ''}</div></div>` : '';
  return `<section aria-labelledby="tariff-title" class="tariff-screen">
    ${page === 'launch' ? `<button class="launch-close" data-action="game" type="button" aria-label="Закрыть тарифы и вернуться к Dota 2">${icon('close')}</button>` : ''}
    <div class="tariff-title-row"><div><h1 id="tariff-title">Доступные тарифы</h1><p>${page === 'launch' ? 'При запуске из карточки Dota 2 максимальное разрешение — Full HD' : 'Проверка соединения на этой странице относится к демонстрационному запуску Dota 2.'}</p></div>
      ${button('preview', `${icon('signal', 17)}Проверить соединение перед оплатой`, 'text-button')}
    </div>
    ${status}
    <div class="tariff-grid ${page}">${plans.map(id => tariffCard(id, packageIndex, assessed ?
      `<p class="tariff-mode-match">${compatible.includes(id) ? 'Поддерживает рекомендуемый режим' : 'Совместимость с этим режимом и запуском Dota 2 не подтверждена'}</p>` : '')).join('')}</div>
    <p class="tariff-note">${icon('info', 17)}<span>Цены, число игр и условия зафиксированы на момент исследования. Для запуска платных игр может понадобиться приобретённая лицензия.</span></p>
    ${page === 'launch' ? button('general', 'Посмотреть все тарифы', 'text-button') : ''}
  </section>`;
}

function scenarioOptions(scenario) {
  return Object.entries(scenarios).map(([id, item]) => `<option value="${id}" ${scenario === id ? 'selected' : ''}>${id} · ${item.label}</option>`).join('');
}

export function demoControls(scenario) {
  return `<aside class="demo" aria-label="Демонстрационные сценарии"><div class="demo-top"><label for="scenario">Демонстрационный сценарий</label>${button('reset', 'Сбросить', 'text-button')}</div>
    <select id="scenario">${scenarioOptions(scenario)}</select>
    <p>Выберите сценарий перед проверкой.</p></aside>`;
}

const repeatScenario = scenario => scenario ? `<label class="repeat-scenario" for="retry-scenario">Сценарий следующей проверки
  <select id="retry-scenario">${scenarioOptions(scenario)}</select></label>` : '';

const dialogClose = () => `<button type="button" class="close-button" data-action="close" aria-label="Закрыть окно">${icon('close', 20)}</button>`;
const dialogMark = (glyph) => `<div class="dialog-mark">${icon(glyph, 31)}</div>`;
const intro = (interruption) => `${dialogMark('signal')}<span class="overline">Демонстрационная диагностика · Dota 2</span>
  <h2 id="dialog-title" tabindex="-1">Проверьте соединение перед игрой</h2>
  <p class="dialog-lead">Посмотрите, какой режим подойдёт для запуска Dota 2 из карточки игры.</p>
  <div class="dialog-actions">${button('start', 'Начать проверку', 'light')}${button('continue', 'Перейти к тарифам')}</div>
  <p class="dialog-footnote">Симуляция без расхода игрового времени.</p>
  ${interruption ? `<p class="dialog-footnote result-history">${interruptionMessage(interruption)}</p>` : ''}`;

const diagnosticProgress = () => diagnosticSteps.map((label, index) => `<li data-step-state="waiting">
  <span class="step-mark" aria-hidden="true"><span class="step-number">${index + 1}</span>${icon('check', 14)}</span>
  <span>${label}</span><span class="step-state">Ожидает</span></li>`).join('');

const testing = (previous) => `<span class="overline">Демонстрационная диагностика · Dota 2</span>
  <h2 id="dialog-title" tabindex="-1">Проверяем соединение</h2>
  <p class="dialog-lead">Симуляция займёт несколько секунд.</p>
  ${previous ? '<p class="dialog-footnote">Предыдущий результат сохранён до завершения новой проверки.</p>' : ''}
  <div id="diagnostic-progress" class="diagnostic-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${diagnosticSteps.length}" aria-valuenow="0" aria-label="Завершённые этапы проверки"><span></span></div>
  <ol id="steps" class="steps" aria-label="Этапы проверки">${diagnosticProgress()}</ol>
  <p id="step-status" class="sr-only" role="status"></p>
  <div class="dialog-actions">${button('cancel', 'Отменить проверку')}</div>`;

const stillPreview = () => `<figure class="stream-preview image-comparison" data-media-state="loading" aria-labelledby="preview-title">
  <div class="preview-heading"><h3 id="preview-title">Детализация изображения</h3></div>
  <div class="quality-select" role="group" aria-label="Режим сравнения">
    <button type="button" data-action="compare-split" aria-pressed="true" disabled>Разделитель</button>
    <button type="button" data-action="compare-hd" aria-pressed="false" disabled>HD · 720p</button>
    <button type="button" data-action="compare-full" aria-pressed="false" disabled>Full HD · 1080p</button>
  </div>
  <p class="comparison-status" role="status">Загружаем изображения…</p>
  <div class="comparison-stage" data-mode="split" style="--crop-origin: ${imageComparison.mobileOrigin}">
    <img class="comparison-full" src="${imageComparison.full}" alt="${imageComparison.description}" width="1920" height="1080" loading="eager" decoding="async" draggable="false">
    <div class="comparison-hd-layer"><img class="comparison-hd" src="${imageComparison.hd}" alt="${imageComparison.description}" width="1280" height="720" loading="eager" decoding="async" draggable="false" aria-hidden="true"></div>
    <span class="comparison-label comparison-label-hd" aria-hidden="true">HD · 720p</span>
    <span class="comparison-label comparison-label-full" aria-hidden="true">Full HD · 1080p</span>
    <span class="comparison-line" aria-hidden="true"></span>
    <span class="comparison-handle" aria-hidden="true">${icon('back', 12)}${icon('chevron', 12)}</span>
    <input id="comparison-slider" class="comparison-slider" type="range" min="0" max="100" value="50" aria-label="Доля кадра в HD" aria-valuetext="50% HD, 50% Full HD" disabled>
  </div>
  <button type="button" class="comparison-zoom" data-action="preview-zoom" aria-pressed="false" disabled>Крупный план</button>
  <figcaption>На крупном плане сравните значки и цифры на панели способностей. Плавность и отклик зависят от трансляции.</figcaption>
</figure>`;

function streamPreview(quality, result) {
  const clip = previewClips[quality];
  if (!clip) return stillPreview();
  return `<figure class="stream-preview" aria-labelledby="preview-title">
    <div class="preview-heading"><h3 id="preview-title">Предпросмотр трансляции</h3></div>
    <div class="quality-select" aria-label="Качество видео" role="group">
      ${Object.entries(previewClips).map(([id, item]) => `<button type="button" data-action="quality-${id}" aria-pressed="${quality === id}">${modeLabel(item)}</button>`).join('')}
    </div>
    <video id="preview-video" data-quality="${quality}" src="${clip.src}" ${clip.poster ? `poster="${clip.poster}"` : ''} preload="metadata" muted playsinline aria-label="Демонстрационный игровой фрагмент без звука"></video>
    <div class="video-controls" role="group" aria-label="Воспроизведение">
      ${button('video-toggle', 'Воспроизвести', 'secondary')}${button('video-replay', 'С начала', 'text-button')}
      <progress id="video-progress" value="0" max="6" aria-label="Позиция видео"></progress>
    </div>
    <figcaption><span id="preview-resolution" aria-live="polite">${clip.size} · ${clip.fps} FPS</span>${result?.mode ? '' : ' · Сравнение режимов'}<br>Одна сцена для сравнения чёткости и плавности. Качество будущей сессии и задержка управления здесь не измеряются.</figcaption>
    <p id="video-status" class="video-status" role="status" hidden></p>
  </figure>`;
}

const formatMetric = (value, unit) => Number.isFinite(value) ? `${number.format(value)}${unit}` : 'Нет данных';
const primaryIssue = result => result.recommendations.find(item =>
  result.assessments.at(-1).reasons.includes(item.id));
const resultSummary = result => result.network.explanation ?? primaryIssue(result)?.impact ?? result.reason ?? result.launchLimit;

const comparisonLabels = {
  improved: 'Показатели улучшились', worsened: 'Показатели ухудшились',
  mixed: 'Изменения разнонаправленные', unchanged: 'Изменений нет', unavailable: 'Недостаточно данных',
};

const diagnosticMetrics = [
  ['mbps', 'Скорость', ' Мбит/с', ' Мбит/с'],
  ['ping', 'Пинг', ' мс', ' мс'],
  ['jitter', 'Джиттер', ' мс', ' мс'],
  ['loss', 'Потери пакетов', '%', ' п. п.'],
];

const modeKey = mode => `${mode.height}-${mode.fps}`;
const selectableModes = result => result.assessments.filter(item => item.mode.height <= 1080).slice().reverse();

function deviceCondition(result, mode) {
  const device = result.network.device;
  return device ? `Предел устройства — ${modeLabel({ height: device.maxHeight, fps: device.maxFps })}. Требуется поддержка ${modeLabel(mode)}.`
    : 'Поддержка режима устройством неизвестна.';
}

function qualityBlockers(result, { mode, reasons }) {
  if (!reasons.length) return '';
  const networkThresholds = mode.fps > 30 ? networkLimits.limited : networkLimits.unstable;
  const conditions = {
    connection: 'Для оценки сети нужны все четыре измерения.',
    mbps: `Измерено ${formatMetric(result.network.mbps, ' Мбит/с')}, требуется от ${mode.mbps} Мбит/с.`,
    ping: `Измерено ${formatMetric(result.network.ping, ' мс')}. Для режима пинг должен быть ниже ${networkThresholds.ping} мс.`,
    jitter: `Измерено ${formatMetric(result.network.jitter, ' мс')}. Для режима джиттер должен быть ниже ${networkThresholds.jitter} мс.`,
    loss: `Измерено ${formatMetric(result.network.loss, '%')}. Для режима потери должны быть ниже ${formatMetric(networkThresholds.loss, '%')}.`,
    device: deviceCondition(result, mode),
    launch: `${result.launchLimit}. Для режима нужен способ запуска с поддержкой ${resolutions[mode.height]}.`,
    tariff: 'Нужен тариф с подтверждённой поддержкой игры, способа запуска и параметров режима.',
  };
  return `<ul class="quality-reasons">${result.recommendations.filter(item => reasons.includes(item.id)).map(item => `<li><b>${item.title}.</b> ${conditions[item.id]}</li>`).join('')}</ul>`;
}

function tariffInspectedMode(result, assessment) {
  const { mode, reasons, compatibleTariffs } = assessment;
  return `<section class="tariff-inspected-mode" aria-label="Изученный режим">
    <p><b>Изученный режим · ${modeLabel(mode)}</b></p>
    <p>${reasons.length ? 'Недоступен при текущих условиях.' : 'Соответствует проверенным условиям симуляции.'}</p>
    ${compatibleTariffs.length ? `<p>Технически поддерживают режим: ${compatibleTariffs.map(id => tariffs[id].name).join(', ')}.</p>` : ''}
    ${qualityBlockers(result, assessment)}
  </section>`;
}

export function qualityDetails(result, key) {
  const assessment = selectableModes(result).find(item => modeKey(item.mode) === key);
  if (!assessment) return '';
  const { mode, checks, reasons, compatibleTariffs } = assessment;
  const checksList = [
    ['Сеть', checks.network, `Минимальная скорость — ${mode.mbps} Мбит/с. Пинг, джиттер и потери также должны укладываться в пороги симуляции.`],
    ['Устройство', checks.device, deviceCondition(result, mode)],
    ['Способ запуска', checks.launch, result.launchLimit],
    ['Тарифы', checks.tariff, compatibleTariffs.length ? compatibleTariffs.map(id => tariffs[id].name).join(', ') : 'В этом контексте нет тарифа с подтверждённой поддержкой режима.'],
  ];
  return `<p><strong>${modeLabel(mode)}</strong> · ${assessment.recommended ? 'Рекомендуемый режим' : reasons.length ? 'Недоступен при текущих условиях' : 'Доступен по оценке'}</p>
    ${qualityBlockers(result, assessment)}
    <details class="quality-conditions"><summary>Условия режима</summary><dl class="quality-checks">${checksList.map(([name, ok, caption]) => `<div><dt>${name}</dt><dd>${ok ? '' : '<strong>Ограничение.</strong> '}${caption}</dd></div>`).join('')}</dl></details>`;
}

function qualityPicker(result) {
  const modes = selectableModes(result);
  const selected = modes.find(item => modeKey(item.mode) === result.inspectedModeKey)
    ?? modes.find(item => item.recommended) ?? modes[0];
  return `<section class="diagnostic-block" aria-label="Режимы трансляции">
    <fieldset class="mode-list"><legend>Изучить режим трансляции</legend>
      ${modes.map(item => `<label><input type="radio" name="quality-mode" value="${modeKey(item.mode)}" ${item === selected ? 'checked' : ''}>
        <span>${modeLabel(item.mode)}</span><small>${item.recommended ? 'Рекомендован' : item.reasons.length ? 'Недоступен' : 'Доступен'}</small></label>`).join('')}
    </fieldset>
    <div id="quality-details" aria-live="polite">${qualityDetails(result, modeKey(selected.mode))}</div>
  </section>`;
}

function personalAdvice(result) {
  if (result.status === 'good') return '';
  const modes = selectableModes(result);
  const target = result.mode && modes.find(item => item.mode.height === 1080 && item.mode.fps === 60);
  const blocking = target?.reasons.length ? target.reasons : modes[0].reasons;
  const priority = ['connection', 'loss', 'ping', 'jitter', 'mbps', 'device', 'launch', 'tariff'];
  const items = priority.map(id => result.recommendations.find(item => item.id === id && blocking.includes(id))).filter(Boolean);
  const shownActions = new Set();
  return items.length ? `<section class="diagnostic-block" aria-labelledby="personal-advice-title">
    <h3 id="personal-advice-title">Что можно попробовать</h3>
    <ul class="diagnostic-advice">${items.map(item => {
      const actions = item.actions.filter(action => !shownActions.has(action));
      actions.forEach(action => shownActions.add(action));
      return `<li><strong>${item.title}</strong><p>${item.impact}</p>${actions.length ? `<p>${actions.join(' ')}</p>` : ''}</li>`;
    }).join('')}</ul>
  </section>` : '';
}

function comparisonOutcome({ before, after, change }) {
  if (change === null) {
    return after ? `Текущая рекомендация — ${modeLabel(after)}` : 'Для текущей проверки нет рекомендации';
  }
  if (!before && after) return `Стал доступен режим ${modeLabel(after)}`;
  if (before && !after) return `Режим ${modeLabel(before)} больше не рекомендован`;
  if (!after) return 'Подходящий режим по-прежнему не определён';
  if (!change) return `Рекомендация сохранилась · ${modeLabel(after)}`;
  return change > 0 ? `Рекомендуемое качество выше · ${modeLabel(after)}` : `Рекомендуемое качество ниже · ${modeLabel(after)}`;
}

function diagnosticComparison({ comparison, network }) {
  if (!comparison) return '';
  const { metrics, previousNetwork, mode, trend } = comparison;
  const changes = { '-1': 'Хуже', '0': 'Без изменений', '1': 'Лучше' };
  return `<details class="technical diagnostic-comparison" id="diagnostic-comparison">
    <summary>Сравнение двух проверок</summary>
    <h3 class="comparison-outcome">${comparisonOutcome(mode)}</h3>
    <p role="status">${comparisonLabels[trend]}</p>
    <table><thead><tr><th scope="col">Показатель</th><th scope="col">Было</th><th scope="col">Стало</th><th scope="col">Изменение</th></tr></thead>
      <tbody>${diagnosticMetrics.map(([key, label, unit, deltaUnit]) => {
        const delta = metrics[key];
        const direction = Math.sign(key === 'mbps' ? delta : -delta);
        return `<tr><th scope="row">${label}</th><td>${formatMetric(previousNetwork[key], unit)}</td><td>${formatMetric(network[key], unit)}</td><td>${delta === null ? '—' : `${delta > 0 ? '+' : ''}${formatMetric(delta, deltaUnit)}<small>${changes[direction]}</small>`}</td></tr>`;
      }).join('')}
      <tr><th scope="row">Режим</th><td>${modeLabel(mode.before)}</td><td>${modeLabel(mode.after)}</td><td>${changes[mode.change] ?? '—'}</td></tr></tbody>
    </table>
  </details>`;
}

function technicalDetails({ network, launchLimit, deviceLimit }) {
  const metrics = [
    ['Скорость', formatMetric(network.mbps, ' Мбит/с'), 'Сколько данных соединение может передать за секунду.'],
    ['Пинг', formatMetric(network.ping, ' мс'), 'Сколько времени сигнал идёт до сервера и обратно.'],
    ['Джиттер', formatMetric(network.jitter, ' мс'), 'Насколько меняется задержка от пакета к пакету.'],
    ['Потери пакетов', formatMetric(network.loss, '%'), 'Какая доля данных не дошла до получателя. Потери могут вызвать рывки.'],
  ];
  return `<details class="technical"><summary>Технические подробности</summary><div class="technical-body">
    <dl class="metrics">${metrics.map(([label, value, hint]) => `<div><dt>${label}</dt><dd><strong>${value}</strong> <span>${hint}</span></dd></div>`).join('')}</dl>
    <p>Пороги пинга, джиттера и потерь заданы для этой симуляции. ${launchLimit}. ${deviceLimit}. FPS показывает число кадров видео за секунду.</p>
  </div></details>`;
}

function standardSummary(result) {
  const { network, mode } = result;
  const issue = primaryIssue(result);
  const mainMetrics = [
    ['Скорость', formatMetric(network.mbps, ' Мбит/с')],
    ['Пинг', formatMetric(network.ping, ' мс')],
    ['Потери пакетов', formatMetric(network.loss, '%')],
  ];
  return `<section class="result-summary" aria-label="Рекомендация">
      <p class="mode"><span>Рекомендуемый режим</span>${mode ? modeLabel(mode) : 'Комфортный режим не определён'}</p>
      <dl class="main-metrics">${mainMetrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <p class="result-reason">${!network.explanation && issue ? `<strong>${issue.title}.</strong> ` : ''}${resultSummary(result)}</p>
      ${result.status === 'limited' && result.fallback ? `<p class="result-advice">Запасной режим — ${modeLabel(result.fallback)}.</p>` : ''}
    </section>`;
}

function resultLead(result) {
  const { network, mode, status } = result;
  const reasons = result.assessments.at(-1).reasons;
  if (status === 'limited' && mode) return {
    title: modeLabel(mode), label: 'Рекомендуемый режим', symbol: 'signal',
    message: `При 30 FPS можно сохранить разрешение ${resolutions[mode.height]}.${result.fallback ? ' Альтернатива — ' + modeLabel(result.fallback) + '.' : ''}`,
    target: selectableModes(result).find(item => item.mode.height === 1080 && item.mode.fps === 60),
  };
  if (status === 'device' && mode) return {
    title: modeLabel(mode), label: 'Предел устройства', symbol: 'info',
    message: 'Сеть подходит для более высокого качества. Возможности декодирования ограничены устройством. Смена тарифа этот предел не повысит.',
  };
  if (status === 'unstable' && reasons.length === 1) {
    if (reasons[0] === 'ping') return {
      title: `Пинг ${formatMetric(network.ping, ' мс')}`, label: 'Высокая задержка', symbol: 'clock',
      message: 'Между нажатием кнопки и действием героя может быть заметная задержка.',
      step: 'Приостановите фоновые загрузки и повторите проверку.',
    };
    if (reasons[0] === 'loss') return {
      title: `Потери пакетов — ${formatMetric(network.loss, '%')}`, label: 'Нестабильное соединение', symbol: 'signal',
      message: 'Часть данных не доходит до устройства. Из-за этого трансляция может прерываться.',
      step: 'Попробуйте другую сеть и повторите проверку.',
    };
  }
  if (status === 'good') return {
    title: modeLabel(mode), label: 'Рекомендуемый режим', symbol: 'check',
    message: `Скорость — ${formatMetric(network.mbps, ' Мбит/с')}. Соединение и устройство подходят для этого режима.`,
  };
  if (status === 'offline') return {
    title: 'Нет соединения', label: 'Проверка сети', symbol: 'cloud',
    message: 'Получить измерения не удалось. Проверьте подключение к интернету и повторите проверку.',
  };
  if (status === 'unstable' && reasons.length === 1 && reasons[0] === 'jitter') return {
    title: `Джиттер ${formatMetric(network.jitter, ' мс')}`, label: 'Нестабильная задержка', symbol: 'signal',
    message: 'Задержка меняется от пакета к пакету. Из-за этого трансляция может идти рывками.',
    step: 'Если вы играете по Wi-Fi, подойдите ближе к роутеру или подключите устройство по кабелю.',
  };
  if (status === 'unstable' && reasons.length > 1) return {
    title: 'Пока нет подходящего режима', label: 'Несколько ограничений', symbol: 'signal',
    message: reasons.includes('loss')
      ? `Потеряно ${formatMetric(network.loss, '%')} пакетов. При таком соединении даже трансляция в HD при 30 FPS может прерываться.`
      : 'Даже для HD при 30 FPS соединению сейчас не хватает скорости или стабильности.',
    step: 'Попробуйте подключиться по кабелю или переключитесь на другую сеть. Затем повторите проверку.',
    multiple: true,
  };
  return {title: result.title, label: 'Результат проверки', symbol: mode ? 'signal' : 'info', standard: true};
}

function networkFindings(result) {
  const reasons = result.assessments.at(-1).reasons;
  const rows = ['loss','ping','jitter','mbps'].filter(key => reasons.includes(key)).map(key => {
    const issue = result.recommendations.find(item => item.id === key);
    const unit = diagnosticMetrics.find(metric => metric[0] === key)[2];
    return `<div><dt>${issue.title}</dt><dd>${formatMetric(result.network[key], unit)}</dd></div>`;
  });
  return `<details class="technical"><summary>Что ограничивает соединение</summary><dl class="finding-list">${rows.join('')}</dl></details>`;
}

function comparisonBrief(result) {
  const comparison = result.comparison;
  if (!comparison) return '';
  const { previousNetwork, metrics, mode } = comparison;
  const previousReasons = getRecommendation(previousNetwork).assessments.at(-1).reasons;
  const changed = diagnosticMetrics.filter(([key]) => Number.isFinite(metrics[key]) && metrics[key] !== 0);
  const metric = changed.find(([key]) => previousReasons.includes(key)) ?? changed[0];
  let values = '';
  if (metric) {
    const [key, name, unit] = metric;
    values = `<p>${name}: ${number.format(previousNetwork[key])} → ${formatMetric(result.network[key], unit)}${key === 'loss' ? ' (' + formatMetric(metrics[key], ' п. п.') + ')' : ''}</p>`;
  }
  return `<div class="repeat-outcome"><strong>${comparisonOutcome(mode)}</strong>${values}</div>`;
}

function diagnosticResult(result, quality, scenario, interruption) {
  const lead = resultLead(result);
  const offline = result.status === 'offline';
  const heading = `<div class="outcome-label ${result.status}">${icon(lead.symbol, 17)}${lead.label}</div>
    <h2 id="dialog-title" tabindex="-1">${lead.title}</h2>`;
  const summary = lead.standard ? standardSummary(result) : `<p class="outcome-message">${lead.message}</p>`;
  const actions = result.mode
    ? button('continue', 'Перейти к тарифам', 'light') + button('retry', 'Повторить проверку', 'secondary')
    : button('retry', 'Повторить проверку', 'light') + button('continue', 'Посмотреть тарифы', 'secondary');
  return `<div class="outcome-lead">${heading}${summary}
      ${interruption ? `<p class="dialog-footnote">${interruptionMessage(interruption)}</p>` : ''}
      ${comparisonBrief(result)}
      ${lead.step ? `<div class="outcome-step"><strong>Что сделать</strong><p>${lead.step}</p></div>` : ''}
      ${offline && result.comparison ? '<p class="dialog-footnote">Прошлую и текущую попытки можно сравнить ниже.</p>' : ''}
      <div class="dialog-actions result-actions">${actions}</div></div>
    ${lead.standard ? personalAdvice(result) : ''}
    ${lead.target?.reasons.length ? `<details class="technical"><summary>Почему недоступен ${modeLabel(lead.target.mode)}</summary>${qualityBlockers(result, lead.target)}</details>` : ''}
    ${lead.multiple ? networkFindings(result) : ''}
    ${diagnosticComparison(result)}
    ${offline ? '' : `<details class="technical quality-disclosure"><summary>Подбор качества</summary>${qualityPicker(result)}${streamPreview(quality, result)}</details>${technicalDetails(result)}`}
    ${repeatScenario(scenario)}`;
}

export function dialogContent(state, result, quality, selectedPlan, interruption, packageIndex = defaultHourlyPackageIndex, scenario) {
  const error = () => `<div class="outcome-lead"><div class="outcome-label">${icon('info', 17)}Ошибка проверки</div>
    <h2 id="dialog-title" tabindex="-1">Не удалось завершить проверку</h2>
    <p class="outcome-message">Попробуйте ещё раз или продолжите к тарифам.</p>
    ${result ? '<p class="dialog-footnote">Последний завершённый результат сохранён.</p>' : ''}
    <div class="dialog-actions result-actions">${button('retry', 'Повторить проверку', 'light')}${button('continue', 'Продолжить без проверки')}</div>
    ${result ? button('saved-result', 'Открыть предыдущий результат', 'text-button') : ''}</div>${repeatScenario(scenario)}`;
  const purchase = () => {
    const pack = selectedPlan === 'hourly' ? hourlyPackages[packageIndex] : undefined;
    return `${dialogMark('card')}<h2 id="dialog-title" tabindex="-1">${tariffs[selectedPlan].name}</h2>
    ${pack ? `<p class="dialog-lead">Пакет · <strong>${hourlyDuration(pack.hours)}</strong></p>
    <p>Стоимость · <strong>${rubles(pack.displayPrice)}</strong>${pack.discount ? ' с автопродлением' : ''}</p>
    ${pack.discount ? `<p class="dialog-footnote">Без автопродления · ${rubles(pack.basePrice)}<br>Скидка ${pack.discount}%. ${hourlyDiscountTerms}.</p>` : ''}` : ''}
    <p class="dialog-lead">Это прототип. Оплата не производится.</p><div class="dialog-actions">${button('close', 'Понятно', 'light')}</div>`;
  };
  const views = { intro: () => intro(result && interruption), testing: () => testing(result), result: () => diagnosticResult(result, quality, scenario, interruption), error, purchase };
  const header = state === 'result' || state === 'error'
    ? `<header class="outcome-bar"><span>Dota 2 <span class="bar-divider">/</span> ${state === 'result' ? 'Последняя завершённая проверка' : 'Проверка соединения'} · Демо</span>${dialogClose()}</header>`
    : dialogClose();
  return `${header}<div class="dialog-content">${views[state]()}</div>`;
}
