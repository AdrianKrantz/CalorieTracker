'use strict';

const SETTINGS_KEY = 'calorietracker.settings.v1';
const LOG_KEY = 'calorietracker.log.v1';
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
  description: 600,
  dayDescription: 1200,
  dayMeals: 8,
  id: 100,
  date: 40,
};

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MIN_DATE_KEY = '1970-01-01';

const $ = (id) => document.getElementById(id);

const el = {
  app: document.querySelector('.app'),
  installBtn: $('installBtn'),
  settingsBtn: $('settingsBtn'),
  iosHint: $('iosHint'),
  iosHintDismiss: $('iosHintDismiss'),
  prevDay: $('prevDay'),
  nextDay: $('nextDay'),
  dateLabel: $('dateLabel'),
  dateSub: $('dateSub'),
  todayBtn: $('todayBtn'),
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
  reestimateBtn: $('reestimateBtn'),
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
let currentDate = todayKey();
let lastToday = todayKey();
let view = 'day';
let monthCursor = monthStart(new Date());
let editor = { source: null, dataUrl: null, description: null, busy: false, editingId: null, retry: null };
let deferredPrompt = null;
let toastTimer = 0;
let toastHideTimer = 0;
let toastActionHandler = null;

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {};
    const targets = raw.targets && typeof raw.targets === 'object' ? raw.targets : {};
    return {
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

function loadLog() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOG_KEY) || '{}');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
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
  scheduleMirror();
}
