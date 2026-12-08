// GeoDojo — i18n. Todo el texto visible pasa por t(); los datos de países ya son bilingües.

const LANG_KEY = 'geodojo:v1:lang';

const STRINGS = {
  es: {
    'app.title': 'GeoDojo — Tu gimnasio de geografía',
    'app.description': 'Practica banderas, capitales y continentes en rondas de 10, 20, 50 preguntas o ilimitadas. Gratis, bilingüe y sin anuncios.',
    'a11y.skip': 'Saltar al contenido',
    'a11y.languageToggle': 'Idioma de la interfaz',
    'a11y.continentFilter': 'Filtrar por continente',
    'a11y.durationFilter': 'Filtrar por duración',
    'a11y.modeGrid': 'Modos de juego',
    'a11y.progress': 'Progreso de la ronda',
    'a11y.currentStreak': 'Racha actual',
    'a11y.flagOption': 'Bandera de {country}',
    'a11y.correctAnswer': 'Respuesta correcta',
    'a11y.wrongAnswer': 'Tu respuesta, incorrecta',
    'a11y.accuracy': 'Acierto',
    'a11y.notification': 'Notificación',
    'lang.es': 'Español (ES)',
    'lang.en': 'Inglés (EN)',
    'nav.home': 'Ir al inicio',
    'header.topline': 'Geografía / práctica',
    'header.counts': '{countries} países · {modes} modos',
    'header.edition': 'Edición 01 / 2026',
    'home.heroTitle1': 'El mundo,',
    'home.heroTitle2': 'en orden.',
    'home.heroLead': 'Banderas, capitales y continentes con la claridad de una buena señalética. Rondas a tu medida, sin ruido.',
    'home.start': 'Jugar ahora',
    'home.startHint': 'Ronda mezclada · elige duración',
    'home.durationLabel': 'Duración',
    'home.durationUnlimited': 'Ilimitado',
    'setup.eyebrow': 'Prepara la ronda',
    'setup.title': 'Elige la duración',
    'setup.modeLabel': 'Modo',
    'setup.filterLabel': 'Continente',
    'setup.recordLabel': 'Récord',
    'setup.start': 'Comenzar',
    'setup.back': 'Volver a los modos',
    'setup.questions': '{n} preguntas',
    'setup.questionsUnlimited': 'Sin límite · termina cuando quieras',
    'home.continentLabel': 'Continente',
    'home.continentHint': 'Los modos Continentes y Mezcla siempre juegan con todo el mundo.',
    'home.modesLabel': 'Elige un modo',
    'home.modesCount': '{n} modos',
    'home.table.no': 'Nº',
    'home.table.mode': 'Modo',
    'home.table.practice': 'Qué practicas',
    'home.table.record': 'Récord',
    'home.progressPct': 'Progreso {pct}%',
    'continent.all': 'Todo el mundo',
    'continent.Africa': 'África',
    'continent.The Americas': 'América',
    'continent.Asia': 'Asia',
    'continent.Europe': 'Europa',
    'continent.Oceania': 'Oceanía',
    'mode.flag': 'Banderas',
    'mode.flag.desc': '¿De qué país es cada bandera?',
    'mode.countryFlag': 'Encuentra la bandera',
    'mode.countryFlag.desc': 'Te damos el país; tú eliges la bandera.',
    'mode.capital': 'Capitales',
    'mode.capital.desc': 'Aprende la capital de cada país.',
    'mode.flagCapital': 'Bandera y capital',
    'mode.flagCapital.desc': 'Reconoce la bandera y acierta su capital.',
    'mode.reverse': '¿De quién es esta capital?',
    'mode.reverse.desc': 'El camino inverso: capital → país.',
    'mode.continent': 'Continentes',
    'mode.continent.desc': '¿A qué continente pertenece cada país?',
    'mode.mixed': 'Mezcla',
    'mode.mixed.desc': 'Un poco de todo, pregunta a pregunta.',
    'mode.flag.practice': 'Reconocer la bandera',
    'mode.countryFlag.practice': 'Asociar país y bandera',
    'mode.capital.practice': 'Recordar la capital',
    'mode.flagCapital.practice': 'Dos pasos, una respuesta',
    'mode.reverse.practice': 'El camino inverso',
    'mode.continent.practice': 'Ubicar cada país',
    'mode.mixed.practice': 'Los seis modos, global',
    'q.flag': '¿Qué país tiene esta bandera?',
    'q.countryFlag': '¿Cuál es la bandera de {country}?',
    'q.capital': '¿Cuál es la capital de {country}?',
    'q.flagCapital': '¿Cuál es la capital de este país?',
    'q.reverse': '{capital} es la capital de…',
    'q.continent': '¿A qué continente pertenece {country}?',
    'stimulus.capitalLabel': 'Capital',
    'stimulus.countryLabel': 'País',
    'quiz.exit': 'Salir',
    'quiz.finish': 'Terminar',
    'quiz.finishAria': 'Terminar la ronda y ver el resumen',
    'quiz.exitAria': 'Salir de la ronda y volver al inicio',
    'quiz.hint': 'Teclas 1–5 para responder · Enter para seguir',
    'round.progress': 'Pregunta {n} de {total}',
    'round.progressUnlimited': 'Pregunta {n} · ∞',
    'round.streak': 'Racha {n}',
    'round.score': 'Aciertos: {n}',
    'btn.next': 'Siguiente',
    'btn.finish': 'Ver resultado',
    'btn.again': 'Jugar otra vez',
    'btn.home': 'Cambiar modo',
    'btn.share': 'Compartir',
    'btn.back': 'Volver al inicio',
    'fb.correct': '¡Correcto!',
    'fb.wrong': 'Casi. Era {respuesta}.',
    'fb.correct.flagCapital': '¡Correcto! {capital}, capital de {country}.',
    'fb.wrong.flagCapital': 'Casi. {capital} es la capital de {country}.',
    'summary.eyebrow': 'Resumen de la ronda',
    'summary.title': 'Ronda terminada',
    'summary.score': 'Puntuación',
    'summary.best_streak': 'Mejor racha',
    'summary.record': '¡Nuevo récord personal!',
    'summary.breakdown': 'Desglose por continente',
    'summary.note.10': 'Ronda perfecta. Diez de diez.',
    'summary.note.perfect': 'Ronda perfecta. Sin fallos.',
    'summary.note.endless': 'Sesión sin límite. Sigue cuando quieras.',
    'summary.endlessScore': 'Aciertos',
    'summary.note.high': 'Muy bien. El atlas completo está cerca.',
    'summary.note.mid': 'Buen ritmo. La próxima ronda sale mejor.',
    'summary.note.low': 'Todo cuenta. Ya tienes algo que repasar.',
    'share.text': 'Practico geografía en GeoDojo 🌍 Banderas, capitales y continentes.',
    'share.title': 'GeoDojo — Tu gimnasio de geografía',
    'toast.copied': 'Enlace copiado',
    'toast.copyFailed': 'No se pudo copiar el enlace',
    'toast.cleared': 'Datos borrados',
    'donate.cta': '¿Te sirvió hoy? Invítame un café ☕ (nunca es obligatorio)',
    'donate.footer': 'Apóyame',
    'donate.footerAria': 'Apóyame en Ko-fi (se abre en una pestaña nueva)',
    'donate.button': 'Invítame un café',
    'donate.buttonAria': 'Invítame un café en Ko-fi (se abre en una pestaña nueva)',
    'footer.dataLabel': 'Datos',
    'footer.flagsLabel': 'Banderas',
    'footer.license': 'ODbL',
    'footer.made': 'Hecho sin anuncios.',
    'stats.eyebrow': 'Práctica acumulada',
    'stats.title': 'Tu progreso',
    'stats.back': 'Volver al inicio',
    'stats.global': 'Acierto global',
    'stats.globalSub': 'Correctas: {correct} de {seen}',
    'stats.noAnswers': 'Sin respuestas todavía',
    'stats.byContinent': 'Por continente',
    'stats.byMode': 'Por modo',
    'stats.attempts': '{n} respuestas',
    'stats.attemptOne': '1 respuesta',
    'stats.record': 'Récord {pct}%',
    'stats.review': 'A repasar',
    'stats.reviewHint': 'Aquí aparecen los países que has fallado más de la mitad de las veces, con al menos dos intentos.',
    'stats.reviewEmpty': 'Nada pendiente. Por ahora.',
    'stats.reviewSeen': '{correct} de {seen}',
    'stats.reset': 'Borrar mis datos',
    'stats.resetConfirm': 'Se borrarán tus estadísticas y la cola de repaso. No se puede deshacer.',
    'stats.resetYes': 'Sí, borrar todo',
    'stats.resetCancel': 'Cancelar',
    'stats.empty': 'Tu atlas aún está en blanco',
    'stats.emptyHint': 'Juega una ronda y aquí empezará a dibujarse tu progreso.',
    'stats.play': 'Jugar una ronda',
    'stats.emptyMode': 'Sin datos',
  },
  en: {
    'app.title': 'GeoDojo — Your geography gym',
    'app.description': 'Practice flags, capitals and continents in 10, 20, 50-question or endless rounds. Free, bilingual and ad-free.',
    'a11y.skip': 'Skip to content',
    'a11y.languageToggle': 'Interface language',
    'a11y.continentFilter': 'Filter by continent',
    'a11y.durationFilter': 'Filter by duration',
    'a11y.modeGrid': 'Game modes',
    'a11y.progress': 'Round progress',
    'a11y.currentStreak': 'Current streak',
    'a11y.flagOption': 'Flag of {country}',
    'a11y.correctAnswer': 'Correct answer',
    'a11y.wrongAnswer': 'Your answer, incorrect',
    'a11y.accuracy': 'Accuracy',
    'a11y.notification': 'Notification',
    'lang.es': 'Spanish (ES)',
    'lang.en': 'English (EN)',
    'nav.home': 'Go home',
    'header.topline': 'Geography / practice',
    'header.counts': '{countries} countries · {modes} modes',
    'header.edition': 'Edition 01 / 2026',
    'home.heroTitle1': 'The world,',
    'home.heroTitle2': 'in order.',
    'home.heroLead': 'Flags, capitals and continents with the clarity of good signage. Rounds on your terms, no noise.',
    'home.start': 'Play now',
    'home.startHint': 'Mixed round · choose your length',
    'home.durationLabel': 'Duration',
    'home.durationUnlimited': 'Unlimited',
    'setup.eyebrow': 'Set up your round',
    'setup.title': 'Choose your length',
    'setup.modeLabel': 'Mode',
    'setup.filterLabel': 'Continent',
    'setup.recordLabel': 'Best',
    'setup.start': 'Start',
    'setup.back': 'Back to modes',
    'setup.questions': '{n} questions',
    'setup.questionsUnlimited': 'No limit · finish whenever you like',
    'home.continentLabel': 'Continent',
    'home.continentHint': 'Continents and Mix always play worldwide.',
    'home.modesLabel': 'Choose a mode',
    'home.modesCount': '{n} modes',
    'home.table.no': 'No.',
    'home.table.mode': 'Mode',
    'home.table.practice': 'What you practice',
    'home.table.record': 'Best',
    'home.progressPct': 'Progress {pct}%',
    'continent.all': 'Worldwide',
    'continent.Africa': 'Africa',
    'continent.The Americas': 'The Americas',
    'continent.Asia': 'Asia',
    'continent.Europe': 'Europe',
    'continent.Oceania': 'Oceania',
    'mode.flag': 'Flags',
    'mode.flag.desc': 'Whose flag is this?',
    'mode.countryFlag': 'Find the flag',
    'mode.countryFlag.desc': 'We give you the country; you pick the flag.',
    'mode.capital': 'Capitals',
    'mode.capital.desc': "Learn every country's capital.",
    'mode.flagCapital': 'Flag & capital',
    'mode.flagCapital.desc': 'Recognize the flag and name its capital.',
    'mode.reverse': 'Whose capital is this?',
    'mode.reverse.desc': 'The reverse way: capital → country.',
    'mode.continent': 'Continents',
    'mode.continent.desc': 'Which continent does it belong to?',
    'mode.mixed': 'Mix',
    'mode.mixed.desc': 'A bit of everything, question by question.',
    'mode.flag.practice': 'Recognize the flag',
    'mode.countryFlag.practice': 'Match country and flag',
    'mode.capital.practice': 'Recall the capital',
    'mode.flagCapital.practice': 'Two steps, one answer',
    'mode.reverse.practice': 'The reverse way',
    'mode.continent.practice': 'Place each country',
    'mode.mixed.practice': 'All six modes, worldwide',
    'q.flag': 'Which country does this flag belong to?',
    'q.countryFlag': 'Which is the flag of {country}?',
    'q.capital': 'What is the capital of {country}?',
    'q.flagCapital': 'What is the capital of this country?',
    'q.reverse': '{capital} is the capital of…',
    'q.continent': 'Which continent does {country} belong to?',
    'stimulus.capitalLabel': 'Capital',
    'stimulus.countryLabel': 'Country',
    'quiz.exit': 'Exit',
    'quiz.finish': 'Finish',
    'quiz.finishAria': 'Finish the round and see the summary',
    'quiz.exitAria': 'Leave the round and go home',
    'quiz.hint': 'Keys 1–5 to answer · Enter to continue',
    'round.progress': 'Question {n} of {total}',
    'round.progressUnlimited': 'Question {n} · ∞',
    'round.streak': 'Streak {n}',
    'round.score': 'Correct: {n}',
    'btn.next': 'Next',
    'btn.finish': 'See results',
    'btn.again': 'Play again',
    'btn.home': 'Change mode',
    'btn.share': 'Share',
    'btn.back': 'Back home',
    'fb.correct': 'Correct!',
    'fb.wrong': 'Not quite. It was {answer}.',
    'fb.correct.flagCapital': 'Correct! {capital}, capital of {country}.',
    'fb.wrong.flagCapital': 'Not quite. {capital} is the capital of {country}.',
    'summary.eyebrow': 'Round summary',
    'summary.title': 'Round complete',
    'summary.score': 'Score',
    'summary.best_streak': 'Best streak',
    'summary.record': 'New personal best!',
    'summary.breakdown': 'Breakdown by continent',
    'summary.note.10': 'Perfect round. Ten out of ten.',
    'summary.note.perfect': 'Perfect round. No misses.',
    'summary.note.endless': 'An endless session. Come back whenever you like.',
    'summary.endlessScore': 'Correct answers',
    'summary.note.high': 'Nicely done. The full atlas is close.',
    'summary.note.mid': 'Good rhythm. The next round will be better.',
    'summary.note.low': 'It all counts. Now you have something to review.',
    'share.text': "I'm practicing geography on GeoDojo 🌍 Flags, capitals and continents.",
    'share.title': 'GeoDojo — Your geography gym',
    'toast.copied': 'Link copied',
    'toast.copyFailed': "Couldn't copy the link",
    'toast.cleared': 'Data cleared',
    'donate.cta': 'Did it help today? Buy me a coffee ☕ (never required)',
    'donate.footer': 'Support me',
    'donate.footerAria': 'Support me on Ko-fi (opens in a new tab)',
    'donate.button': 'Buy me a coffee',
    'donate.buttonAria': 'Buy me a coffee on Ko-fi (opens in a new tab)',
    'footer.dataLabel': 'Data',
    'footer.flagsLabel': 'Flags',
    'footer.license': 'ODbL',
    'footer.made': 'Made without ads.',
    'stats.eyebrow': 'Practice so far',
    'stats.title': 'Your progress',
    'stats.back': 'Back home',
    'stats.global': 'Overall accuracy',
    'stats.globalSub': 'Correct: {correct} of {seen}',
    'stats.noAnswers': 'No answers yet',
    'stats.byContinent': 'By continent',
    'stats.byMode': 'By mode',
    'stats.attempts': '{n} answers',
    'stats.attemptOne': '1 answer',
    'stats.record': 'Best {pct}%',
    'stats.review': 'To review',
    'stats.reviewHint': "Countries you've missed more than half the time, with at least two attempts, show up here.",
    'stats.reviewEmpty': 'Nothing pending. For now.',
    'stats.reviewSeen': '{correct} of {seen}',
    'stats.reset': 'Clear my data',
    'stats.resetConfirm': "This will erase your stats and review queue. It can't be undone.",
    'stats.resetYes': 'Yes, erase everything',
    'stats.resetCancel': 'Cancel',
    'stats.empty': 'Your atlas is still blank',
    'stats.emptyHint': 'Play a round and your progress will start to take shape here.',
    'stats.play': 'Play a round',
    'stats.emptyMode': 'No data',
  },
};

export const SPECIFIC_MODES = ['flag', 'countryFlag', 'capital', 'flagCapital', 'reverse', 'continent'];
export const MODES = [...SPECIFIC_MODES, 'mixed'];

let current = 'es';

export function normalizeLang(value) {
  return String(value || '').toLowerCase().startsWith('en') ? 'en' : 'es';
}

export function initLang() {
  let chosen = null;
  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param) chosen = normalizeLang(param);
    if (!chosen) {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved) chosen = normalizeLang(saved);
    }
    if (!chosen && navigator.language) chosen = normalizeLang(navigator.language);
  } catch {
    chosen = null;
  }
  current = chosen || 'es';
  document.documentElement.lang = current;
  return current;
}

export function getLang() {
  return current;
}

export function setLang(lang) {
  current = normalizeLang(lang);
  document.documentElement.lang = current;
  try {
    localStorage.setItem(LANG_KEY, current);
  } catch {
    /* almacenamiento no disponible */
  }
  return current;
}

export function t(key, vars) {
  const dict = STRINGS[current] || STRINGS.es;
  let text = dict[key] ?? STRINGS.es[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function pick(obj) {
  if (!obj) return '';
  return obj[current] ?? obj.es ?? '';
}

export function continentLabel(key) {
  if (!key || key === 'all') return t('continent.all');
  return t(`continent.${key}`);
}

export function modeLabel(mode) {
  return t(`mode.${mode}`);
}
