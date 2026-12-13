// GeoDojo — motor de rondas: selección ponderada, distractores del mismo continente y puntuación.

import { COUNTRIES, CONTINENTS } from '../data/countries.js';
import { BORDERS } from '../data/borders.js';
import { t, pick, SPECIFIC_MODES } from './i18n.js';
import { getReviewCodes } from './stats.js';

export const ROUND_SIZE = 10;
const REVIEW_SHARE = 0.4;

export const LIFELINE_CONFIG = {
  start: 2,
  max: 3,
  streak: 5,
};

const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));
const CONTENT_BY_KEY = new Map(CONTINENTS.map((c) => [c.key, c]));

// Vecinos razonables para el caso raro de un continente con menos de 14 países.
const NEIGHBOURS = {
  Africa: ['Europe', 'Asia', 'The Americas'],
  Asia: ['Europe', 'Africa', 'Oceania'],
  Europe: ['Asia', 'Africa'],
  'The Americas': ['Europe', 'Oceania', 'Africa'],
  Oceania: ['Asia', 'The Americas'],
};

let random = Math.random;

function mulberry32(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6D2B79F5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sample(items, count) {
  return shuffle(items).slice(0, count);
}

export function continentCountries(key) {
  if (!key || key === 'all') return COUNTRIES;
  return COUNTRIES.filter((country) => country.continent.en === key);
}

const GLOBAL_POOL_MODES = new Set([
  'continent', 'mixed', 'flagContinent', 'continentCountry', 'oddOneOut',
]);

function hasSameContinentNeighbor(country) {
  return (BORDERS[country.code] || []).some((code) => {
    const neighbor = BY_CODE.get(code);
    return neighbor && neighbor.continent.en === country.continent.en;
  });
}

export function countryPool(mode, continentKey) {
  if (GLOBAL_POOL_MODES.has(mode)) return COUNTRIES;
  const pool = continentCountries(continentKey);
  if (mode === 'neighbors') return pool.filter(hasSameContinentNeighbor);
  return pool;
}

export function countryName(country) {
  return pick(country.name);
}

export function capitalName(country) {
  return pick(country.capital);
}

export function countryContinentLabel(country) {
  return pick(country.continent);
}

function optionKey(mode, country) {
  if (mode === 'capital' || mode === 'flagCapital') {
    return `${country.capital.es}\u0000${country.capital.en}`;
  }
  return `${country.name.es}\u0000${country.name.en}`;
}

function distractorCountries(country, mode) {
  const seen = new Set([optionKey(mode, country)]);
  const chosen = [];
  const addFrom = (list) => {
    for (const candidate of shuffle(list)) {
      if (candidate.code === country.code) continue;
      const key = optionKey(mode, candidate);
      if (seen.has(key)) continue;
      seen.add(key);
      chosen.push(candidate);
      if (chosen.length === 3) break;
    }
  };

  addFrom(COUNTRIES.filter((c) => c.continent.en === country.continent.en));

  if (chosen.length < 3) {
    const neighbours = NEIGHBOURS[country.continent.en] || [];
    for (const key of neighbours) {
      if (chosen.length === 3) break;
      addFrom(COUNTRIES.filter((c) => c.continent.en === key));
    }
  }
  if (chosen.length < 3) addFrom(COUNTRIES); // último recurso, nunca debería ocurrir
  return chosen;
}

function mixedQuestionModes(count) {
  let types = [];
  while (types.length < count) types = types.concat(shuffle(SPECIFIC_MODES));
  return shuffle(types.slice(0, count));
}

function buildQuestion(mode, country) {
  if (mode === 'continent' || mode === 'flagContinent') {
    const correctIndex = CONTINENTS.findIndex((c) => c.key === country.continent.en);
    return {
      mode,
      country,
      options: CONTINENTS,
      correctIndex,
    };
  }

  if (mode === 'continentCountry') {
    const others = shuffle(COUNTRIES.filter((candidate) => candidate.continent.en !== country.continent.en)).slice(0, 3);
    const options = shuffle([country, ...others]);
    return {
      mode,
      country,
      options,
      correctIndex: options.findIndex((candidate) => candidate.code === country.code),
    };
  }

  if (mode === 'oddOneOut') {
    const base = shuffle(CONTINENTS.filter((continent) => continent.key !== country.continent.en))[0];
    const sameContinent = shuffle(COUNTRIES.filter((candidate) => candidate.continent.en === base.key)).slice(0, 3);
    const options = shuffle([country, ...sameContinent]);
    return {
      mode,
      country,
      options,
      correctIndex: options.findIndex((candidate) => candidate.code === country.code),
    };
  }

  if (mode === 'neighbors') {
    let target = country;
    if (!hasSameContinentNeighbor(target)) {
      target = shuffle(COUNTRIES.filter(hasSameContinentNeighbor))[0];
    }
    const neighborCodes = BORDERS[target.code] || [];
    const neighbors = neighborCodes.map((code) => BY_CODE.get(code)).filter(Boolean);
    const sameContinentNeighbors = neighbors.filter(
      (neighbor) => neighbor.continent.en === target.continent.en,
    );
    const answer = shuffle(sameContinentNeighbors)[0];
    const forbidden = new Set([target.code, ...neighborCodes, answer.code]);
    let distractors = shuffle(COUNTRIES.filter(
      (candidate) => candidate.continent.en === target.continent.en && !forbidden.has(candidate.code),
    )).slice(0, 3);
    if (distractors.length < 3) {
      const extra = shuffle(COUNTRIES.filter((candidate) => !forbidden.has(candidate.code) && !distractors.includes(candidate)));
      distractors = distractors.concat(extra.slice(0, 3 - distractors.length));
    }
    const options = shuffle([answer, ...distractors]);
    return {
      mode,
      country: answer,
      target,
      options,
      correctIndex: options.findIndex((candidate) => candidate.code === answer.code),
    };
  }

  const distractors = distractorCountries(country, mode);
  const options = shuffle([country, ...distractors]);
  const question = {
    mode,
    country,
    options,
    correctIndex: options.findIndex((c) => c.code === country.code),
  };

  if (mode === 'flagDetail') {
    const seed = [...country.code].reduce((sum, character) => sum + character.charCodeAt(0), 0);
    question.detail = {
      zoom: 1.9 + (seed % 4) * 0.25,
      x: 20 + ((seed * 7) % 60),
      y: 20 + ((seed * 13) % 60),
    };
  }

  return question;
}

function countrySequence(pool, count, reviewCodes, avoidFirst) {
  const poolByCode = new Set(pool.map((c) => c.code));
  const reviewPool = reviewCodes
    .map((code) => BY_CODE.get(code))
    .filter((country) => country && poolByCode.has(country.code));
  const reviewTarget = Math.min(reviewPool.length, Math.round(count * REVIEW_SHARE), count);
  const picked = sample(reviewPool, reviewTarget).map((country) => country.code);

  let remaining = shuffle(pool.filter((country) => !picked.includes(country.code)));
  while (picked.length < count) {
    if (!remaining.length) {
      const last = picked[picked.length - 1];
      remaining = shuffle(pool.filter((country) => country.code !== last));
      if (!remaining.length) remaining = shuffle(pool);
    }
    picked.push(remaining.shift().code);
  }

  let countries = shuffle(picked.map((code) => BY_CODE.get(code)));
  if (avoidFirst && countries[0]?.code === avoidFirst && countries.length > 1) {
    const swapIndex = 1 + Math.floor(random() * (countries.length - 1));
    [countries[0], countries[swapIndex]] = [countries[swapIndex], countries[0]];
  }
  return countries;
}

// Ronda de tamaño configurable; 'unlimited' crea una secuencia que se extiende sola.
export function createRound(mode, continentKey = 'all', { avoidFirst = null, size = ROUND_SIZE, seed = null, useReview = true, pool = null } = {}) {
  const previousRandom = random;
  if (seed !== null && seed !== undefined) random = mulberry32(seed);
  try {
    const unlimited = size === 'unlimited' || size === null || size === Infinity;
    const requested = Number(size);
    const count = unlimited
      ? ROUND_SIZE
      : Math.max(1, Math.min(200, Number.isFinite(requested) ? Math.floor(requested) : ROUND_SIZE));

    const sourcePool = pool || countryPool(mode, continentKey);
    const countries = countrySequence(sourcePool, count, useReview ? getReviewCodes() : [], avoidFirst);
    const questionModes = mode === 'mixed' ? mixedQuestionModes(countries.length) : null;
    const questions = countries.map((country, index) => buildQuestion(
      questionModes ? questionModes[index] : mode,
      country,
    ));

    return {
      mode,
      sourceMode: mode,
      continentKey,
      questions,
      index: 0,
      size: unlimited ? null : count,
      unlimited,
      answered: false,
      lastAnswer: null,
      eliminated: [],
      lifelines: unlimited
        ? { charges: LIFELINE_CONFIG.start, max: LIFELINE_CONFIG.max, used: 0 }
        : null,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answers: [],
    };
  } finally {
    random = previousRandom;
  }
}

export function currentQuestion(round) {
  return round.questions[round.index] || null;
}

export function answerCurrent(round, optionIndex) {
  if (round.answered) return round.lastAnswer;
  const question = currentQuestion(round);
  if (!question || optionIndex < 0 || optionIndex >= question.options.length) return null;
  if (round.eliminated?.includes(optionIndex)) return null;

  const correct = optionIndex === question.correctIndex;
  let lifelineEarned = false;
  round.answered = true;
  round.answers.push({
    code: question.country.code,
    continent: question.country.continent.en,
    correct,
    question,
    optionIndex,
  });
  if (correct) {
    round.score += 1;
    round.streak += 1;
    round.bestStreak = Math.max(round.bestStreak, round.streak);
    if (
      round.lifelines
      && round.lifelines.charges < round.lifelines.max
      && round.streak % LIFELINE_CONFIG.streak === 0
    ) {
      round.lifelines.charges += 1;
      lifelineEarned = true;
    }
  } else {
    round.streak = 0;
  }
  round.lastAnswer = {
    question,
    optionIndex,
    correct,
    correctIndex: question.correctIndex,
    answerLabel: answerLabel(question),
    lifelineEarned,
  };
  return round.lastAnswer;
}

export function eliminateOptions(round) {
  if (!round?.lifelines || round.answered) return [];
  if (round.lifelines.charges <= 0 || round.eliminated?.length) return [];
  const question = currentQuestion(round);
  if (!question) return [];
  const wrong = question.options
    .map((_, index) => index)
    .filter((index) => index !== question.correctIndex);
  if (wrong.length < 2) return [];
  const picked = shuffle(wrong).slice(0, 2);
  round.eliminated = picked;
  round.lifelines.charges -= 1;
  round.lifelines.used += 1;
  return picked;
}

export function skipQuestion(round) {
  if (!round?.lifelines || round.answered) return false;
  if (round.lifelines.charges <= 0) return false;
  round.lifelines.charges -= 1;
  round.lifelines.used += 1;
  advanceRound(round);
  return true;
}

export function expireQuestion(round) {
  if (!round || round.answered) return null;
  const question = currentQuestion(round);
  if (!question) return null;
  round.answered = true;
  round.answers.push({
    code: question.country.code,
    continent: question.country.continent.en,
    correct: false,
    question,
    optionIndex: null,
    timedOut: true,
  });
  round.streak = 0;
  round.lastAnswer = {
    question,
    optionIndex: null,
    correct: false,
    correctIndex: question.correctIndex,
    answerLabel: answerLabel(question),
    timeout: true,
    lifelineEarned: false,
  };
  return round.lastAnswer;
}

export function advanceRound(round) {
  round.index += 1;
  if (round.unlimited && round.index >= round.questions.length) {
    const lastCode = round.questions[round.questions.length - 1]?.country.code;
    const batch = createRound(round.sourceMode || round.mode, round.continentKey, { avoidFirst: lastCode, size: ROUND_SIZE });
    round.questions.push(...batch.questions);
  }
  round.answered = false;
  round.lastAnswer = null;
  round.eliminated = [];
  round.timeLeft = round.timerSeconds ?? null;
  round.deadline = null;
  return currentQuestion(round);
}

export function isRoundFinished(round) {
  if (round.unlimited) return false;
  return round.index >= round.questions.length;
}

export function questionPrompt(question) {
  const { mode, country } = question;
  if (mode === 'flag') return t('q.flag');
  if (mode === 'countryFlag') return t('q.countryFlag', { country: countryName(country) });
  if (mode === 'capital') return t('q.capital', { country: countryName(country) });
  if (mode === 'flagCapital') return t('q.flagCapital');
  if (mode === 'reverse') return t('q.reverse', { capital: capitalName(country) });
  if (mode === 'capitalFlag') return t('q.capitalFlag', { capital: capitalName(country) });
  if (mode === 'flagContinent') return t('q.flagContinent');
  if (mode === 'continentCountry') return t('q.continentCountry', { continent: countryContinentLabel(country) });
  if (mode === 'oddOneOut') return t('q.oddOneOut');
  if (mode === 'neighbors') return t('q.neighbors', { country: countryName(question.target) });
  if (mode === 'flagDetail') return t('q.flagDetail');
  return t('q.continent', { country: countryName(country) });
}

export function optionLabel(question, option) {
  if (question.mode === 'continent' || question.mode === 'flagContinent') {
    return t(`continent.${option.key}`);
  }
  if (question.mode === 'capital' || question.mode === 'flagCapital') return capitalName(option);
  return countryName(option);
}

export function answerLabel(question) {
  if (question.mode === 'continent' || question.mode === 'flagContinent') {
    return t(`continent.${question.country.continent.en}`);
  }
  if (question.mode === 'capital' || question.mode === 'flagCapital') return capitalName(question.country);
  return countryName(question.country);
}

export function roundBreakdown(round) {
  const rows = new Map();
  for (const answer of round.answers) {
    if (!rows.has(answer.continent)) {
      rows.set(answer.continent, { key: answer.continent, correct: 0, total: 0 });
    }
    const row = rows.get(answer.continent);
    row.total += 1;
    if (answer.correct) row.correct += 1;
  }
  return CONTINENTS.filter((c) => rows.has(c.key)).map((c) => rows.get(c.key));
}

export function continentContent(key) {
  return CONTENT_BY_KEY.get(key) || null;
}
