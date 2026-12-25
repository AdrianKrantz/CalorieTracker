'use strict';

let batchDraft = null;

/* ---------- editor dialog ---------- */

function setEditorBusy(busy, label) {
  editor.busy = busy;
  el.editorBusy.hidden = !busy;
  if (label) el.editorBusyText.textContent = label;
  el.editorSave.disabled = busy;
  el.retryBtn.disabled = busy;
  el.reanalyzeBtn.disabled = busy;
  if (busy) {
    el.editorTitle.textContent = editor.batchAnalysis
      ? 'Analyzing your day…'
      : editor.reanalyzing
        ? 'Re-analyzing meal…'
        : 'Analyzing meal…';
  } else {
    el.editorTitle.textContent = editor.batchReview
      ? 'Review your day'
      : editor.editingId
        ? 'Edit meal'
        : 'Review meal';
  }
}

function clearBatchDraft() {
  batchDraft = null;
  if (editor) {
    editor.batchIndex = null;
    editor.batchReview = false;
    editor.batchAnalysis = false;
    editor.reanalyzing = false;
  }
}

function setTextLogMode(mode) {
  const day = mode === 'day';
  document.querySelectorAll('input[name="textMode"]').forEach((radio) => {
    radio.checked = radio.value === (day ? 'day' : 'single');
  });
  el.textTitle.textContent = day ? 'Describe your day' : 'Describe your meal';
  el.textInputLabel.textContent = day ? 'What did you eat today?' : 'What did you eat?';
  el.textInput.rows = day ? 6 : 4;
  el.textInput.maxLength = day ? LIMITS.dayDescription : LIMITS.description;
  el.textInput.placeholder = day
    ? 'Breakfast: 2 eggs, 40g hummus, 1 slice bread; lunch: chicken wrap; dinner: salmon with rice; snack: apple'
    : 'French toast with strawberries and a little maple syrup';
  el.textHint.textContent = day
    ? "We'll split it into meals and estimate each one, then let you review them before saving."
    : "We'll estimate the calories and macros, then let you adjust them before saving.";
  el.textAnalyze.textContent = day ? 'Analyze day' : 'Analyze';
}

function textLogMode() {
  const checked = document.querySelector('input[name="textMode"]:checked');
  return checked && checked.value === 'day' ? 'day' : 'single';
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
  el.fIng.value = Array.isArray(meal.ingredients)
    ? meal.ingredients.join('\n')
    : typeof meal.ingredients === 'string'
      ? meal.ingredients
      : '';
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
    previousAnalysis: null,
    busy: false,
    editingId: null,
    batchIndex: null,
    batchReview: false,
    batchAnalysis: false,
    reanalyzing: false,
    retry: () => runEditorAnalysis(),
  };
  batchDraft = null;
  resetEditorFields();
  el.editorFields.hidden = false;
  el.batchReview.hidden = true;
  el.reanalyzeBtn.hidden = false;
  el.reanalyzeBtn.disabled = false;
  el.editorCancel.textContent = 'Cancel';
  if (prefill) {
    fillEditor(prefill);
    rememberEditorOriginals();
    editor.previousAnalysis = editorMealSnapshot();
  }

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

function showBatchEditor({ description }) {
  editor = {
    source: 'text',
    dataUrl: null,
    description: description || null,
    originalName: null,
    originalIngredients: null,
    previousAnalysis: null,
    busy: false,
    editingId: null,
    batchIndex: null,
    batchReview: false,
    batchAnalysis: false,
    reanalyzing: false,
    retry: () => runBatchAnalysis(description || ''),
  };
  batchDraft = [];
  resetEditorFields();
  el.editorPreview.removeAttribute('src');
  el.editorPreview.hidden = true;
  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorFields.hidden = true;
  el.batchReview.hidden = true;
  el.reanalyzeBtn.hidden = true;
  el.reanalyzeBtn.disabled = false;
  el.editorSave.textContent = 'Save all to log';
  el.editorSave.disabled = true;
  el.editorCancel.textContent = 'Cancel';
  el.editorTitle.textContent = 'Review your day';
  if (!el.editorDialog.open) el.editorDialog.showModal();
  runBatchAnalysis(description || '');
}

async function runBatchAnalysis(description) {
  if (editor.busy) return;
  const session = editor;
  editor.batchAnalysis = true;
  setEditorBusy(true, 'Analyzing your day…');
  el.editorError.hidden = true;
  el.editorFields.hidden = true;
  el.batchReview.hidden = true;
  el.reanalyzeBtn.hidden = true;
  try {
    const meals = await analyzeDay(description);
    if (editor !== session) return;
    batchDraft = meals.map((meal) => ({
      ...meal,
      id: makeId(),
      source: 'text',
      createdAt: new Date().toISOString(),
      description: [
        meal.name,
        meal.ingredients && meal.ingredients.length ? `Ingredients: ${meal.ingredients.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('. ')
        .slice(0, LIMITS.description),
    }));
    showBatchReview();
  } catch (err) {
    if (editor !== session) return;
    setEditorBusy(false);
    editor.batchAnalysis = false;
    el.editorSave.disabled = true;
    el.editorTitle.textContent = 'Review your day';
    el.editorErrorText.textContent = (err && err.message) || 'Day analysis failed.';
    el.editorError.hidden = false;
  }
}

function renderBatchList() {
  el.batchList.innerHTML = '';
  if (!batchDraft || !batchDraft.length) {
    const empty = document.createElement('li');
    empty.className = 'batch-empty';
    empty.textContent = 'No meals left. Cancel and describe your day again.';
    el.batchList.appendChild(empty);
    return;
  }
  batchDraft.forEach((meal, index) => {
    const li = document.createElement('li');
    li.className = 'batch-item';
    const group = mealGroupOf(meal);
    const meta =
      `P ${formatNumber(safeNumber(meal.protein, LIMITS.macro), 1)} g · ` +
      `C ${formatNumber(safeNumber(meal.carbs, LIMITS.macro), 1)} g · ` +
      `F ${formatNumber(safeNumber(meal.fat, LIMITS.macro), 1)} g`;
    li.innerHTML =
      `<div class="batch-main">` +
      `<div class="batch-top"><span class="batch-group">${escapeHtml(MEAL_GROUP_LABELS[group])}</span>` +
      `<span class="batch-kcal">${formatNumber(safeNumber(meal.calories, LIMITS.calories), 0)} kcal</span></div>` +
      `<div class="batch-name">${escapeHtml(meal.name || 'Meal')}</div>` +
      `<div class="batch-meta">${escapeHtml(meta)}</div>` +
      `</div>` +
      `<div class="batch-tools">` +
      `<button class="meal-edit" type="button" data-batch-edit="${index}" aria-label="Edit ${escapeHtml(meal.name || 'meal')}">${PENCIL_ICON}</button>` +
      `<button class="meal-delete" type="button" data-batch-remove="${index}" aria-label="Remove ${escapeHtml(meal.name || 'meal')}">${TRASH_ICON}</button>` +
      `</div>`;
    el.batchList.appendChild(li);
  });
}

function showBatchReview() {
  editor.batchReview = true;
  editor.batchIndex = null;
  editor.batchAnalysis = false;
  editor.reanalyzing = false;
  editor.busy = false;
  editor.editingId = null;
  editor.description = null;
  editor.originalName = null;
  editor.originalIngredients = null;
  el.editorBusy.hidden = true;
  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorPreview.removeAttribute('src');
  el.editorPreview.hidden = true;
  el.editorFields.hidden = true;
  el.batchReview.hidden = false;
  el.reanalyzeBtn.hidden = true;
  el.reanalyzeBtn.disabled = false;
  el.editorSave.disabled = !batchDraft || !batchDraft.length;
  el.editorSave.textContent = 'Save all to log';
  el.editorCancel.textContent = 'Cancel';
  el.editorTitle.textContent = 'Review your day';
  renderBatchList();
}

function openBatchItemEditor(index) {
  if (!batchDraft || !batchDraft[index]) return;
  const meal = batchDraft[index];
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
    previousAnalysis: null,
    busy: false,
    editingId: meal.id || `batch-${index}`,
    batchIndex: index,
    batchReview: false,
    batchAnalysis: false,
    reanalyzing: false,
    retry: () => runEditorReanalyze(),
  };
  resetEditorFields();
  fillEditor(meal);
  editor.previousAnalysis = editorMealSnapshot();
  el.editorPreview.removeAttribute('src');
  el.editorPreview.hidden = true;
  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorBusy.hidden = true;
  el.editorFields.hidden = false;
  el.batchReview.hidden = true;
  el.editorSave.disabled = false;
  el.editorSave.textContent = 'Done';
  el.editorCancel.textContent = 'Back';
  el.editorTitle.textContent = 'Edit meal';
  el.reanalyzeBtn.hidden = false;
  el.reanalyzeBtn.disabled = false;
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
    rememberEditorOriginals();
    editor.previousAnalysis = editorMealSnapshot();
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

function editorMealSnapshot() {
  const meal = readEditorMeal();
  return {
    name: meal.name,
    calories: meal.calories,
    protein: meal.protein,
    carbs: meal.carbs,
    fat: meal.fat,
    ingredients: meal.ingredients,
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

function rememberEditorOriginals() {
  editor.originalName = el.fName.value.trim();
  editor.originalIngredients = editorIngredients().join('\n');
}

function editorFieldsChanged() {
  const name = el.fName.value.trim();
  const ingredients = editorIngredients().join('\n');
  return name !== (editor.originalName || '') || ingredients !== (editor.originalIngredients || '');
}

function mealDescriptionForSave() {
  if (editor.description && !editorFieldsChanged()) return editor.description.trim().slice(0, LIMITS.description);
  return editorDescriptionFromFields();
}

async function runEditorReanalyze() {
  if (editor.busy || editor.batchReview) return;
  const session = editor;
  const changed = editorFieldsChanged();
  const usePhoto = session.source === 'photo' && Boolean(session.dataUrl);
  let description;
  if (usePhoto) {
    description = changed ? editorDescriptionFromFields() : null;
  } else {
    description =
      session.description && !changed
        ? session.description.trim().slice(0, LIMITS.description)
        : editorDescriptionFromFields();
    if (!description) {
      el.editorErrorText.textContent = 'Add a meal name or ingredients first.';
      el.editorError.hidden = false;
      return;
    }
  }
  editor.retry = () => runEditorReanalyze();
  editor.reanalyzing = true;
  setEditorBusy(true, 'Re-analyzing…');
  el.editorError.hidden = true;
  try {
    const meal = await analyzeMeal({
      dataUrl: usePhoto ? session.dataUrl : null,
      description,
      previous: session.previousAnalysis,
    });
    if (editor !== session) return;
    el.fCal.value = meal.calories ? String(meal.calories) : '';
    el.fPro.value = meal.protein ? String(meal.protein) : '';
    el.fCarb.value = meal.carbs ? String(meal.carbs) : '';
    el.fFat.value = meal.fat ? String(meal.fat) : '';
    if (!el.fName.value.trim() && meal.name) el.fName.value = meal.name;
    if (!el.fIng.value.trim() && meal.ingredients.length) el.fIng.value = meal.ingredients.join('\n');
    editor.previousAnalysis = editorMealSnapshot();
    editor.reanalyzing = false;
    setEditorBusy(false);
  } catch (err) {
    if (editor !== session) return;
    editor.reanalyzing = false;
    setEditorBusy(false);
    el.editorErrorText.textContent = (err && err.message) || 'Analysis failed.';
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
    previousAnalysis: null,
    busy: false,
    editingId: meal.id,
    batchIndex: null,
    batchReview: false,
    batchAnalysis: false,
    reanalyzing: false,
    retry: () => runEditorReanalyze(),
  };
  batchDraft = null;
  resetEditorFields();
  fillEditor(meal);
  editor.previousAnalysis = editorMealSnapshot();
  el.editorPreview.removeAttribute('src');
  el.editorPreview.hidden = true;
  el.editorError.hidden = true;
  el.editorErrorText.textContent = '';
  el.editorBusy.hidden = true;
  el.editorFields.hidden = false;
  el.batchReview.hidden = true;
  el.editorSave.disabled = false;
  el.editorSave.textContent = 'Save changes';
  el.editorCancel.textContent = 'Cancel';
  el.editorTitle.textContent = 'Edit meal';
  el.reanalyzeBtn.hidden = false;
  el.reanalyzeBtn.disabled = false;
  if (!el.editorDialog.open) el.editorDialog.showModal();
}

function saveBatchMeals() {
  if (!batchDraft || !batchDraft.length) return;
  const dateKey = currentDate;
  const before = sumMeals(mealsFor(dateKey));
  const added = batchDraft.map((item) => ({
    id: item.id || makeId(),
    name:
      String(item.name || 'Meal')
        .trim()
        .slice(0, LIMITS.mealName) || 'Meal',
    calories: Math.round(safeNumber(item.calories, LIMITS.calories)),
    protein: safeNumber(item.protein, LIMITS.macro),
    carbs: safeNumber(item.carbs, LIMITS.macro),
    fat: safeNumber(item.fat, LIMITS.macro),
    ingredients: Array.isArray(item.ingredients)
      ? item.ingredients
          .map((value) => String(value).trim().slice(0, LIMITS.ingredient))
          .filter(Boolean)
          .slice(0, LIMITS.ingredients)
      : [],
    group: mealGroupOf(item),
    description: String(item.description || '')
      .trim()
      .slice(0, LIMITS.description),
    source: 'text',
    createdAt: item.createdAt || new Date().toISOString(),
  }));
  if (!Array.isArray(log[dateKey])) log[dateKey] = [];
  log[dateKey].push(...added);
  saveLog();
  const after = sumMeals(log[dateKey]);
  renderAll();
  el.editorDialog.close();
  const hit = celebrateProtein(before, after);
  const ids = new Set(added.map((meal) => meal.id));
  const label = added.length === 1 ? 'Logged 1 meal' : `Logged ${added.length} meals`;
  toast(hit ? 'Protein goal hit! 🎉' : label, {
    actionLabel: 'Undo',
    duration: 6000,
    onAction: () => {
      const next = mealsFor(dateKey).filter((meal) => !ids.has(meal.id));
      if (next.length) log[dateKey] = next;
      else delete log[dateKey];
      saveLog();
      renderAll();
      toast('Meals removed');
    },
  });
}

function saveEditorMeal() {
  if (editor.batchReview) {
    saveBatchMeals();
    return;
  }
  const fields = readEditorMeal();
  const description = mealDescriptionForSave();
  if (editor.batchIndex != null && batchDraft) {
    const current = batchDraft[editor.batchIndex];
    if (current) batchDraft[editor.batchIndex] = { ...current, ...fields, description };
    showBatchReview();
    return;
  }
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
