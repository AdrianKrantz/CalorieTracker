'use strict';

/* ---------- editor dialog ---------- */

function setEditorBusy(busy, label) {
  editor.busy = busy;
  el.editorBusy.hidden = !busy;
  if (label) el.editorBusyText.textContent = label;
  el.editorSave.disabled = busy;
  el.retryBtn.disabled = busy;
  el.editorTitle.textContent = busy ? 'Analyzing meal…' : editor.editingId ? 'Edit meal' : 'Review meal';
}

function fillEditor(meal) {
  el.fName.value = meal.name || '';
  el.fCal.value = meal.calories ? String(meal.calories) : '';
  el.fPro.value = meal.protein ? String(meal.protein) : '';
  el.fCarb.value = meal.carbs ? String(meal.carbs) : '';
  el.fFat.value = meal.fat ? String(meal.fat) : '';
  el.fIng.value = (meal.ingredients || []).join('\n');
}

function resetEditorFields() {
  el.fName.value = '';
  el.fCal.value = '';
  el.fPro.value = '';
  el.fCarb.value = '';
  el.fFat.value = '';
  el.fIng.value = '';
}

function showEditor({ source, dataUrl, description, prefill }) {
  editor = { source, dataUrl: dataUrl || null, description: description || null, busy: false, editingId: null };
  resetEditorFields();
  if (prefill) fillEditor(prefill);

  if (dataUrl) {
    el.editorPreview.src = dataUrl;
    el.editorPreview.hidden = false;
  } else {
    el.editorPreview.removeAttribute('src');
    el.editorPreview.hidden = true;
  }

  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorSave.textContent = 'Save to log';
  if (!el.editorDialog.open) el.editorDialog.showModal();

  if (prefill) {
    setEditorBusy(false);
  } else {
    runEditorAnalysis();
  }
}

async function runEditorAnalysis() {
  if (editor.busy) return;
  const session = editor;
  setEditorBusy(true, session.source === 'photo' ? 'Analyzing photo…' : 'Analyzing description…');
  el.editorError.hidden = true;
  try {
    const meal = await analyzeMeal({
      dataUrl: session.source === 'photo' ? session.dataUrl : null,
      description: session.source === 'text' ? session.description : null,
    });
    if (editor !== session) return;
    fillEditor(meal);
    setEditorBusy(false);
  } catch (err) {
    if (editor !== session) return;
    setEditorBusy(false);
    el.editorErrorText.textContent = (err && err.message) || 'Analysis failed.';
    el.editorError.hidden = false;
  }
}

function readEditorMeal() {
  const ingredients = el.fIng.value
    .split(/\n|,/)
    .map((item) => item.trim().slice(0, LIMITS.ingredient))
    .filter(Boolean)
    .slice(0, LIMITS.ingredients);
  return {
    name: el.fName.value.trim().slice(0, LIMITS.mealName) || 'Meal',
    calories: Math.round(safeNumber(el.fCal.value, LIMITS.calories)),
    protein: safeNumber(el.fPro.value),
    carbs: safeNumber(el.fCarb.value),
    fat: safeNumber(el.fFat.value),
    ingredients,
  };
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function openEditMeal(meal) {
  editor = { source: meal.source || 'text', dataUrl: null, description: null, busy: false, editingId: meal.id };
  resetEditorFields();
  fillEditor(meal);
  el.editorPreview.removeAttribute('src');
  el.editorPreview.hidden = true;
  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorBusy.hidden = true;
  el.editorSave.disabled = false;
  el.editorSave.textContent = 'Save changes';
  el.editorTitle.textContent = 'Edit meal';
  if (!el.editorDialog.open) el.editorDialog.showModal();
}

function saveEditorMeal() {
  const fields = readEditorMeal();
  const meals = mealsFor(currentDate);
  if (editor.editingId) {
    const index = meals.findIndex((item) => item.id === editor.editingId);
    if (index >= 0) {
      meals[index] = { ...meals[index], ...fields };
      log[currentDate] = meals;
      saveLog();
      renderAll();
      el.editorDialog.close();
      toast('Meal updated');
      return;
    }
  }
  const meal = { id: makeId(), ...fields, source: editor.source, createdAt: new Date().toISOString() };
  if (!Array.isArray(log[currentDate])) log[currentDate] = [];
  log[currentDate].push(meal);
  saveLog();
  renderAll();
  el.editorDialog.close();
  toast(praiseMessage());
}
