import { games, launchMethods, modes, resolutions, tariffContexts, tariffs } from './config.mjs?v=20261130-v15-preview';

// Product rules for the prototype. Validate these thresholds against real sessions before rollout.
export const networkLimits = {
  unstable: { ping: 100, jitter: 25, loss: 2 },
  limited: { ping: 45, jitter: 10, loss: 0.5 },
};

const metricKeys = ['mbps', 'ping', 'jitter', 'loss'];
export const hasCompleteMeasurements = network => metricKeys.every(key => Number.isFinite(network?.[key]));

const pauseDownloads = 'Приостановите фоновые загрузки.';
const tryEthernet = 'Попробуйте подключиться по кабелю.';

const guidance = {
  connection: ['Нет измерений соединения', 'Без измерений нельзя подобрать режим облачной игры.', ['Проверьте подключение к интернету.'], 'retry'],
  mbps: ['Недостаточная пропускная способность', 'Видеопотоку может не хватать пропускной способности для выбранного разрешения и частоты кадров.', [pauseDownloads], 'retry'],
  ping: ['Высокий пинг', 'Между действием игрока и откликом на экране может пройти больше времени.', [pauseDownloads, tryEthernet], 'retry'],
  jitter: ['Высокий джиттер', 'Неравномерная задержка может вызвать рывки видео и нестабильный отклик.', [tryEthernet, 'Если вы на Wi-Fi, попробуйте приблизиться к роутеру.'], 'retry'],
  loss: ['Потери пакетов', 'Потерянные данные могут привести к пропускам кадров или разрывам потока.', ['Проверьте, плотно ли подключён сетевой кабель, или попробуйте другую сеть.'], 'retry'],
  device: ['Ограничение устройства', 'Устройство может не справиться с декодированием выбранного разрешения или частоты кадров.', ['Выберите доступный режим или попробуйте совместимое устройство.'], 'choose-mode'],
  launch: ['Ограничение способа запуска', 'Способ запуска задаёт верхний предел разрешения.', ['Выберите режим в пределах ограничения или проверьте возможности другого способа запуска.'], 'review-launch'],
  tariff: ['Ограничение тарифа', 'Доступные тарифы могут ограничивать разрешение, частоту кадров или способ запуска.', ['Проверьте совместимость с игрой и способом запуска перед выбором тарифа.'], 'review-tariffs'],
};

function getGuidance(id, assessments) {
  const [title, impact, actions, nextAction] = guidance[id];
  if (id === 'mbps' && assessments.some(blocked => blocked.reasons.includes('mbps') &&
      assessments.some(other => !other.reasons.length && other.mode.height < blocked.mode.height))) {
    return { id, title, impact, actions: [...actions, 'Попробуйте режим с меньшим разрешением.'], nextAction };
  }
  return { id, title, impact, actions, nextAction };
}

function networkReasons(network, mode) {
  const reasons = [];
  if (!hasCompleteMeasurements(network)) reasons.push('connection');
  if (Number.isFinite(network.mbps) && network.mbps < mode.mbps) reasons.push('mbps');
  for (const key of ['ping', 'jitter', 'loss']) {
    if (Number.isFinite(network[key]) && (network[key] >= networkLimits.unstable[key] ||
      (mode.fps > 30 && network[key] >= networkLimits.limited[key]))) reasons.push(key);
  }
  return reasons;
}

export function compareDiagnostics(previous, current) {
  if (!previous || !current) return null;
  const metrics = Object.fromEntries(metricKeys.map(key => {
    const before = previous.network?.[key];
    const after = current.network?.[key];
    return [key, Number.isFinite(before) && Number.isFinite(after) ? after - before : null];
  }));
  const rank = mode => mode ? modes.length - modes.findIndex(candidate =>
    candidate.height === mode.height && candidate.fps === mode.fps) : 0;
  const mode = {
    before: previous.mode ?? null,
    after: current.mode ?? null,
    change: hasCompleteMeasurements(previous.network) && hasCompleteMeasurements(current.network)
      ? Math.sign(rank(current.mode) - rank(previous.mode)) : null,
  };
  const directions = [metrics.mbps, ...[metrics.ping, metrics.jitter, metrics.loss]
    .map(delta => delta === null ? null : -delta), mode.change].filter(delta => delta !== null);
  const better = directions.some(delta => delta > 0);
  const worse = directions.some(delta => delta < 0);
  const trend = better && worse ? 'mixed' : better ? 'improved' : worse ? 'worsened'
    : directions.length ? 'unchanged' : 'unavailable';
  return { metrics, mode, trend };
}

export const modeLabel = (mode) => mode ? `${resolutions[mode.height]}, ${mode.fps} FPS` : 'Режим не рекомендован';

export function getRecommendation(network, {
  game = games.dota, launch = launchMethods.game, context = 'launch',
} = {}) {
  if (network.error) return { status: 'error' };

  const complete = hasCompleteMeasurements(network);
  const unstable = complete && networkReasons(network, modes.at(-1)).length > 0;
  const eligiblePlans = tariffContexts[context]
    .filter((id) => game.confirmedTariffs.includes(id) &&
      (!launch.externalLauncher || tariffs[id].externalLaunchers))
    .sort((a, b) => tariffs[a].price - tariffs[b].price);
  const assessments = modes.map(candidate => {
    const reasons = networkReasons(network, candidate);
    const compatibleTariffs = eligiblePlans.filter(id =>
      tariffs[id].maxHeight >= candidate.height && tariffs[id].maxFps >= candidate.fps);
    const checks = {
      network: reasons.length === 0,
      device: candidate.height <= network.device?.maxHeight && candidate.fps <= network.device?.maxFps,
      launch: candidate.height <= launch.maxHeight,
      tariff: compatibleTariffs.length > 0,
    };
    for (const key of ['device', 'launch', 'tariff']) {
      if (!checks[key]) reasons.push(key);
    }
    return { mode: candidate, checks, compatibleTariffs, reasons, recommended: false };
  });
  const [best, alternative] = assessments.filter(item => item.reasons.length === 0);
  if (best) best.recommended = true;
  const mode = best?.mode;
  const fallback = alternative?.mode;
  const bestBeforeDevice = assessments.find(({ checks }) => checks.network && checks.launch && checks.tariff)?.mode;
  const deviceLimited = bestBeforeDevice && (!mode || mode.height < bestBeforeDevice.height ||
    mode.fps < Math.min(bestBeforeDevice.fps, 60));
  const plan = best?.compatibleTariffs[0];
  const status = !complete ? 'offline' : unstable ? 'unstable' : deviceLimited ? 'device' :
    mode ? (mode.fps <= 30 ? 'limited' : 'good') : 'unavailable';
  const titles = {
    good: 'Хорошие условия для облачной игры',
    limited: 'Рекомендуем снизить качество трансляции',
    unstable: 'Соединение может быть недостаточно стабильным для игры',
    device: 'Возможности устройства ограничены',
    unavailable: 'Подходящий режим не найден',
    offline: 'Нет данных о соединении',
  };
  const launchLimit = `${launch.label} — до ${resolutions[launch.maxHeight]}`;
  const deviceLimit = network.device ? `Устройство по сценарию — до ${modeLabel({ height: network.device.maxHeight, fps: network.device.maxFps })}`
    : 'Возможности устройства неизвестны';
  const reason = {
    unstable: 'Скорость или стабильность ниже демонстрационных порогов.',
    device: 'Интернет-соединение подходит для более высокого качества, но возможности устройства ограничивают режим трансляции.',
    limited: 'Запас скорости или стабильности ограничивает частоту кадров.',
    unavailable: 'Для этого запуска подходящий режим недоступен.',
    offline: 'Измерения соединения недоступны. Подобрать режим пока нельзя.',
  }[status];

  return {
    status, title: titles[status], mode, fallback, plan, network, launchLimit, deviceLimit, reason,
    assessments, recommendations: [...new Set(assessments.flatMap(item => item.reasons))].map(id => getGuidance(id, assessments)),
  };
}
