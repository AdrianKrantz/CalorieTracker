'use strict';

/* ---------- editor dialog ---------- */

function setEditorBusy(busy, label) {
  editor.busy = busy;
  el.editorBusy.hidden = !busy;
  if (label) el.editorBusyText.textContent = label;
  el.editorSave.disabled = busy;
  el.retryBtn.disabled = busy;
  el.reestimateBtn.disabled = busy;
  el.editorTitle.textContent = busy ? 'Analyzing meal…' : editor.editingId ? 'Edit meal' : 'Review meal';
}

function setEditorGroup(group) {
  const chosen = isMealGroup(group) ? group : 'snack';
  document.querySelectorAll('input[name="mealGroup"]').forEach((radio) => {
    radio.checked = radio.value === chosen;
  });
}

function getEditorGroup() {
  const checked = document.querySelector('input[name="mealGroup"]:checked');
  return checked && isMealGroup(checked.value) ? checked.value : mealGroupForTime(new Date());
}

function fillEditor(meal) {
  el.fName.value = meal.name || '';
  el.fCal.value = meal.calories ? String(meal.calories) : '';
  el.fPro.value = meal.protein ? String(meal.protein) : '';
  el.fCarb.value = meal.carbs ? String(meal.carbs) : '';
  el.fFat.value = meal.fat ? String(meal.fat) : '';
  el.fIng.value = (meal.ingredients || []).join('\n');
  if (meal.group || meal.createdAt) setEditorGroup(mealGroupOf(meal));
}

function resetEditorFields() {
  el.fName.value = '';
  el.fCal.value = '';
  el.fPro.value = '';
  el.fCarb.value = '';
  el.fFat.value = '';
  el.fIng.value = '';
  setEditorGroup(mealGroupForTime(new Date()));
}

function showEditor({ source, dataUrl, description, prefill }) {
  editor = {
    source,
    dataUrl: dataUrl || null,
    description: description || null,
    originalName: null,
    originalIngredients: null,
    busy: false,
    editingId: null,
    retry: () => runEditorAnalysis(),
  };
  resetEditorFields();
  el.reestimateBtn.hidden = true;
  el.reestimateBtn.disabled = false;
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
    if (session.source === 'text' && session.description) {
      const typed = session.description.trim().replace(/\s+/g, ' ').slice(0, LIMITS.mealName);
      if (typed) meal.name = typed;
    }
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
    group: getEditorGroup(),
  };
}

function editorIngredients() {
  return el.fIng.value
    .split(/\n|,/)
    .map((item) => item.trim().slice(0, LIMITS.ingredient))
    .filter(Boolean)
    .slice(0, LIMITS.ingredients);
}

function editorDescriptionFromFields() {
  const name = el.fName.value.trim().slice(0, LIMITS.mealName);
  const ingredients = editorIngredients();
  if (!name && !ingredients.length) return '';
  return [name, ingredients.length ? `Ingredients: ${ingredients.join(', ')}` : '']
    .filter(Boolean)
    .join('. ')
    .slice(0, LIMITS.description);
}

function typedTitle() {
  return editor.description ? editor.description.trim().replace(/\s+/g, ' ').slice(0, LIMITS.mealName) : '';
}

function editorFieldsChanged() {
  if (!editor.editingId) {
    return !editor.description || el.fName.value.trim() !== typedTitle();
  }
  const ingredients = editorIngredients().join('\n');
  return el.fName.value.trim() !== (editor.originalName || '') || ingredients !== (editor.originalIngredients || '');
}

function mealDescriptionForSave() {
  if (editor.description && !editorFieldsChanged()) return editor.description.trim().slice(0, LIMITS.description);
  return editorDescriptionFromFields();
}

async function runEditorReestimate() {
  if (editor.busy || !editor.editingId) return;
  const description =
    editor.description && !editorFieldsChanged()
      ? editor.description.trim().slice(0, LIMITS.description)
      : editorDescriptionFromFields();
  if (!description) {
    el.editorErrorText.textContent = 'Add a meal name or ingredients first.';
    el.editorError.hidden = false;
    return;
  }
  const session = editor;
  setEditorBusy(true, 'Re-estimating…');
  el.editorError.hidden = true;
  try {
    const meal = await analyzeMeal({ dataUrl: null, description });
    if (editor !== session) return;
    el.fCal.value = meal.calories ? String(meal.calories) : '';
    el.fPro.value = meal.protein ? String(meal.protein) : '';
    el.fCarb.value = meal.carbs ? String(meal.carbs) : '';
    el.fFat.value = meal.fat ? String(meal.fat) : '';
    if (!el.fName.value.trim() && meal.name) el.fName.value = meal.name;
    if (!el.fIng.value.trim() && meal.ingredients.length) el.fIng.value = meal.ingredients.join('\n');
    setEditorBusy(false);
  } catch (err) {
    if (editor !== session) return;
    setEditorBusy(false);
    el.editorErrorText.textContent = (err && err.message) || 'Re-estimation failed.';
    el.editorError.hidden = false;
  }
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function openEditMeal(meal) {
  const ingredients = Array.isArray(meal.ingredients) ? meal.ingredients : [];
  editor = {
    source: meal.source || 'text',
    dataUrl: null,
    description: meal.description ? String(meal.description).trim().slice(0, LIMITS.description) : null,
    originalName: String(meal.name || ''),
    originalIngredients: ingredients
      .map((item) => String(item).trim().slice(0, LIMITS.ingredient))
      .filter(Boolean)
      .slice(0, LIMITS.ingredients)
      .join('\n'),
    busy: false,
    editingId: meal.id,
    retry: () => runEditorReestimate(),
  };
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
  el.reestimateBtn.hidden = false;
  el.reestimateBtn.disabled = false;
  if (!el.editorDialog.open) el.editorDialog.showModal();
}

function saveEditorMeal() {
  const fields = readEditorMeal();
  const description = mealDescriptionForSave();
  const meals = mealsFor(currentDate);
  const before = sumMeals(meals);
  if (editor.editingId) {
    const index = meals.findIndex((item) => item.id === editor.editingId);
    if (index >= 0) {
      meals[index] = { ...meals[index], ...fields, description };
      log[currentDate] = meals;
      saveLog();
      const after = sumMeals(meals);
      renderAll();
      el.editorDialog.close();
      const hit = celebrateProtein(before, after);
      toast(hit ? 'Protein goal hit! 🎉' : 'Meal updated');
      return;
    }
  }
  const meal = { id: makeId(), ...fields, description, source: editor.source, createdAt: new Date().toISOString() };
  if (!Array.isArray(log[currentDate])) log[currentDate] = [];
  log[currentDate].push(meal);
  saveLog();
  const after = sumMeals(log[currentDate]);
  renderAll();
  el.editorDialog.close();
  const hit = celebrateProtein(before, after);
  toast(hit ? 'Protein goal hit! 🎉' : praiseMessage());
}

function quickLogMeal(meal) {
  if (!meal) return;
  const dateKey = currentDate;
  const before = sumMeals(mealsFor(dateKey));
  const copy = {
    id: makeId(),
    name: String(meal.name || 'Meal')
      .trim()
      .slice(0, LIMITS.mealName),
    calories: Math.round(safeNumber(meal.calories, LIMITS.calories)),
    protein: safeNumber(meal.protein, LIMITS.macro),
    carbs: safeNumber(meal.carbs, LIMITS.macro),
    fat: safeNumber(meal.fat, LIMITS.macro),
    ingredients: Array.isArray(meal.ingredients)
      ? meal.ingredients
          .map((item) => String(item).trim().slice(0, LIMITS.ingredient))
          .filter(Boolean)
          .slice(0, LIMITS.ingredients)
      : [],
    description: String(meal.description || '')
      .trim()
      .slice(0, LIMITS.description),
    group: mealGroupOf(meal),
    source: meal.source === 'text' ? 'text' : 'photo',
    createdAt: new Date().toISOString(),
  };
  if (!Array.isArray(log[dateKey])) log[dateKey] = [];
  log[dateKey].push(copy);
  saveLog();
  const after = sumMeals(log[dateKey]);
  renderAll();
  const hit = celebrateProtein(before, after);
  toast(hit ? 'Protein goal hit! 🎉' : 'Logged again', {
    actionLabel: 'Undo',
    onAction: () => {
      const next = mealsFor(dateKey).filter((item) => item.id !== copy.id);
      if (next.length) log[dateKey] = next;
      else delete log[dateKey];
      saveLog();
      renderAll();
      toast('Undone');
    },
  });
}
