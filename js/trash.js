'use strict';

/* ---------- recently deleted (7-day recovery) ---------- */

const TRASH_MAX_ITEMS = 80;

function trashCutoff() {
  return Date.now() - TRASH_TTL_DAYS * 24 * 60 * 60 * 1000;
}

function loadTrashItems() {
  try {
    const raw = JSON.parse(localStorage.getItem(TRASH_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => item && typeof item === 'object' && item.id && item.kind);
  } catch {
    return [];
  }
}

function saveTrashItems(items) {
  try {
    localStorage.setItem(TRASH_KEY, JSON.stringify(items));
    return true;
  } catch {
    try {
      localStorage.setItem(TRASH_KEY, JSON.stringify(items.slice(0, Math.max(10, Math.floor(items.length / 2)))));
      return true;
    } catch {
      return false;
    }
  }
}

function purgeExpiredTrash() {
  const cutoff = trashCutoff();
  const items = loadTrashItems();
  const kept = items.filter((item) => Number(item.deletedAt) >= cutoff);
  if (kept.length !== items.length) saveTrashItems(kept);
  if (typeof purgeExpiredPhotoTrash === 'function') purgeExpiredPhotoTrash(cutoff);
}

function addTrashItem(kind, label, data, meta = {}) {
  if (!kind || data === undefined) return;
  purgeExpiredTrash();
  const items = loadTrashItems();
  items.unshift({
    id: `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    kind: String(kind),
    label: String(label || kind).slice(0, 120),
    deletedAt: Date.now(),
    dateKey: meta.dateKey && isValidDateKey(meta.dateKey) ? meta.dateKey : '',
    index: Number.isInteger(meta.index) ? meta.index : null,
    key: meta.key ? String(meta.key) : '',
    data: clone(data),
  });
  saveTrashItems(items.slice(0, TRASH_MAX_ITEMS));
  if (el && el.settingsDialog && el.settingsDialog.open && typeof renderTrashList === 'function') renderTrashList();
}

function replaceMealInLog(removed) {
  const dateKey = removed.dateKey && isValidDateKey(removed.dateKey) ? removed.dateKey : todayKey();
  const list = Array.isArray(log[dateKey]) ? log[dateKey].slice() : [];
  const meal = normalizeLogMealEntry(removed.data);
  if (!meal) return false;
  if (list.some((item) => item.id === meal.id)) return true;
  const index = removed.index == null ? list.length : Math.min(removed.index, list.length);
  list.splice(index, 0, meal);
  log[dateKey] = list;
  saveLog();
  return true;
}

function restoreTrashItem(id) {
  const items = loadTrashItems();
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return false;
  const removed = items[index];
  let restored = false;
  if (removed.kind === 'meal') {
    restored = replaceMealInLog(removed);
  } else if (removed.kind === 'exercise' || removed.kind === 'cardio') {
    const dateKey = removed.dateKey && isValidDateKey(removed.dateKey) ? removed.dateKey : todayKey();
    const list = Array.isArray(workouts[dateKey]) ? workouts[dateKey].slice() : [];
    const isCardio = removed.kind === 'cardio' || isCardioEntry(removed.data);
    const count = list.filter((entry) => isCardioEntry(entry) === isCardio).length;
    if (count >= 30) {
      toast(isCardio ? 'That day already has 30 cardio entries.' : 'That day already has 30 exercises.');
      return false;
    }
    const entry = isCardio ? normalizeCardioEntry(removed.data) : normalizeExercise(removed.data);
    if (list.some((item) => item && item.id === entry.id)) {
      restored = true;
    } else {
      const at = removed.index == null ? list.length : Math.min(removed.index, list.length);
      list.splice(at, 0, entry);
      workouts[dateKey] = list;
      saveWorkouts();
      restored = true;
    }
  } else if (removed.kind === 'weight') {
    const dateKey = removed.dateKey;
    const value = sanitizeWeightValue(removed.data);
    if (dateKey && isValidDateKey(dateKey) && value !== null) {
      weights[dateKey] = value;
      saveWeights();
      restored = true;
    }
  } else if (removed.kind === 'max') {
    const entry = normalizeMaxEntry(removed.data);
    const key = (removed.key || String(entry.name || '').toLowerCase()).trim().toLowerCase();
    if (key && entry.name) {
      maxes[key] = entry;
      saveMaxes();
      restored = true;
    }
  } else if (removed.kind === 'template') {
    if (!templates.some((item) => item && item.id === removed.data.id)) {
      const at = removed.index == null ? 0 : Math.min(removed.index, templates.length);
      templates.splice(at, 0, removed.data);
      templates = templates.slice(0, LIMITS.templates);
      saveTemplates();
      if (typeof renderTemplatesList === 'function') renderTemplatesList();
      restored = true;
    }
  }
  if (!restored) {
    toast('Could not restore that item.');
    return false;
  }
  items.splice(index, 1);
  saveTrashItems(items);
  renderAll();
  renderTrashList();
  toast('Restored');
  return true;
}

function deleteTrashItemPermanently(id) {
  const items = loadTrashItems();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return;
  saveTrashItems(next);
  renderTrashList();
  toast('Deleted permanently');
}

async function restoreTrashById(id) {
  if (String(id).startsWith('photo:')) {
    const photoId = String(id).slice('photo:'.length);
    const ok = typeof restorePhotoFromTrash === 'function' ? await restorePhotoFromTrash(photoId) : false;
    if (ok) toast('Restored');
    else toast('Could not restore that photo.');
    return;
  }
  restoreTrashItem(id);
}

async function purgeTrashById(id) {
  if (String(id).startsWith('photo:')) {
    const photoId = String(id).slice('photo:'.length);
    if (typeof purgeDeletedPhoto === 'function') await purgeDeletedPhoto(photoId);
    renderTrashList();
    toast('Deleted permanently');
    return;
  }
  deleteTrashItemPermanently(id);
}

const TRASH_KIND_LABELS = {
  meal: 'Meal',
  exercise: 'Exercise',
  cardio: 'Cardio',
  weight: 'Weight',
  max: 'Personal max',
  template: 'Workout template',
  photo: 'Progress photo',
};

async function renderTrashList() {
  const listEl = document.getElementById('trashList');
  const emptyEl = document.getElementById('trashEmpty');
  if (!listEl) return;
  const cutoff = trashCutoff();
  const icon = typeof TRASH_ICON !== 'undefined' ? TRASH_ICON : '×';
  const localItems = loadTrashItems()
    .filter((item) => Number(item.deletedAt) >= cutoff)
    .map((item) => ({ ...item, renderId: item.id }));
  let photoItems = [];
  if (typeof photoDbAll === 'function') {
    try {
      const all = await photoDbAll();
      photoItems = all
        .filter((photo) => photo && photo.id && photo.deletedAt && Number(photo.deletedAt) >= cutoff)
        .map((photo) => ({
          id: photo.id,
          renderId: `photo:${photo.id}`,
          kind: 'photo',
          label:
            typeof formatPhotoDate === 'function' ? `Progress photo (${formatPhotoDate(photo)})` : 'Progress photo',
          deletedAt: Number(photo.deletedAt),
        }));
    } catch {
      photoItems = [];
    }
  }
  const items = [...localItems, ...photoItems].sort((a, b) => Number(b.deletedAt) - Number(a.deletedAt));
  if (emptyEl) emptyEl.hidden = items.length > 0;
  listEl.innerHTML = items
    .map((item) => {
      const when = new Date(Number(item.deletedAt) || Date.now()).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
      });
      const kind = TRASH_KIND_LABELS[item.kind] || 'Item';
      return (
        `<li class="trash-item"><div class="trash-main"><div class="trash-label">${escapeHtml(
          item.label || kind
        )}</div><div class="hint">${escapeHtml(kind)} · deleted ${escapeHtml(when)}</div></div>` +
        `<div class="trash-tools"><button class="btn small secondary" type="button" data-trash-restore="${escapeHtml(
          item.renderId
        )}">Restore</button><button class="meal-delete" type="button" data-trash-purge="${escapeHtml(
          item.renderId
        )}" aria-label="Delete ${escapeHtml(item.label || kind)} permanently">${icon}</button></div></li>`
      );
    })
    .join('');
}

function setupTrashUi() {
  const listEl = document.getElementById('trashList');
  if (!listEl || listEl.dataset.bound === '1') return;
  listEl.dataset.bound = '1';
  listEl.addEventListener('click', (event) => {
    const restoreButton = event.target.closest('[data-trash-restore]');
    if (restoreButton) {
      restoreTrashById(restoreButton.getAttribute('data-trash-restore'));
      return;
    }
    const purgeButton = event.target.closest('[data-trash-purge]');
    if (purgeButton) purgeTrashById(purgeButton.getAttribute('data-trash-purge'));
  });
}
