'use strict';

const SETTINGS_KEY = 'calorietracker.settings.v1';
const LOG_KEY = 'calorietracker.log.v1';
const WORKOUTS_KEY = 'calorietracker.workouts.v1';
const WEIGHTS_KEY = 'calorietracker.weights.v1';
const MAXES_KEY = 'calorietracker.maxes.v1';
const TEMPLATES_KEY = 'calorietracker.templates.v1';
const TRASH_KEY = 'calorietracker.trash.v1';
const HABITS_KEY = 'calorietracker.habits.v1';
const IOS_HINT_KEY = 'calorietracker.installHintDismissed';

const DEFAULT_SETTINGS = {
  apiKey: '',
  baseUrl: 'https://api.deepseek.com/v1',
  model: 'deepseek-chat',
  theme: 'princess',
  showFavourites: true,
  showSeasonalThemes: true,
  targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
};

const THEME_COLORS = { princess: '#ffeef6', 'princess-dark': '#1a0f16', 'black-red': '#09090b', orange: '#fff3e6' };

const MAX_IMAGE_EDGE = 800;
const JPEG_QUALITY = 0.8;
const API_TIMEOUT_MS = 90000;

const LIMITS = {
  mealName: 80,
  ingredient: 80,
  ingredients: 20,
  calories: 20000,
  macro: 2000,
  targetCalories: 20000,
  targetMacro: 2000,
  apiKey: 500,
  baseUrl: 300,
  model: 120,
  description: 2000,
  dayDescription: 4000,
  dayMeals: 8,
  workoutFile: 12000,
  workoutText: 2000,
  id: 100,
  date: 40,
  note: 300,
  templateName: 40,
  templates: 30,
  assistantText: 1000,
};

const TRASH_TTL_DAYS = 7;

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN_DATE_KEY = '1970-01-01';

const $ = (id) => document.getElementById(id);

const el = {
  app: document.querySelector('.app'),
  homeBtn: $('homeBtn'),
  homeView: $('homeView'),
  homeCalorieBtn: $('homeCalorieBtn'),
  homeFitnessBtn: $('homeFitnessBtn'),
  homeAiInput: $('homeAiInput'),
  homeAiSend: $('homeAiSend'),
  homeAiError: $('homeAiError'),
  homeAiErrorText: $('homeAiErrorText'),
  homeAiResult: $('homeAiResult'),
  homeAiReply: $('homeAiReply'),
  homeAiApplied: $('homeAiApplied'),
  mainTabs: $('mainTabs'),
  calorieTabBtn: $('calorieTabBtn'),
  updateBanner: $('updateBanner'),
  updateReloadBtn: $('updateReloadBtn'),
  installBtn: $('installBtn'),
  fitnessBtn: $('fitnessBtn'),
  settingsBtn: $('settingsBtn'),
  iosHint: $('iosHint'),
  iosHintDismiss: $('iosHintDismiss'),
  prevDay: $('prevDay'),
  nextDay: $('nextDay'),
  dateLabel: $('dateLabel'),
  dateSub: $('dateSub'),
  todayBtn: $('todayBtn'),
  copyDayBtn: $('copyDayBtn'),
  meterCal: $('meterCal'),
  meterPro: $('meterPro'),
  meterCarb: $('meterCarb'),
  meterFat: $('meterFat'),
  calValue: $('calValue'),
  proValue: $('proValue'),
  carbValue: $('carbValue'),
  fatValue: $('fatValue'),
  calBar: $('calBar'),
  proBar: $('proBar'),
  carbBar: $('carbBar'),
  fatBar: $('fatBar'),
  calSub: $('calSub'),
  proSub: $('proSub'),
  workoutBonusHint: $('workoutBonusHint'),
  photoInput: $('photoInput'),
  cameraInput: $('cameraInput'),
  textLogBtn: $('textLogBtn'),
  mealList: $('mealList'),
  emptyState: $('emptyState'),
  favouritesSection: $('favouritesSection'),
  favouriteList: $('favouriteList'),
  confetti: $('confetti'),
  editorDialog: $('editorDialog'),
  editorForm: $('editorForm'),
  editorTitle: $('editorTitle'),
  editorClose: $('editorClose'),
  editorCancel: $('editorCancel'),
  editorSave: $('editorSave'),
  reanalyzeBtn: $('reanalyzeBtn'),
  editorBusy: $('editorBusy'),
  editorBusyText: $('editorBusyText'),
  editorError: $('editorError'),
  editorErrorText: $('editorErrorText'),
  retryBtn: $('retryBtn'),
  editorPreview: $('editorPreview'),
  editorFields: $('editorFields'),
  batchReview: $('batchReview'),
  batchList: $('batchList'),
  fName: $('fName'),
  fCal: $('fCal'),
  fPro: $('fPro'),
  fCarb: $('fCarb'),
  fFat: $('fFat'),
  fIng: $('fIng'),
  textDialog: $('textDialog'),
  textForm: $('textForm'),
  textTitle: $('textTitle'),
  textClose: $('textClose'),
  textCancel: $('textCancel'),
  textInput: $('textInput'),
  textInputLabel: $('textInputLabel'),
  textHint: $('textHint'),
  textAnalyze: $('textAnalyze'),
  settingsDialog: $('settingsDialog'),
  settingsForm: $('settingsForm'),
  settingsClose: $('settingsClose'),
  settingsCancel: $('settingsCancel'),
  sApiKey: $('sApiKey'),
  sBaseUrl: $('sBaseUrl'),
  sModel: $('sModel'),
  sFavourites: $('sFavourites'),
  sSeasonalThemes: $('sSeasonalThemes'),
  habitSummary: $('habitSummary'),
  sCal: $('sCal'),
  sPro: $('sPro'),
  sCarb: $('sCarb'),
  sFat: $('sFat'),
  exportBtn: $('exportBtn'),
  importBtn: $('importBtn'),
  importInput: $('importInput'),
  installHint: $('installHint'),
  toast: $('toast'),
  toastText: $('toastText'),
  toastAction: $('toastAction'),
  themeLockHint: $('themeLockHint'),
  greeting: $('greeting'),
  seasonGarland: $('seasonGarland'),
  seasonBackdrop: $('seasonBackdrop'),
  monthBtn: $('monthBtn'),
  dayView: $('dayView'),
  monthView: $('monthView'),
  workoutMonthView: $('workoutMonthView'),
  fitnessView: $('fitnessView'),
  monthLabel: $('monthLabel'),
  monthSub: $('monthSub'),
  prevMonth: $('prevMonth'),
  nextMonth: $('nextMonth'),
  thisMonthBtn: $('thisMonthBtn'),
  monthBack: $('monthBack'),
  weekdayRow: $('weekdayRow'),
  monthGrid: $('monthGrid'),
  sumLogged: $('sumLogged'),
  sumAvg: $('sumAvg'),
  sumOnTarget: $('sumOnTarget'),
  sumNet: $('sumNet'),
};

let settings = loadSettings();
let log = loadLog();
let workouts = loadWorkouts();
let weights = loadWeights();
let maxes = loadMaxes();
let templates = loadTemplates();
let habits = loadHabits();
let currentDate = todayKey();
let lastToday = todayKey();
let view = 'home';
let monthCursor = monthStart(new Date());
let editor = {
  source: null,
  dataUrl: null,
  description: null,
  busy: false,
  editingId: null,
  batchIndex: null,
  batchReview: false,
  batchAnalysis: false,
  reanalyzing: false,
  retry: null,
};
let deferredPrompt = null;
let toastTimer = 0;
let toastHideTimer = 0;
let toastActionHandler = null;

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {};
    const targets = raw.targets && typeof raw.targets === 'object' ? raw.targets : {};
    const loaded = {
      ...clone(DEFAULT_SETTINGS),
      ...raw,
      apiKey: String(raw.apiKey || '').slice(0, LIMITS.apiKey),
      baseUrl: String(raw.baseUrl || '').slice(0, LIMITS.baseUrl),
      model: String(raw.model || '').slice(0, LIMITS.model),
      theme: normalizeTheme(raw.theme),
      showFavourites: raw.showFavourites !== false,
      showSeasonalThemes: raw.showSeasonalThemes !== false,
      targets: {
        calories: positiveOr(targets.calories, DEFAULT_SETTINGS.targets.calories, LIMITS.targetCalories),
        protein: positiveOr(targets.protein, DEFAULT_SETTINGS.targets.protein, LIMITS.targetMacro),
        carbs: positiveOr(targets.carbs, DEFAULT_SETTINGS.targets.carbs, LIMITS.targetMacro),
        fat: positiveOr(targets.fat, DEFAULT_SETTINGS.targets.fat, LIMITS.targetMacro),
      },
    };
    delete loaded.profileSex;
    return loaded;
  } catch {
    return clone(DEFAULT_SETTINGS);
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    touchSavedAt();
  } catch {
    toast('Could not save settings: storage is full or blocked.');
  }
  scheduleMirror();
}

function normalizeLogMealEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rawIngredients = Array.isArray(raw.ingredients)
    ? raw.ingredients
    : typeof raw.ingredients === 'string'
      ? raw.ingredients.split(/\n|,/)
      : [];
  const ingredients = rawIngredients
    .map((item) => String(item).trim().slice(0, LIMITS.ingredient))
    .filter(Boolean)
    .slice(0, LIMITS.ingredients);
  return {
    ...raw,
    id:
      typeof raw.id === 'string' && raw.id
        ? raw.id.slice(0, LIMITS.id)
        : `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name:
      String(raw.name || 'Meal')
        .trim()
        .slice(0, LIMITS.mealName) || 'Meal',
    calories: Math.round(safeNumber(raw.calories, LIMITS.calories)),
    protein: safeNumber(raw.protein, LIMITS.macro),
    carbs: safeNumber(raw.carbs, LIMITS.macro),
    fat: safeNumber(raw.fat, LIMITS.macro),
    ingredients,
  };
}

function loadLog() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out = {};
    Object.keys(raw).forEach((dateKey) => {
      if (!isValidDateKey(dateKey)) return;
      const list = Array.isArray(raw[dateKey]) ? raw[dateKey] : [];
      const cleaned = list.map(normalizeLogMealEntry).filter(Boolean);
      if (cleaned.length) out[dateKey] = cleaned;
    });
    return out;
  } catch {
    return {};
  }
}

function saveLog() {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
    touchSavedAt();
  } catch {
    toast('Could not save the meal: storage is full or blocked.');
  }
  if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
  scheduleMirror();
}

function loadWorkouts() {
  try {
    return normalizeWorkoutsStore(JSON.parse(localStorage.getItem(WORKOUTS_KEY) || '{}'));
  } catch {
    return {};
  }
}

function saveWorkouts() {
  try {
    localStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts));
    touchSavedAt();
  } catch {
    toast('Could not save the workout: storage is full or blocked.');
  }
  if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
  scheduleMirror();
}

function loadWeights() {
  try {
    return normalizeWeightStore(JSON.parse(localStorage.getItem(WEIGHTS_KEY) || '{}'));
  } catch {
    return {};
  }
}

function saveWeights() {
  try {
    localStorage.setItem(WEIGHTS_KEY, JSON.stringify(weights));
    touchSavedAt();
  } catch {
    toast('Could not save the weight: storage is full or blocked.');
  }
  if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
  scheduleMirror();
}

function loadMaxes() {
  try {
    return normalizeMaxesStore(JSON.parse(localStorage.getItem(MAXES_KEY) || '{}'));
  } catch {
    return {};
  }
}

function saveMaxes() {
  try {
    localStorage.setItem(MAXES_KEY, JSON.stringify(maxes));
    touchSavedAt();
  } catch {
    toast('Could not save the max: storage is full or blocked.');
  }
  if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
  scheduleMirror();
}

function normalizeTemplatesStore(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  raw.slice(0, LIMITS.templates).forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const name =
      String(item.name || 'Template')
        .trim()
        .slice(0, LIMITS.templateName) || 'Template';
    const exercises = normalizeWorkoutPayload(item.exercises || []);
    const cardio = (Array.isArray(item.cardio) ? item.cardio : [])
      .filter((entry) => entry && typeof entry === 'object')
      .slice(0, 30)
      .map((entry) => normalizeCardioEntry(entry));
    out.push({
      id: typeof item.id === 'string' && item.id ? item.id.slice(0, LIMITS.id) : `tpl-${out.length + 1}`,
      name,
      exercises,
      cardio,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt.slice(0, LIMITS.date) : new Date().toISOString(),
    });
  });
  return out;
}

function loadTemplates() {
  try {
    return normalizeTemplatesStore(JSON.parse(localStorage.getItem(TEMPLATES_KEY) || '[]'));
  } catch {
    return [];
  }
}

function saveTemplates() {
  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
    touchSavedAt();
  } catch {
    toast('Could not save the template: storage is full or blocked.');
  }
  scheduleMirror();
}

function loadHabits() {
  try {
    const raw = JSON.parse(localStorage.getItem(HABITS_KEY) || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return emptyHabitMemory();
    return raw;
  } catch {
    return emptyHabitMemory();
  }
}

function saveHabits() {
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    touchSavedAt();
  } catch {
    /* habit memory is best-effort */
  }
  scheduleMirror();
}
