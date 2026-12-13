// GeoDojo — estadísticas locales y cola de repaso. Todo vive en localStorage bajo geodojo:v1:*.

import { COUNTRIES, CONTINENTS } from '../data/countries.js';
import { MODES } from './i18n.js';

const KEY = 'geodojo:v1:stats';
const ACTIVITY_KEY = 'geodojo:v1:activity';
const ACHIEVEMENTS_KEY = 'geodojo:v1:achievements';
const COUNTRY_BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

function emptyMode() {
  return { attempts: 0, correct: 0, best: 0, bestPct: 0 };
}

function emptyStats() {
  return {
    version: 1,
    rounds: 0,
    countries: {},
    modes: Object.fromEntries(MODES.map((m) => [m, emptyMode()])),
  };
}

let cache = null;

function normalize(raw) {
  const base = emptyStats();
  if (!raw || typeof raw !== 'object') return base;
  base.rounds = Number.isFinite(raw.rounds) ? raw.rounds : 0;
  if (raw.countries && typeof raw.countries === 'object') {
    for (const [code, value] of Object.entries(raw.countries)) {
      if (!COUNTRY_BY_CODE.has(code) || !value || typeof value !== 'object') continue;
      const seen = Number(value.seen) || 0;
      const correct = Math.min(Number(value.correct) || 0, seen);
      if (seen > 0) base.countries[code] = { seen, correct };
    }
  }
  if (raw.modes && typeof raw.modes === 'object') {
    for (const mode of MODES) {
      const value = raw.modes[mode];
      if (!value || typeof value !== 'object') continue;
      const attempts = Number(value.attempts) || 0;
      const legacyBest = Math.max(0, Math.min(10, Number(value.best) || 0));
      const hasBestPct = Object.prototype.hasOwnProperty.call(value, 'bestPct')
        && Number.isFinite(Number(value.bestPct));
      base.modes[mode] = {
        attempts,
        correct: Math.min(Number(value.correct) || 0, attempts),
        best: legacyBest,
        bestPct: hasBestPct
          ? Math.max(0, Math.min(100, Math.round(Number(value.bestPct))))
          : legacyBest * 10,
      };
    }
  }
  return base;
}

export function getStats() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = normalize(raw ? JSON.parse(raw) : null);
  } catch {
    cache = emptyStats();
  }
  return cache;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* modo privado o almacenamiento lleno: la sesión sigue en memoria */
  }
}

export function recordAnswer(mode, code, correct) {
  const stats = getStats();
  if (!stats.countries[code]) stats.countries[code] = { seen: 0, correct: 0 };
  const country = stats.countries[code];
  country.seen += 1;
  if (correct) country.correct += 1;
  if (stats.modes[mode]) {
    stats.modes[mode].attempts += 1;
    if (correct) stats.modes[mode].correct += 1;
  }
  persist();
}

function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getActivity() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function persistActivity(activity) {
  try {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
  } catch {
    /* sin almacenamiento */
  }
}

export function getAchievements() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export function unlockAchievement(id) {
  const unlocked = getAchievements();
  if (unlocked[id]) return false;
  unlocked[id] = dayKey();
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlocked));
  } catch {
    /* sin almacenamiento */
  }
  return true;
}

export function recordRound(mode, score, total, { unlimited = false, bestStreak = 0, dailyStreak = 0 } = {}) {
  const stats = getStats();
  if (!stats.modes[mode]) stats.modes[mode] = emptyMode();
  const safeTotal = Math.max(0, Number(total) || 0);
  const safeScore = Math.min(Math.max(0, Number(score) || 0), safeTotal);
  const previousBest = stats.modes[mode].bestPct || 0;
  if (!safeTotal) return { previousBest, newBest: false, pct: 0, unlocked: [] };
  const pct = Math.round((safeScore / safeTotal) * 100);
  const eligible = !unlimited || safeTotal >= 10;
  stats.rounds += 1;
  if (eligible) stats.modes[mode].bestPct = Math.max(previousBest, pct);
  persist();

  const day = dayKey();
  const activity = getActivity();
  const entry = activity[day] || { rounds: 0, correct: 0, total: 0 };
  activity[day] = {
    rounds: entry.rounds + 1,
    correct: entry.correct + safeScore,
    total: entry.total + safeTotal,
  };
  persistActivity(activity);

  const unlocked = [];
  const unlock = (id, condition) => {
    if (condition && unlockAchievement(id)) unlocked.push(id);
  };
  unlock('first', true);
  unlock('perfect', safeScore === safeTotal);
  unlock('streak10', bestStreak >= 10);
  unlock('streak25', bestStreak >= 25);
  unlock('streak50', bestStreak >= 50);
  unlock('explorer', Object.values(stats.modes).filter((value) => value.attempts > 0).length >= 7);
  unlock('daily3', dailyStreak >= 3);
  unlock('daily7', dailyStreak >= 7);

  return { previousBest, newBest: eligible && pct > previousBest, pct, unlocked };
}

export function getModeStats(mode) {
  return getStats().modes[mode] || emptyMode();
}

export function getModeRows() {
  const stats = getStats();
  return MODES.map((mode) => {
    const data = stats.modes[mode] || emptyMode();
    return {
      mode,
      attempts: data.attempts,
      correct: data.correct,
      best: data.best,
      bestPct: data.bestPct || 0,
      pct: data.attempts ? Math.round((data.correct / data.attempts) * 100) : 0,
    };
  });
}

export function getGlobal() {
  const stats = getStats();
  let seen = 0;
  let correct = 0;
  for (const value of Object.values(stats.countries)) {
    seen += value.seen;
    correct += value.correct;
  }
  // Compatibilidad con datos antiguos/parciales: si no hay detalle por país,
  // el total por modo sigue siendo una medida válida de práctica.
  if (seen === 0) {
    for (const value of Object.values(stats.modes)) {
      seen += value.attempts;
      correct += value.correct;
    }
  }
  return {
    seen,
    correct,
    pct: seen ? Math.round((correct / seen) * 100) : 0,
    rounds: stats.rounds,
  };
}

export function getContinentRows() {
  const stats = getStats();
  const buckets = Object.fromEntries(
    CONTINENTS.map((c) => [c.key, { key: c.key, seen: 0, correct: 0, pct: 0 }]),
  );
  for (const [code, value] of Object.entries(stats.countries)) {
    const country = COUNTRY_BY_CODE.get(code);
    if (!country) continue;
    const bucket = buckets[country.continent.en];
    if (!bucket) continue;
    bucket.seen += value.seen;
    bucket.correct += value.correct;
  }
  for (const bucket of Object.values(buckets)) {
    bucket.pct = bucket.seen ? Math.round((bucket.correct / bucket.seen) * 100) : 0;
  }
  return CONTINENTS.map((c) => buckets[c.key]);
}

// Cola de repaso: al menos dos intentos y menos del 50% de acierto.
export function getReviewCodes() {
  const stats = getStats();
  return Object.entries(stats.countries)
    .filter(([code, value]) => COUNTRY_BY_CODE.has(code) && value.seen >= 2)
    .filter(([, value]) => value.correct / value.seen < 0.5)
    .sort((a, b) => {
      const ratioA = a[1].correct / a[1].seen;
      const ratioB = b[1].correct / b[1].seen;
      if (ratioA !== ratioB) return ratioA - ratioB;
      return b[1].seen - a[1].seen;
    })
    .map(([code]) => code);
}

export function getReviewCountries() {
  const stats = getStats();
  return getReviewCodes().map((code) => {
    const country = COUNTRY_BY_CODE.get(code);
    const value = stats.countries[code];
    return { country, seen: value.seen, correct: value.correct };
  });
}

export function hasData() {
  return getGlobal().seen > 0;
}

export function clearStats() {
  cache = emptyStats();
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(ACTIVITY_KEY);
    localStorage.removeItem(ACHIEVEMENTS_KEY);
  } catch {
    /* nada que borrar */
  }
  return cache;
}
