'use strict';

/* ---------- fitness: workouts, progress, weight, progress photos ---------- */

const PHOTO_DB = 'calorietracker-photos';
const PHOTO_STORE = 'photos';

const fitEl = {
  view: document.getElementById('fitnessView'),
  prevDay: document.getElementById('fitPrevDay'),
  nextDay: document.getElementById('fitNextDay'),
  dateLabel: document.getElementById('fitDateLabel'),
  dateSub: document.getElementById('fitDateSub'),
  workoutCalendarBtn: document.getElementById('workoutCalendarBtn'),
  workoutMonthView: document.getElementById('workoutMonthView'),
  workoutMonthPrev: document.getElementById('workoutMonthPrev'),
  workoutMonthNext: document.getElementById('workoutMonthNext'),
  workoutMonthThis: document.getElementById('workoutMonthThis'),
  workoutMonthBack: document.getElementById('workoutMonthBack'),
  workoutMonthLabel: document.getElementById('workoutMonthLabel'),
  workoutMonthSub: document.getElementById('workoutMonthSub'),
  workoutWeekdayRow: document.getElementById('workoutWeekdayRow'),
  workoutMonthGrid: document.getElementById('workoutMonthGrid'),
  workoutSumDays: document.getElementById('workoutSumDays'),
  workoutSumBurn: document.getElementById('workoutSumBurn'),
  workoutSumAvg: document.getElementById('workoutSumAvg'),
  workoutSumPrs: document.getElementById('workoutSumPrs'),
  panels: {
    workouts: document.getElementById('fitnessWorkouts'),
    progress: document.getElementById('fitnessProgress'),
    weight: document.getElementById('fitnessWeight'),
    photos: document.getElementById('fitnessPhotos'),
  },
  burnKcal: document.getElementById('burnKcal'),
  burnHint: document.getElementById('burnHint'),
  burnSource: document.getElementById('burnSource'),
  addExerciseBtn: document.getElementById('addExerciseBtn'),
  addCardioBtn: document.getElementById('addCardioBtn'),
  cardioList: document.getElementById('cardioList'),
  cardioEmpty: document.getElementById('cardioEmpty'),
  cardioDialog: document.getElementById('cardioDialog'),
  cardioForm: document.getElementById('cardioForm'),
  cardioTitle: document.getElementById('cardioTitle'),
  cardioClose: document.getElementById('cardioClose'),
  cardioCancel: document.getElementById('cardioCancel'),
  cardioName: document.getElementById('cardioName'),
  cardioMinutes: document.getElementById('cardioMinutes'),
  cardioPace: document.getElementById('cardioPace'),
  cardioEstimate: document.getElementById('cardioEstimate'),
  cardioSave: document.getElementById('cardioSave'),
  aiWorkoutBtn: document.getElementById('aiWorkoutBtn'),
  myMaxesBtn: document.getElementById('myMaxesBtn'),
  bulkMaxesBtn: document.getElementById('bulkMaxesBtn'),
  maxBulkDialog: document.getElementById('maxBulkDialog'),
  maxBulkForm: document.getElementById('maxBulkForm'),
  maxBulkClose: document.getElementById('maxBulkClose'),
  maxBulkCancel: document.getElementById('maxBulkCancel'),
  maxBulkInput: document.getElementById('maxBulkInput'),
  maxBulkError: document.getElementById('maxBulkError'),
  maxBulkErrorText: document.getElementById('maxBulkErrorText'),
  maxList: document.getElementById('maxList'),
  maxEmpty: document.getElementById('maxEmpty'),
  maxSearchWrap: document.getElementById('maxSearchWrap'),
  maxSearch: document.getElementById('maxSearch'),
  workoutList: document.getElementById('workoutList'),
  workoutEmpty: document.getElementById('workoutEmpty'),
  progressPanel: document.querySelector('.progress-panel'),
  progressSearchWrap: document.getElementById('progressSearchWrap'),
  progressSearch: document.getElementById('progressSearch'),
  progressExerciseList: document.getElementById('progressExerciseList'),
  progressSearchEmpty: document.getElementById('progressSearchEmpty'),
  progressSelected: document.getElementById('progressSelected'),
  progressSummary: document.getElementById('progressSummary'),
  progressCharts: document.getElementById('progressCharts'),
  progressPrTitle: document.getElementById('progressPrTitle'),
  progressPrChart: document.getElementById('progressPrChart'),
  progressWeightTitle: document.getElementById('progressWeightTitle'),
  progressWeightChart: document.getElementById('progressWeightChart'),
  progressEmpty: document.getElementById('progressEmpty'),
  weightDate: document.getElementById('weightDate'),
  weightInput: document.getElementById('weightInput'),
  saveWeightBtn: document.getElementById('saveWeightBtn'),
  weightSummary: document.getElementById('weightSummary'),
  weightChart: document.getElementById('weightChart'),
  weightList: document.getElementById('weightList'),
  weightEmpty: document.getElementById('weightEmpty'),
  progressPhotoInput: document.getElementById('progressPhotoInput'),
  analyzePhotosBtn: document.getElementById('analyzePhotosBtn'),
  photoAnalysis: document.getElementById('photoAnalysis'),
  photoList: document.getElementById('photoList'),
  photoEmpty: document.getElementById('photoEmpty'),
  photoDateDialog: document.getElementById('photoDateDialog'),
  photoDateForm: document.getElementById('photoDateForm'),
  photoDateClose: document.getElementById('photoDateClose'),
  photoDateCancel: document.getElementById('photoDateCancel'),
  photoDateInput: document.getElementById('photoDateInput'),
  exercisePickerDialog: document.getElementById('exercisePickerDialog'),
  exercisePickerTitle: document.getElementById('exercisePickerTitle'),
  exercisePickerClose: document.getElementById('exercisePickerClose'),
  exerciseSearch: document.getElementById('exerciseSearch'),
  exerciseGrid: document.getElementById('exerciseGrid'),
  customExerciseBtn: document.getElementById('customExerciseBtn'),
  maxDialog: document.getElementById('maxDialog'),
  maxForm: document.getElementById('maxForm'),
  maxTitle: document.getElementById('maxTitle'),
  maxClose: document.getElementById('maxClose'),
  maxCancel: document.getElementById('maxCancel'),
  maxName: document.getElementById('maxName'),
  maxWeightLabel: document.getElementById('maxWeightLabel'),
  maxWeight: document.getElementById('maxWeight'),
  maxReps: document.getElementById('maxReps'),
  exerciseDialog: document.getElementById('exerciseDialog'),
  exerciseForm: document.getElementById('exerciseForm'),
  exerciseTitle: document.getElementById('exerciseTitle'),
  exerciseClose: document.getElementById('exerciseClose'),
  exerciseCancel: document.getElementById('exerciseCancel'),
  exerciseName: document.getElementById('exerciseName'),
  exerciseWeightHint: document.getElementById('exerciseWeightHint'),
  exerciseLastHint: document.getElementById('exerciseLastHint'),
  setList: document.getElementById('setList'),
  addSetBtn: document.getElementById('addSetBtn'),
  exerciseSave: document.getElementById('exerciseSave'),
  workoutAiDialog: document.getElementById('workoutAiDialog'),
  workoutAiForm: document.getElementById('workoutAiForm'),
  workoutAiClose: document.getElementById('workoutAiClose'),
  workoutAiCancel: document.getElementById('workoutAiCancel'),
  workoutAiInput: document.getElementById('workoutAiInput'),
  workoutAiFile: document.getElementById('workoutAiFile'),
  workoutAiFileHint: document.getElementById('workoutAiFileHint'),
  workoutAiError: document.getElementById('workoutAiError'),
  workoutAiErrorText: document.getElementById('workoutAiErrorText'),
  workoutAiSubmit: document.getElementById('workoutAiSubmit'),
  workoutAiMic: document.getElementById('workoutAiMic'),
  exerciseNotes: document.getElementById('exerciseNotes'),
  sameAsLastTimeBtn: document.getElementById('sameAsLastTimeBtn'),
  templatesBtn: document.getElementById('templatesBtn'),
  templatesDialog: document.getElementById('templatesDialog'),
  templatesClose: document.getElementById('templatesClose'),
  templateName: document.getElementById('templateName'),
  saveTemplateBtn: document.getElementById('saveTemplateBtn'),
  templateList: document.getElementById('templateList'),
  templateEmpty: document.getElementById('templateEmpty'),
  weeklyRecapBtn: document.getElementById('weeklyRecapBtn'),
  weeklyRecapDialog: document.getElementById('weeklyRecapDialog'),
  weeklyRecapClose: document.getElementById('weeklyRecapClose'),
  weeklyRecapDone: document.getElementById('weeklyRecapDone'),
  weeklyRecapStatus: document.getElementById('weeklyRecapStatus'),
  weeklyRecapError: document.getElementById('weeklyRecapError'),
  weeklyRecapErrorText: document.getElementById('weeklyRecapErrorText'),
  weeklyRecapRetry: document.getElementById('weeklyRecapRetry'),
  weeklyRecapContent: document.getElementById('weeklyRecapContent'),
  weeklyRecapSummary: document.getElementById('weeklyRecapSummary'),
  weeklyRecapWins: document.getElementById('weeklyRecapWins'),
  weeklyRecapSuggestions: document.getElementById('weeklyRecapSuggestions'),
};

const copyDayEl = {
  dialog: document.getElementById('copyDayDialog'),
  form: document.getElementById('copyDayForm'),
  close: document.getElementById('copyDayClose'),
  cancel: document.getElementById('copyDayCancel'),
  targetHint: document.getElementById('copyDayTargetHint'),
  date: document.getElementById('copyDayDate'),
  meals: document.getElementById('copyDayMeals'),
  workout: document.getElementById('copyDayWorkout'),
  error: document.getElementById('copyDayError'),
  errorText: document.getElementById('copyDayErrorText'),
};

let workoutDate = todayKey();
let workoutMonthCursor = monthStart(new Date());
let fitnessTab = 'workouts';
let pickerPart = 'arms';
let pickerMode = 'exercise';
let pickerQuery = '';
let pickerExercises = [];
let exerciseEditor = null;
let cardioEditor = null;
let maxEditor = null;
let maxQuery = '';
let progressQuery = '';
let pendingWorkoutFile = null;
let progressPhotos = [];
let photosLoaded = false;
let photoAnalysisBusy = false;
let photoDateEditorId = null;
let progressExerciseSelection = '';
let workoutVoiceUsed = false;
let weeklyRecapBusy = false;
let copyDayTarget = '';

/* ---------- data helpers ---------- */

function workoutsFor(dateKey) {
  const list = workouts[dateKey];
  return Array.isArray(list) ? list : [];
}

function allWorkoutEntries() {
  const entries = [];
  Object.keys(workouts)
    .sort()
    .forEach((dateKey) => {
      workoutsFor(dateKey).forEach((exercise) => {
        if (!isCardioEntry(exercise)) entries.push({ dateKey, exercise });
      });
    });
  return entries;
}

function exerciseHistory(name, beforeDate) {
  const target = canonicalExerciseKey(name);
  if (!target) return null;
  let found = null;
  allWorkoutEntries().forEach((entry) => {
    if (beforeDate && entry.dateKey >= beforeDate) return;
    if (canonicalExerciseKey(entry.exercise.name) === target) found = entry;
  });
  return found;
}

function knownExerciseNames() {
  const names = new Set(progressExerciseNames());
  Object.values(maxes).forEach((entry) => {
    if (!entry || !entry.name) return;
    const name = String(canonicalExerciseName(entry.name) || entry.name).trim();
    if (name) names.add(name);
  });
  return [...names].sort((a, b) => a.localeCompare(b));
}

function matchKnownExerciseName(rawName, known) {
  const targetKey = canonicalExerciseKey(canonicalExerciseName(rawName) || rawName);
  const lower = String(canonicalExerciseName(rawName) || rawName || '')
    .trim()
    .toLowerCase();
  let found = known.find((name) => canonicalExerciseKey(name) === targetKey || name.toLowerCase() === lower);
  if (found) return found;
  const words = lower.split(/[^a-z0-9]+/).filter((word) => word.length > 2);
  if (!words.length) return '';
  found = known.find((name) => {
    const candidate = name.toLowerCase();
    return words.every((word) => candidate.includes(word)) || candidate.includes(lower) || lower.includes(candidate);
  });
  return found || '';
}

function maxBeatExisting(best, existing) {
  if (!best) return false;
  if (best.weighted) {
    if (!existing || !Number(existing.weight)) return true;
    const oldBest = bestSetFromSets([{ reps: existing.reps || 0, weight: existing.weight || 0 }]);
    if (!oldBest) return true;
    if (best.score > oldBest.score + 1e-6) return true;
    if (Math.abs(best.score - oldBest.score) <= 1e-6) {
      return best.weight > oldBest.weight || (best.weight === oldBest.weight && best.reps > oldBest.reps);
    }
    return false;
  }
  if (!Number(best.reps)) return false;
  if (!existing) return true;
  if (Number(existing.weight) > 0) return false;
  return best.reps > Number(existing.reps || 0);
}

function syncMaxFromExercise(entry, skipSave = false) {
  if (!entry || isCardioEntry(entry)) return null;
  const best = bestSetFromSets(entry.sets);
  if (!best) return null;
  const existing = maxForExercise(entry.name);
  if (!maxBeatExisting(best, existing)) return null;
  const name = existing ? existing.name : entry.name;
  const key = String(name).trim().toLowerCase();
  maxes[key] = normalizeMaxEntry({
    name,
    bodyPart: existing ? existing.bodyPart : entry.bodyPart,
    weight: best.weighted ? best.weight : 0,
    reps: best.reps,
    updatedAt: new Date().toISOString(),
  });
  if (!skipSave) saveMaxes();
  return maxes[key];
}

function syncMaxesFromExercises(entries) {
  const updated = [];
  (Array.isArray(entries) ? entries : []).forEach((entry) => {
    const changed = syncMaxFromExercise(entry, true);
    if (changed) updated.push(changed);
  });
  if (updated.length) saveMaxes();
  return updated;
}

function maxForExercise(name) {
  const key = String(name || '')
    .trim()
    .toLowerCase();
  if (!key) return null;
  if (maxes[key]) return maxes[key];
  const target = canonicalExerciseKey(name);
  if (!target) return null;
  return (
    Object.values(maxes).find((entry) => entry && entry.name && canonicalExerciseKey(entry.name) === target) || null
  );
}

function weightUnit(name, separator = '/') {
  return exerciseUsesPerArmWeight(name) ? `kg${separator}arm` : 'kg';
}

function maxLabel(entry) {
  if (!entry) return '';
  const bits = [];
  if (entry.weight) bits.push(`${formatNumber(entry.weight, entry.weight % 1 ? 1 : 0)} ${weightUnit(entry.name)}`);
  if (entry.reps) bits.push(`${Math.round(entry.reps)} reps`);
  return bits.join(' × ');
}

function maxSearchMatches(entry, query) {
  const text = String(query || '')
    .trim()
    .toLowerCase();
  if (!text) return true;
  return (
    String(entry.name || '')
      .toLowerCase()
      .includes(text) ||
    exerciseMatchesSearch({ name: canonicalExerciseName(entry.name), bodyPart: entry.bodyPart }, text)
  );
}

function resetMaxSearch() {
  maxQuery = '';
  if (fitEl.maxSearch) fitEl.maxSearch.value = '';
}

function renderMaxList() {
  if (!fitEl.maxList) return;
  const allEntries = Object.values(maxes)
    .filter((entry) => entry && entry.name)
    .sort((a, b) => a.name.localeCompare(b.name));
  const entries = allEntries.filter((entry) => maxSearchMatches(entry, maxQuery));
  if (fitEl.maxSearchWrap) fitEl.maxSearchWrap.hidden = allEntries.length === 0;
  const maxesSection = fitEl.maxList.closest('.maxes-section');
  if (maxesSection) maxesSection.classList.toggle('is-searching', Boolean(maxQuery.trim() && allEntries.length));
  const noMaxes = allEntries.length === 0;
  fitEl.maxEmpty.textContent = noMaxes
    ? 'No maxes yet. Save your current max reps and weight for an exercise.'
    : `No maxes match “${maxQuery.trim()}”.`;
  fitEl.maxEmpty.hidden = entries.length > 0;
  fitEl.maxList.innerHTML = entries
    .map((entry) => {
      const key = String(entry.name).toLowerCase();
      return (
        `<li class="max-item">` +
        `<div class="max-art">${exerciseArt(entry.bodyPart, entry.name)}</div>` +
        `<div class="max-main"><div class="max-name">${escapeHtml(entry.name)}</div>` +
        `<div class="max-meta">Max ${escapeHtml(maxLabel(entry) || '—')}</div>` +
        `<button class="btn small secondary max-log-btn" type="button" data-max-log="${escapeHtml(
          key
        )}" aria-label="Add ${escapeHtml(entry.name)} to today’s workout">Use today</button>` +
        `</div>` +
        `<div class="max-tools">` +
        `<button class="meal-edit" type="button" data-max-edit="${escapeHtml(key)}" aria-label="Edit ${escapeHtml(
          entry.name
        )} max">${PENCIL_ICON}</button>` +
        `<button class="meal-delete" type="button" data-max-delete="${escapeHtml(
          key
        )}" aria-label="Delete ${escapeHtml(entry.name)} max">${TRASH_ICON}</button>` +
        `</div></li>`
      );
    })
    .join('');
}

function formatSets(sets, name) {
  const list = Array.isArray(sets) ? sets : [];
  if (!list.length) return 'No sets yet';
  const unit = weightUnit(name);
  return list
    .map((set) => {
      const reps = Math.round(clampWorkoutNumber(set && set.reps, 0, 500));
      const weight = clampWorkoutNumber(set && set.weight, 0, 500);
      if (weight > 0) return `${reps}×${formatNumber(weight, weight % 1 ? 1 : 0)} ${unit}`;
      return `${reps} reps`;
    })
    .join(' · ');
}

function latestWeightKg() {
  let latest = null;
  Object.keys(weights)
    .sort()
    .forEach((dateKey) => {
      const value = sanitizeWeightValue(weights[dateKey]);
      if (value !== null) latest = value;
    });
  return latest;
}

function sanitizeWeightValue(value) {
  const num =
    typeof value === 'number'
      ? value
      : parseFloat(String(value === undefined || value === null ? '' : value).replace(',', '.'));
  if (!Number.isFinite(num) || num < 20 || num > 500) return null;
  return Math.round(num * 10) / 10;
}

const AI_BURN_KEY = 'calorietracker.aiburn.v1';
const BURN_BASE_KCAL_PER_SET = 5;
const BURN_WORK_KCAL_PER_KG_REP = 0.005;
const BODYWEIGHT_KCAL_PER_REP = 0.35;

function isBodyweightExercise(name) {
  return /bodyweight|push.?up|pull.?up|chin.?up|tricep dip|back extension|plank|crunch|sit.?up|burpee|mountain climber|leg raise/.test(
    String(name || '').toLowerCase()
  );
}

function estimateExerciseBurn(exercise) {
  if (!exercise) return 0;
  if (isCardioEntry(exercise)) return Math.max(0, Math.round(Number(exercise.kcal) || 0));
  const sets = (Array.isArray(exercise.sets) ? exercise.sets : [])
    .map((set) => ({
      reps: Math.max(0, Math.round(safeNumber(set && set.reps, 500))),
      weight: Math.max(0, safeNumber(set && set.weight, 500)),
    }))
    .filter((set) => set.reps > 0 || set.weight > 0);
  if (!sets.length) return 0;
  const base = BURN_BASE_KCAL_PER_SET * ((latestWeightKg() || 65) / 65);
  const bodyweight = isBodyweightExercise(exercise.name);
  const perArm = exerciseUsesPerArmWeight(exercise.name) ? 2 : 1;
  return Math.round(
    sets.reduce((sum, set) => {
      const work = set.weight * perArm * set.reps * BURN_WORK_KCAL_PER_KG_REP;
      if (bodyweight) {
        return sum + base + set.reps * BODYWEIGHT_KCAL_PER_REP + set.weight * set.reps * BURN_WORK_KCAL_PER_KG_REP;
      }
      if (!set.weight) return sum + base + set.reps * BODYWEIGHT_KCAL_PER_REP;
      return sum + base + work;
    }, 0)
  );
}

function estimateWorkoutBurn(entries) {
  const list = Array.isArray(entries) ? entries : [];
  return list.reduce((sum, entry) => sum + estimateExerciseBurn(entry), 0);
}

function loadAiBurnCache() {
  try {
    const raw = JSON.parse(localStorage.getItem(AI_BURN_KEY) || '{}');
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

let aiBurnCache = loadAiBurnCache();
const aiBurnPending = {};
const aiBurnFailed = {};

function saveAiBurnCache() {
  try {
    localStorage.setItem(AI_BURN_KEY, JSON.stringify(aiBurnCache));
  } catch {
    /* best effort */
  }
}

function burnSignature(list) {
  const entries = Array.isArray(list) ? list : [];
  return JSON.stringify({
    weight: latestWeightKg() || 0,
    items: entries.map((entry) => {
      if (isCardioEntry(entry)) {
        return [
          'c',
          String(entry.id || ''),
          entry.name,
          entry.minutes,
          entry.pace || '',
          entry.met || 0,
          entry.kcal || 0,
        ];
      }
      return [
        'e',
        String(entry.id || ''),
        entry.name,
        entry.bodyPart,
        exerciseUsesPerArmWeight(entry.name) ? 1 : 0,
        (Array.isArray(entry.sets) ? entry.sets : []).map((set) => [
          Math.round(safeNumber(set && set.reps, 500)),
          safeNumber(set && set.weight, 500),
        ]),
      ];
    }),
  });
}

function cachedAiBurn(dateKey, list) {
  const cached = aiBurnCache[dateKey];
  if (!cached || cached.signature !== burnSignature(list) || !cached.items || typeof cached.items !== 'object')
    return null;
  return cached;
}

function entryBurnWithCache(entry, cache) {
  if (cache && entry && Object.prototype.hasOwnProperty.call(cache.items, entry.id)) {
    const value = Number(cache.items[entry.id]);
    if (Number.isFinite(value)) return Math.max(0, Math.round(value));
  }
  return estimateExerciseBurn(entry);
}

function workoutBurnForDate(dateKey, list = workoutsFor(dateKey)) {
  const cache = cachedAiBurn(dateKey, list);
  return list.reduce((sum, entry) => sum + entryBurnWithCache(entry, cache), 0);
}

function burnSourceStatus(dateKey, list) {
  if (cachedAiBurn(dateKey, list)) return 'ai';
  const signature = burnSignature(list);
  if (aiBurnPending[dateKey] === signature) return 'pending';
  return 'fallback';
}

function maybeRequestAiBurn(dateKey) {
  if (typeof analyzeWorkoutBurn !== 'function') return;
  const list = workoutsFor(dateKey);
  if (!list.length) return;
  if (!String(settings.apiKey || '').trim()) return;
  const signature = burnSignature(list);
  if (cachedAiBurn(dateKey, list)) return;
  if (aiBurnPending[dateKey] === signature || aiBurnFailed[dateKey] === signature) return;
  aiBurnPending[dateKey] = signature;
  const snapshot = JSON.parse(JSON.stringify(list));
  analyzeWorkoutBurn(snapshot, latestWeightKg())
    .then((items) => {
      if (aiBurnPending[dateKey] === signature) delete aiBurnPending[dateKey];
      if (burnSignature(workoutsFor(dateKey)) !== signature) return;
      const expectedIds = snapshot.map((entry) => String(entry.id || ''));
      const complete =
        items &&
        expectedIds.every(
          (id) => Object.prototype.hasOwnProperty.call(items, id) && Number.isFinite(Number(items[id]))
        );
      if (!complete) {
        aiBurnFailed[dateKey] = signature;
      } else {
        aiBurnCache[dateKey] = { signature, items, updatedAt: Date.now() };
        saveAiBurnCache();
      }
      refreshBurnDisplay(dateKey);
    })
    .catch(() => {
      if (aiBurnPending[dateKey] === signature) delete aiBurnPending[dateKey];
      if (burnSignature(workoutsFor(dateKey)) === signature) aiBurnFailed[dateKey] = signature;
      refreshBurnDisplay(dateKey);
    });
}

function refreshBurnDisplay(dateKey) {
  if (view === 'workoutMonth') {
    renderWorkoutMonth();
    return;
  }
  if (view === 'fitness') {
    if (fitnessTab === 'workouts' && workoutDate === dateKey) renderWorkoutPanel();
    else updateWorkoutBonusHint();
  } else if (dateKey === currentDate) {
    updateWorkoutBonusHint();
  }
}

function updateWorkoutBonusHint() {
  if (!el.workoutBonusHint) return;
  const list = workoutsFor(currentDate);
  maybeRequestAiBurn(currentDate);
  const burn = workoutBurnForDate(currentDate, list);
  if (!list.length || burn <= 0) {
    el.workoutBonusHint.hidden = true;
    el.workoutBonusHint.textContent = '';
    return;
  }
  const target = Number(settings.targets.calories) || 0;
  el.workoutBonusHint.hidden = false;
  el.workoutBonusHint.textContent = `+${burn} kcal workout today · suggested budget ${formatNumber(target + burn, 0)} kcal`;
}

/* ---------- rendering: workouts ---------- */

function renderCardioList(list, burnCache) {
  if (!fitEl.cardioList) return;
  const items = [];
  list.forEach((entry, index) => {
    if (isCardioEntry(entry)) items.push({ entry, index });
  });
  if (fitEl.cardioEmpty) fitEl.cardioEmpty.hidden = items.length > 0;
  fitEl.cardioList.innerHTML = '';
  items.forEach(({ entry, index }) => {
    const li = document.createElement('li');
    li.className = 'cardio-item';
    const meta = [`${formatNumber(entry.minutes, 0)} min`, entry.pace || ''].filter(Boolean).join(' · ');
    const burn = entryBurnWithCache(entry, burnCache);
    li.innerHTML =
      `<div class="workout-art">${cardioArt(entry.name)}</div>` +
      `<div class="workout-main">` +
      `<div class="workout-name">${escapeHtml(entry.name)}</div>` +
      `<div class="workout-meta">${escapeHtml(meta)}</div>` +
      `<div class="workout-burn">≈ ${formatNumber(burn, 0)} kcal burned</div>` +
      `</div>` +
      `<div class="meal-tools">` +
      `<button class="meal-edit" type="button" data-cardio-edit="${index}" aria-label="Edit ${escapeHtml(entry.name)}">${PENCIL_ICON}</button>` +
      `<button class="meal-delete" type="button" data-cardio-delete="${index}" aria-label="Delete ${escapeHtml(entry.name)}">${TRASH_ICON}</button>` +
      `</div>`;
    fitEl.cardioList.appendChild(li);
  });
}

function renderWorkoutPanel() {
  if (!fitEl.dateLabel) return;
  fitEl.dateLabel.textContent = dateLabel(workoutDate);
  fitEl.dateSub.textContent = dateSubLabel(workoutDate);
  fitEl.prevDay.disabled = workoutDate <= MIN_DATE_KEY;
  fitEl.nextDay.disabled = workoutDate >= todayKey();
  const list = workoutsFor(workoutDate);
  maybeRequestAiBurn(workoutDate);
  const burnCache = cachedAiBurn(workoutDate, list);
  const exerciseCount = list.filter((entry) => !isCardioEntry(entry)).length;
  const burn = list.reduce((sum, entry) => sum + entryBurnWithCache(entry, burnCache), 0);
  const target = Number(settings.targets.calories) || 0;
  fitEl.burnKcal.textContent = `${formatNumber(burn, 0)} kcal`;
  fitEl.burnHint.textContent = list.length
    ? `Suggested intake today: ${formatNumber(target, 0)} + ${formatNumber(burn, 0)} = ${formatNumber(
        target + burn,
        0
      )} kcal (keeps your deficit after this workout).`
    : 'Log a workout to see your suggested calorie budget and deficit.';
  if (fitEl.burnSource) {
    const status = burnSourceStatus(workoutDate, list);
    const hasKey = Boolean(String(settings.apiKey || '').trim());
    fitEl.burnSource.textContent = !list.length
      ? ''
      : status === 'ai'
        ? 'AI estimate based on your body weight, sets, reps, weights and cardio.'
        : status === 'pending'
          ? 'AI is estimating your burn…'
          : hasKey
            ? 'Research-based estimate (AI unavailable right now).'
            : 'Research-based estimate (add an API key in Settings for AI estimates).';
  }

  renderMaxList();
  const prMap = workoutPrMapByDate();
  const recentPrCutoff = shiftKey(todayKey(), -13);
  const dayPrKeys = workoutDate >= recentPrCutoff && workoutDate <= todayKey() ? prMap[workoutDate] || null : null;
  fitEl.workoutList.innerHTML = '';
  fitEl.workoutEmpty.hidden = exerciseCount > 0;
  list.forEach((exercise, index) => {
    if (isCardioEntry(exercise)) return;
    const li = document.createElement('li');
    li.className = 'workout-item';
    const meta = `${BODY_PART_LABELS[exercise.bodyPart] || 'Exercise'} · ${formatSets(exercise.sets, exercise.name)}`;
    const burn = entryBurnWithCache(exercise, burnCache);
    const burnHtml = burn > 0 ? `<div class="workout-burn">≈ ${formatNumber(burn, 0)} kcal burned</div>` : '';
    const noteHtml = exercise.notes ? `<div class="workout-note">${escapeHtml(exercise.notes)}</div>` : '';
    const isPr = Boolean(dayPrKeys && dayPrKeys.has(canonicalExerciseKey(exercise.name)));
    const prHtml = isPr ? `<span class="pr-badge" title="New personal record">New PR</span>` : '';
    li.innerHTML =
      `<div class="workout-art">${exerciseArt(exercise.bodyPart, exercise.name)}</div>` +
      `<div class="workout-main">` +
      `<div class="workout-name">${escapeHtml(exercise.name || 'Exercise')}${prHtml}</div>` +
      `<div class="workout-meta">${escapeHtml(meta)}</div>` +
      noteHtml +
      burnHtml +
      `</div>` +
      `<div class="meal-tools">` +
      `<button class="meal-edit" type="button" data-workout-edit="${index}" aria-label="Edit ${escapeHtml(exercise.name || 'exercise')}">${PENCIL_ICON}</button>` +
      `<button class="meal-delete" type="button" data-workout-delete="${index}" aria-label="Delete ${escapeHtml(exercise.name || 'exercise')}">${TRASH_ICON}</button>` +
      `</div>`;
    fitEl.workoutList.appendChild(li);
  });
  renderCardioList(list, burnCache);
  updateWorkoutBonusHint();
}

/* ---------- rendering: progress charts ---------- */

function progressExerciseNames() {
  const map = new Map();
  allWorkoutEntries().forEach(({ exercise }) => {
    const name = String(canonicalExerciseName(exercise.name) || exercise.name || '').trim();
    if (!name) return;
    const key = name.toLowerCase();
    const entry = map.get(key) || { name, count: 0 };
    entry.count += 1;
    map.set(key, entry);
  });
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).map((item) => item.name);
}

function estimatedOneRepMax(weight, reps) {
  const w = Math.max(0, safeNumber(weight, 500));
  const r = Math.max(0, Math.round(safeNumber(reps, 500)));
  if (!w || !r) return 0;
  return r === 1 ? w : w * (1 + r / 30);
}

function bestSetFromSets(sets) {
  const valid = [];
  (Array.isArray(sets) ? sets : []).forEach((set) => {
    const reps = Math.max(0, Math.round(safeNumber(set && set.reps, 500)));
    const weight = Math.max(0, safeNumber(set && set.weight, 500));
    if (reps || weight) valid.push({ reps, weight });
  });
  if (!valid.length) return null;
  const weighted = valid.filter((set) => set.weight > 0);
  if (weighted.length) {
    return weighted.reduce((best, set) => {
      const e1rm = estimatedOneRepMax(set.weight, set.reps);
      const candidate = { ...set, e1rm, score: e1rm, weighted: true };
      if (!best) return candidate;
      if (
        candidate.score > best.score ||
        (candidate.score === best.score &&
          (candidate.weight > best.weight || (candidate.weight === best.weight && candidate.reps > best.reps)))
      ) {
        return candidate;
      }
      return best;
    }, null);
  }
  return valid.reduce((best, set) => {
    const candidate = { ...set, e1rm: 0, score: set.reps, weighted: false };
    return !best || candidate.score > best.score ? candidate : best;
  }, null);
}

function formatBestSet(best, unit) {
  if (!best) return 'No sets yet';
  if (!best.weighted) return `${best.reps} reps`;
  return `${best.reps} × ${formatNumber(best.weight, best.weight % 1 ? 1 : 0)} ${unit}`;
}

function exerciseProgressSeries(name) {
  const target = canonicalExerciseKey(name);
  const series = [];
  if (!target) return series;
  Object.keys(workouts)
    .sort()
    .forEach((dateKey) => {
      const matches = workoutsFor(dateKey).filter(
        (exercise) => !isCardioEntry(exercise) && canonicalExerciseKey(exercise.name) === target
      );
      if (!matches.length) return;
      let maxWeight = 0;
      let maxWeightReps = 0;
      const allSets = [];
      matches.forEach((exercise) => {
        (Array.isArray(exercise.sets) ? exercise.sets : []).forEach((set) => {
          allSets.push(set);
          const weight = Math.max(0, safeNumber(set && set.weight, 500));
          const reps = Math.max(0, Math.round(safeNumber(set && set.reps, 500)));
          if (weight > maxWeight || (weight > 0 && weight === maxWeight && reps > maxWeightReps)) {
            maxWeight = weight;
            maxWeightReps = reps;
          }
        });
      });
      series.push({ dateKey, maxWeight, maxWeightReps, bestSet: bestSetFromSets(allSets), pr: false });
    });
  let bestScore = 0;
  series.forEach((item) => {
    const score = item.bestSet ? item.bestSet.score : 0;
    item.pr = score > 0 && score > bestScore + 1e-6;
    if (item.pr) bestScore = score;
  });
  return series;
}

function workoutPrMapByDate() {
  const map = {};
  progressExerciseNames().forEach((name) => {
    const key = canonicalExerciseKey(name);
    exerciseProgressSeries(name).forEach((item) => {
      if (!item.pr || !item.dateKey || !key) return;
      if (!map[item.dateKey]) map[item.dateKey] = new Set();
      map[item.dateKey].add(key);
    });
  });
  return map;
}

function workoutPrCountsByDate() {
  const map = workoutPrMapByDate();
  const counts = {};
  Object.keys(map).forEach((dateKey) => {
    counts[dateKey] = map[dateKey].size;
  });
  return counts;
}

function renderLineChart(container, points, unit) {
  if (!container) return;
  if (!points || !points.length) {
    container.innerHTML = '<p class="hint">No data yet.</p>';
    return;
  }
  const width = 320;
  const height = 150;
  const padL = 36;
  const padR = 12;
  const padT = 16;
  const padB = 24;
  const values = points.map((point) => point.value);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min = Math.max(0, min - (min ? Math.abs(min) * 0.1 : 1));
    max += max ? Math.abs(max) * 0.1 : 1;
  }
  const decimals = max - min < 10 ? 1 : 0;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const xAt = (index) => padL + (points.length === 1 ? plotW / 2 : (index / (points.length - 1)) * plotW);
  const yAt = (value) => padT + (1 - (value - min) / (max - min)) * plotH;
  const coords = points.map((point, index) => [xAt(index), yAt(point.value)]);
  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const grid = [min, (min + max) / 2, max]
    .map((value) => {
      const y = yAt(value);
      return (
        `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1"/>` +
        `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" class="chart-label">${escapeHtml(
          formatNumber(value, decimals)
        )}</text>`
      );
    })
    .join('');
  const dots = coords
    .map(([x, y], index) => {
      const point = points[index];
      const highlighted = Boolean(point.highlight);
      const title = point.tooltip || `${point.label}: ${formatNumber(point.value, point.value % 1 ? 1 : 0)} ${unit}`;
      const badge = point.badge
        ? `<text x="${x.toFixed(1)}" y="${Math.max(9, y - 8).toFixed(1)}" text-anchor="middle" class="chart-badge">${escapeHtml(
            point.badge
          )}</text>`
        : '';
      return (
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${highlighted ? 5 : 3.6}" fill="${
          highlighted ? 'var(--accent)' : 'var(--card)'
        }" stroke="var(--accent)" stroke-width="${highlighted ? 0 : 1.8}"><title>${escapeHtml(title)}</title></circle>` +
        badge
      );
    })
    .join('');
  const labelPoints = points.length === 1 ? [points[0]] : [points[0], points[points.length - 1]];
  const labels = labelPoints
    .map((point, index) => {
      const single = labelPoints.length === 1;
      const x = single ? padL + plotW / 2 : index === 0 ? padL : width - padR;
      const anchor = single ? 'middle' : index === 0 ? 'start' : 'end';
      return `<text x="${x}" y="${height - 6}" text-anchor="${anchor}" class="chart-label">${escapeHtml(
        point.label
      )}</text>`;
    })
    .join('');
  container.innerHTML =
    `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Progress graph">` +
    grid +
    `<polyline points="${line}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    dots +
    labels +
    `</svg>`;
}

function progressNameMatches(name, query) {
  const text = String(query || '')
    .trim()
    .toLowerCase();
  if (!text) return true;
  return exerciseMatchesSearch({ name, bodyPart: guessBodyPart(name) }, text);
}

function resetProgressSearch() {
  progressQuery = '';
  if (fitEl.progressSearch) fitEl.progressSearch.value = '';
}

function renderProgressPanel() {
  if (!fitEl.progressSearch) return;
  const names = progressExerciseNames();
  const query = progressQuery.trim();
  if (!names.length) {
    progressExerciseSelection = '';
    resetProgressSearch();
    if (fitEl.progressSearchWrap) fitEl.progressSearchWrap.hidden = true;
    fitEl.progressExerciseList.innerHTML = '';
    fitEl.progressExerciseList.hidden = true;
    fitEl.progressSearchEmpty.hidden = true;
    if (fitEl.progressSelected) {
      fitEl.progressSelected.hidden = true;
      fitEl.progressSelected.textContent = '';
    }
    if (fitEl.progressPanel) fitEl.progressPanel.classList.remove('is-searching');
    fitEl.progressSummary.textContent = '';
    if (fitEl.progressPrTitle) fitEl.progressPrTitle.textContent = 'Max set PR (reps + weight)';
    if (fitEl.progressWeightTitle) fitEl.progressWeightTitle.textContent = 'Max weight (kg)';
    fitEl.progressPrChart.innerHTML = '';
    fitEl.progressWeightChart.innerHTML = '';
    fitEl.progressCharts.hidden = true;
    fitEl.progressEmpty.hidden = false;
    return;
  }
  if (fitEl.progressSearch.value !== progressQuery) fitEl.progressSearch.value = progressQuery;
  if (fitEl.progressSearchWrap) fitEl.progressSearchWrap.hidden = false;
  if (fitEl.progressPanel) fitEl.progressPanel.classList.toggle('is-searching', Boolean(query));
  const filtered = names.filter((name) => progressNameMatches(name, query));
  fitEl.progressSearchEmpty.hidden = filtered.length > 0;
  if (!filtered.length) {
    fitEl.progressExerciseList.innerHTML = '';
    fitEl.progressExerciseList.hidden = true;
    fitEl.progressSearchEmpty.textContent = `No exercises match “${query}”.`;
    if (fitEl.progressSelected) {
      fitEl.progressSelected.hidden = true;
      fitEl.progressSelected.textContent = '';
    }
    fitEl.progressSummary.textContent = '';
    fitEl.progressCharts.hidden = true;
    fitEl.progressEmpty.hidden = true;
    return;
  }
  if (!filtered.includes(progressExerciseSelection)) progressExerciseSelection = filtered[0];
  fitEl.progressExerciseList.hidden = false;
  fitEl.progressExerciseList.innerHTML = filtered
    .map(
      (name) =>
        `<button type="button" class="progress-exercise-btn" data-progress-exercise="${escapeHtml(name)}" aria-pressed="${
          name === progressExerciseSelection ? 'true' : 'false'
        }">${escapeHtml(name)}</button>`
    )
    .join('');
  if (fitEl.progressSelected) {
    fitEl.progressSelected.hidden = false;
    fitEl.progressSelected.innerHTML = `Showing progress for <strong>${escapeHtml(progressExerciseSelection)}</strong>`;
  }
  const series = exerciseProgressSeries(progressExerciseSelection);
  fitEl.progressEmpty.hidden = true;
  fitEl.progressCharts.hidden = false;

  const perArm = exerciseUsesPerArmWeight(progressExerciseSelection);
  const unit = perArm ? 'kg per arm' : 'kg';
  const shortUnit = perArm ? 'kg/arm' : 'kg';
  const hasWeighted = series.some((item) => item.bestSet && item.bestSet.weighted);
  const maxWeightAllTime = series.reduce((max, item) => Math.max(max, item.maxWeight), 0);
  const bestPrSession = series.reduce(
    (best, item) => (item.bestSet && (!best || item.bestSet.score > best.bestSet.score) ? item : best),
    null
  );
  const prSet = bestPrSession ? bestPrSession.bestSet : null;
  const prText = formatBestSet(prSet, shortUnit);
  const prE1rm =
    prSet && prSet.weighted ? ` · ${formatNumber(prSet.e1rm, prSet.e1rm % 1 ? 1 : 0)} ${shortUnit} e1RM` : '';
  const maxWeightText =
    maxWeightAllTime > 0 ? `${formatNumber(maxWeightAllTime, maxWeightAllTime % 1 ? 1 : 0)} ${unit}` : '—';

  if (fitEl.progressPrTitle) {
    fitEl.progressPrTitle.textContent = hasWeighted ? 'Max set PR (reps + weight)' : 'Max set PR (reps)';
  }
  if (fitEl.progressWeightTitle) {
    fitEl.progressWeightTitle.textContent = perArm ? 'Max weight (kg per arm)' : 'Max weight (kg)';
  }
  fitEl.progressSummary.innerHTML =
    `<span><strong>${series.length}</strong> sessions</span>` +
    `<span>PR set <strong>${escapeHtml(prText)}</strong>${escapeHtml(prE1rm)}</span>` +
    `<span>Max weight all time <strong>${escapeHtml(maxWeightText)}</strong></span>`;

  renderLineChart(
    fitEl.progressPrChart,
    series.map((item) => {
      const best = item.bestSet;
      const value = best ? best.score : 0;
      const tooltip =
        `${item.dateKey}: ${formatBestSet(best, shortUnit)}` +
        (best && best.weighted ? ` · e1RM ${formatNumber(best.e1rm, best.e1rm % 1 ? 1 : 0)} ${shortUnit}` : '') +
        (item.pr ? ' · PR' : '');
      return {
        label: item.dateKey.slice(5),
        value,
        tooltip,
        highlight: item.pr,
        badge: item.pr ? 'PR' : '',
      };
    }),
    hasWeighted ? shortUnit : 'reps'
  );
  if (maxWeightAllTime > 0) {
    renderLineChart(
      fitEl.progressWeightChart,
      series.map((item) => ({
        label: item.dateKey.slice(5),
        value: item.maxWeight,
        tooltip:
          `${item.dateKey}: ${formatNumber(item.maxWeight, item.maxWeight % 1 ? 1 : 0)} ${shortUnit}` +
          (item.maxWeightReps ? ` × ${item.maxWeightReps} reps` : '') +
          (item.maxWeight === maxWeightAllTime ? ' · all-time max' : ''),
        highlight: item.maxWeight === maxWeightAllTime,
        badge: item.maxWeight === maxWeightAllTime ? 'MAX' : '',
      })),
      shortUnit
    );
  } else {
    fitEl.progressWeightChart.innerHTML = '<p class="hint">No weighted sets yet.</p>';
  }
}

/* ---------- rendering: workout calendar ---------- */

function renderWorkoutMonth() {
  if (!fitEl.workoutMonthGrid) return;
  const year = workoutMonthCursor.getFullYear();
  const month = workoutMonthCursor.getMonth();
  const now = new Date();
  const atCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const todayStr = todayKey();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  fitEl.workoutMonthLabel.textContent = workoutMonthCursor.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
  fitEl.workoutMonthPrev.disabled = year <= 1970 && month === 0;
  fitEl.workoutMonthNext.disabled = atCurrentMonth;
  fitEl.workoutMonthThis.hidden = atCurrentMonth;
  if (fitEl.workoutWeekdayRow) fitEl.workoutWeekdayRow.innerHTML = weekdayRowHtml();
  const prCounts = workoutPrCountsByDate();
  const markIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${mdiPath(
    'mdiDumbbell'
  )}"/></svg>`;
  let workedDays = 0;
  let totalBurn = 0;
  let totalPrs = 0;
  const cells = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push('<div class="day-spacer" aria-hidden="true"></div>');
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const key = keyOf(date);
    const list = workoutsFor(key);
    const worked = list.length > 0;
    const burn = worked ? workoutBurnForDate(key, list) : 0;
    const prs = worked ? prCounts[key] || 0 : 0;
    if (worked) {
      workedDays += 1;
      totalBurn += burn;
      totalPrs += prs;
    }
    const isFuture = key > todayStr;
    const isToday = key === todayStr;
    const cls =
      `day-cell workout-day-cell ${worked ? 'worked-out' : 'empty'}` +
      `${isToday ? ' today' : ''}${isFuture ? ' future' : ''}`;
    let aria = date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
    aria += worked
      ? `: worked out, ${formatNumber(burn, 0)} kcal burnt, ${prs} PR${prs === 1 ? '' : 's'} broken`
      : ': no workout';
    cells.push(
      `<button type="button" class="${cls}" data-workout-day="${key}"${
        isFuture ? ' disabled' : ''
      } aria-label="${escapeHtml(aria)}">` +
        `<span class="day-num">${day}</span>` +
        `<span class="day-kcal">${worked ? formatNumber(burn, 0) : '–'}</span>` +
        (worked ? `<span class="day-workout-mark" aria-hidden="true">${markIcon}</span>` : '') +
        (worked ? `<span class="day-pr-badge${prs ? '' : ' zero'}">${prs} PR${prs === 1 ? '' : 's'}</span>` : '') +
        `</button>`
    );
  }
  fitEl.workoutMonthGrid.innerHTML = cells.join('');
  fitEl.workoutMonthSub.textContent = workedDays
    ? `${workedDays} of ${daysInMonth} days worked out`
    : 'No workouts logged this month';
  fitEl.workoutSumDays.textContent = String(workedDays);
  fitEl.workoutSumBurn.textContent = workedDays ? `${formatNumber(totalBurn, 0)} kcal` : '–';
  fitEl.workoutSumAvg.textContent = workedDays ? `${formatNumber(totalBurn / workedDays, 0)} kcal` : '–';
  fitEl.workoutSumPrs.textContent = String(totalPrs);
}

/* ---------- rendering: weight ---------- */

function renderWeightPanel() {
  if (!fitEl.weightList) return;
  if (!fitEl.weightDate.value) fitEl.weightDate.value = todayKey();
  fitEl.weightDate.max = todayKey();
  const entries = Object.keys(weights)
    .map((dateKey) => ({ dateKey, value: sanitizeWeightValue(weights[dateKey]) }))
    .filter((item) => item.value !== null)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const latest = entries[entries.length - 1];
  const previous = entries[entries.length - 2];
  if (latest) {
    const change = previous ? latest.value - previous.value : 0;
    const changeText = previous
      ? change === 0
        ? 'No change'
        : `${change > 0 ? '+' : '−'}${formatNumber(Math.abs(change), 1)} kg vs previous`
      : 'First entry';
    fitEl.weightSummary.innerHTML =
      `<span class="weight-now">${escapeHtml(formatNumber(latest.value, 1))} kg</span>` +
      `<span class="hint">${escapeHtml(changeText)}</span>`;
  } else {
    fitEl.weightSummary.textContent = '';
  }
  fitEl.weightEmpty.hidden = entries.length > 0;
  renderLineChart(
    fitEl.weightChart,
    entries.map((item) => ({ label: item.dateKey.slice(5), value: item.value })),
    'kg'
  );
  fitEl.weightList.innerHTML = entries
    .slice()
    .reverse()
    .map(
      (item) =>
        `<li class="weight-item"><span>${escapeHtml(dateSubLabel(item.dateKey))}</span><strong>${escapeHtml(
          formatNumber(item.value, 1)
        )} kg</strong><button class="meal-delete" type="button" data-weight-delete="${escapeHtml(
          item.dateKey
        )}" aria-label="Delete weight for ${escapeHtml(item.dateKey)}">${TRASH_ICON}</button></li>`
    )
    .join('');
}

function saveWeightEntry() {
  const dateKey = fitEl.weightDate.value || todayKey();
  if (!isValidDateKey(dateKey)) {
    toast('Pick a valid date first.');
    return;
  }
  if (dateKey > todayKey()) {
    toast('Pick a date today or earlier.');
    return;
  }
  const value = sanitizeWeightValue(fitEl.weightInput.value);
  if (value === null) {
    toast('Enter a weight between 20 and 500 kg.');
    return;
  }
  weights[dateKey] = value;
  saveWeights();
  fitEl.weightInput.value = '';
  renderAll();
  toast('Weight saved');
}

function deleteWeightEntry(dateKey) {
  if (!(dateKey in weights)) return;
  const removed = weights[dateKey];
  delete weights[dateKey];
  if (typeof addTrashItem === 'function') {
    addTrashItem('weight', `Weight (${dateSubLabel(dateKey)})`, removed, { dateKey });
  }
  saveWeights();
  renderAll();
  toast('Weight entry deleted', {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      weights[dateKey] = removed;
      saveWeights();
      renderAll();
      toast('Weight entry restored');
    },
  });
}

/* ---------- progress photos (IndexedDB) ---------- */

function openPhotoDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('no indexedDB'));
      return;
    }
    const request = indexedDB.open(PHOTO_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(PHOTO_STORE)) {
        request.result.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('photo db open failed'));
  });
}

function photoDbAll() {
  return openPhotoDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(PHOTO_STORE, 'readonly');
        const request = tx.objectStore(PHOTO_STORE).getAll();
        request.onsuccess = () => {
          const result = Array.isArray(request.result) ? request.result : [];
          tx.oncomplete = () => {
            db.close();
            resolve(result);
          };
        };
        request.onerror = () => {
          db.close();
          reject(request.error || new Error('photo list failed'));
        };
      })
  );
}

function photoDbPut(record) {
  return openPhotoDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(PHOTO_STORE, 'readwrite');
        tx.objectStore(PHOTO_STORE).put(record);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error('photo save failed'));
        };
      })
  );
}

function photoDbDelete(id) {
  return openPhotoDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(PHOTO_STORE, 'readwrite');
        tx.objectStore(PHOTO_STORE).delete(id);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error('photo delete failed'));
        };
      })
  );
}

async function ensurePhotosLoaded() {
  if (photosLoaded) return progressPhotos;
  try {
    const list = await photoDbAll();
    progressPhotos = sortPhotosChronological(
      list.filter((item) => item && item.id && typeof item.dataUrl === 'string' && !item.deletedAt)
    );
  } catch {
    progressPhotos = [];
  }
  photosLoaded = true;
  return progressPhotos;
}

function photoDateKey(photo) {
  if (photo && isValidDateKey(photo.date)) return photo.date;
  const created = photo && photo.createdAt ? new Date(photo.createdAt) : null;
  if (created && !Number.isNaN(created.getTime())) return keyOf(created);
  return todayKey();
}

function sortPhotosChronological(list) {
  return list.slice().sort((a, b) => {
    const dateCompare = photoDateKey(a).localeCompare(photoDateKey(b));
    if (dateCompare) return dateCompare;
    return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
  });
}

function formatPhotoDate(photo) {
  return parseKey(photoDateKey(photo)).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

const PHOTO_PART_LABELS = {
  arms: 'Arms',
  legs: 'Legs',
  back: 'Back',
  shoulders: 'Shoulders',
  chest: 'Chest',
  glutes: 'Butt / Glutes',
  stomach: 'Stomach',
};

function renderPhotoAnalysis() {
  if (!fitEl.photoAnalysis) return;
  const analyzed = sortPhotosChronological(progressPhotos)
    .slice()
    .reverse()
    .find((photo) => photo.analysis && typeof photo.analysis === 'object');
  if (!analyzed) {
    fitEl.photoAnalysis.hidden = true;
    fitEl.photoAnalysis.innerHTML = '';
    return;
  }
  const analysis = analyzed.analysis;
  const partRows = PROGRESS_PHOTO_PARTS.filter((part) => analysis.parts && analysis.parts[part])
    .map(
      (part) =>
        `<div class="progress-part"><span class="progress-part-name">${escapeHtml(
          PHOTO_PART_LABELS[part] || BODY_PART_LABELS[part] || part
        )}</span><span>${escapeHtml(analysis.parts[part])}</span></div>`
    )
    .join('');
  fitEl.photoAnalysis.hidden = false;
  fitEl.photoAnalysis.innerHTML =
    `<div class="photo-analysis-head"><span class="section-title">Progress check</span><span class="hint">${escapeHtml(
      dateSubLabel(photoDateKey(analyzed))
    )}</span></div>` +
    (analysis.summary ? `<p class="photo-summary">${escapeHtml(analysis.summary)}</p>` : '') +
    (partRows ? `<div class="progress-parts">${partRows}</div>` : '') +
    (analysis.suggestions && analysis.suggestions.length
      ? `<ul class="progress-suggestions">${analysis.suggestions
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul>`
      : '');
}

function renderPhotosPanel() {
  if (!fitEl.photoList) return;
  const sorted = sortPhotosChronological(progressPhotos).reverse();
  fitEl.photoEmpty.hidden = sorted.length > 0;
  fitEl.analyzePhotosBtn.disabled = sorted.length === 0 || photoAnalysisBusy;
  fitEl.analyzePhotosBtn.textContent = photoAnalysisBusy ? 'Analyzing…' : 'Analyze progress';
  fitEl.photoList.innerHTML = '';
  sorted.forEach((photo) => {
    const card = document.createElement('div');
    card.className = 'photo-card';
    const whenText = formatPhotoDate(photo);
    card.innerHTML =
      `<img class="photo-thumb" src="${escapeHtml(photo.dataUrl)}" alt="Progress photo ${escapeHtml(whenText)}">` +
      `<div class="photo-card-main"><div class="photo-date">${escapeHtml(whenText)}</div>` +
      (photo.analysis && photo.analysis.summary
        ? `<div class="photo-mini">${escapeHtml(photo.analysis.summary)}</div>`
        : '<div class="photo-mini">No analysis yet</div>') +
      `</div>` +
      `<div class="photo-tools">` +
      `<button class="meal-edit" type="button" data-photo-date="${escapeHtml(photo.id)}" aria-label="Edit date for progress photo">${PENCIL_ICON}</button>` +
      `<button class="meal-delete" type="button" data-photo-delete="${escapeHtml(photo.id)}" aria-label="Delete progress photo">${TRASH_ICON}</button>` +
      `</div>`;
    fitEl.photoList.appendChild(card);
  });
  renderPhotoAnalysis();
}

async function addProgressPhoto(file) {
  try {
    const dataUrl = await compressImage(file);
    const record = {
      id: workoutId(),
      date: todayKey(),
      createdAt: new Date().toISOString(),
      dataUrl,
      note: '',
      analysis: null,
    };
    await photoDbPut(record);
    progressPhotos.push(record);
    progressPhotos = sortPhotosChronological(progressPhotos);
    renderPhotosPanel();
    toast('Progress photo saved');
  } catch (err) {
    toast((err && err.message) || 'Could not save that photo.');
  }
}

function openPhotoDateEditor(id) {
  const photo = progressPhotos.find((item) => item.id === id);
  if (!photo) return;
  photoDateEditorId = id;
  fitEl.photoDateInput.value = photoDateKey(photo);
  fitEl.photoDateInput.max = todayKey();
  if (!fitEl.photoDateDialog.open) fitEl.photoDateDialog.showModal();
}

async function savePhotoDateEditor() {
  if (!photoDateEditorId) return;
  const dateKey = fitEl.photoDateInput.value;
  if (!isValidDateKey(dateKey)) {
    toast('Pick a valid date first.');
    return;
  }
  if (dateKey > todayKey()) {
    toast('Pick a date today or earlier.');
    return;
  }
  const photo = progressPhotos.find((item) => item.id === photoDateEditorId);
  if (!photo) return;
  photo.date = dateKey;
  try {
    await photoDbPut(photo);
    progressPhotos = sortPhotosChronological(progressPhotos);
    photoDateEditorId = null;
    fitEl.photoDateDialog.close();
    renderPhotosPanel();
    toast('Photo date updated');
  } catch {
    toast('Could not update that photo date.');
  }
}

async function deleteProgressPhoto(id) {
  const removed = progressPhotos.find((photo) => photo.id === id);
  if (!removed) return;
  try {
    const trashed = { ...removed, deletedAt: Date.now() };
    await photoDbPut(trashed);
    progressPhotos = progressPhotos.filter((photo) => photo.id !== id);
    renderPhotosPanel();
    if (typeof renderTrashList === 'function') renderTrashList();
    toast('Progress photo deleted', {
      actionLabel: 'Undo',
      duration: 6000,
      onAction: async () => {
        try {
          const restored = await restorePhotoFromTrash(id);
          if (restored) toast('Progress photo restored');
          else toast('Could not restore that photo.');
        } catch {
          toast('Could not restore that photo.');
        }
      },
    });
  } catch {
    toast('Could not delete that photo.');
  }
}

async function restorePhotoFromTrash(id) {
  try {
    const all = await photoDbAll();
    const photo = all.find((item) => item && item.id === id && item.deletedAt);
    if (!photo) return false;
    const restored = { ...photo };
    delete restored.deletedAt;
    await photoDbPut(restored);
    if (!progressPhotos.some((item) => item.id === restored.id)) {
      progressPhotos.push(restored);
      progressPhotos = sortPhotosChronological(progressPhotos);
    }
    if (typeof renderPhotosPanel === 'function') renderPhotosPanel();
    if (typeof renderTrashList === 'function') renderTrashList();
    renderAll();
    return true;
  } catch {
    return false;
  }
}

async function purgeDeletedPhoto(id) {
  try {
    const all = await photoDbAll();
    const photo = all.find((item) => item && item.id === id && item.deletedAt);
    if (!photo) return false;
    await photoDbDelete(id);
    if (typeof renderTrashList === 'function') renderTrashList();
    return true;
  } catch {
    return false;
  }
}

async function purgeExpiredPhotoTrash(cutoff) {
  try {
    const all = await photoDbAll();
    const expired = all.filter((item) => item && item.deletedAt && Number(item.deletedAt) < cutoff);
    await Promise.all(expired.map((item) => photoDbDelete(item.id)));
  } catch {
    /* best effort */
  }
}

async function analyzeProgressPhoto() {
  if (photoAnalysisBusy) return;
  if (!progressPhotos.length) {
    toast('Add a progress photo first.');
    return;
  }
  const sorted = sortPhotosChronological(progressPhotos);
  const latest = sorted[sorted.length - 1];
  const previous = sorted[sorted.length - 2] || null;
  photoAnalysisBusy = true;
  renderPhotosPanel();
  try {
    const analysis = await analyzeProgressPhotos({
      currentDataUrl: latest.dataUrl,
      previousDataUrl: previous ? previous.dataUrl : null,
    });
    if (!progressPhotos.some((photo) => photo.id === latest.id)) {
      photoAnalysisBusy = false;
      renderPhotosPanel();
      return;
    }
    latest.analysis = analysis;
    await photoDbPut(latest);
    photoAnalysisBusy = false;
    renderPhotosPanel();
    toast('Progress analyzed');
  } catch (err) {
    photoAnalysisBusy = false;
    renderPhotosPanel();
    toast((err && err.message) || 'Progress analysis failed.');
  }
}

/* ---------- exercise picker + editor ---------- */

function setPickerPart(part) {
  pickerPart = BODY_PARTS.includes(part) ? part : 'arms';
  document.querySelectorAll('input[name="exercisePart"]').forEach((radio) => {
    radio.checked = radio.value === pickerPart;
  });
}

function renderExerciseGrid() {
  const query = pickerQuery.trim().toLowerCase();
  const searching = Boolean(query);
  if (fitEl.exercisePickerDialog) fitEl.exercisePickerDialog.classList.toggle('is-searching', searching);
  pickerExercises = searching
    ? EXERCISE_CATALOG.filter((exercise) => exerciseMatchesSearch(exercise, query))
    : EXERCISE_CATALOG.filter((exercise) => exercise.bodyPart === pickerPart);
  if (!pickerExercises.length) {
    fitEl.exerciseGrid.innerHTML = `<p class="empty-state">No exercises match “${escapeHtml(
      pickerQuery.trim()
    )}”. Use Custom exercise to add it.</p>`;
    return;
  }
  fitEl.exerciseGrid.innerHTML = pickerExercises
    .map((exercise, index) => {
      const history = exerciseHistory(exercise.name);
      const max = maxForExercise(exercise.name);
      const meta = [
        searching ? BODY_PART_LABELS[exercise.bodyPart] || '' : '',
        max ? `Max: ${maxLabel(max)}` : '',
        history ? `Last: ${formatSets(history.exercise.sets, exercise.name)}` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      return (
        `<button type="button" class="exercise-card" data-pick-index="${index}">` +
        `${exerciseArt(exercise.bodyPart, exercise.name)}` +
        `<span class="exercise-card-name">${escapeHtml(exercise.name)}</span>` +
        (meta ? `<span class="exercise-card-last">${escapeHtml(meta)}</span>` : '') +
        `</button>`
      );
    })
    .join('');
}

function openExercisePicker(mode = 'exercise') {
  pickerMode = mode === 'max' ? 'max' : 'exercise';
  fitEl.exercisePickerTitle.textContent = pickerMode === 'max' ? 'Choose exercise for your max' : 'Add exercise';
  pickerQuery = '';
  if (fitEl.exerciseSearch) fitEl.exerciseSearch.value = '';
  setPickerPart(pickerPart);
  renderExerciseGrid();
  if (!fitEl.exercisePickerDialog.open) fitEl.exercisePickerDialog.showModal();
}

function setMaxPart(part) {
  const chosen = BODY_PARTS.includes(part) ? part : 'arms';
  document.querySelectorAll('input[name="maxPart"]').forEach((radio) => {
    radio.checked = radio.value === chosen;
  });
}

function getMaxPart() {
  const checked = document.querySelector('input[name="maxPart"]:checked');
  return checked && BODY_PARTS.includes(checked.value) ? checked.value : 'arms';
}

function refreshMaxWeightLabel() {
  if (!fitEl.maxWeightLabel) return;
  fitEl.maxWeightLabel.textContent = exerciseUsesPerArmWeight(fitEl.maxName.value)
    ? 'Max weight per arm (kg)'
    : 'Max weight (kg)';
}

function openMaxEditor({ key = null, name = '', bodyPart = 'arms' } = {}) {
  const existing = key ? maxes[key] : name ? maxForExercise(name) : null;
  maxEditor = { key: existing ? String(existing.name).toLowerCase() : null };
  fitEl.maxTitle.textContent = existing ? 'Edit max' : 'Add max';
  fitEl.maxName.value = existing ? existing.name : name;
  refreshMaxWeightLabel();
  setMaxPart(existing ? existing.bodyPart : bodyPart);
  fitEl.maxWeight.value = existing && existing.weight ? String(existing.weight) : '';
  fitEl.maxReps.value = existing && existing.reps ? String(existing.reps) : '';
  if (!fitEl.maxDialog.open) fitEl.maxDialog.showModal();
}

function saveMaxEditor() {
  const name = fitEl.maxName.value.trim().slice(0, 80);
  if (!name) {
    toast('Add an exercise name first.');
    return;
  }
  const weight = clampWorkoutNumber(fitEl.maxWeight.value, 0, 500);
  const reps = Math.round(clampWorkoutNumber(fitEl.maxReps.value, 0, 500));
  if (!weight && !reps) {
    toast('Enter a max weight or max reps.');
    return;
  }
  const previousKey = maxEditor && maxEditor.key;
  const key = name.toLowerCase();
  if (previousKey && previousKey !== key) delete maxes[previousKey];
  maxes[key] = normalizeMaxEntry({
    name,
    bodyPart: getMaxPart(),
    weight,
    reps,
    updatedAt: new Date().toISOString(),
  });
  saveMaxes();
  maxEditor = null;
  fitEl.maxDialog.close();
  resetMaxSearch();
  renderAll();
  toast('Max saved');
}

function deleteMaxEntry(key) {
  const removed = maxes[key];
  if (!removed) return;
  delete maxes[key];
  if (typeof addTrashItem === 'function') addTrashItem('max', removed.name || 'Personal max', removed, { key });
  saveMaxes();
  renderAll();
  toast('Max removed', {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      maxes[key] = removed;
      saveMaxes();
      renderAll();
      toast('Max restored');
    },
  });
}

function openMaxBulkDialog() {
  fitEl.maxBulkInput.value = '';
  fitEl.maxBulkError.hidden = true;
  fitEl.maxBulkErrorText.textContent = '';
  if (!fitEl.maxBulkDialog.open) fitEl.maxBulkDialog.showModal();
}

function importMaxesBulk() {
  const { entries, errors } = parseMaxesText(fitEl.maxBulkInput.value);
  if (!entries.length) {
    fitEl.maxBulkErrorText.textContent = errors.length
      ? `Could not read these lines: ${errors.slice(0, 2).join(' · ')}`
      : 'Paste at least one exercise max first.';
    fitEl.maxBulkError.hidden = false;
    return;
  }
  const previous = { ...maxes };
  entries.forEach((entry) => {
    const key = String(entry.name).toLowerCase();
    maxes[key] = normalizeMaxEntry({ ...entry, updatedAt: new Date().toISOString() });
  });
  saveMaxes();
  fitEl.maxBulkDialog.close();
  resetMaxSearch();
  renderAll();
  const skipped = errors.length ? ` (${errors.length} skipped)` : '';
  toast(`Saved ${entries.length} maxes${skipped}`, {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      maxes = previous;
      saveMaxes();
      renderAll();
      toast('Max import undone');
    },
  });
}

function setExerciseEditorPart(part) {
  const chosen = BODY_PARTS.includes(part) ? part : 'arms';
  document.querySelectorAll('input[name="editExercisePart"]').forEach((radio) => {
    radio.checked = radio.value === chosen;
  });
}

function getExerciseEditorPart() {
  const checked = document.querySelector('input[name="editExercisePart"]:checked');
  return checked && BODY_PARTS.includes(checked.value) ? checked.value : 'arms';
}

function setWeightLabelText() {
  return exerciseUsesPerArmWeight(fitEl.exerciseName.value) ? 'kg / arm' : 'kg total';
}

function refreshExerciseWeightLabels() {
  const perArm = exerciseUsesPerArmWeight(fitEl.exerciseName.value);
  fitEl.setList.querySelectorAll('.set-weight-label').forEach((label) => {
    label.textContent = perArm ? 'kg / arm' : 'kg total';
  });
  if (fitEl.exerciseWeightHint) {
    fitEl.exerciseWeightHint.textContent = perArm
      ? 'Two-arm exercise: enter the weight of ONE dumbbell per arm, not the combined total.'
      : 'Enter the total weight for the set (bar, machine, or single weight).';
  }
}

function setRowHtml(set, index) {
  const reps = Math.round(clampWorkoutNumber(set && set.reps, 0, 500));
  const weight = clampWorkoutNumber(set && set.weight, 0, 500);
  return (
    `<div class="set-row" data-set-row>` +
    `<span class="set-index">${index + 1}</span>` +
    `<label class="set-field"><span>Reps</span><input type="number" inputmode="numeric" min="0" max="500" step="1" data-set-reps value="${reps}"></label>` +
    `<label class="set-field"><span class="set-weight-label">${setWeightLabelText()}</span><input type="number" inputmode="decimal" min="0" max="500" step="0.5" data-set-weight value="${weight}"></label>` +
    `<button class="meal-delete set-remove" type="button" data-remove-set aria-label="Remove set">${TRASH_ICON}</button>` +
    `</div>`
  );
}

function renumberSetRows() {
  fitEl.setList.querySelectorAll('[data-set-row]').forEach((row, index) => {
    const label = row.querySelector('.set-index');
    if (label) label.textContent = String(index + 1);
  });
}

function renderSetRows(sets) {
  const list = Array.isArray(sets) && sets.length ? sets : [{ reps: 10, weight: 0 }];
  fitEl.setList.innerHTML = list.map((set, index) => setRowHtml(set, index)).join('');
  renumberSetRows();
  refreshExerciseWeightLabels();
}

function readSetRows() {
  return [...fitEl.setList.querySelectorAll('[data-set-row]')].map((row) => ({
    reps: Math.round(clampWorkoutNumber(row.querySelector('[data-set-reps]').value, 0, 500)),
    weight: clampWorkoutNumber(row.querySelector('[data-set-weight]').value, 0, 500),
  }));
}

function openExerciseEditor({ dateKey = workoutDate, index = null, name = '', bodyPart = 'arms', preferMax = false }) {
  const existing = index != null ? workoutsFor(dateKey)[index] : null;
  exerciseEditor = {
    dateKey,
    index,
    existingId: existing ? existing.id : null,
  };
  const history = !existing && name ? exerciseHistory(name) : null;
  const max = !existing && name ? maxForExercise(name) : null;
  const historySets = history && Array.isArray(history.exercise.sets) ? history.exercise.sets : [];
  const maxSets = max
    ? Array.from({ length: 3 }, () => ({ reps: max.reps || 10, weight: max.weight || 0 }))
    : [
        { reps: 10, weight: 0 },
        { reps: 10, weight: 0 },
        { reps: 10, weight: 0 },
      ];
  const useMax = Boolean(max) && (preferMax || historySets.length === 0);
  const sets =
    existing && Array.isArray(existing.sets) && existing.sets.length
      ? existing.sets
      : useMax
        ? maxSets
        : historySets.length
          ? historySets
          : maxSets;
  fitEl.exerciseTitle.textContent = existing ? 'Edit exercise' : 'Add exercise';
  fitEl.exerciseName.value = existing ? existing.name : name;
  fitEl.exerciseSave.textContent = existing ? 'Save changes' : 'Add to workout';
  setExerciseEditorPart(existing ? existing.bodyPart : bodyPart);
  renderSetRows(sets);
  if (fitEl.exerciseNotes) fitEl.exerciseNotes.value = existing ? existing.notes || '' : '';
  refreshExerciseWeightLabels();
  if (history && !useMax) {
    fitEl.exerciseLastHint.hidden = false;
    fitEl.exerciseLastHint.textContent = `Last time (${dateLabel(history.dateKey)}): ${formatSets(
      history.exercise.sets,
      history.exercise.name
    )}. Try to beat it!`;
  } else if (max) {
    fitEl.exerciseLastHint.hidden = false;
    fitEl.exerciseLastHint.textContent = preferMax
      ? `Your max: ${maxLabel(max)}. Prefilled — change sets, weight and reps for today if needed.`
      : `Your max: ${maxLabel(max)}. Prefilled — try to beat it!`;
  } else {
    fitEl.exerciseLastHint.hidden = true;
    fitEl.exerciseLastHint.textContent = '';
  }
  if (!fitEl.exerciseDialog.open) fitEl.exerciseDialog.showModal();
}

function saveExerciseEditor() {
  if (!exerciseEditor) return;
  const dateKey = exerciseEditor.dateKey;
  const sets = readSetRows();
  if (sets.length > 30) {
    toast('An exercise can have at most 30 sets.');
    return;
  }
  if (exerciseEditor.index == null && workoutsFor(dateKey).filter((entry) => !isCardioEntry(entry)).length >= 30) {
    toast('This day already has 30 exercises. Delete one before adding more.');
    return;
  }
  const name = fitEl.exerciseName.value.trim().slice(0, 80) || 'Exercise';
  const bodyPart = getExerciseEditorPart();
  const notes = fitEl.exerciseNotes ? fitEl.exerciseNotes.value.trim().slice(0, LIMITS.note) : '';
  const exercise = normalizeExercise({
    id: exerciseEditor.existingId || workoutId(),
    name,
    bodyPart,
    sets: sets.length ? sets : [{ reps: 10, weight: 0 }],
    notes,
    createdAt: new Date().toISOString(),
  });
  if (!Array.isArray(workouts[dateKey])) workouts[dateKey] = [];
  const list = workouts[dateKey];
  if (exerciseEditor.index != null && list[exerciseEditor.index]) {
    const merged = { ...list[exerciseEditor.index], ...exercise };
    if (notes) merged.notes = notes;
    else delete merged.notes;
    list[exerciseEditor.index] = merged;
  } else {
    list.push(exercise);
  }
  saveWorkouts();
  const updated = exerciseEditor.index != null;
  const newMax = syncMaxFromExercise(exercise);
  exerciseEditor = null;
  fitEl.exerciseDialog.close();
  renderAll();
  const base = updated ? 'Exercise updated' : 'Exercise added';
  toast(newMax ? `${base} · New max: ${maxLabel(newMax)}` : base);
}

function deleteWorkoutExercise(dateKey, index) {
  const list = workoutsFor(dateKey);
  const removed = list[index];
  if (!removed) return;
  const next = list.slice();
  next.splice(index, 1);
  if (next.length) workouts[dateKey] = next;
  else delete workouts[dateKey];
  if (typeof addTrashItem === 'function')
    addTrashItem('exercise', removed.name || 'Exercise', removed, { dateKey, index });
  saveWorkouts();
  renderAll();
  toast('Exercise removed', {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      const current = workoutsFor(dateKey).slice();
      current.splice(Math.min(index, current.length), 0, removed);
      workouts[dateKey] = current;
      saveWorkouts();
      renderAll();
      toast('Exercise restored');
    },
  });
}

function cardioWeightKg() {
  return latestWeightKg() || CARDIO_FALLBACK_WEIGHT_KG;
}

function updateCardioEstimate() {
  if (!fitEl.cardioEstimate) return;
  const name = fitEl.cardioName.value.trim();
  const minutes = Number(fitEl.cardioMinutes.value);
  if (!name || !Number.isFinite(minutes) || minutes <= 0) {
    fitEl.cardioEstimate.textContent = 'Enter a cardio activity and duration to see an estimate.';
    return;
  }
  const estimate = estimateCardioBurn({
    name,
    minutes,
    pace: fitEl.cardioPace.value.trim(),
    weightKg: cardioWeightKg(),
  });
  fitEl.cardioEstimate.textContent =
    `Estimated burn: ≈ ${formatNumber(estimate.kcal, 0)} kcal ` +
    `(MET ${formatNumber(estimate.met, estimate.met % 1 ? 1 : 0)} · ${Math.round(minutes)} min · ` +
    `${formatNumber(estimate.weightKg, estimate.weightKg % 1 ? 1 : 0)} kg).`;
}

function openCardioEditor({ dateKey = workoutDate, index = null } = {}) {
  const existing = index != null ? workoutsFor(dateKey)[index] : null;
  const editing = existing && isCardioEntry(existing);
  cardioEditor = { dateKey, index: editing ? index : null, existingId: editing ? existing.id : null };
  fitEl.cardioTitle.textContent = editing ? 'Edit cardio' : 'Add cardio';
  fitEl.cardioSave.textContent = editing ? 'Save cardio' : 'Add cardio';
  fitEl.cardioName.value = editing ? existing.name : '';
  fitEl.cardioMinutes.value = editing ? String(existing.minutes) : '30';
  fitEl.cardioPace.value = editing ? existing.pace || '' : '';
  updateCardioEstimate();
  if (!fitEl.cardioDialog.open) fitEl.cardioDialog.showModal();
}

function saveCardioEditor() {
  if (!cardioEditor) return;
  const name = fitEl.cardioName.value.trim().slice(0, 80);
  const rawMinutes = fitEl.cardioMinutes.value.trim();
  const pace = fitEl.cardioPace.value.trim().slice(0, 80);
  if (!name) {
    toast('Enter which cardio you did.');
    return;
  }
  const numericMinutes = Number(rawMinutes.replace(',', '.'));
  const minutes = Math.round(numericMinutes);
  if (!rawMinutes || !Number.isFinite(numericMinutes) || minutes < 1) {
    toast('Enter how many minutes.');
    return;
  }
  if (minutes > 600) {
    toast('Enter 600 minutes or less.');
    return;
  }
  if (
    cardioEditor.index == null &&
    workoutsFor(cardioEditor.dateKey).filter((entry) => isCardioEntry(entry)).length >= 30
  ) {
    toast('This day already has 30 cardio entries.');
    return;
  }
  const estimate = estimateCardioBurn({ name, minutes, pace, weightKg: cardioWeightKg() });
  const entry = normalizeCardioEntry({
    id: cardioEditor.existingId || workoutId(),
    kind: 'cardio',
    name,
    minutes,
    pace,
    met: estimate.met,
    kcal: estimate.kcal,
    weightKg: estimate.weightKg,
    createdAt: new Date().toISOString(),
  });
  if (!Array.isArray(workouts[cardioEditor.dateKey])) workouts[cardioEditor.dateKey] = [];
  const list = workouts[cardioEditor.dateKey];
  if (cardioEditor.index != null && list[cardioEditor.index] && isCardioEntry(list[cardioEditor.index])) {
    list[cardioEditor.index] = entry;
  } else {
    list.push(entry);
  }
  saveWorkouts();
  const updated = cardioEditor.index != null;
  cardioEditor = null;
  fitEl.cardioDialog.close();
  renderAll();
  toast(updated ? 'Cardio updated' : `Cardio added: ≈ ${formatNumber(entry.kcal, 0)} kcal`);
}

function deleteCardioEntry(dateKey, index) {
  const list = workoutsFor(dateKey);
  const removed = list[index];
  if (!removed || !isCardioEntry(removed)) return;
  const next = list.slice();
  next.splice(index, 1);
  if (next.length) workouts[dateKey] = next;
  else delete workouts[dateKey];
  if (typeof addTrashItem === 'function') addTrashItem('cardio', removed.name || 'Cardio', removed, { dateKey, index });
  saveWorkouts();
  renderAll();
  toast('Cardio removed', {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      const current = workoutsFor(dateKey).slice();
      current.splice(Math.min(index, current.length), 0, removed);
      workouts[dateKey] = current;
      saveWorkouts();
      renderAll();
      toast('Cardio restored');
    },
  });
}

/* ---------- AI workout analyze/upload ---------- */

function resetWorkoutAiDialog() {
  pendingWorkoutFile = null;
  workoutVoiceUsed = false;
  fitEl.workoutAiInput.value = '';
  fitEl.workoutAiFile.value = '';
  fitEl.workoutAiError.hidden = true;
  fitEl.workoutAiErrorText.textContent = '';
  fitEl.workoutAiSubmit.disabled = false;
  fitEl.workoutAiSubmit.textContent = 'Analyze workout';
  fitEl.workoutAiFileHint.textContent =
    'Paste text or upload any workout file or photo (CSV, JSON, notes, screenshot). The AI organizes it into exercises with sets.';
}

function openWorkoutAiDialog() {
  resetWorkoutAiDialog();
  if (!fitEl.workoutAiDialog.open) fitEl.workoutAiDialog.showModal();
}

async function handleWorkoutFile(file) {
  if (!file) return;
  try {
    if ((file.type || '').startsWith('image/')) {
      const dataUrl = await compressImage(file);
      pendingWorkoutFile = { name: file.name, dataUrl };
      fitEl.workoutAiFileHint.textContent = `Photo attached: ${file.name}`;
    } else {
      const text = await file.text();
      pendingWorkoutFile = { name: file.name, text: text.slice(0, LIMITS.workoutFile) };
      fitEl.workoutAiFileHint.textContent = `File loaded: ${file.name}`;
    }
  } catch (err) {
    pendingWorkoutFile = null;
    fitEl.workoutAiFileHint.textContent = (err && err.message) || 'Could not read that file.';
  }
}

async function submitWorkoutAi() {
  if (fitEl.workoutAiSubmit.disabled) return;
  const description = fitEl.workoutAiInput.value.trim().slice(0, LIMITS.workoutText);
  if (!description && !pendingWorkoutFile) {
    fitEl.workoutAiErrorText.textContent = 'Describe or upload a workout first.';
    fitEl.workoutAiError.hidden = false;
    return;
  }
  const room = Math.max(0, 30 - workoutsFor(workoutDate).filter((entry) => !isCardioEntry(entry)).length);
  if (!room) {
    fitEl.workoutAiErrorText.textContent = 'This day already has 30 exercises. Delete one before adding more.';
    fitEl.workoutAiError.hidden = false;
    return;
  }
  fitEl.workoutAiError.hidden = true;
  fitEl.workoutAiSubmit.disabled = true;
  fitEl.workoutAiSubmit.textContent = 'Analyzing…';
  try {
    const known = workoutVoiceUsed ? knownExerciseNames() : [];
    const exercises = await analyzeWorkout({
      description,
      fileText: pendingWorkoutFile && pendingWorkoutFile.text,
      dataUrl: pendingWorkoutFile && pendingWorkoutFile.dataUrl,
      knownExercises: known,
    });
    let parsed = exercises;
    let voiceSkipped = 0;
    if (workoutVoiceUsed) {
      if (!known.length) {
        throw new Error('You have no logged exercises yet to match voice input. Add one manually first.');
      }
      parsed = [];
      exercises.forEach((exercise) => {
        const matched = matchKnownExerciseName(exercise.name, known);
        if (matched) parsed.push({ ...exercise, name: matched, bodyPart: guessBodyPart(matched) });
        else voiceSkipped += 1;
      });
      if (!parsed.length) {
        throw new Error('No exercises from your history matched that. Say an exercise you have logged before.');
      }
    }
    const added = parsed.slice(0, room).map((exercise) => ({
      ...exercise,
      id: workoutId(),
      createdAt: new Date().toISOString(),
    }));
    const skipped = parsed.length - added.length;
    if (!Array.isArray(workouts[workoutDate])) workouts[workoutDate] = [];
    workouts[workoutDate].push(...added);
    saveWorkouts();
    syncMaxesFromExercises(added);
    const dateKey = workoutDate;
    const ids = new Set(added.map((exercise) => exercise.id));
    fitEl.workoutAiDialog.close();
    renderAll();
    const label = added.length === 1 ? 'Added 1 exercise' : `Added ${added.length} exercises`;
    const skippedBits = [];
    if (skipped) skippedBits.push(`${skipped} skipped — daily limit`);
    if (voiceSkipped) skippedBits.push(`${voiceSkipped} not in your history`);
    const skippedText = skippedBits.length ? ` (${skippedBits.join(' · ')})` : '';
    toast(`${label}${skippedText}`, {
      actionLabel: 'Undo',
      duration: 6000,
      onAction: () => {
        const next = workoutsFor(dateKey).filter((exercise) => !ids.has(exercise.id));
        if (next.length) workouts[dateKey] = next;
        else delete workouts[dateKey];
        saveWorkouts();
        renderAll();
        toast('Workout removed');
      },
    });
  } catch (err) {
    fitEl.workoutAiSubmit.disabled = false;
    fitEl.workoutAiSubmit.textContent = 'Analyze workout';
    fitEl.workoutAiErrorText.textContent = (err && err.message) || 'Workout analysis failed.';
    fitEl.workoutAiError.hidden = false;
  }
}

/* ---------- copy day, templates and weekly recap ---------- */

function openCopyDayDialog() {
  if (!copyDayEl.dialog) return;
  copyDayTarget = currentDate;
  const maxSource = shiftKey(copyDayTarget, -1);
  copyDayEl.targetHint.textContent = `Copy meals and/or workouts into ${dateLabel(copyDayTarget)}.`;
  copyDayEl.error.hidden = true;
  copyDayEl.errorText.textContent = '';
  copyDayEl.meals.checked = true;
  copyDayEl.workout.checked = true;
  if (maxSource >= MIN_DATE_KEY) {
    copyDayEl.date.max = maxSource;
    copyDayEl.date.value = maxSource;
  } else {
    copyDayEl.date.removeAttribute('max');
    copyDayEl.date.value = '';
  }
  if (!copyDayEl.dialog.open) copyDayEl.dialog.showModal();
}

function copyDaySubmit() {
  if (!copyDayTarget) return;
  const source = copyDayEl.date.value;
  if (!isValidDateKey(source)) {
    copyDayEl.errorText.textContent = 'Pick a valid day to copy from.';
    copyDayEl.error.hidden = false;
    return;
  }
  if (source >= copyDayTarget) {
    copyDayEl.errorText.textContent = 'Pick a day earlier than this day.';
    copyDayEl.error.hidden = false;
    return;
  }
  const includeMeals = copyDayEl.meals.checked;
  const includeWorkout = copyDayEl.workout.checked;
  if (!includeMeals && !includeWorkout) {
    copyDayEl.errorText.textContent = 'Choose meals, workout or both.';
    copyDayEl.error.hidden = false;
    return;
  }
  const sourceMeals = mealsFor(source);
  const sourceList = workoutsFor(source);
  const sourceExercises = sourceList.filter((entry) => !isCardioEntry(entry));
  const sourceCardio = sourceList.filter((entry) => isCardioEntry(entry));
  if (includeMeals && !sourceMeals.length) {
    copyDayEl.errorText.textContent = 'No meals on that day.';
    copyDayEl.error.hidden = false;
    return;
  }
  if (includeWorkout && !sourceList.length) {
    copyDayEl.errorText.textContent = 'No workout on that day.';
    copyDayEl.error.hidden = false;
    return;
  }
  const previous = {
    meals: Array.isArray(log[copyDayTarget]) ? clone(log[copyDayTarget]) : [],
    workouts: Array.isArray(workouts[copyDayTarget]) ? clone(workouts[copyDayTarget]) : [],
    maxes: clone(maxes),
  };
  let mealCount = 0;
  if (includeMeals && sourceMeals.length) {
    const targetMeals = Array.isArray(log[copyDayTarget]) ? log[copyDayTarget].slice() : [];
    sourceMeals.forEach((meal) => {
      const copied = normalizeLogMealEntry({
        ...clone(meal),
        id: `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      });
      if (copied) {
        targetMeals.push(copied);
        mealCount += 1;
      }
    });
    if (mealCount) log[copyDayTarget] = targetMeals;
    saveLog();
  }
  let exerciseCount = 0;
  let cardioCount = 0;
  if (includeWorkout && sourceList.length) {
    const targetList = Array.isArray(workouts[copyDayTarget]) ? workouts[copyDayTarget].slice() : [];
    const exerciseRoom = Math.max(0, 30 - targetList.filter((entry) => !isCardioEntry(entry)).length);
    const cardioRoom = Math.max(0, 30 - targetList.filter((entry) => isCardioEntry(entry)).length);
    const addedExercises = [];
    sourceExercises.slice(0, exerciseRoom).forEach((entry) => {
      const copied = normalizeExercise({
        ...clone(entry),
        id: workoutId(),
        createdAt: new Date().toISOString(),
      });
      targetList.push(copied);
      addedExercises.push(copied);
      exerciseCount += 1;
    });
    sourceCardio.slice(0, cardioRoom).forEach((entry) => {
      targetList.push(
        normalizeCardioEntry({
          ...clone(entry),
          id: workoutId(),
          createdAt: new Date().toISOString(),
        })
      );
      cardioCount += 1;
    });
    if (exerciseCount || cardioCount) {
      workouts[copyDayTarget] = targetList;
      saveWorkouts();
      syncMaxesFromExercises(addedExercises);
    }
  }
  copyDayEl.dialog.close();
  renderAll();
  const bits = [];
  if (mealCount) bits.push(`${mealCount} meal${mealCount === 1 ? '' : 's'}`);
  if (exerciseCount || cardioCount) {
    const workoutBits = [];
    if (exerciseCount) workoutBits.push(`${exerciseCount} exercise${exerciseCount === 1 ? '' : 's'}`);
    if (cardioCount) workoutBits.push(`${cardioCount} cardio`);
    bits.push(workoutBits.join(' + '));
  }
  const summary = bits.length ? bits.join(' and ') : 'nothing';
  toast(`Copied ${summary} from ${dateLabel(source)}`, {
    actionLabel: 'Undo',
    duration: 8000,
    onAction: () => {
      if (previous.meals.length) log[copyDayTarget] = previous.meals;
      else delete log[copyDayTarget];
      if (previous.workouts.length) workouts[copyDayTarget] = previous.workouts;
      else delete workouts[copyDayTarget];
      maxes = previous.maxes;
      saveLog();
      saveWorkouts();
      saveMaxes();
      renderAll();
      toast('Copy undone');
    },
  });
}

function templateSummary(template) {
  const bits = [];
  if (template.exercises && template.exercises.length) {
    bits.push(`${template.exercises.length} exercise${template.exercises.length === 1 ? '' : 's'}`);
  }
  if (template.cardio && template.cardio.length) bits.push(`${template.cardio.length} cardio`);
  return bits.join(' · ') || 'Empty template';
}

function renderTemplatesList() {
  if (!fitEl.templateList) return;
  const list = Array.isArray(templates) ? templates : [];
  fitEl.templateEmpty.hidden = list.length > 0;
  fitEl.templateList.innerHTML = list
    .map(
      (template) =>
        `<li class="template-item"><div class="template-main"><div class="template-name">${escapeHtml(
          template.name
        )}</div><div class="hint">${escapeHtml(templateSummary(template))}</div></div>` +
        `<div class="template-tools"><button class="btn small secondary" type="button" data-template-apply="${escapeHtml(
          template.id
        )}">Apply</button><button class="meal-delete" type="button" data-template-delete="${escapeHtml(
          template.id
        )}" aria-label="Delete ${escapeHtml(template.name)}">${TRASH_ICON}</button></div></li>`
    )
    .join('');
}

function saveCurrentAsTemplate() {
  const name = fitEl.templateName.value.trim().slice(0, LIMITS.templateName);
  if (!name) {
    toast('Name the template first.');
    return;
  }
  const list = workoutsFor(workoutDate);
  const exercises = list
    .filter((entry) => !isCardioEntry(entry))
    .map((entry) =>
      normalizeExercise({
        ...entry,
        id: workoutId(),
        createdAt: new Date().toISOString(),
      })
    );
  const cardio = list.filter((entry) => isCardioEntry(entry)).map((entry) => normalizeCardioEntry(entry));
  if (!exercises.length && !cardio.length) {
    toast('Log exercises or cardio on this day first.');
    return;
  }
  const template = {
    id: `tpl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    exercises,
    cardio,
    createdAt: new Date().toISOString(),
  };
  templates.unshift(template);
  templates = templates.slice(0, LIMITS.templates);
  saveTemplates();
  fitEl.templateName.value = '';
  renderTemplatesList();
  toast(`Template saved: ${name}`);
}

function applyWorkoutTemplate(id) {
  const template = templates.find((item) => item && item.id === id);
  if (!template) return;
  const targetList = workoutsFor(workoutDate).slice();
  const exerciseRoom = Math.max(0, 30 - targetList.filter((entry) => !isCardioEntry(entry)).length);
  const cardioRoom = Math.max(0, 30 - targetList.filter((entry) => isCardioEntry(entry)).length);
  const added = [];
  const beforeMaxes = clone(maxes);
  (template.exercises || []).slice(0, exerciseRoom).forEach((entry) => {
    const copy = normalizeExercise({ ...clone(entry), id: workoutId(), createdAt: new Date().toISOString() });
    targetList.push(copy);
    added.push(copy);
  });
  const addedCardio = [];
  (template.cardio || []).slice(0, cardioRoom).forEach((entry) => {
    const copy = normalizeCardioEntry({ ...clone(entry), id: workoutId(), createdAt: new Date().toISOString() });
    targetList.push(copy);
    addedCardio.push(copy);
  });
  if (!added.length && !addedCardio.length) {
    toast('This day is full or the template is empty.');
    return;
  }
  workouts[workoutDate] = targetList;
  saveWorkouts();
  syncMaxesFromExercises(added);
  fitEl.templatesDialog.close();
  renderAll();
  const label = template.name;
  const skipped =
    (template.exercises || []).length + (template.cardio || []).length - added.length - addedCardio.length;
  toast(`Applied template: ${label}${skipped ? ` (${skipped} skipped — daily limit)` : ''}`, {
    actionLabel: 'Undo',
    duration: 8000,
    onAction: () => {
      const ids = new Set([...added, ...addedCardio].map((entry) => entry.id));
      const next = workoutsFor(workoutDate).filter((entry) => !ids.has(entry.id));
      if (next.length) workouts[workoutDate] = next;
      else delete workouts[workoutDate];
      maxes = beforeMaxes;
      saveWorkouts();
      saveMaxes();
      renderAll();
      toast('Template application undone');
    },
  });
}

function deleteWorkoutTemplate(id) {
  const index = templates.findIndex((item) => item && item.id === id);
  if (index < 0) return;
  const removed = templates.splice(index, 1)[0];
  if (typeof addTrashItem === 'function')
    addTrashItem('template', removed.name || 'Workout template', removed, { index });
  saveTemplates();
  renderTemplatesList();
  toast('Template deleted', {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      if (!templates.some((item) => item.id === removed.id)) {
        templates.splice(Math.min(index, templates.length), 0, removed);
        saveTemplates();
        renderTemplatesList();
      }
      toast('Template restored');
    },
  });
}

function setWeeklyRecapBusy(busy) {
  weeklyRecapBusy = busy;
  if (fitEl.weeklyRecapStatus) fitEl.weeklyRecapStatus.hidden = !busy;
  if (fitEl.weeklyRecapRetry) fitEl.weeklyRecapRetry.disabled = busy;
}

function renderWeeklyRecap(recap) {
  fitEl.weeklyRecapSummary.textContent = recap.summary || 'Here is your week at a glance.';
  fitEl.weeklyRecapWins.innerHTML = (recap.wins || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  fitEl.weeklyRecapSuggestions.innerHTML = (recap.suggestions || [])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');
  fitEl.weeklyRecapContent.hidden = false;
}

async function runWeeklyRecap() {
  if (weeklyRecapBusy) return;
  fitEl.weeklyRecapError.hidden = true;
  fitEl.weeklyRecapErrorText.textContent = '';
  fitEl.weeklyRecapContent.hidden = true;
  setWeeklyRecapBusy(true);
  try {
    const context =
      typeof buildRecentAppData === 'function'
        ? await buildRecentAppData()
        : { today: todayKey(), targets: settings.targets };
    const recap = await analyzeWeeklyRecap(context);
    setWeeklyRecapBusy(false);
    renderWeeklyRecap(recap);
  } catch (err) {
    setWeeklyRecapBusy(false);
    fitEl.weeklyRecapErrorText.textContent = (err && err.message) || 'Weekly recap failed.';
    fitEl.weeklyRecapError.hidden = false;
  }
}

function openWeeklyRecap() {
  if (!fitEl.weeklyRecapDialog) return;
  fitEl.weeklyRecapError.hidden = true;
  fitEl.weeklyRecapErrorText.textContent = '';
  fitEl.weeklyRecapContent.hidden = true;
  if (!fitEl.weeklyRecapDialog.open) fitEl.weeklyRecapDialog.showModal();
  runWeeklyRecap();
}

/* ---------- view wiring ---------- */

function setFitnessTab(tab) {
  const nextTab = ['workouts', 'progress', 'weight', 'photos'].includes(tab) ? tab : 'workouts';
  if (nextTab !== fitnessTab) resetProgressSearch();
  fitnessTab = nextTab;
  document.querySelectorAll('input[name="fitnessTab"]').forEach((radio) => {
    radio.checked = radio.value === fitnessTab;
  });
  Object.keys(fitEl.panels).forEach((key) => {
    if (fitEl.panels[key]) fitEl.panels[key].hidden = key !== fitnessTab;
  });
}

function renderFitness() {
  if (!fitEl.view) return;
  setFitnessTab(fitnessTab);
  if (fitnessTab === 'workouts') renderWorkoutPanel();
  else if (fitnessTab === 'progress') renderProgressPanel();
  else if (fitnessTab === 'weight') renderWeightPanel();
  else if (fitnessTab === 'photos') {
    renderPhotosPanel();
    if (!photosLoaded) {
      ensurePhotosLoaded().then(() => {
        if (fitnessTab === 'photos') renderPhotosPanel();
      });
    }
  }
  if (fitnessTab !== 'progress') renderProgressPanel();
  updateWorkoutBonusHint();
}

function setupFitness() {
  if (!fitEl.view) return;
  fitEl.weightDate.value = todayKey();
  fitEl.weightDate.max = todayKey();

  if (copyDayEl.dialog) {
    copyDayEl.close.addEventListener('click', () => copyDayEl.dialog.close());
    copyDayEl.cancel.addEventListener('click', () => copyDayEl.dialog.close());
    copyDayEl.form.addEventListener('submit', (event) => {
      event.preventDefault();
      copyDaySubmit();
    });
  }
  if (fitEl.templatesBtn) {
    fitEl.templatesBtn.addEventListener('click', () => {
      renderTemplatesList();
      if (!fitEl.templatesDialog.open) fitEl.templatesDialog.showModal();
    });
  }
  if (fitEl.templatesClose) fitEl.templatesClose.addEventListener('click', () => fitEl.templatesDialog.close());
  if (fitEl.saveTemplateBtn) fitEl.saveTemplateBtn.addEventListener('click', saveCurrentAsTemplate);
  if (fitEl.templateList) {
    fitEl.templateList.addEventListener('click', (event) => {
      const applyButton = event.target.closest('[data-template-apply]');
      if (applyButton) {
        applyWorkoutTemplate(applyButton.getAttribute('data-template-apply'));
        return;
      }
      const deleteButton = event.target.closest('[data-template-delete]');
      if (deleteButton) deleteWorkoutTemplate(deleteButton.getAttribute('data-template-delete'));
    });
  }
  if (fitEl.weeklyRecapBtn) fitEl.weeklyRecapBtn.addEventListener('click', openWeeklyRecap);
  if (fitEl.weeklyRecapClose) fitEl.weeklyRecapClose.addEventListener('click', () => fitEl.weeklyRecapDialog.close());
  if (fitEl.weeklyRecapDone) fitEl.weeklyRecapDone.addEventListener('click', () => fitEl.weeklyRecapDialog.close());
  if (fitEl.weeklyRecapRetry) fitEl.weeklyRecapRetry.addEventListener('click', runWeeklyRecap);
  fitEl.prevDay.addEventListener('click', () => {
    if (workoutDate <= MIN_DATE_KEY) return;
    workoutDate = shiftKey(workoutDate, -1);
    renderWorkoutPanel();
  });
  fitEl.nextDay.addEventListener('click', () => {
    if (workoutDate >= todayKey()) return;
    workoutDate = shiftKey(workoutDate, 1);
    renderWorkoutPanel();
  });
  fitEl.workoutCalendarBtn.addEventListener('click', () => {
    workoutMonthCursor = monthStart(parseKey(workoutDate));
    setView('workoutMonth');
  });
  fitEl.workoutMonthPrev.addEventListener('click', () => {
    if (workoutMonthCursor.getFullYear() <= 1970 && workoutMonthCursor.getMonth() === 0) return;
    workoutMonthCursor = new Date(workoutMonthCursor.getFullYear(), workoutMonthCursor.getMonth() - 1, 1);
    renderWorkoutMonth();
  });
  fitEl.workoutMonthNext.addEventListener('click', () => {
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (workoutMonthCursor.getTime() >= thisMonth.getTime()) return;
    workoutMonthCursor = new Date(workoutMonthCursor.getFullYear(), workoutMonthCursor.getMonth() + 1, 1);
    renderWorkoutMonth();
  });
  fitEl.workoutMonthThis.addEventListener('click', () => {
    workoutMonthCursor = monthStart(new Date());
    renderWorkoutMonth();
  });
  fitEl.workoutMonthBack.addEventListener('click', () => {
    setFitnessTab('workouts');
    setView('fitness');
  });
  fitEl.workoutMonthGrid.addEventListener('click', (event) => {
    const cell = event.target.closest('[data-workout-day]');
    if (!cell || cell.disabled) return;
    workoutDate = cell.getAttribute('data-workout-day');
    setFitnessTab('workouts');
    setView('fitness');
  });
  document.querySelectorAll('input[name="fitnessTab"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        setFitnessTab(radio.value);
        renderFitness();
      }
    });
  });

  fitEl.addExerciseBtn.addEventListener('click', () => openExercisePicker('exercise'));
  fitEl.addCardioBtn.addEventListener('click', () => openCardioEditor());
  fitEl.aiWorkoutBtn.addEventListener('click', openWorkoutAiDialog);
  fitEl.myMaxesBtn.addEventListener('click', () => openExercisePicker('max'));
  fitEl.bulkMaxesBtn.addEventListener('click', openMaxBulkDialog);
  fitEl.maxBulkClose.addEventListener('click', () => fitEl.maxBulkDialog.close());
  fitEl.maxBulkCancel.addEventListener('click', () => fitEl.maxBulkDialog.close());
  fitEl.maxBulkForm.addEventListener('submit', (event) => {
    event.preventDefault();
    importMaxesBulk();
  });

  fitEl.maxSearch.addEventListener('input', () => {
    maxQuery = fitEl.maxSearch.value;
    renderMaxList();
    if (maxQuery.trim()) scrollSearchBarToTop(fitEl.maxSearch);
  });
  fitEl.maxList.addEventListener('click', (event) => {
    const logButton = event.target.closest('[data-max-log]');
    if (logButton) {
      const entry = maxes[logButton.getAttribute('data-max-log')];
      if (!entry) return;
      setFitnessTab('workouts');
      workoutDate = todayKey();
      openExerciseEditor({
        dateKey: workoutDate,
        name: entry.name,
        bodyPart: entry.bodyPart,
        preferMax: true,
      });
      return;
    }
    const editButton = event.target.closest('[data-max-edit]');
    if (editButton) {
      openMaxEditor({ key: editButton.getAttribute('data-max-edit') });
      return;
    }
    const deleteButton = event.target.closest('[data-max-delete]');
    if (deleteButton) deleteMaxEntry(deleteButton.getAttribute('data-max-delete'));
  });

  fitEl.workoutList.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-workout-edit]');
    if (editButton) {
      const index = Number(editButton.getAttribute('data-workout-edit'));
      const existing = workoutsFor(workoutDate)[index];
      if (existing) openExerciseEditor({ dateKey: workoutDate, index });
      return;
    }
    const deleteButton = event.target.closest('[data-workout-delete]');
    if (deleteButton) deleteWorkoutExercise(workoutDate, Number(deleteButton.getAttribute('data-workout-delete')));
  });

  fitEl.cardioList.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-cardio-edit]');
    if (editButton) {
      const index = Number(editButton.getAttribute('data-cardio-edit'));
      const existing = workoutsFor(workoutDate)[index];
      if (existing && isCardioEntry(existing)) openCardioEditor({ dateKey: workoutDate, index });
      return;
    }
    const deleteButton = event.target.closest('[data-cardio-delete]');
    if (deleteButton) deleteCardioEntry(workoutDate, Number(deleteButton.getAttribute('data-cardio-delete')));
  });

  fitEl.progressSearch.addEventListener('input', () => {
    progressQuery = fitEl.progressSearch.value;
    renderProgressPanel();
    if (progressQuery.trim()) scrollSearchBarToTop(fitEl.progressSearch);
  });
  fitEl.progressExerciseList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-progress-exercise]');
    if (!button) return;
    const name = button.getAttribute('data-progress-exercise');
    if (!name) return;
    progressExerciseSelection = name;
    renderProgressPanel();
  });

  fitEl.saveWeightBtn.addEventListener('click', saveWeightEntry);
  fitEl.weightInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveWeightEntry();
    }
  });
  fitEl.weightList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-weight-delete]');
    if (button) deleteWeightEntry(button.getAttribute('data-weight-delete'));
  });

  fitEl.progressPhotoInput.addEventListener('change', () => {
    const file = fitEl.progressPhotoInput.files && fitEl.progressPhotoInput.files[0];
    fitEl.progressPhotoInput.value = '';
    if (file) addProgressPhoto(file);
  });
  fitEl.analyzePhotosBtn.addEventListener('click', analyzeProgressPhoto);
  fitEl.photoList.addEventListener('click', (event) => {
    const dateButton = event.target.closest('[data-photo-date]');
    if (dateButton) {
      openPhotoDateEditor(dateButton.getAttribute('data-photo-date'));
      return;
    }
    const button = event.target.closest('[data-photo-delete]');
    if (button) deleteProgressPhoto(button.getAttribute('data-photo-delete'));
  });
  fitEl.photoDateClose.addEventListener('click', () => fitEl.photoDateDialog.close());
  fitEl.photoDateCancel.addEventListener('click', () => fitEl.photoDateDialog.close());
  fitEl.photoDateDialog.addEventListener('close', () => {
    photoDateEditorId = null;
  });
  fitEl.photoDateForm.addEventListener('submit', (event) => {
    event.preventDefault();
    savePhotoDateEditor();
  });

  fitEl.exercisePickerClose.addEventListener('click', () => fitEl.exercisePickerDialog.close());
  fitEl.exerciseSearch.addEventListener('input', () => {
    pickerQuery = fitEl.exerciseSearch.value;
    renderExerciseGrid();
    if (pickerQuery.trim()) scrollSearchBarToTop(fitEl.exerciseSearch);
  });
  document.querySelectorAll('input[name="exercisePart"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        setPickerPart(radio.value);
        if (pickerQuery) {
          pickerQuery = '';
          fitEl.exerciseSearch.value = '';
        }
        renderExerciseGrid();
      }
    });
  });
  fitEl.exerciseGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-pick-index]');
    if (!button) return;
    const picked = pickerExercises[Number(button.getAttribute('data-pick-index'))];
    if (!picked) return;
    fitEl.exercisePickerDialog.close();
    if (pickerMode === 'max') openMaxEditor({ name: picked.name, bodyPart: picked.bodyPart });
    else openExerciseEditor({ dateKey: workoutDate, name: picked.name, bodyPart: picked.bodyPart });
  });
  fitEl.customExerciseBtn.addEventListener('click', () => {
    fitEl.exercisePickerDialog.close();
    if (pickerMode === 'max') openMaxEditor({ name: '', bodyPart: pickerPart });
    else openExerciseEditor({ dateKey: workoutDate, name: '', bodyPart: pickerPart });
  });

  fitEl.maxClose.addEventListener('click', () => fitEl.maxDialog.close());
  fitEl.maxCancel.addEventListener('click', () => fitEl.maxDialog.close());
  fitEl.maxDialog.addEventListener('close', () => {
    maxEditor = null;
  });
  fitEl.maxName.addEventListener('input', refreshMaxWeightLabel);
  fitEl.maxForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveMaxEditor();
  });

  fitEl.exerciseClose.addEventListener('click', () => fitEl.exerciseDialog.close());
  fitEl.exerciseCancel.addEventListener('click', () => fitEl.exerciseDialog.close());
  fitEl.exerciseDialog.addEventListener('close', () => {
    exerciseEditor = null;
  });
  fitEl.exerciseName.addEventListener('input', refreshExerciseWeightLabels);
  fitEl.addSetBtn.addEventListener('click', () => {
    const rows = fitEl.setList.querySelectorAll('[data-set-row]');
    if (rows.length >= 30) {
      toast('An exercise can have at most 30 sets.');
      return;
    }
    const lastRow = rows[rows.length - 1];
    const lastReps = lastRow ? lastRow.querySelector('[data-set-reps]').value : 10;
    const lastWeight = lastRow ? lastRow.querySelector('[data-set-weight]').value : 0;
    fitEl.setList.insertAdjacentHTML(
      'beforeend',
      setRowHtml({ reps: lastReps || 10, weight: lastWeight || 0 }, rows.length)
    );
    renumberSetRows();
    refreshExerciseWeightLabels();
  });
  fitEl.setList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-set]');
    if (!button) return;
    const rows = fitEl.setList.querySelectorAll('[data-set-row]');
    if (rows.length <= 1) return;
    button.closest('[data-set-row]').remove();
    renumberSetRows();
  });
  fitEl.exerciseForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveExerciseEditor();
  });

  fitEl.cardioClose.addEventListener('click', () => fitEl.cardioDialog.close());
  fitEl.cardioCancel.addEventListener('click', () => fitEl.cardioDialog.close());
  fitEl.cardioDialog.addEventListener('close', () => {
    cardioEditor = null;
  });
  fitEl.cardioName.addEventListener('input', updateCardioEstimate);
  fitEl.cardioMinutes.addEventListener('input', updateCardioEstimate);
  fitEl.cardioPace.addEventListener('input', updateCardioEstimate);
  fitEl.cardioForm.addEventListener('submit', (event) => {
    event.preventDefault();
    saveCardioEditor();
  });

  fitEl.workoutAiClose.addEventListener('click', () => fitEl.workoutAiDialog.close());
  fitEl.workoutAiCancel.addEventListener('click', () => fitEl.workoutAiDialog.close());
  fitEl.workoutAiDialog.addEventListener('close', () => {
    pendingWorkoutFile = null;
    workoutVoiceUsed = false;
  });
  if (fitEl.workoutAiMic) {
    fitEl.workoutAiMic.addEventListener('click', () => {
      workoutVoiceUsed = true;
    });
  }
  fitEl.workoutAiInput.addEventListener('voice:complete', () => {
    if (fitEl.workoutAiDialog.open && !fitEl.workoutAiSubmit.disabled) submitWorkoutAi();
  });
  if (fitEl.sameAsLastTimeBtn) {
    fitEl.sameAsLastTimeBtn.addEventListener('click', () => {
      if (!exerciseEditor) return;
      const name = fitEl.exerciseName.value.trim();
      if (!name) {
        toast('Choose an exercise first.');
        return;
      }
      const history = exerciseHistory(name, exerciseEditor.dateKey);
      if (!history || !Array.isArray(history.exercise.sets) || !history.exercise.sets.length) {
        toast('No previous sets for this exercise yet.');
        return;
      }
      renderSetRows(history.exercise.sets);
      fitEl.exerciseLastHint.hidden = false;
      fitEl.exerciseLastHint.textContent = `Filled from ${dateLabel(history.dateKey)}: ${formatSets(
        history.exercise.sets,
        history.exercise.name
      )}. Adjust if needed.`;
    });
  }
  fitEl.workoutAiFile.addEventListener('change', () => {
    const file = fitEl.workoutAiFile.files && fitEl.workoutAiFile.files[0];
    if (file) handleWorkoutFile(file);
  });
  fitEl.workoutAiForm.addEventListener('submit', (event) => {
    event.preventDefault();
    submitWorkoutAi();
  });
}
