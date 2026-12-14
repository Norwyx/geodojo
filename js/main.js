// GeoDojo — arranque, pantallas, idioma/tema y controles globales.

import { COUNTRIES, CONTINENTS } from '../data/countries.js';
import {
  getLang,
  initLang,
  setLang,
  t,
  continentLabel,
  modeLabel,
  MODES,
  FORMAT_MODES,
} from './i18n.js';
import {
  $,
  $$,
  el,
  clear,
  icon,
  flagImg,
  flagMini,
  flagUrl,
  toast,
  confetti,
  focusHeading,
  scrollTop,
  pct,
  prefersReducedMotion,
} from './ui.js';
import {
  createRound,
  currentQuestion,
  answerCurrent,
  advanceRound,
  eliminateOptions,
  skipQuestion,
  expireQuestion,
  isRoundFinished,
  questionPrompt,
  optionLabel,
  answerLabel,
  roundBreakdown,
  continentCountries,
  countryName,
  capitalName,
  LIFELINE_CONFIG,
} from './quiz.js';
import {
  getGlobal,
  getModeStats,
  getModeRows,
  getContinentRows,
  getReviewCountries,
  getActivity,
  getAchievements,
  recordAnswer,
  recordRound,
  clearStats,
  hasData,
} from './stats.js';

const CONTINENT_KEY = 'geodojo:v1:continent';
const DURATION_KEY = 'geodojo:v1:duration';
const TIMER_KEY = 'geodojo:v1:timer';
const DURATIONS = ['10', '20', '50', 'unlimited'];
const TIMERS = [0, 10, 20, 30];
const GLOBAL_MODES = new Set(['continent', 'mixed', 'flagContinent', 'continentCountry', 'oddOneOut']);
const TIME_ATTACK_SECONDS = 60;
const DAILY_SIZE = 10;
const ROUND_KEY = 'geodojo:v1:round';
const DAILY_KEY = 'geodojo:v1:daily';
const ACHIEVEMENTS = [
  { id: 'first', icon: 'award' },
  { id: 'perfect', icon: 'check' },
  { id: 'streak10', icon: 'flame' },
  { id: 'streak25', icon: 'flame' },
  { id: 'streak50', icon: 'flame' },
  { id: 'explorer', icon: 'compass' },
  { id: 'daily3', icon: 'award' },
  { id: 'daily7', icon: 'award' },
];
// TODO(DUEÑO) #1: crear la cuenta de Ko-fi y reemplazar TU_USUARIO.
const DONATE_URL = 'https://buymeacoffee.com/norwyx';
let deferredInstallPrompt = null;

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

const state = {
  screen: 'home',
  mode: null,
  continent: loadContinent(),
  duration: loadDuration(),
  timer: loadTimer(),
  round: null,
  summary: null,
  setupMode: null,
  lastCountryCode: null,
};
let questionTimer = null;

function loadContinent() {
  try {
    const saved = localStorage.getItem(CONTINENT_KEY);
    if (saved === 'all' || CONTINENTS.some((c) => c.key === saved)) return saved;
  } catch {
    /* sin almacenamiento */
  }
  return 'all';
}

function saveContinent(key) {
  try {
    localStorage.setItem(CONTINENT_KEY, key);
  } catch {
    /* sin almacenamiento */
  }
}

function loadDuration() {
  try {
    const saved = localStorage.getItem(DURATION_KEY);
    if (DURATIONS.includes(saved)) return saved;
  } catch {
    /* sin almacenamiento */
  }
  return '10';
}

function saveDuration(key) {
  try {
    localStorage.setItem(DURATION_KEY, key);
  } catch {
    /* sin almacenamiento */
  }
}

function loadTimer() {
  try {
    const saved = Number(localStorage.getItem(TIMER_KEY));
    if (TIMERS.includes(saved)) return saved;
  } catch {
    /* sin almacenamiento */
  }
  return 0;
}

function saveTimer(value) {
  try {
    localStorage.setItem(TIMER_KEY, String(value));
  } catch {
    /* sin almacenamiento */
  }
}

function durationHintText() {
  return state.duration === 'unlimited'
    ? t('setup.questionsUnlimited')
    : t('setup.questions', { n: state.duration });
}

function timerHintText() {
  return state.timer === 0
    ? t('setup.timerOffHint')
    : t('setup.timerHint', { n: state.timer });
}

function setDuration(key) {
  if (!DURATIONS.includes(key)) return;
  state.duration = key;
  saveDuration(key);
  for (const button of $$('.duration-button[data-duration]')) {
    const active = button.dataset.duration === key;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  const hint = $('#setup-duration-hint');
  if (hint) hint.textContent = durationHintText();
  const lifelines = $('#setup-lifelines');
  if (lifelines) lifelines.hidden = key !== 'unlimited';
}

function setTimer(value) {
  if (!TIMERS.includes(value)) return;
  state.timer = value;
  saveTimer(value);
  for (const button of $$('.timer-button')) {
    const active = Number(button.dataset.timer) === value;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  const hint = $('#setup-timer-hint');
  if (hint) hint.textContent = timerHintText();
}

function clearQuestionTimer() {
  if (questionTimer !== null) {
    clearInterval(questionTimer);
    questionTimer = null;
  }
}

function updateTimerUI(round, remaining) {
  const chip = $('#timer-chip');
  if (!chip) return;
  const value = $('#timer-value');
  if (value && value.textContent !== String(remaining)) value.textContent = String(remaining);
  const label = t('quiz.timerAria', { n: remaining });
  if (chip.getAttribute('aria-label') !== label) chip.setAttribute('aria-label', label);
  chip.classList.toggle('is-urgent', remaining <= 5);
}

function startQuestionTimer(round) {
  clearQuestionTimer();
  if (!round?.timerSeconds || round.answered || state.screen !== 'quiz') return;
  if (round.timeLeft === null || round.timeLeft === undefined) round.timeLeft = round.timerSeconds;
  if (round.deadline === null || round.deadline === undefined) {
    round.deadline = Date.now() + round.timeLeft * 1000;
  }
  const remaining = Math.max(0, Math.ceil((round.deadline - Date.now()) / 1000));
  round.timeLeft = remaining;
  updateTimerUI(round, remaining);
  if (remaining <= 0) {
    timeOutQuestion();
    return;
  }
  questionTimer = window.setInterval(() => tickQuestionTimer(round), 250);
}

function tickQuestionTimer(round) {
  if (state.round !== round || state.screen !== 'quiz' || round.answered) {
    clearQuestionTimer();
    return;
  }
  const remainingMs = round.deadline - Date.now();
  const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
  round.timeLeft = remaining;
  updateTimerUI(round, remaining);
  if (remainingMs <= 0) {
    clearQuestionTimer();
    timeOutQuestion();
  }
}

function startRoundTimer(round) {
  if (round.format === 'timeAttack') {
    startGlobalTimer(round);
    return;
  }
  startQuestionTimer(round);
}

function startGlobalTimer(round) {
  clearQuestionTimer();
  if (round.format !== 'timeAttack' || round.answered || state.screen !== 'quiz') return;
  if (round.globalLeft === null || round.globalLeft === undefined) {
    round.globalLeft = round.globalSeconds || TIME_ATTACK_SECONDS;
  }
  if (round.globalDeadline === null || round.globalDeadline === undefined) {
    round.globalDeadline = Date.now() + round.globalLeft * 1000;
  }
  const remaining = Math.max(0, Math.ceil((round.globalDeadline - Date.now()) / 1000));
  round.globalLeft = remaining;
  updateTimerUI(round, remaining);
  if (remaining <= 0) {
    finishRound();
    return;
  }
  questionTimer = window.setInterval(() => tickGlobalTimer(round), 250);
}

function tickGlobalTimer(round) {
  if (state.round !== round || state.screen !== 'quiz' || round.answered || round.format !== 'timeAttack') {
    clearQuestionTimer();
    return;
  }
  const remainingMs = round.globalDeadline - Date.now();
  const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
  round.globalLeft = remaining;
  updateTimerUI(round, remaining);
  if (remainingMs <= 0) {
    clearQuestionTimer();
    finishRound();
  }
}

function pauseGlobalTimer(round) {
  if (round.format !== 'timeAttack' || !round.globalDeadline) return;
  round.globalLeft = Math.max(0, Math.ceil((round.globalDeadline - Date.now()) / 1000));
  round.globalDeadline = null;
}

function timeOutQuestion() {
  const round = state.round;
  if (!round || round.answered) return;
  clearQuestionTimer();
  round.deadline = null;
  const result = expireQuestion(round);
  if (!result) return;
  recordAnswer(round.mode, result.question.country.code, false);
  paintAnswer(result);
  saveCurrentRound();
}

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dailyDateKey(date = new Date()) {
  return localDateKey(date);
}

function previousDateKey(key) {
  const date = new Date(`${key}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function loadDaily() {
  try {
    const raw = JSON.parse(localStorage.getItem(DAILY_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return { lastDate: null, streak: 0, result: null };
    return {
      lastDate: typeof raw.lastDate === 'string' ? raw.lastDate : null,
      streak: Number(raw.streak) || 0,
      result: raw.result && typeof raw.result === 'object' ? raw.result : null,
    };
  } catch {
    return { lastDate: null, streak: 0, result: null };
  }
}

function saveDaily(value) {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(value));
  } catch {
    /* sin almacenamiento */
  }
}

function getDailyToday() {
  const daily = loadDaily();
  return daily.result?.date === dailyDateKey() ? daily.result : null;
}

function recordDailyResult(round) {
  const today = round.dailyDate || dailyDateKey();
  const previous = loadDaily();
  if (previous.lastDate === today) return previous.streak;
  const streak = previous.lastDate === previousDateKey(today) ? previous.streak + 1 : 1;
  const result = {
    date: today,
    score: round.score,
    total: round.answers.length,
    results: round.answers.map((answer) => answer.correct),
  };
  saveDaily({ lastDate: today, streak, result });
  return streak;
}

function dailySquares(results) {
  return results.map((correct) => (correct ? '🟩' : '🟥')).join('');
}

async function shareText(text) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const payload = { title: t('share.title'), text, url: url.toString() };
  try {
    if (navigator.share) {
      await navigator.share(payload);
      return;
    }
    const ok = await copyText(`${text}\n${url}`);
    toast(ok ? t('toast.copied') : t('toast.copyFailed'));
  } catch (error) {
    if (error?.name === 'AbortError') return;
    const ok = await copyText(`${text}\n${url}`);
    toast(ok ? t('toast.copied') : t('toast.copyFailed'));
  }
}

async function shareDailyResult(result, streak) {
  await shareText([
    `${t('daily.shareTitle')} · ${result.date}`,
    dailySquares(result.results || []),
    `${result.score}/${result.total} · ${t(streak === 1 ? 'daily.shareMetaOne' : 'daily.shareMeta', { streak })}`,
  ].join('\n'));
}

function shareCurrentResult(round) {
  if (round.format === 'daily') {
    const daily = loadDaily();
    if (daily.result?.date === dailyDateKey()) {
      shareDailyResult(daily.result, daily.streak);
      return;
    }
  }
  sharePage();
}

function clearSavedRound() {
  try {
    localStorage.removeItem(ROUND_KEY);
  } catch {
    /* sin almacenamiento */
  }
}

function loadSavedRound() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROUND_KEY) || 'null');
    if (!raw?.round) return null;
    const { round } = raw;
    if (!Array.isArray(round.questions) || !round.questions.length || !Array.isArray(round.answers) || typeof round.mode !== 'string') {
      clearSavedRound();
      return null;
    }
    if (round.format === 'daily') {
      if (round.dailyDate !== dailyDateKey() || getDailyToday()) {
        clearSavedRound();
        return null;
      }
    }
    return raw;
  } catch {
    clearSavedRound();
    return null;
  }
}

function saveCurrentRound() {
  const round = state.round;
  if (!round || state.screen !== 'quiz') return;
  try {
    if (round.deadline) {
      round.timeLeft = Math.max(0, Math.ceil((round.deadline - Date.now()) / 1000));
    }
    if (round.globalDeadline) {
      round.globalLeft = Math.max(0, Math.ceil((round.globalDeadline - Date.now()) / 1000));
    }
    const snapshot = JSON.parse(JSON.stringify(round));
    snapshot.deadline = null;
    snapshot.globalDeadline = null;
    localStorage.setItem(ROUND_KEY, JSON.stringify({
      version: 1,
      savedAt: Date.now(),
      round: snapshot,
    }));
  } catch {
    /* sin almacenamiento */
  }
}

function resumeSavedRound() {
  const saved = loadSavedRound();
  if (!saved) {
    renderHome({ focus: false });
    return;
  }
  const { round } = saved;
  state.mode = round.mode;
  state.round = round;
  state.summary = null;
  state.setupMode = null;
  round.deadline = null;
  round.globalDeadline = null;
  showScreen('quiz');
  renderQuiz({ focus: true });
  toast(t('toast.resumed'));
}

function lifelineHintText(round) {
  if (!round?.lifelines) return '';
  if (round.lifelines.charges >= round.lifelines.max) {
    return t('quiz.lifelineMaxed', { max: round.lifelines.max });
  }
  return t('quiz.lifelineHint', {
    n: round.streak % LIFELINE_CONFIG.streak,
    total: LIFELINE_CONFIG.streak,
  });
}

function applyDocumentMeta() {
  document.title = t('app.title');
  const description = $('meta[name="description"]');
  if (description) description.setAttribute('content', t('app.description'));
  const ogTitle = $('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', t('app.title'));
  const ogDescription = $('meta[property="og:description"]');
  if (ogDescription) ogDescription.setAttribute('content', t('app.description'));
  const twitterTitle = $('meta[name="twitter:title"]');
  if (twitterTitle) twitterTitle.setAttribute('content', t('app.title'));
  const twitterDescription = $('meta[name="twitter:description"]');
  if (twitterDescription) twitterDescription.setAttribute('content', t('app.description'));
  const ogLocale = $('meta[property="og:locale"]');
  if (ogLocale) ogLocale.setAttribute('content', getLang() === 'en' ? 'en_US' : 'es_ES');
  const ogLocaleAlt = $('meta[property="og:locale:alternate"]');
  if (ogLocaleAlt) ogLocaleAlt.setAttribute('content', getLang() === 'en' ? 'es_ES' : 'en_US');
  const ogImageAlt = $('meta[property="og:image:alt"]');
  if (ogImageAlt) ogImageAlt.setAttribute('content', t('app.title'));
}

function applyHeader() {
  const wordmark = $('#wordmark');
  if (wordmark) {
    wordmark.setAttribute('aria-label', `GeoDojo — ${t('nav.home')}`);
    wordmark.setAttribute('title', t('nav.home'));
  }
  const switcher = $('#lang-switch');
  if (switcher) {
    switcher.setAttribute('aria-label', t('a11y.languageToggle'));
    for (const button of $$('.lang-button', switcher)) {
      const lang = button.dataset.lang;
      button.setAttribute('aria-pressed', String(lang === getLang()));
      button.removeAttribute('aria-label');
      button.setAttribute('title', t(`lang.${lang}`));
    }
  }
  const skip = $('#skip-link');
  if (skip) skip.textContent = t('a11y.skip');
}

async function installApp() {
  if (!deferredInstallPrompt) return;
  const prompt = deferredInstallPrompt;
  deferredInstallPrompt = null;
  prompt.prompt();
  try {
    await prompt.userChoice;
  } catch {
    /* el navegador decide */
  }
  renderFooter();
}

function renderFooter() {
  const footer = $('#site-footer');
  if (!footer) return;
  clear(footer);

  const support = el('a', {
    class: 'btn btn-primary footer-support-button',
    href: DONATE_URL,
    target: '_blank',
    rel: 'noopener noreferrer',
    'aria-label': t('donate.buttonAria'),
  }, [icon('cup', 'icon icon-small'), el('span', { text: t('donate.button') })]);

  const supportCard = el('section', { class: 'footer-support-card', 'aria-labelledby': 'footer-support-title' }, [
    el('span', { class: 'footer-support-icon', 'aria-hidden': 'true' }, [icon('cup')]),
    el('div', { class: 'footer-support-copy' }, [
      el('p', { class: 'footer-support-title', id: 'footer-support-title', text: t('footer.supportTitle') }),
      el('p', { class: 'footer-support-text', text: t('footer.supportText') }),
    ]),
    support,
  ]);

  const install = !isStandalone() && deferredInstallPrompt
    ? el('button', {
        class: 'footer-link footer-install',
        type: 'button',
        onclick: installApp,
      }, [el('span', { class: 'footer-arrow', 'aria-hidden': 'true', text: '↓' }), el('span', { text: t('footer.install') })])
    : null;
  const iosHint = !isStandalone() && !deferredInstallPrompt && isIOS()
    ? el('p', { class: 'footer-install-hint', text: t('footer.iosInstall') })
    : null;

  const credits = el('p', { class: 'footer-credits' }, [
    `${t('footer.dataLabel')}: `,
    el('a', {
      class: 'footer-link',
      href: 'https://github.com/mledoze/countries',
      target: '_blank',
      rel: 'noopener noreferrer',
      text: 'mledoze/countries',
    }),
    ` (${t('footer.license')}) · ${t('footer.flagsLabel')}: `,
    el('a', {
      class: 'footer-link',
      href: 'https://flagcdn.com',
      target: '_blank',
      rel: 'noopener noreferrer',
      text: 'flagcdn.com',
    }),
  ]);

  const bottom = el('div', { class: 'footer-bottom' }, [
    el('div', { class: 'footer-brand' }, [
      el('span', { class: 'footer-brand-name', text: 'GeoDojo' }),
      el('p', {
        class: 'footer-copyright',
        text: t('footer.copyright', { year: new Date().getFullYear() }),
      }),
    ]),
    el('div', { class: 'footer-meta' }, [install, credits, iosHint]),
  ]);

  footer.append(el('div', { class: 'footer-inner' }, [supportCard, bottom]));
}

function renderChrome() {
  applyHeader();
  renderFooter();
  applyDocumentMeta();
}

function showScreen(name) {
  const changed = state.screen !== name;
  clearQuestionTimer();
  state.screen = name;
  for (const screen of $$('.screen')) {
    screen.hidden = screen.dataset.screen !== name;
  }
  document.body.dataset.screen = name;
  const footer = $('#site-footer');
  if (footer) footer.hidden = name === 'quiz';
  if (changed) scrollTop();
}

function showHome({ focus = true } = {}) {
  saveCurrentRound();
  state.round = null;
  state.summary = null;
  state.setupMode = null;
  showScreen('home');
  renderHome({ focus });
}

function showProgress({ focus = true } = {}) {
  state.round = null;
  state.summary = null;
  showScreen('progress');
  renderProgress({ focus });
}

function isGlobalMode(mode) {
  return GLOBAL_MODES.has(mode);
}

function startRound(mode) {
  const continent = isGlobalMode(mode) ? 'all' : state.continent;
  const size = state.duration === 'unlimited' ? 'unlimited' : Number(state.duration);
  state.mode = mode;
  state.summary = null;
  state.round = createRound(mode, continent, { avoidFirst: state.lastCountryCode, size });
  state.round.timerSeconds = state.timer;
  state.round.timeLeft = state.timer;
  state.round.deadline = null;
  showScreen('quiz');
  renderQuiz({ focus: true });
}

function dailySeed() {
  return Number(dailyDateKey().replaceAll('-', ''));
}

function startSpecialRound(mode) {
  if (mode === 'review') {
    startReviewRound();
    return;
  }
  if (mode === 'daily') {
    if (getDailyToday()) {
      toast(t('daily.already'));
      document.getElementById('daily-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const saved = loadSavedRound();
    if (saved?.round?.format === 'daily') {
      resumeSavedRound();
      return;
    }
  }
  state.mode = mode;
  state.summary = null;
  let round;
  if (mode === 'daily') {
    round = createRound('mixed', 'all', {
      size: DAILY_SIZE,
      seed: dailySeed(),
      useReview: false,
    });
    round.dailyDate = dailyDateKey();
  } else {
    round = createRound('mixed', 'all', {
      size: 'unlimited',
      avoidFirst: state.lastCountryCode,
    });
  }
  round.mode = mode;
  round.format = mode;
  round.timerSeconds = 0;
  round.timeLeft = null;
  round.deadline = null;
  round.lifelines = null;
  if (mode === 'timeAttack') {
    round.globalSeconds = TIME_ATTACK_SECONDS;
    round.globalLeft = TIME_ATTACK_SECONDS;
    round.globalDeadline = null;
  }
  if (mode === 'survival') {
    round.survivalOver = false;
  }
  state.round = round;
  showScreen('quiz');
  renderQuiz({ focus: true });
}

function startReviewRound(codes = null) {
  let countries;
  if (codes?.length) {
    const wanted = new Set(codes);
    countries = COUNTRIES.filter((country) => wanted.has(country.code));
  } else {
    countries = getReviewCountries().map((item) => item.country);
  }
  const unique = [...new Map(countries.map((country) => [country.code, country])).values()];
  if (!unique.length) {
    toast(t('review.empty'));
    return;
  }
  const round = createRound('mixed', 'all', {
    size: Math.min(unique.length, 10),
    pool: unique,
    useReview: false,
    avoidFirst: state.lastCountryCode,
  });
  round.mode = 'review';
  round.format = 'review';
  round.reviewCodes = unique.map((country) => country.code);
  round.timerSeconds = 0;
  round.timeLeft = null;
  round.deadline = null;
  round.lifelines = null;
  state.mode = 'review';
  state.summary = null;
  state.round = round;
  showScreen('quiz');
  renderQuiz({ focus: true });
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function modeRow(mode) {
  const bestPct = getModeStats(mode).bestPct;
  const number = MODES.indexOf(mode) + 1;
  return el('button', {
    class: `mode-row${mode === 'mixed' ? ' mixed' : ''}${FORMAT_MODES.includes(mode) ? ' format' : ''}`,
    type: 'button',
    dataset: { mode },
    onclick: () => (FORMAT_MODES.includes(mode) ? startSpecialRound(mode) : openSetup(mode)),
  }, [
    el('span', { class: 'row-num', text: pad2(number) }),
    el('span', { class: 'row-name', text: modeLabel(mode) }),
    el('span', { class: 'row-practice', text: t(`mode.${mode}.practice`) }),
    el('span', { class: 'row-record', text: bestPct ? `${bestPct}%` : '—' }),
    icon('arrowRight', 'row-arrow icon icon-small'),
  ]);
}

function reviewCard(items) {
  return el('section', { class: 'home-tool review-tool' }, [
    el('p', { class: 'tool-eyebrow', text: t('home.reviewTitle') }),
    el('p', { class: 'tool-title', text: t(items.length === 1 ? 'home.reviewTextOne' : 'home.reviewText', { n: items.length }) }),
    el('p', { class: 'tool-meta', text: t('home.reviewMeta') }),
    el('button', {
      class: 'btn btn-secondary tool-button',
      type: 'button',
      onclick: () => startReviewRound(),
    }, [icon('book', 'icon icon-small'), el('span', { text: t('home.reviewAction', { n: Math.min(items.length, 10) }) })]),
  ]);
}

function dailyCard() {
  const today = getDailyToday();
  const daily = loadDaily();
  if (today) {
    return el('section', { class: 'home-tool daily-tool', id: 'daily-card' }, [
      el('p', { class: 'tool-eyebrow', text: t('home.dailyTitle') }),
      el('p', { class: 'daily-score', text: t('home.dailyDone', { score: today.score, total: today.total }) }),
      el('p', { class: 'daily-squares', 'aria-hidden': 'true', text: dailySquares(today.results || []) }),
      el('p', { class: 'tool-meta', text: t(daily.streak === 1 ? 'home.dailyStreakOne' : 'home.dailyStreak', { n: daily.streak }) }),
      el('button', {
        class: 'btn btn-secondary tool-button',
        type: 'button',
        onclick: () => shareDailyResult(today, daily.streak),
      }, [icon('share', 'icon icon-small'), el('span', { text: t('home.dailyShare') })]),
    ]);
  }
  return el('section', { class: 'home-tool daily-tool', id: 'daily-card' }, [
    el('p', { class: 'tool-eyebrow', text: t('home.dailyTitle') }),
    el('p', { class: 'tool-title', text: t('home.dailyText') }),
    el('button', {
      class: 'btn btn-primary tool-button',
      type: 'button',
      onclick: () => startSpecialRound('daily'),
    }, [icon('calendar', 'icon icon-small'), el('span', { text: t('home.dailyPlay') })]),
  ]);
}

function renderHome({ focus = false } = {}) {
  const screen = $('#screen-home');
  clear(screen);
  const global = getGlobal();
  const pctText = pad2(global.pct);
  const savedRound = loadSavedRound();
  const reviewItems = getReviewCountries();

  const hero = el('section', { class: 'home-hero' }, [
    el('div', { class: 'home-title-block' }, [
      el('span', { class: 'home-rule', 'aria-hidden': 'true' }),
      el('h1', { class: 'home-title', tabindex: '-1' }, [
        t('home.heroTitle1'),
        ' ',
        el('br'),
        t('home.heroTitle2'),
      ]),
    ]),
    el('div', { class: 'home-copy' }, [
      el('p', { class: 'home-lead', text: t('home.heroLead') }),
      el('div', { class: 'home-actions' }, [
        el('button', {
          class: 'btn btn-primary home-start',
          type: 'button',
          onclick: () => openSetup('mixed'),
        }, [
          el('span', { text: t('home.start') }),
          icon('arrowRight', 'icon icon-small'),
        ]),
        savedRound
          ? el('button', {
              class: 'btn btn-secondary home-resume',
              type: 'button',
              onclick: () => resumeSavedRound(),
            }, [icon('compass', 'icon icon-small'), el('span', { text: t('home.resume') })])
          : null,
      ]),
    ]),
  ]);

  const chipButtons = [
    chipEl('all', t('continent.all'), COUNTRIES.length),
    ...CONTINENTS.map((c) => chipEl(c.key, continentLabel(c.key), continentCountries(c.key).length)),
  ];
  const hint = el('p', {
    class: 'filter-hint',
    id: 'filter-hint',
    text: t('home.continentHint'),
    hidden: state.continent === 'all',
  });
  const progressReadout = el('button', {
    class: 'progress-readout',
    type: 'button',
    onclick: () => showProgress(),
  }, [
    el('span', { text: t('home.progressPct', { pct: pctText }) }),
    icon('arrowRight', 'icon icon-small'),
  ]);
  const filter = el('div', { class: 'home-filter' }, [
    el('div', { class: 'filter-group' }, [
      el('span', { class: 'filter-label', id: 'continent-label', text: t('home.continentLabel') }),
      el('div', {
        class: 'chips',
        role: 'group',
        'aria-labelledby': 'continent-label',
      }, chipButtons),
    ]),
    progressReadout,
    hint,
  ]);

  const tableHead = el('div', { class: 'mode-head', 'aria-hidden': 'true' }, [
    el('span', { text: t('home.table.no') }),
    el('span', { text: t('home.table.mode') }),
    el('span', { text: t('home.table.practice') }),
    el('span', { text: t('home.table.record') }),
    el('span', { 'aria-hidden': 'true' }),
  ]);
  const modeTable = el('div', {
    class: 'mode-table',
    role: 'group',
    'aria-labelledby': 'modes-label',
  }, [tableHead, ...MODES.map(modeRow)]);

  const modes = el('section', { class: 'modes-block', 'aria-labelledby': 'modes-label' }, [
    el('div', { class: 'modes-head' }, [
      el('h2', { id: 'modes-label', text: t('home.modesLabel') }),
      el('span', { text: t('home.modesCount', { n: pad2(MODES.length) }) }),
    ]),
    modeTable,
  ]);

  const homeTools = el('div', { class: 'home-tools' }, [
    reviewItems.length ? reviewCard(reviewItems) : null,
    dailyCard(),
  ]);

  screen.append(hero, filter, homeTools, modes);
  if (focus) focusHeading($('.home-title', screen));
}

function openSetup(mode) {
  state.setupMode = mode;
  state.round = null;
  state.summary = null;
  showScreen('setup');
  renderSetup({ focus: true });
}

function renderSetup({ focus = false } = {}) {
  const mode = state.setupMode;
  if (!mode) {
    showHome();
    return;
  }
  const screen = $('#screen-setup');
  clear(screen);

  const globalMode = isGlobalMode(mode);
  const where = continentLabel(globalMode ? 'all' : state.continent);
  const modeName = modeLabel(mode);
  const bestPct = getModeStats(mode).bestPct;

  const back = el('button', {
    class: 'text-button',
    type: 'button',
    onclick: () => showHome(),
  }, [icon('arrowLeft', 'icon icon-small'), el('span', { text: t('setup.back') })]);

  const header = el('div', { class: 'setup-head' }, [
    el('p', { class: 'eyebrow' }, [
      el('span', { class: 'eyebrow-rule', 'aria-hidden': 'true' }),
      el('span', { text: t('setup.eyebrow') }),
    ]),
    el('h1', {
      class: 'screen-title setup-title',
      tabindex: '-1',
      text: t('setup.title'),
    }),
    el('p', { class: 'setup-context', text: `${modeName} · ${where}` }),
  ]);

  const durationButtons = DURATIONS.map((key) => {
    const active = state.duration === key;
    const label = key === 'unlimited' ? t('home.durationUnlimited') : key;
    return el('button', {
      class: `duration-button${active ? ' is-active' : ''}`,
      type: 'button',
      dataset: { duration: key },
      'aria-pressed': String(active),
      onclick: () => setDuration(key),
    }, [el('span', { text: label })]);
  });

  const timerButtons = TIMERS.map((value) => {
    const active = state.timer === value;
    const label = value === 0 ? t('setup.timerOff') : t('setup.timerSeconds', { n: value });
    return el('button', {
      class: `duration-button timer-button${active ? ' is-active' : ''}`,
      type: 'button',
      dataset: { timer: String(value) },
      'aria-pressed': String(active),
      onclick: () => setTimer(value),
    }, [el('span', { text: label })]);
  });

  const card = el('div', { class: 'setup-card' }, [
    el('div', { class: 'setup-grid' }, [
      el('div', { class: 'setup-mode' }, [
        el('p', { class: 'section-label', text: t('setup.modeLabel') }),
        el('p', { class: 'setup-mode-name', text: modeName }),
        el('p', { class: 'setup-mode-desc', text: t(`mode.${mode}.desc`) }),
      ]),
      el('div', { class: 'setup-meta' }, [
        el('div', { class: 'setup-meta-item' }, [
          el('span', { text: t('setup.filterLabel') }),
          el('strong', { text: where }),
        ]),
        el('div', { class: 'setup-meta-item' }, [
          el('span', { text: t('setup.recordLabel') }),
          el('strong', { text: bestPct ? `${bestPct}%` : '—' }),
        ]),
      ]),
    ]),
    el('div', { class: 'setup-duration' }, [
      el('p', { class: 'section-label', text: t('home.durationLabel') }),
      el('div', {
        class: 'duration-switch',
        role: 'group',
        'aria-label': t('a11y.durationFilter'),
      }, durationButtons),
      el('p', {
        class: 'setup-duration-hint',
        id: 'setup-duration-hint',
        text: durationHintText(),
      }),
      el('p', {
        class: 'setup-lifelines',
        id: 'setup-lifelines',
        text: t('setup.lifelines', {
          start: LIFELINE_CONFIG.start,
          max: LIFELINE_CONFIG.max,
          streak: LIFELINE_CONFIG.streak,
        }),
        hidden: state.duration !== 'unlimited',
      }),
    ]),
    el('div', { class: 'setup-timer' }, [
      el('p', { class: 'section-label', text: t('setup.timerLabel') }),
      el('div', {
        class: 'duration-switch',
        role: 'group',
        'aria-label': t('a11y.timerFilter'),
      }, timerButtons),
      el('p', {
        class: 'setup-timer-hint',
        id: 'setup-timer-hint',
        text: timerHintText(),
      }),
    ]),
    el('div', { class: 'setup-actions' }, [
      el('button', {
        class: 'btn btn-primary setup-start',
        type: 'button',
        onclick: () => startRound(mode),
      }, [el('span', { text: t('setup.start') }), icon('arrowRight', 'icon icon-small')]),
      el('button', {
        class: 'btn btn-secondary',
        type: 'button',
        onclick: () => showHome(),
      }, [el('span', { text: t('setup.back') })]),
    ]),
  ]);

  screen.append(back, header, card);
  if (focus) focusHeading($('.setup-title', screen));
}

function chipEl(key, label, count) {
  const active = key === state.continent;
  return el('button', {
    class: `chip${active ? ' is-active' : ''}`,
    type: 'button',
    dataset: { key },
    'aria-pressed': String(active),
    onclick: () => {
      state.continent = key;
      saveContinent(key);
      for (const chip of $$('.chip')) {
        const isActive = chip.dataset.key === key;
        chip.classList.toggle('is-active', isActive);
        chip.setAttribute('aria-pressed', String(isActive));
      }
      const hint = $('#filter-hint');
      if (hint) hint.hidden = key === 'all';
    },
  }, [
    el('span', { class: 'chip-label', text: label }),
    el('span', { class: 'chip-count', text: String(count) }),
  ]);
}

function buildStimulus(question, firstQuestion) {
  const country = question.country;
  const flagLoad = firstQuestion ? 'eager' : 'lazy';

  if (question.mode === 'flag' || question.mode === 'flagCapital' || question.mode === 'flagContinent') {
    return el('div', { class: 'stimulus stimulus-flag' }, [
      el('div', { class: 'flag-stage' }, [
        flagImg(country.code, { size: 'w320', className: 'flag flag-large', loading: flagLoad, srcset: true }),
      ]),
    ]);
  }

  if (question.mode === 'flagDetail') {
    const detail = question.detail || { zoom: 2.2, x: 50, y: 50 };
    const detailStyle = [
      `background-image:url("${flagUrl(country.code, 'w640')}")`,
      `background-size:${Math.round(detail.zoom * 100)}% auto`,
      `background-position:${detail.x}% ${detail.y}%`,
    ].join(';');
    return el('div', { class: 'stimulus stimulus-detail' }, [
      el('div', {
        class: 'flag-detail',
        role: 'img',
        'aria-label': t('stimulus.flagDetailLabel'),
        style: detailStyle,
      }),
      el('p', { class: 'stimulus-label', text: t('stimulus.flagDetailLabel') }),
    ]);
  }

  if (question.mode === 'countryFlag') {
    return null;
  }

  if (question.mode === 'capital') {
    return el('div', { class: 'stimulus stimulus-capital' }, [
      el('p', { class: 'stimulus-kicker', text: countryName(country) }),
      el('div', { class: 'flag-stage flag-stage-small' }, [
        flagImg(country.code, { size: 'w320', className: 'flag flag-medium', loading: flagLoad, srcset: true }),
      ]),
    ]);
  }

  if (question.mode === 'reverse' || question.mode === 'capitalFlag') {
    return el('div', { class: 'stimulus stimulus-reverse' }, [
      el('p', { class: 'stimulus-label', text: t('stimulus.capitalLabel') }),
      el('p', { class: 'capital-display', text: capitalName(country) }),
    ]);
  }

  if (question.mode === 'continentCountry') {
    return el('div', { class: 'stimulus stimulus-continent-name' }, [
      el('p', { class: 'stimulus-label', text: t('stimulus.continentLabel') }),
      el('p', { class: 'continent-display', text: continentLabel(country.continent.en) }),
    ]);
  }

  if (question.mode === 'neighbors') {
    return el('div', { class: 'stimulus stimulus-continent' }, [
      el('div', { class: 'country-head' }, [
        el('span', { class: 'country-flag' }, [
          flagImg(question.target.code, { size: 'w320', className: 'flag flag-continent', loading: flagLoad, srcset: true }),
        ]),
        el('p', { class: 'stimulus-kicker', text: countryName(question.target) }),
      ]),
    ]);
  }

  if (question.mode === 'oddOneOut') {
    return el('div', { class: 'stimulus stimulus-odd' }, [
      el('p', { class: 'stimulus-label', text: t('stimulus.oddLabel') }),
    ]);
  }

  return el('div', { class: 'stimulus stimulus-continent' }, [
    el('div', { class: 'country-head' }, [
      el('span', { class: 'country-flag' }, [
        flagImg(country.code, { size: 'w320', className: 'flag flag-continent', loading: flagLoad, srcset: true }),
      ]),
      el('p', { class: 'stimulus-kicker', text: countryName(country) }),
    ]),
  ]);
}

function buildLifelines(round) {
  const { charges, max } = round.lifelines;
  const disabled = round.answered || charges <= 0;

  const eliminate = el('button', {
    class: 'lifeline-button',
    type: 'button',
    id: 'lifeline-eliminate',
    'aria-label': t('quiz.eliminateAria'),
    disabled: disabled || round.eliminated.length > 0,
    onclick: () => useEliminate(),
  }, [
    el('span', { class: 'lifeline-button-mark', 'aria-hidden': 'true', text: '−2' }),
    el('span', { text: t('quiz.eliminate') }),
  ]);

  const skip = el('button', {
    class: 'lifeline-button',
    type: 'button',
    id: 'lifeline-skip',
    'aria-label': t('quiz.skipAria'),
    disabled,
    onclick: () => useSkip(),
  }, [
    el('span', { class: 'lifeline-button-mark', 'aria-hidden': 'true', text: '→' }),
    el('span', { text: t('quiz.skip') }),
  ]);

  return el('div', {
    class: 'lifeline-bar',
    role: 'group',
    'aria-label': t('a11y.lifelines'),
  }, [
    el('span', { class: 'lifeline-label' }, [
      el('span', { class: 'lifeline-square', 'aria-hidden': 'true' }),
      el('span', { text: t('quiz.lifelines') }),
      el('span', { class: 'lifeline-count' }, [
        el('strong', { id: 'lifeline-count', text: String(charges) }),
        el('span', { class: 'lifeline-count-max', text: `/${max}` }),
      ]),
    ]),
    el('div', { class: 'lifeline-actions' }, [eliminate, skip]),
    el('span', {
      class: 'lifeline-hint',
      id: 'lifeline-hint',
      text: lifelineHintText(round),
    }),
  ]);
}

function syncLifelineUI(round) {
  if (!round?.lifelines) return;
  const count = $('#lifeline-count');
  if (count) count.textContent = String(round.lifelines.charges);
  const eliminate = $('#lifeline-eliminate');
  if (eliminate) {
    eliminate.disabled = round.answered || round.lifelines.charges <= 0 || round.eliminated.length > 0;
  }
  const skip = $('#lifeline-skip');
  if (skip) {
    skip.disabled = round.answered || round.lifelines.charges <= 0;
  }
  const hint = $('#lifeline-hint');
  if (hint) hint.textContent = lifelineHintText(round);
}

function useEliminate() {
  const round = state.round;
  if (!round?.lifelines) return;
  const indices = eliminateOptions(round);
  if (!indices.length) return;
  for (const index of indices) {
    const button = $(`#screen-quiz .option[data-index="${index}"]`);
    if (!button) continue;
    button.disabled = true;
    button.classList.add('is-eliminated');
    button.setAttribute('aria-disabled', 'true');
    button.append(el('span', { class: 'sr-only', text: t('a11y.eliminatedOption') }));
  }
  syncLifelineUI(round);
  $('#question-title')?.focus({ preventScroll: true });
  saveCurrentRound();
}

function useSkip() {
  const round = state.round;
  if (!round?.lifelines) return;
  if (!skipQuestion(round)) return;
  clearQuestionTimer();
  toast(t('toast.questionSkipped'));
  renderQuiz({ focus: true });
}

function renderQuiz({ focus = false } = {}) {
  const round = state.round;
  if (!round) {
    showHome();
    return;
  }
  const question = currentQuestion(round);
  if (!question) {
    finishRound();
    return;
  }

  const screen = $('#screen-quiz');
  clear(screen);
  clearQuestionTimer();

  const exit = el('button', {
    class: 'text-button',
    type: 'button',
    'aria-label': t('quiz.exitAria'),
    onclick: () => showHome(),
  }, [icon('arrowLeft', 'icon icon-small'), el('span', { text: t('quiz.exit') })]);

  const topActions = el('div', { class: 'quiz-top-actions' }, [
    exit,
    round.unlimited
      ? el('button', {
          class: 'text-button finish',
          type: 'button',
          'aria-label': t('quiz.finishAria'),
          onclick: () => {
            if (state.round?.answers.length) finishRound();
            else showHome();
          },
        }, [el('span', { text: t('quiz.finish') }), icon('check', 'icon icon-small')])
      : null,
  ]);

  const streakChip = el('span', {
    class: 'streak-chip',
    id: 'streak-chip',
  }, [el('span', { class: 'streak-square', 'aria-hidden': 'true' }), el('span', { id: 'streak-text', text: t('round.streak', { n: round.streak }) })]);

  const isTimeAttack = round.format === 'timeAttack';
  const timerLeft = isTimeAttack
    ? (round.globalLeft ?? round.globalSeconds ?? 0)
    : (round.timeLeft ?? round.timerSeconds ?? 0);
  const timerChip = (round.timerSeconds || isTimeAttack)
    ? el('span', {
        class: 'timer-chip',
        id: 'timer-chip',
        role: 'timer',
        'aria-live': 'off',
        'aria-label': t('quiz.timerAria', { n: timerLeft }),
        hidden: round.answered,
      }, [
        el('span', { class: 'timer-square', 'aria-hidden': 'true' }),
        el('span', { class: 'timer-label', text: t('quiz.timer') }),
        el('span', { class: 'timer-value' }, [
          el('strong', { id: 'timer-value', text: String(timerLeft) }),
          el('span', { class: 'timer-unit', text: 's' }),
        ]),
      ])
    : null;

  const progressText = round.format === 'timeAttack'
    ? t('round.progressTimeAttack', { n: round.index + 1 })
    : round.format === 'survival'
      ? t('round.progressSurvival', { n: round.index + 1 })
      : round.unlimited
        ? t('round.progressUnlimited', { n: round.index + 1 })
        : t('round.progress', { n: round.index + 1, total: round.size });

  const top = el('div', { class: 'quiz-top' }, [
    topActions,
    el('div', { class: 'quiz-meta' }, [
      el('span', { class: 'quiz-progress-text', text: progressText }),
      el('div', { class: 'quiz-meta-chips' }, [timerChip, streakChip]),
    ]),
  ]);

  const progressTrack = round.unlimited
    ? el('div', {
        class: 'progress-track is-endless',
        role: 'progressbar',
        'aria-label': t('a11y.progress'),
        'aria-valuetext': t('home.durationUnlimited'),
      }, [el('span', { class: 'progress-fill', id: 'progress-fill' })])
    : el('div', {
        class: 'progress-track',
        role: 'progressbar',
        'aria-label': t('a11y.progress'),
        'aria-valuemin': '0',
        'aria-valuemax': String(round.size),
        'aria-valuenow': String(round.index + (round.answered ? 1 : 0)),
      }, [el('span', { class: 'progress-fill', id: 'progress-fill' })]);
  const progressFill = $('.progress-fill', progressTrack);
  progressFill.style.width = round.unlimited
    ? '100%'
    : `${((round.index + (round.answered ? 1 : 0)) / round.size) * 100}%`;

  const stimulus = buildStimulus(question, round.index === 0);
  const title = el('h1', {
    class: 'question-title',
    id: 'question-title',
    tabindex: '-1',
    text: questionPrompt(question),
  });

  const flagChoices = question.mode === 'countryFlag' || question.mode === 'capitalFlag';
  const options = el('div', {
    class: flagChoices ? 'options options-flags' : 'options',
    role: 'group',
    'aria-labelledby': 'question-title',
  });
  question.options.forEach((option, index) => {
    const label = optionLabel(question, option);
    const eliminated = round.eliminated?.includes(index);
    const content = flagChoices
      ? [
          el('span', { class: 'option-num', text: String(index + 1) }),
          el('span', { class: 'option-flag' }, [
            flagImg(option.code, { size: 'w320', className: 'flag option-flag-img', loading: round.index === 0 ? 'eager' : 'lazy', srcset: true }),
          ]),
          el('span', { class: 'sr-only', text: t('a11y.flagOption', { country: label }) }),
        ]
      : [
          el('span', { class: 'option-num', text: String(index + 1) }),
          el('span', { class: 'option-label' }, question.mode === 'reverse' && option.code
            ? [flagMini(option.code), el('span', { text: label })]
            : [el('span', { text: label })]),
        ];
    const button = el('button', {
      class: `${flagChoices ? 'option option-flag-option' : 'option'}${eliminated ? ' is-eliminated' : ''}`,
      type: 'button',
      dataset: { index: String(index) },
      disabled: eliminated,
      onclick: () => answerAt(index),
    }, content);
    if (eliminated) {
      button.setAttribute('aria-disabled', 'true');
      button.append(el('span', { class: 'sr-only', text: t('a11y.eliminatedOption') }));
    }
    options.append(button);
  });

  const feedback = el('p', {
    class: 'feedback',
    id: 'feedback',
    role: 'status',
    'aria-live': 'polite',
  });

  const nextLabel = round.format === 'survival' && round.survivalOver
    ? t('btn.finish')
    : (!round.unlimited && round.index + 1 === round.size ? t('btn.finish') : t('btn.next'));
  const next = el('button', {
    class: 'btn btn-primary next-button',
    id: 'next-button',
    type: 'button',
    hidden: true,
    onclick: () => advance(),
  }, [el('span', { text: nextLabel }), icon('arrowRight', 'icon icon-small')]);

  const centeredFlag = ['flag', 'flagCapital', 'flagContinent'].includes(question.mode);
  const countryFlagMode = question.mode === 'countryFlag';
  const main = el('div', {
    class: `question-main${centeredFlag ? ' is-flag-centered' : ''}${countryFlagMode ? ' is-country-flag' : ''}`,
  }, [stimulus, title]);
  const answers = el('div', { class: 'question-answers' }, [options, feedback, next]);
  const card = el('div', {
    class: `question-card${countryFlagMode ? ' is-country-flag' : ''}`,
  }, [main, answers]);

  const foot = el('div', { class: 'quiz-foot' }, [
    el('span', { class: 'quiz-score', id: 'quiz-score', text: t('round.score', { n: round.score }) }),
    el('span', { class: 'key-hint', text: round.lifelines ? t('quiz.hintLifelines') : t('quiz.hint') }),
  ]);

  screen.append(top, progressTrack, ...(round.lifelines ? [buildLifelines(round)] : []), card, foot);

  if (round.answered && round.lastAnswer) {
    paintAnswer(round.lastAnswer, { focusNext: false });
  } else {
    startRoundTimer(round);
  }

  if (focus) focusHeading(title);
  saveCurrentRound();
}

function feedbackText(result) {
  const question = result.question;
  if (question.mode === 'countryFlag' || question.mode === 'capitalFlag') {
    if (result.timeout) return t('fb.timeout.flag');
    return result.correct ? t('fb.correct') : t('fb.wrong.flag');
  }
  if (result.timeout) {
    if (question.mode === 'flagCapital') {
      return t('fb.timeout.flagCapital', {
        capital: answerLabel(question),
        country: countryName(question.country),
      });
    }
    return t('fb.timeout', { respuesta: answerLabel(question) });
  }
  if (question.mode === 'flagCapital') {
    const vars = {
      capital: answerLabel(question),
      country: countryName(question.country),
    };
    return result.correct
      ? t('fb.correct.flagCapital', vars)
      : t('fb.wrong.flagCapital', vars);
  }
  return result.correct
    ? t('fb.correct')
    : t('fb.wrong', { respuesta: answerLabel(question) });
}

function paintAnswer(result, { focusNext = true } = {}) {
  const round = state.round;
  if (!round) return;
  const question = result.question;
  const feedback = $('#feedback');
  const next = $('#next-button');

  for (const button of $$('#screen-quiz .option')) {
    const index = Number(button.dataset.index);
    button.disabled = true;
    if (index === question.correctIndex) {
      button.classList.add('is-correct');
      button.append(icon('check', 'option-mark'));
      button.append(el('span', { class: 'sr-only', text: t('a11y.correctAnswer') }));
    } else if (result.optionIndex !== null && index === result.optionIndex) {
      button.classList.add('is-wrong');
      button.append(icon('cross', 'option-mark'));
      button.append(el('span', { class: 'sr-only', text: t('a11y.wrongAnswer') }));
    } else {
      button.classList.add('is-dim');
    }
  }

  if (feedback) {
    clear(feedback);
    feedback.classList.add(result.correct ? 'is-correct' : 'is-wrong');
    feedback.append(
      icon(result.correct ? 'check' : 'cross', 'icon icon-small'),
      el('span', { text: feedbackText(result) }),
    );
  }

  if (next) next.hidden = false;

  const timerChip = $('#timer-chip');
  if (timerChip) timerChip.hidden = true;

  const score = $('#quiz-score');
  if (score) score.textContent = t('round.score', { n: round.score });
  const streakText = $('#streak-text');
  if (streakText) streakText.textContent = t('round.streak', { n: round.streak });

  const track = $('.progress-track');
  const fill = $('#progress-fill');
  if (track && fill) {
    if (round.unlimited) {
      track.setAttribute('aria-valuetext', t('home.durationUnlimited'));
    } else {
      const value = round.index + 1;
      track.setAttribute('aria-valuenow', String(value));
      fill.style.width = `${(value / round.size) * 100}%`;
    }
  }

  if (result.correct && round.streak >= 3) {
    const chip = $('#streak-chip');
    if (chip && !prefersReducedMotion()) {
      chip.classList.remove('is-pulsing');
      void chip.offsetWidth;
      chip.classList.add('is-pulsing');
    }
  }

  syncLifelineUI(round);

  if (focusNext && next) next.focus({ preventScroll: true });
}

function answerAt(index) {
  const round = state.round;
  if (!round || round.answered) return;
  const result = answerCurrent(round, index);
  if (!result) return;
  pauseGlobalTimer(round);
  clearQuestionTimer();
  round.deadline = null;
  recordAnswer(round.mode, result.question.country.code, result.correct);
  paintAnswer(result);
  if (round.format === 'survival' && !result.correct) {
    round.survivalOver = true;
    const label = $('#next-button span');
    if (label) label.textContent = t('btn.finish');
  }
  if (result.lifelineEarned) {
    const count = $('#lifeline-count');
    if (count && !prefersReducedMotion()) {
      count.classList.remove('is-earned');
      void count.offsetWidth;
      count.classList.add('is-earned');
    }
    toast(t('toast.lifelineEarned', { n: LIFELINE_CONFIG.streak }));
  }
  saveCurrentRound();
}

function advance() {
  const round = state.round;
  if (!round || !round.answered) return;
  clearQuestionTimer();
  if (round.format === 'survival' && round.survivalOver) {
    finishRound();
    return;
  }
  if (round.unlimited) {
    advanceRound(round);
    renderQuiz({ focus: true });
    return;
  }
  if (round.index + 1 >= round.size || isRoundFinished(round)) {
    finishRound();
    return;
  }
  advanceRound(round);
  renderQuiz({ focus: true });
}

function finishRound() {
  const round = state.round;
  if (!round) return;
  clearQuestionTimer();
  clearSavedRound();
  const total = round.unlimited ? round.answers.length : (round.size || round.answers.length);
  if (!total) {
    if (round.format === 'timeAttack' || round.format === 'survival') {
      state.summary = { round, newBest: false, previousBest: null, total: 0 };
      showScreen('summary');
      renderSummary({ focus: true });
      return;
    }
    showHome();
    return;
  }
  let dailyStreak = 0;
  if (round.format === 'daily') dailyStreak = recordDailyResult(round);
  const { newBest, previousBest, unlocked } = recordRound(round.mode, round.score, total, {
    unlimited: round.unlimited,
    bestStreak: round.bestStreak,
    dailyStreak,
  });
  const last = round.questions[round.questions.length - 1];
  state.lastCountryCode = last?.country.code || null;
  state.summary = { round, newBest, previousBest, total, unlocked };
  showScreen('summary');
  renderSummary({ focus: true });
  if (!round.unlimited && round.score === total) confetti();
}

function renderSummary({ focus = false } = {}) {
  const summary = state.summary;
  if (!summary) {
    showHome();
    return;
  }
  const { round, newBest } = summary;
  const total = summary.total ?? (round.unlimited ? round.answers.length : round.size);
  const screen = $('#screen-summary');
  clear(screen);

  const mode = modeLabel(round.mode);
  const where = continentLabel(round.continentKey);
  const ratio = total ? round.score / total : 0;
  const noteKey = round.format === 'timeAttack'
    ? 'summary.note.timeAttack'
    : round.format === 'survival'
      ? 'summary.note.survival'
      : round.format === 'daily'
        ? 'summary.note.daily'
        : round.unlimited ? 'summary.note.endless'
          : round.score === total ? 'summary.note.perfect'
            : ratio >= 0.7 ? 'summary.note.high'
              : ratio >= 0.4 ? 'summary.note.mid'
                : 'summary.note.low';

  const header = el('div', { class: 'summary-head' }, [
    el('p', { class: 'eyebrow' }, [
      el('span', { class: 'eyebrow-rule', 'aria-hidden': 'true' }),
      el('span', { text: t('summary.eyebrow') }),
    ]),
    el('h1', { class: 'screen-title summary-title', tabindex: '-1', text: t('summary.title') }),
    el('p', { class: 'summary-context', text: `${mode} · ${where}${round.unlimited ? ' · ∞' : ''}${round.lifelines?.used ? ` · ${t('summary.lifelinesUsed', { n: round.lifelines.used })}` : ''}` }),
  ]);

  const scoreHero = el('div', { class: 'score-hero' }, [
    el('p', { class: 'score-label', text: t(round.unlimited ? 'summary.endlessScore' : 'summary.score') }),
    el('p', { class: 'score-number' }, [
      el('strong', { text: String(round.score) }),
      el('span', { class: 'score-total', text: round.unlimited ? '∞' : `/${total}` }),
    ]),
    newBest
      ? el('p', { class: 'record-badge' }, [icon('award', 'icon icon-small'), el('span', { text: t('summary.record') })])
      : null,
  ]);

  const bestStreak = el('div', { class: 'summary-stat' }, [
    el('span', { class: 'stat-square', 'aria-hidden': 'true' }),
    el('span', { class: 'summary-stat-label', text: t('summary.best_streak') }),
    el('strong', { class: 'summary-stat-value', text: String(round.bestStreak) }),
  ]);

  const breakdownRows = roundBreakdown(round).map((row) => {
    const percent = pct(row.correct, row.total);
    const fill = el('span', { class: 'stat-fill' });
    fill.style.width = `${percent}%`;
    return el('div', { class: 'stat-row' }, [
      el('div', { class: 'stat-row-top' }, [
        el('span', { class: 'stat-row-label', text: continentLabel(row.key) }),
        el('span', { class: 'stat-row-value', text: `${row.correct}/${row.total}` }),
      ]),
      el('div', { class: 'stat-track', 'aria-hidden': 'true' }, [fill]),
    ]);
  });

  const breakdown = el('section', { class: 'summary-breakdown', 'aria-labelledby': 'breakdown-title' }, [
    el('h2', { class: 'section-label', id: 'breakdown-title', text: t('summary.breakdown') }),
    el('div', { class: 'stat-list' }, breakdownRows),
  ]);

  const note = el('p', { class: 'summary-note', text: t(noteKey) });

  const unlocked = summary.unlocked || [];
  const unlockedSection = unlocked.length
    ? el('section', { class: 'summary-unlocked', 'aria-labelledby': 'summary-unlocked-title' }, [
        el('h2', { class: 'section-label', id: 'summary-unlocked-title', text: t('summary.unlocked') }),
        el('div', { class: 'summary-unlocked-list' }, unlocked.map((id) => el('span', { class: 'summary-unlocked-item' }, [
          icon('award', 'icon icon-small'),
          el('span', { text: t(`achievements.${id}`) }),
        ]))),
      ])
    : null;

  const mistakes = round.answers.filter((answer) => !answer.correct && answer.question);
  const errorSection = mistakes.length
    ? el('section', { class: 'summary-errors', 'aria-labelledby': 'summary-errors-title' }, [
        el('h2', { class: 'section-label', id: 'summary-errors-title', text: t('summary.errors') }),
        el('div', { class: 'error-list' }, mistakes.map((answer) => el('div', { class: 'error-row' }, [
          flagMini(answer.question.country.code),
          el('div', { class: 'error-copy' }, [
            el('strong', { text: countryName(answer.question.country) }),
            el('span', { text: `${t('summary.answer')}: ${answerLabel(answer.question)}` }),
          ]),
        ]))),
        el('button', {
          class: 'btn btn-secondary error-practice',
          type: 'button',
          onclick: () => startReviewRound(mistakes.map((answer) => answer.question.country.code)),
        }, [icon('book', 'icon icon-small'), el('span', { text: t('summary.practiceErrors') })]),
      ])
    : null;

  const replay = round.format === 'daily'
    ? null
    : el('button', {
        class: 'btn btn-primary',
        type: 'button',
        onclick: () => {
          if (round.mode === 'review') {
            startReviewRound(round.reviewCodes);
            return;
          }
          if (FORMAT_MODES.includes(round.mode)) {
            startSpecialRound(round.mode);
            return;
          }
          startRound(round.mode);
        },
      }, [
        icon('compass', 'icon icon-small'),
        el('span', { text: t('btn.again') }),
      ]);

  const actions = el('div', { class: 'summary-actions' }, [
    replay,
    el('button', { class: 'btn btn-secondary', type: 'button', onclick: () => showHome() }, [
      el('span', { text: t('btn.home') }),
    ]),
    el('button', { class: 'btn btn-ghost', type: 'button', onclick: () => shareCurrentResult(round) }, [
      icon('share', 'icon icon-small'),
      el('span', { text: t('btn.share') }),
    ]),
  ]);

  screen.append(
    header,
    el('div', { class: 'summary-card' }, [scoreHero, bestStreak, note, unlockedSection, breakdown, errorSection, actions]),
  );

  if (focus) focusHeading($('.summary-title', screen));
}

function achievementsSection() {
  const unlocked = getAchievements();
  const cards = ACHIEVEMENTS.map((entry) => {
    const isUnlocked = Boolean(unlocked[entry.id]);
    return el('article', { class: `achievement${isUnlocked ? ' is-unlocked' : ' is-locked'}` }, [
      el('span', { class: 'achievement-icon', 'aria-hidden': 'true' }, [icon(entry.icon)]),
      el('div', { class: 'achievement-copy' }, [
        el('strong', { text: t(`achievements.${entry.id}`) }),
        el('span', { text: t(`achievements.${entry.id}.desc`) }),
      ]),
    ]);
  });
  return el('section', { class: 'achievements-section', 'aria-labelledby': 'achievements-title' }, [
    el('h2', { class: 'section-label', id: 'achievements-title', text: t('achievements.title') }),
    el('div', { class: 'achievements-grid' }, cards),
  ]);
}

function calendarSection() {
  const activity = getActivity();
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayKey = localDateKey(today);
  const days = [];
  for (let offset = 27; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const key = localDateKey(date);
    const rounds = Number(activity[key]?.rounds) || 0;
    days.push(el('span', {
      class: `calendar-day${rounds ? ' is-active' : ''}${key === todayKey ? ' is-today' : ''}`,
      role: 'img',
      title: t('calendar.day', { date: key, rounds }),
      'aria-label': t('calendar.day', { date: key, rounds }),
    }));
  }
  return el('section', { class: 'calendar-section', 'aria-labelledby': 'calendar-title' }, [
    el('h2', { class: 'section-label', id: 'calendar-title', text: t('calendar.title') }),
    el('div', { class: 'calendar-grid' }, days),
    el('p', { class: 'calendar-legend', text: t('calendar.legend') }),
  ]);
}

function renderProgress({ focus = false } = {}) {
  const screen = $('#screen-progress');
  clear(screen);

  const back = el('button', {
    class: 'text-button',
    type: 'button',
    onclick: () => showHome(),
  }, [icon('arrowLeft', 'icon icon-small'), el('span', { text: t('stats.back') })]);

  const header = el('div', { class: 'progress-head' }, [
    el('p', { class: 'eyebrow' }, [
      el('span', { class: 'eyebrow-rule', 'aria-hidden': 'true' }),
      el('span', { text: t('stats.eyebrow') }),
    ]),
    el('h1', { class: 'screen-title', tabindex: '-1', text: t('stats.title') }),
  ]);
  screen.append(back, header);

  if (!hasData()) {
    screen.append(el('div', { class: 'empty-state' }, [
      icon('compass', 'empty-icon'),
      el('p', { class: 'empty-title', text: t('stats.empty') }),
      el('p', { class: 'empty-hint', text: t('stats.emptyHint') }),
      el('button', { class: 'btn btn-primary', type: 'button', onclick: () => showHome() }, [
        el('span', { text: t('stats.play') }),
        icon('arrowRight', 'icon icon-small'),
      ]),
    ]));
    if (focus) focusHeading($('.screen-title', screen));
    return;
  }

  const global = getGlobal();
  const globalBlock = el('section', { class: 'progress-global' }, [
    el('p', { class: 'section-label', text: t('stats.global') }),
    el('p', { class: 'big-percent' }, [
      el('strong', { text: String(global.pct) }),
      el('span', { class: 'percent-sign', text: '%' }),
    ]),
    el('p', { class: 'progress-global-sub', text: t('stats.globalSub', { correct: global.correct, seen: global.seen }) }),
  ]);

  const continentRows = getContinentRows().map((row) => statRow({
    label: continentLabel(row.key),
    value: row.seen ? `${row.pct}%` : t('stats.emptyMode'),
    sub: row.seen ? t('stats.reviewSeen', { correct: row.correct, seen: row.seen }) : '',
    percent: row.pct,
    muted: !row.seen,
  }));

  const modeRows = getModeRows().map((row) => statRow({
    label: modeLabel(row.mode),
    value: row.attempts ? `${row.pct}%` : t('stats.emptyMode'),
    sub: row.attempts
      ? `${row.attempts === 1 ? t('stats.attemptOne') : t('stats.attempts', { n: row.attempts })} · ${t('stats.record', { pct: row.bestPct })}`
      : '',
    percent: row.pct,
    muted: !row.attempts,
  }));

  const statsGrid = el('div', { class: 'stats-grid' }, [
    el('section', { class: 'stats-section', 'aria-labelledby': 'stats-continent-title' }, [
      el('h2', { class: 'section-label', id: 'stats-continent-title', text: t('stats.byContinent') }),
      el('div', { class: 'stat-list' }, continentRows),
    ]),
    el('section', { class: 'stats-section', 'aria-labelledby': 'stats-mode-title' }, [
      el('h2', { class: 'section-label', id: 'stats-mode-title', text: t('stats.byMode') }),
      el('div', { class: 'stat-list' }, modeRows),
    ]),
  ]);

  const review = getReviewCountries();
  const reviewSection = el('section', { class: 'review-section', 'aria-labelledby': 'review-title' }, [
    el('h2', { class: 'section-label', id: 'review-title', text: t('stats.review') }),
    el('p', { class: 'review-hint', text: t('stats.reviewHint') }),
    review.length
      ? el('ul', { class: 'review-list' }, review.map((item) => el('li', { class: 'review-chip' }, [
          flagMini(item.country.code),
          el('span', { class: 'review-name', text: countryName(item.country) }),
          el('span', {
            class: 'review-count',
            text: t('stats.reviewSeen', { correct: item.correct, seen: item.seen }),
          }),
        ])))
      : el('p', { class: 'review-empty', text: t('stats.reviewEmpty') }),
  ]);

  const resetButton = el('button', {
    class: 'text-button danger',
    type: 'button',
    onclick: () => {
      confirm.hidden = false;
      resetButton.hidden = true;
      confirmYes.focus();
    },
  }, [el('span', { text: t('stats.reset') })]);

  const confirmYes = el('button', {
    class: 'btn btn-danger',
    type: 'button',
    onclick: () => {
      clearStats();
      clearSavedRound();
      try {
        localStorage.removeItem(DAILY_KEY);
      } catch {
        /* sin almacenamiento */
      }
      toast(t('toast.cleared'));
      renderProgress({ focus: true });
    },
  }, [el('span', { text: t('stats.resetYes') })]);

  const confirmCancel = el('button', {
    class: 'btn btn-secondary',
    type: 'button',
    onclick: () => {
      confirm.hidden = true;
      resetButton.hidden = false;
      resetButton.focus();
    },
  }, [el('span', { text: t('stats.resetCancel') })]);

  const confirm = el('div', { class: 'reset-confirm', hidden: true }, [
    el('p', { class: 'reset-text', text: t('stats.resetConfirm') }),
    el('div', { class: 'reset-actions' }, [confirmYes, confirmCancel]),
  ]);

  const reset = el('section', { class: 'reset-section' }, [resetButton, confirm]);

  screen.append(globalBlock, statsGrid, achievementsSection(), calendarSection(), reviewSection, reset);
  if (focus) focusHeading($('.screen-title', screen));
}

function statRow({ label, value, sub, percent, muted }) {
  const fill = el('span', { class: 'stat-fill' });
  fill.style.width = `${percent}%`;
  return el('div', { class: `stat-row${muted ? ' is-muted' : ''}` }, [
    el('div', { class: 'stat-row-top' }, [
      el('span', { class: 'stat-row-label', text: label }),
      el('span', { class: 'stat-row-value', text: value }),
    ]),
    el('div', { class: 'stat-track', 'aria-hidden': 'true' }, [fill]),
    sub ? el('span', { class: 'stat-row-sub', text: sub }) : null,
  ]);
}

async function sharePage() {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const shareData = {
    title: t('share.title'),
    text: t('share.text'),
    url: url.toString(),
  };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }
    const ok = await copyText(url.toString());
    toast(ok ? t('toast.copied') : t('toast.copyFailed'));
  } catch (error) {
    if (error?.name === 'AbortError') return;
    const ok = await copyText(url.toString());
    toast(ok ? t('toast.copied') : t('toast.copyFailed'));
  }
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* sigue el fallback */
  }
  try {
    const area = el('textarea', { class: 'sr-only', 'aria-hidden': 'true' });
    area.value = text;
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function renderCurrent() {
  if (state.screen === 'quiz') renderQuiz({ focus: false });
  else if (state.screen === 'summary') renderSummary({ focus: false });
  else if (state.screen === 'progress') renderProgress({ focus: false });
  else if (state.screen === 'setup') renderSetup({ focus: false });
  else renderHome({ focus: false });
}

function isInteractive(target) {
  return target instanceof Element && Boolean(target.closest('button, a, input, select, textarea'));
}

function bindGlobalEvents() {
  $('#wordmark')?.addEventListener('click', () => showHome());

  window.addEventListener('pagehide', saveCurrentRound);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveCurrentRound();
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    renderFooter();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    renderFooter();
    toast(t('toast.appInstalled'));
  });

  $('#lang-switch')?.addEventListener('click', (event) => {
    const button = event.target.closest('.lang-button');
    if (!button) return;
    const lang = button.dataset.lang;
    if (lang === getLang()) return;
    setLang(lang);
    renderChrome();
    renderCurrent();
    syncLangBlocks();
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') {
      if (state.screen !== 'home') {
        event.preventDefault();
        showHome();
      }
      return;
    }
    if (state.screen !== 'quiz' || !state.round) return;

    if (!state.round.answered && state.round.lifelines) {
      const key = event.key.toLowerCase();
      if (key === 'e') {
        event.preventDefault();
        useEliminate();
        return;
      }
      if (key === 's') {
        event.preventDefault();
        useSkip();
        return;
      }
    }

    if (!state.round.answered && /^[1-5]$/.test(event.key)) {
      const index = Number(event.key) - 1;
      const question = currentQuestion(state.round);
      if (question && index < question.options.length) {
        event.preventDefault();
        answerAt(index);
      }
      return;
    }

    if (state.round.answered && (event.key === 'Enter' || event.key === ' ') && !isInteractive(event.target)) {
      event.preventDefault();
      advance();
    }
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(new URL('../sw.js', import.meta.url).href, { updateViaCache: 'none' })
      .catch(() => {
        /* sin service worker: la app sigue funcionando online */
      });
  });
}

// Bloques estáticos bilingües del contenido SEO del home: el bloque visible
// sigue al idioma activo sin re-renderizar nada (data-lang-block="es|en").
function syncLangBlocks() {
  const lang = getLang();
  for (const block of document.querySelectorAll('[data-lang-block]')) {
    block.hidden = block.dataset.langBlock !== lang;
  }
}

// Deep-link ?mode= usado por las páginas de contenido (banderas.html, etc.):
// abre directamente la preparación del modo pedido.
function handleModeParam() {
  const mode = new URLSearchParams(window.location.search).get('mode');
  if (!mode || !MODES.includes(mode)) return;
  if (FORMAT_MODES.includes(mode)) startSpecialRound(mode);
  else openSetup(mode);
}

function init() {
  initLang();
  renderChrome();
  bindGlobalEvents();
  renderHome({ focus: false });
  document.body.dataset.screen = 'home';
  syncLangBlocks();
  handleModeParam();
  // El footer arranca oculto para que no se pinte en una posición provisional
  // antes de que exista la pantalla de inicio (CLS).
  const footer = $('#site-footer');
  if (footer) footer.hidden = false;
  document.body.classList.add('is-ready');
  registerServiceWorker();
}

init();
