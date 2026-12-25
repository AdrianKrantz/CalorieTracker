'use strict';

const SAVED_AT_KEY = 'calorietracker.savedAt.v1';
const MIRROR_DB = 'calorietracker-mirror';
const MIRROR_STORE = 'kv';
const MIRROR_KEY = 'snapshot';
const MIRROR_CACHE = 'calorietracker-mirror';
const MIRROR_CACHE_URL = '__calorietracker_mirror__';

/* ---------- automatic backup mirror (IndexedDB + Cache Storage) ---------- */

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function touchSavedAt() {
  storageSet(SAVED_AT_KEY, String(Date.now()));
}

function validSnapshot(snapshot) {
  return Boolean(
    snapshot &&
    typeof snapshot === 'object' &&
    typeof snapshot.savedAt === 'number' &&
    Number.isFinite(snapshot.savedAt) &&
    snapshot.log &&
    typeof snapshot.log === 'object' &&
    !Array.isArray(snapshot.log)
  );
}

function snapshotEntryCount(snapshot) {
  let count = Object.values(snapshot.log || {}).reduce(
    (sum, meals) => sum + (Array.isArray(meals) ? meals.length : 0),
    0
  );
  if (snapshot.workouts && typeof snapshot.workouts === 'object') {
    count += Object.values(snapshot.workouts).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
  }
  if (snapshot.weights && typeof snapshot.weights === 'object') count += Object.keys(snapshot.weights).length;
  if (snapshot.maxes && typeof snapshot.maxes === 'object') count += Object.keys(snapshot.maxes).length;
  if (Array.isArray(snapshot.templates)) count += snapshot.templates.length;
  return count;
}

function openMirrorDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('no indexedDB'));
      return;
    }
    let request;
    try {
      request = indexedDB.open(MIRROR_DB, 1);
    } catch (err) {
      reject(err);
      return;
    }
    request.onupgradeneeded = () => {
      try {
        if (!request.result.objectStoreNames.contains(MIRROR_STORE)) request.result.createObjectStore(MIRROR_STORE);
      } catch {
        /* ignore */
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('indexedDB open failed'));
    request.onblocked = () => reject(new Error('indexedDB blocked'));
  });
}

function idbAccess(mode, action) {
  return openMirrorDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        let tx;
        let request;
        try {
          tx = db.transaction(MIRROR_STORE, mode);
          request = action(tx.objectStore(MIRROR_STORE));
        } catch (err) {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(err);
          return;
        }
        let result;
        request.onsuccess = () => {
          result = request.result;
        };
        request.onerror = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(request.error || new Error('idb request failed'));
        };
        tx.oncomplete = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          resolve(result);
        };
        tx.onerror = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(tx.error || new Error('idb tx failed'));
        };
        tx.onabort = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          reject(tx.error || new Error('idb tx aborted'));
        };
      })
  );
}

async function cacheWriteSnapshot(snapshot) {
  if (typeof caches === 'undefined') return;
  const cache = await caches.open(MIRROR_CACHE);
  await cache.put(
    MIRROR_CACHE_URL,
    new Response(JSON.stringify(snapshot), { headers: { 'Content-Type': 'application/json' } })
  );
}

async function cacheReadSnapshot() {
  if (typeof caches === 'undefined') return null;
  const cache = await caches.open(MIRROR_CACHE);
  const response = await cache.match(MIRROR_CACHE_URL);
  if (!response) return null;
  const data = await response.json();
  return validSnapshot(data) ? data : null;
}

let mirrorTimer = 0;
let mirrorWriting = false;
let mirrorPending = false;
let restoredFromMirror = false;

function buildSnapshot() {
  let savedAt = Number(storageGet(SAVED_AT_KEY) || 0);
  if (!Number.isFinite(savedAt) || savedAt <= 0) savedAt = Date.now();
  storageSet(SAVED_AT_KEY, String(savedAt));
  return { savedAt, log, settings, workouts, weights, maxes, templates, habits };
}

async function writeMirror() {
  if (mirrorWriting) {
    mirrorPending = true;
    return;
  }
  mirrorWriting = true;
  try {
    const snapshot = buildSnapshot();
    await Promise.allSettled([
      idbAccess('readwrite', (store) => store.put(snapshot, MIRROR_KEY)),
      cacheWriteSnapshot(snapshot),
    ]);
  } catch {
    /* mirror failures must never break the app */
  }
  mirrorWriting = false;
  if (mirrorPending) {
    mirrorPending = false;
    scheduleMirror();
  }
}

function scheduleMirror() {
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(() => {
    mirrorTimer = 0;
    writeMirror();
  }, 120);
}

async function restoreFromMirror() {
  const candidates = [];
  try {
    const idbSnapshot = await idbAccess('readonly', (store) => store.get(MIRROR_KEY));
    if (validSnapshot(idbSnapshot)) candidates.push(idbSnapshot);
  } catch {
    /* ignore */
  }
  try {
    const cacheSnapshot = await cacheReadSnapshot();
    if (cacheSnapshot) candidates.push(cacheSnapshot);
  } catch {
    /* ignore */
  }
  if (!candidates.length) return;
  candidates.sort((a, b) => b.savedAt - a.savedAt);
  const newest = candidates[0];

  const localSavedAt = Number(storageGet(SAVED_AT_KEY) || 0) || 0;
  const localLog = loadLog();
  const localWorkouts = loadWorkouts();
  const localWeights = loadWeights();
  const localMaxes = loadMaxes();
  const localHasData =
    Object.values(localLog).some((meals) => Array.isArray(meals) && meals.length > 0) ||
    Object.values(localWorkouts).some((list) => Array.isArray(list) && list.length > 0) ||
    Object.keys(localWeights).length > 0 ||
    Object.keys(localMaxes).length > 0;
  const shouldRestore = newest.savedAt > localSavedAt || (!localHasData && snapshotEntryCount(newest) > 0);
  if (!shouldRestore) return;

  storageSet(LOG_KEY, JSON.stringify(newest.log));
  if (newest.settings && typeof newest.settings === 'object') storageSet(SETTINGS_KEY, JSON.stringify(newest.settings));
  if (newest.workouts && typeof newest.workouts === 'object') storageSet(WORKOUTS_KEY, JSON.stringify(newest.workouts));
  if (newest.weights && typeof newest.weights === 'object') storageSet(WEIGHTS_KEY, JSON.stringify(newest.weights));
  if (newest.maxes && typeof newest.maxes === 'object') storageSet(MAXES_KEY, JSON.stringify(newest.maxes));
  if (Array.isArray(newest.templates)) storageSet(TEMPLATES_KEY, JSON.stringify(newest.templates));
  if (newest.habits && typeof newest.habits === 'object') storageSet(HABITS_KEY, JSON.stringify(newest.habits));
  storageSet(SAVED_AT_KEY, String(newest.savedAt));
  settings = loadSettings();
  log = loadLog();
  workouts = loadWorkouts();
  weights = loadWeights();
  maxes = loadMaxes();
  templates = loadTemplates();
  habits = loadHabits();
  if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
  restoredFromMirror = true;
}

function requestPersistentStorage() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch {
    /* ignore */
  }
}

/* ---------- backup ---------- */

function exportBackup() {
  const payload = {
    app: 'FitnessTracker',
    version: 1,
    exportedAt: new Date().toISOString(),
    targets: settings.targets,
    log,
    workouts,
    weights,
    maxes,
    templates,
    habits,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fitnesstracker-backup-${todayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast('Backup exported');
}

function importBackup(file) {
  file
    .text()
    .then((text) => {
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('That file is not valid JSON.');
      }
      if (!data || typeof data !== 'object' || (!data.log && !data.targets)) {
        throw new Error('That does not look like a FitnessTracker backup.');
      }
      if (data.workouts && typeof data.workouts === 'object') {
        const incoming = normalizeWorkoutsStore(data.workouts);
        Object.keys(incoming).forEach((date) => {
          const existing = Array.isArray(workouts[date]) ? workouts[date] : [];
          const seen = new Set(existing.map((item) => item && item.id));
          const cleaned = incoming[date].filter((item) => !seen.has(item.id));
          if (cleaned.length) workouts[date] = existing.concat(cleaned);
        });
        saveWorkouts();
      }
      if (data.weights && typeof data.weights === 'object') {
        const incoming = normalizeWeightStore(data.weights);
        Object.keys(incoming).forEach((date) => {
          if (!(date in weights)) weights[date] = incoming[date];
        });
        saveWeights();
      }
      if (data.maxes && typeof data.maxes === 'object') {
        const incoming = normalizeMaxesStore(data.maxes);
        Object.keys(incoming).forEach((key) => {
          const existing = maxes[key];
          if (!existing || String(incoming[key].updatedAt) > String(existing.updatedAt || '')) {
            maxes[key] = incoming[key];
          }
        });
        saveMaxes();
      }
      if (Array.isArray(data.templates)) {
        const incoming = normalizeTemplatesStore(data.templates);
        const seen = new Set(templates.map((item) => item && item.id));
        incoming.forEach((template) => {
          if (!seen.has(template.id)) {
            templates.push(template);
            seen.add(template.id);
          }
        });
        templates = templates.slice(0, LIMITS.templates);
        saveTemplates();
        if (typeof renderTemplatesList === 'function') renderTemplatesList();
      }
      if (data.log && typeof data.log === 'object') {
        Object.keys(data.log).forEach((date) => {
          if (!isValidDateKey(date)) return;
          const incoming = data.log[date];
          if (!Array.isArray(incoming)) return;
          const existing = Array.isArray(log[date]) ? log[date] : [];
          const seen = new Set(existing.map((item) => item && item.id));
          const cleaned = [];
          incoming.forEach((item) => {
            if (!item || typeof item !== 'object' || !item.id) return;
            const id = String(item.id).slice(0, LIMITS.id);
            if (!id || seen.has(id)) return;
            seen.add(id);
            const createdAt = String(item.createdAt || new Date().toISOString()).slice(0, LIMITS.date);
            cleaned.push({
              id,
              name: String(item.name || 'Meal').slice(0, LIMITS.mealName),
              calories: Math.round(safeNumber(item.calories, LIMITS.calories)),
              protein: safeNumber(item.protein),
              carbs: safeNumber(item.carbs),
              fat: safeNumber(item.fat),
              ingredients: Array.isArray(item.ingredients)
                ? item.ingredients
                    .map((x) => String(x).trim().slice(0, LIMITS.ingredient))
                    .filter(Boolean)
                    .slice(0, LIMITS.ingredients)
                : [],
              group: isMealGroup(item.group) ? item.group : mealGroupOf({ createdAt }),
              description: String(item.description || '')
                .trim()
                .slice(0, LIMITS.description),
              source: item.source === 'text' ? 'text' : 'photo',
              createdAt,
            });
          });
          if (cleaned.length) log[date] = existing.concat(cleaned);
        });
        saveLog();
      }
      if (data.targets && typeof data.targets === 'object') {
        settings.targets = {
          calories: positiveOr(data.targets.calories, settings.targets.calories, LIMITS.targetCalories),
          protein: positiveOr(data.targets.protein, settings.targets.protein, LIMITS.targetMacro),
          carbs: positiveOr(data.targets.carbs, settings.targets.carbs, LIMITS.targetMacro),
          fat: positiveOr(data.targets.fat, settings.targets.fat, LIMITS.targetMacro),
        };
        saveSettings();
      }
      if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
      renderAll();
      if (el && el.settingsDialog && el.settingsDialog.open && typeof fillSettingsForm === 'function') {
        fillSettingsForm();
      }
      if (typeof renderFitness === 'function' && typeof view !== 'undefined' && view === 'fitness') renderFitness();
      toast('Backup imported');
    })
    .catch((err) => toast((err && err.message) || 'Import failed'));
}
