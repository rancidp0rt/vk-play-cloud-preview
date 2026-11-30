import { defaultHourlyPackageIndex, diagnosticSteps, hourlyPackages, media, previewClips, scenarios, tariffs } from './config.mjs?v=20261130-v15-preview';
import { compareDiagnostics, getRecommendation } from './recommendation.mjs?v=20261130-v15-preview';
import { appShell, demoControls, dialogContent, gamePage, hourlyDuration, hourlyPrice, qualityDetails, tariffScreen } from './views.mjs?v=20261130-v15-preview';

const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const demo = new URLSearchParams(location.search).get('demo') === '1';
const pageFromLocation = () => ({ '#launch': 'launch', '#tariffs': 'general' })[location.hash] ?? 'game';
const hashForPage = { game: '', launch: '#launch', general: '#tariffs' };
let page = pageFromLocation();
let frame = 0;
let scenario = 'A';
let hourlyPackageIndex = defaultHourlyPackageIndex;
let result;
let interruption;
let latestCompleted;
let dialogState;
let returnFocus;
let timers = [];
let pendingClip;
let clipObjectUrl;
const narrowPreview = window.matchMedia('(max-width: 620px)');

function renderPage() {
  app.innerHTML = appShell(page, page === 'game' ? gamePage(frame, result) : tariffScreen(page, result, interruption, hourlyPackageIndex), demo ? demoControls(scenario) : '');
  document.title = `${page === 'game' ? 'Dota 2' : 'Доступные тарифы'} · Облачный гейминг | Прототип`;
}

function navigate(next) {
  if (next !== page) {
    const target = new URL(location.href);
    target.hash = hashForPage[next];
    history.pushState(null, '', target);
    page = next;
  }
  renderPage();
  window.scrollTo(0, 0);
  document.querySelector('#main').focus({ preventScroll: true });
}

function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

function closeDialog(restoreFocus = true) {
  if (!dialog.open) return;
  clearTimers();
  if (dialogState === 'testing' && result) {
    interruption = 'cancelled';
    const notice = app.querySelector('.result-history');
    if (notice) {
      notice.textContent = 'Новая проверка отменена. Показан предыдущий результат.';
      notice.hidden = false;
    }
  }
  dialogState = undefined;
  stopClip();
  dialog.close();
  document.body.classList.remove('modal-open');
  if (restoreFocus && returnFocus?.isConnected) returnFocus.focus();
  returnFocus = undefined;
}

function showDialog(state, plan) {
  if (!dialog.open) returnFocus = document.activeElement;
  stopClip();
  dialogState = state;
  const quality = Object.keys(previewClips).find((key) => {
    const clip = previewClips[key];
    return clip.height === result?.mode?.height && clip.fps === result?.mode?.fps;
  }) ?? Object.keys(previewClips)[0];
  dialog.className = `modal modal-${state}`;
  dialog.innerHTML = dialogContent(state, result, quality, plan, interruption, hourlyPackageIndex, demo ? scenario : undefined);
  const comparison = dialog.querySelector('.image-comparison');
  if (comparison) {
    const mode = result.inspectedModeKey ?? `${result.mode?.height ?? 1080}-${result.mode?.fps ?? 0}`;
    showInspectedResolution(comparison, mode, Boolean(result.inspectedModeKey) || narrowPreview.matches);
    watchComparison(comparison);
  }
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('modal-open');
  dialog.scrollTop = 0;
  dialog.querySelector('#dialog-title').focus({ preventScroll: true });
}

function watchComparison(preview) {
  const images = [...preview.querySelectorAll('.comparison-stage img')];
  const status = preview.querySelector('.comparison-status');
  const disclosure = preview.closest('details');
  let timer;
  let deadline = 0;
  let attempt = 0;
  let running = false;
  let settled = false;
  const loaded = image => image.complete && image.naturalWidth > 0;
  const source = new Map(images.map(image => [image, image.getAttribute('src')]));

  function setState(state, message = '') {
    preview.dataset.mediaState = state;
    status.textContent = message;
    for (const control of preview.querySelectorAll('button, input')) {
      control.disabled = state !== 'ready';
    }
  }

  function stop() {
    clearTimeout(timer);
    running = false;
  }

  function requestImages() {
    for (const image of images) {
      if (loaded(image)) continue;
      const original = source.get(image);
      if (!original) continue;
      image.loading = 'eager';
      if (original.startsWith('data:') || original.startsWith('blob:')) {
        if (attempt === 0) image.src = original;
        continue;
      }
      const url = new URL(original, document.baseURI);
      url.searchParams.set('preview', '20261130-v15-preview');
      if (attempt > 0) url.searchParams.set('retry', String(Date.now()));
      if (image.src !== url.href) image.src = url.href;
    }
  }

  function update() {
    if (!running) return;
    if (!preview.isConnected || !dialog.open || (disclosure && !disclosure.open)) {
      stop();
      return;
    }
    if (images.length === 2 && images.every(loaded)) {
      stop();
      settled = true;
      setState('ready');
      return;
    }
    const failed = images.some(image => image.complete && !image.naturalWidth);
    if (failed || Date.now() >= deadline) {
      if (attempt === 0) {
        attempt = 1;
        deadline = Date.now() + 10000;
        requestImages();
      } else if (Date.now() >= deadline) {
        stop();
        setState('error', 'Не удалось загрузить оба изображения. Закройте и снова откройте подбор качества, чтобы повторить загрузку.');
        return;
      }
    }
    clearTimeout(timer);
    timer = setTimeout(update, 200);
  }

  function start() {
    if (running || settled || !dialog.open || (disclosure && !disclosure.open)) return;
    attempt = 0;
    running = true;
    deadline = Date.now() + 10000;
    setState('loading', 'Загружаем изображения…');
    requestImages();
    update();
  }

  for (const image of images) {
    image.addEventListener('load', update);
    image.addEventListener('error', update);
  }
  disclosure?.addEventListener('toggle', () => {
    if (disclosure.open) start();
    else stop();
  });
  // The dialog and its disclosure must be visible before starting the watchdog.
  requestAnimationFrame(start);
}

function refreshTariffResult() {
  const previousAction = returnFocus?.dataset.action;
  renderPage();
  returnFocus = app.querySelector(`[data-action="${previousAction ?? 'preview'}"]`)
    ?? app.querySelector('[data-action="preview"]');
}

const stepStateLabels = { waiting: 'Ожидает', running: 'Проверка', done: 'Завершено', failed: 'Ошибка' };
const diagnosticStepMs = 720;

function updateDiagnostic(current, failed = false) {
  const total = diagnosticSteps.length;
  const completed = failed ? total - 1 : current;
  dialog.querySelectorAll('#steps li').forEach((step, index) => {
    const state = failed && index === total - 1 ? 'failed'
      : index < completed ? 'done' : index === current ? 'running' : 'waiting';
    if (step.dataset.stepState !== state) {
      step.dataset.stepState = state;
      step.querySelector('.step-state').textContent = stepStateLabels[state];
    }
    if (state === 'running') step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
  const progress = dialog.querySelector('#diagnostic-progress');
  progress.style.setProperty('--completed', `${completed / total * 100}%`);
  progress.setAttribute('aria-valuenow', String(completed));
  progress.setAttribute('aria-valuetext', `Завершено ${completed} из ${total}`);
  dialog.querySelector('#step-status').textContent = failed ? 'Подготовку рекомендации завершить не удалось.'
    : current === total ? 'Проверка завершена.' : diagnosticSteps[current];
}

function startDiagnostic() {
  clearTimers();
  const activeScenario = scenarios[scenario];
  showDialog('testing');
  updateDiagnostic(0);
  for (let index = 1; index <= diagnosticSteps.length; index += 1) {
    const failed = index === diagnosticSteps.length && activeScenario.error;
    timers.push(setTimeout(() => updateDiagnostic(index, failed), index * diagnosticStepMs));
  }
  timers.push(setTimeout(() => {
    clearTimers();
    const recommendation = getRecommendation(activeScenario, { context: page === 'general' ? 'general' : 'launch' });
    const failed = recommendation.status === 'error';
    interruption = failed ? 'error' : undefined;
    if (!failed) {
      result = recommendation;
      if (latestCompleted) {
        result.comparison = { ...compareDiagnostics(latestCompleted, result), previousNetwork: latestCompleted.network };
      }
      latestCompleted = { network: result.network, mode: result.mode };
    }
    refreshTariffResult();
    showDialog(failed ? 'error' : 'result');
  }, diagnosticSteps.length * diagnosticStepMs + 500));
}

function stopClip() {
  pendingClip?.controller.abort();
  pendingClip = undefined;
  dialog.querySelector('#preview-video')?.pause();
  releaseClipUrl();
}

function releaseClipUrl() {
  if (clipObjectUrl) URL.revokeObjectURL(clipObjectUrl);
  clipObjectUrl = undefined;
}

function setVideoStatus(message) {
  const status = dialog.querySelector('#video-status');
  status.textContent = message;
  status.hidden = !message;
}

function syncVideo(video) {
  if (!dialog.open || video !== dialog.querySelector('#preview-video')) return;
  const progress = dialog.querySelector('#video-progress');
  if (Number.isFinite(video.duration)) progress.max = video.duration;
  progress.value = pendingClip?.time ?? video.currentTime;
  const playing = pendingClip?.resume ?? (!video.paused && !video.ended);
  dialog.querySelector('[data-action="video-toggle"]').textContent = playing ? 'Пауза' : 'Воспроизвести';
}

function playVideo(video) {
  setVideoStatus('');
  video.play().catch((error) => {
    if (!dialog.open || dialogState !== 'result' || video !== dialog.querySelector('#preview-video') || error.name === 'AbortError') return;
    setVideoStatus('Не удалось начать воспроизведение. Попробуйте другой режим.');
  });
}

function controlVideo(replay = false) {
  const video = dialog.querySelector('#preview-video');
  if (pendingClip) {
    if (replay) pendingClip.time = 0;
    pendingClip.resume = replay || !pendingClip.resume;
    syncVideo(video);
    return;
  }
  if (replay || video.ended) video.currentTime = 0;
  if (replay || video.paused) playVideo(video);
  else video.pause();
}

function showSelectedClip(quality) {
  const clip = previewClips[quality];
  dialog.querySelector('#preview-resolution').textContent = `${clip.size} · ${clip.fps} FPS`;
  dialog.querySelectorAll('[data-action^="quality-"]').forEach((control) => {
    control.setAttribute('aria-pressed', String(control.dataset.action === `quality-${quality}`));
  });
}

async function switchQuality(quality) {
  const video = dialog.querySelector('#preview-video');
  if ((pendingClip?.quality ?? video.dataset.quality) === quality) return;
  const next = {
    quality, time: pendingClip?.time ?? video.currentTime,
    resume: pendingClip?.resume ?? (!video.paused && !video.ended),
    controller: new AbortController(),
  };
  pendingClip?.controller.abort();
  pendingClip = next;
  video.pause();
  showSelectedClip(quality);
  setVideoStatus('Загружаем выбранный режим…');
  syncVideo(video);

  try {
    const source = previewClips[quality].src;
    // A complete local blob is seekable even on static hosts that ignore byte ranges.
    let blob;
    if (!source.startsWith('data:')) {
      const response = await fetch(source, { signal: next.controller.signal });
      if (!response.ok) throw new Error(`Video request failed (${response.status})`);
      blob = await response.blob();
    }
    if (pendingClip !== next) return;
    const previousUrl = clipObjectUrl;
    clipObjectUrl = blob ? URL.createObjectURL(blob) : undefined;
    next.source = clipObjectUrl ?? source;
    video.src = next.source;
    video.load();
    if (previousUrl) URL.revokeObjectURL(previousUrl);
  } catch {
    if (pendingClip !== next) return;
    pendingClip = undefined;
    showSelectedClip(video.dataset.quality);
    if (next.resume) playVideo(video);
    setVideoStatus('Выбранный режим не загрузился. Доступен предыдущий режим.');
    syncVideo(video);
  }
}

function switchFrame(next, control) {
  frame = next;
  const image = app.querySelector('.game-media img');
  image.src = media.frames[frame].src;
  image.alt = media.frames[frame].alt;
  app.querySelector('.game-media [aria-live]').textContent = `· ${control.getAttribute('aria-label')}`;
  app.querySelectorAll('.gallery-item').forEach((item) => item.setAttribute('aria-pressed', String(item === control)));
}

function selectComparisonMode(preview, mode) {
  preview.querySelector('.comparison-stage').dataset.mode = mode;
  preview.querySelector('#comparison-slider').hidden = mode !== 'split';
  preview.querySelector('.comparison-full').setAttribute('aria-hidden', String(mode === 'hd'));
  preview.querySelector('.comparison-hd').setAttribute('aria-hidden', String(mode !== 'hd'));
  preview.querySelectorAll('[data-action^="compare-"]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.action === `compare-${mode}`));
  });
}

function showInspectedResolution(preview, modeKey, activate = true) {
  const resolution = modeKey.startsWith('720-') ? 'hd' : 'full';
  if (preview.dataset.inspectedResolution === resolution) return;
  preview.dataset.inspectedResolution = resolution;
  if (activate) selectComparisonMode(preview, resolution);
}

narrowPreview.addEventListener('change', ({ matches }) => {
  const preview = dialog.querySelector('.image-comparison');
  if (matches && preview?.querySelector('.comparison-stage').dataset.mode === 'split') {
    selectComparisonMode(preview, preview.dataset.inspectedResolution);
  }
});

const actions = {
  game: () => navigate('game'),
  launch: () => navigate('launch'),
  general: () => navigate('general'),
  preview: () => showDialog(page === 'game' && result ? 'result' : 'intro'),
  'saved-result': () => showDialog('result'),
  'preview-retry': startDiagnostic,
  start: startDiagnostic,
  retry: startDiagnostic,
  'open-diagnostic-comparison': () => {
    if (!dialog.open) showDialog('result');
    const details = dialog.querySelector('#diagnostic-comparison');
    details.open = true;
    details.querySelector('summary').focus();
  },
  close: () => closeDialog(),
  cancel: () => closeDialog(),
  continue: () => {
    closeDialog(false);
    navigate(page === 'game' ? 'launch' : page);
  },
  'video-toggle': () => controlVideo(),
  'video-replay': () => controlVideo(true),
  'preview-zoom': (control) => {
    const active = control.getAttribute('aria-pressed') !== 'true';
    control.setAttribute('aria-pressed', String(active));
    control.closest('.image-comparison').classList.toggle('is-zoomed', active);
  },
  reset: () => {
    closeDialog(false);
    scenario = 'A';
    hourlyPackageIndex = defaultHourlyPackageIndex;
    result = undefined;
    interruption = undefined;
    latestCompleted = undefined;
    frame = 0;
    navigate('game');
    app.querySelector('#scenario')?.focus({ preventScroll: true });
  },
};

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action } = control.dataset;
  if (action.startsWith('frame-')) {
    switchFrame(Number(action.slice(6)), control);
    return;
  }
  if (action.startsWith('buy-')) {
    const plan = action.slice(4);
    if (Object.hasOwn(tariffs, plan)) showDialog('purchase', plan);
    return;
  }
  if (action.startsWith('quality-')) {
    switchQuality(action.slice(8));
    return;
  }
  if (action.startsWith('compare-')) {
    selectComparisonMode(control.closest('.image-comparison'), action.slice('compare-'.length));
    return;
  }
  actions[action]?.(control);
});

dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeDialog();
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});

dialog.addEventListener('input', (event) => {
  const slider = event.target;
  if (slider.id !== 'comparison-slider') return;
  slider.closest('.comparison-stage').style.setProperty('--split', `${slider.value}%`);
  slider.setAttribute('aria-valuetext', `${slider.value}% HD, ${100 - slider.value}% Full HD`);
});

dialog.addEventListener('change', (event) => {
  const control = event.target;
  if (control.id === 'retry-scenario' && Object.hasOwn(scenarios, control.value)) {
    scenario = control.value;
    app.querySelector('#scenario').value = scenario;
  }
  if (control.name === 'quality-mode') {
    const details = qualityDetails(result, control.value);
    if (!details) return;
    result.inspectedModeKey = control.value;
    dialog.querySelector('#quality-details').innerHTML = details;
    const preview = dialog.querySelector('.image-comparison');
    if (preview) showInspectedResolution(preview, control.value);
  }
});

dialog.addEventListener('loadedmetadata', (event) => {
  const video = event.target;
  if (!dialog.open || video.id !== 'preview-video') return;
  if (pendingClip && pendingClip.source === video.currentSrc) {
    const { time, resume, quality } = pendingClip;
    pendingClip = undefined;
    video.dataset.quality = quality;
    video.currentTime = Math.min(time, video.duration);
    setVideoStatus('');
    if (resume) playVideo(video);
  }
  syncVideo(video);
}, true);

for (const name of ['play', 'pause', 'ended', 'timeupdate']) {
  dialog.addEventListener(name, (event) => {
    if (event.target.id === 'preview-video') syncVideo(event.target);
  }, true);
}

dialog.addEventListener('error', (event) => {
  if (!dialog.open || event.target.id !== 'preview-video') return;
  const video = event.target;
  if (pendingClip && pendingClip.source !== video.currentSrc) return;
  if (pendingClip) video.dataset.quality = pendingClip.quality;
  pendingClip = undefined;
  syncVideo(video);
  setVideoStatus('Видео в этом режиме недоступно. Попробуйте другой режим.');
}, true);

app.addEventListener('input', (event) => {
  const slider = event.target;
  if (slider.id !== 'hourly-package') return;
  hourlyPackageIndex = slider.valueAsNumber;
  const pack = hourlyPackages[hourlyPackageIndex];
  const duration = hourlyDuration(pack.hours);
  slider.setAttribute('aria-valuetext', duration);
  slider.style.setProperty('--hourly-fill', `${hourlyPackageIndex / (hourlyPackages.length - 1) * 100}%`);
  app.querySelector('#hourly-duration').textContent = duration;
  app.querySelector('[data-action="buy-hourly"]').textContent = `Купить ${duration}`;
  const price = app.querySelector('#hourly-price');
  price.innerHTML = hourlyPrice(pack);
  price.classList.toggle('discounted', Boolean(pack.discount));
  app.querySelector('#hourly-terms').hidden = !pack.discount;
  app.querySelectorAll('.hourly-ticks span').forEach((tick, index) => {
    tick.classList.toggle('selected', index === hourlyPackageIndex);
  });
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'scenario' && Object.hasOwn(scenarios, event.target.value)) scenario = event.target.value;
});

app.addEventListener('submit', (event) => {
  if (!event.target.matches('.search-form')) return;
  event.preventDefault();
  const query = event.target.querySelector('input').value.trim().toLowerCase();
  if (query && ['dota 2', 'дота 2', 'dota2', 'дота2'].some((label) => label.includes(query))) {
    navigate('game');
  } else {
    event.target.querySelector('.search-feedback').textContent = 'В прототипе доступна Dota 2.';
  }
});

window.addEventListener('popstate', () => {
  if (page === pageFromLocation()) return;
  closeDialog(false);
  page = pageFromLocation();
  renderPage();
});

renderPage();
