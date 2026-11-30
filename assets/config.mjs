export const media = {
  hero: './assets/dota-hero.jpg',
  cover: './assets/dota-cover.jpg',
  logo: './assets/dota-logo.png',
  frames: [
    { src: './assets/dota-match-fight.jpg', label: 'Командный бой', alt: 'Герои сражаются под фиолетовым куполом' },
    { src: './assets/dota-match-pudge.jpg', label: 'Pudge на линии', alt: 'Pudge бросает крюк в сторону Bounty Hunter' },
    { src: './assets/dota-match-roshan.jpg', label: 'Логово Рошана', alt: 'Герой стоит у входа в логово Рошана' },
    { src: './assets/dota-hero-juggernaut.jpg', label: 'Juggernaut', alt: 'Карточка Juggernaut с вариантами экипировки' },
    { src: './assets/dota-hero-roster.jpg', label: 'Галерея героев', alt: 'Таблица героев Dota 2 в игровом меню' },
    { src: './assets/dota-match-base.jpg', label: 'База Света', alt: 'Команда героев собирается на базе Света' },
  ],
};

// Populate with local files only when reuse in this prototype is authorized.
// Each entry describes its source path, height, FPS and display size.
export const previewClips = {};

export const imageComparison = {
  hd: './assets/dota-preview-720.jpg',
  full: './assets/dota-preview-1080.jpg',
  description: 'Кадр матча Dota 2: герои в бою, полосы здоровья, мини-карта и панель способностей',
  mobileOrigin: '56% 68%',
};

export const resolutions = {
  720: 'HD', 1080: 'Full HD', 1440: '2K', 2160: '4K',
};

export const modes = [
  { height: 2160, fps: 120, mbps: 35 },
  { height: 1440, fps: 120, mbps: 35 },
  { height: 1080, fps: 120, mbps: 25 },
  { height: 1080, fps: 60, mbps: 20 },
  { height: 1080, fps: 30, mbps: 15 },
  { height: 720, fps: 30, mbps: 10 },
];

export const launchMethods = {
  game: { label: 'Карточка Dota 2', maxHeight: 1080, externalLauncher: false },
  allLaunchers: { label: 'Все лаунчеры', maxHeight: 1440, externalLauncher: true },
  steam: { label: 'Steam', maxHeight: 2160, externalLauncher: true },
};

export const hourlyPackages = [
  { hours: 1, basePrice: 80, displayPrice: 80, discount: 0 },
  { hours: 3, basePrice: 240, displayPrice: 229, discount: 5 },
  { hours: 5, basePrice: 400, displayPrice: 359, discount: 10 },
  { hours: 8, basePrice: 640, displayPrice: 559, discount: 13 },
  { hours: 10, basePrice: 800, displayPrice: 669, discount: 16 },
  { hours: 20, basePrice: 1600, displayPrice: 1279, discount: 20 },
  { hours: 30, basePrice: 2400, displayPrice: 1799, discount: 25 },
  { hours: 50, basePrice: 4000, displayPrice: 2799, discount: 30 },
  { hours: 100, basePrice: 8000, displayPrice: 5199, discount: 35 },
];
export const defaultHourlyPackageIndex = hourlyPackages.findIndex(pack => pack.hours === 5);

export const tariffs = {
  hourly: {
    name: 'Почасовой', price: hourlyPackages[0].displayPrice, unit: 'за час', maxHeight: 2160, maxFps: 120,
    externalLaunchers: true, time: 'Настраиваемое игровое время', games: '347 доступных игр', icon: 'clock',
  },
  light: {
    name: 'Лайт', price: 999, unit: 'в месяц', maxHeight: 1080, maxFps: 60,
    externalLaunchers: false, time: 'Безлимитное игровое время', games: '50 доступных игр', icon: 'bolt',
  },
  comfort: {
    name: 'Комфорт', price: 1999, unit: 'в месяц', maxHeight: 2160, maxFps: 120,
    externalLaunchers: true, time: '60 дневных часов', games: '347 доступных игр', extra: 'Безлимит ночью', icon: 'moon', featured: true,
  },
  premium: {
    name: 'Премиум', price: 3599, unit: 'в месяц', maxHeight: 2160, maxFps: 120,
    externalLaunchers: true, time: 'Безлимитное игровое время', games: '347 доступных игр', extra: 'Приоритет в очереди', icon: 'crown',
  },
};

export const tariffContexts = {
  launch: ['hourly', 'comfort', 'premium'],
  general: ['hourly', 'light', 'comfort', 'premium'],
};

export const games = {
  dota: { name: 'Dota 2', confirmedTariffs: tariffContexts.launch, paid: false },
};

const baseScenarios = {
  A: {
    label: 'Стабильное соединение', mbps: 86, ping: 24, jitter: 3, loss: 0,
    device: { maxHeight: 1080, maxFps: 60 },
    explanation: 'Скорости и стабильности соединения достаточно для Full HD при 60 FPS.',
    advice: 'Можно переходить к тарифам. Если во время игры появятся рывки, приостановите фоновые загрузки.',
  },
  B: {
    label: 'Ограниченное соединение', mbps: 19, ping: 48, jitter: 12, loss: 0.8,
    device: { maxHeight: 1080, maxFps: 60 },
    explanation: 'Скорость 19 Мбит/с ниже ориентира 20 Мбит/с для Full HD при 60 FPS. Для Full HD при 30 FPS скорости достаточно.',
    advice: 'Если картинка замирает, попробуйте подключиться по кабелю и остановите фоновые загрузки.',
  },
  C: {
    label: 'Нестабильное соединение', mbps: 7, ping: 126, jitter: 38, loss: 4.2,
    device: { maxHeight: 1080, maxFps: 60 },
    explanation: 'Низкая скорость, высокая задержка и потери пакетов могут вызвать рывки и пропуски изображения.',
    advice: 'Подключитесь по кабелю или подойдите ближе к роутеру, остановите загрузки и повторите проверку перед оплатой.',
  },
  D: { label: 'Ошибка диагностики', error: true },
  E: {
    label: 'Ограничение устройства', mbps: 86, ping: 24, jitter: 3, loss: 0,
    device: { maxHeight: 720, maxFps: 30 },
    explanation: 'Сеть достаточно быстрая для Full HD. Демонстрационные возможности устройства ограничивают трансляцию до HD при 30 FPS.',
    advice: 'На этом устройстве выберите HD при 30 FPS. Для Full HD попробуйте устройство с поддержкой этого режима.',
  },
};

export const scenarios = {
  ...baseScenarios,
  F: {
    label: 'Высокий пинг', mbps: 100, ping: 145, jitter: 3, loss: 0,
    device: baseScenarios.A.device,
  },
  G: {
    label: 'Высокий джиттер', mbps: 100, ping: 25, jitter: 35, loss: 0,
    device: baseScenarios.A.device,
  },
  H: {
    label: 'Потери пакетов', mbps: 100, ping: 25, jitter: 3, loss: 4,
    device: baseScenarios.A.device,
  },
  I: {
    label: 'Отсутствие соединения', mbps: null, ping: null, jitter: null, loss: null,
    device: baseScenarios.A.device,
  },
};

export const diagnosticSteps = [
  'Проверка соединения', 'Оценка скорости', 'Оценка задержки и стабильности',
  'Оценка возможностей устройства', 'Подготовка рекомендации',
];
