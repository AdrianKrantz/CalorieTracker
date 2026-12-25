'use strict';

/* ---------- home AI assistant: recent context + quick logging ---------- */

function assistantMealId() {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function resolveAssistantDate(value) {
  const raw = String(value || '')
    .trim()
    .toLowerCase();
  if (raw === 'yesterday') return shiftKey(todayKey(), -1);
  if (!raw || raw === 'today') return todayKey();
  if (isValidDateKey(raw) && raw <= todayKey()) return raw;
  return todayKey();
}

function assistantDateLabel(dateKey) {
  return typeof dateSubLabel === 'function' ? dateSubLabel(dateKey) : dateKey;
}

async function buildRecentAppData() {
  if (typeof ensurePhotosLoaded === 'function') {
    try {
      await ensurePhotosLoaded();
    } catch {
      /* photo context is optional */
    }
  }
  const today = todayKey();
  const recentDays = [];
  for (let i = 0; i < 7; i += 1) {
    const key = shiftKey(today, -i);
    const meals = typeof mealsFor === 'function' ? mealsFor(key) : [];
    const totals =
      typeof sumMeals === 'function'
        ? sumMeals(meals)
        : meals.reduce(
            (sum, meal) => ({
              calories: sum.calories + (Number(meal.calories) || 0),
              protein: sum.protein + (Number(meal.protein) || 0),
              carbs: sum.carbs + (Number(meal.carbs) || 0),
              fat: sum.fat + (Number(meal.fat) || 0),
            }),
            { calories: 0, protein: 0, carbs: 0, fat: 0 }
          );
    const list = workoutsFor(key);
    const exercises = list.filter((entry) => !isCardioEntry(entry));
    const cardio = list.filter((entry) => isCardioEntry(entry));
    const day = {
      date: key,
      calories: Math.round(totals.calories || 0),
      protein: Math.round((totals.protein || 0) * 10) / 10,
      carbs: Math.round((totals.carbs || 0) * 10) / 10,
      fat: Math.round((totals.fat || 0) * 10) / 10,
      meals: meals.slice(0, 8).map((meal) => ({
        name: meal.name,
        calories: Math.round(Number(meal.calories) || 0),
        protein: Number(meal.protein) || 0,
        carbs: Number(meal.carbs) || 0,
        fat: Number(meal.fat) || 0,
        group: mealGroupOf(meal),
      })),
      exercises: exercises.slice(0, 12).map((entry) => ({
        name: entry.name,
        bodyPart: entry.bodyPart,
        sets: (entry.sets || []).slice(0, 30).map((set) => ({ reps: set.reps, weight: set.weight })),
        notes: entry.notes || '',
      })),
      cardio: cardio.slice(0, 6).map((entry) => ({
        name: entry.name,
        minutes: entry.minutes,
        pace: entry.pace || '',
        kcal: entry.kcal || 0,
      })),
    };
    if (list.length && typeof workoutBurnForDate === 'function') {
      day.burnKcal = Math.round(workoutBurnForDate(key, list));
    }
    recentDays.push(day);
  }
  const maxList = Object.values(maxes)
    .filter((entry) => entry && entry.name)
    .map((entry) => ({
      name: entry.name,
      bodyPart: entry.bodyPart,
      weight: entry.weight,
      reps: entry.reps,
    }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
    .slice(0, 80);
  const recentWeights = Object.keys(weights)
    .filter((key) => isValidDateKey(key))
    .sort()
    .slice(-14)
    .map((date) => ({ date, weight: weights[date] }));
  const prCounts = typeof workoutPrCountsByDate === 'function' ? workoutPrCountsByDate() : {};
  const prCutoff = shiftKey(today, -30);
  const recentPRs = Object.keys(prCounts)
    .filter((date) => date >= prCutoff && date <= today && prCounts[date] > 0)
    .sort()
    .map((date) => ({ date, count: prCounts[date] }));
  let recentProgressPhotos = [];
  if (typeof progressPhotos !== 'undefined' && Array.isArray(progressPhotos)) {
    recentProgressPhotos = progressPhotos
      .slice()
      .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')))
      .slice(-3)
      .map((photo) => ({
        date: typeof photoDateKey === 'function' ? photoDateKey(photo) : photo.date || '',
        analysis:
          photo.analysis && typeof photo.analysis === 'object'
            ? {
                summary: photo.analysis.summary || '',
                parts: photo.analysis.parts || {},
                suggestions: photo.analysis.suggestions || [],
              }
            : null,
      }));
  }
  const now = new Date();
  return {
    today,
    weekday: now.toLocaleDateString(undefined, { weekday: 'long' }),
    targets: settings.targets,
    latestWeightKg:
      typeof latestWeightKg === 'function' ? latestWeightKg() : recentWeights[recentWeights.length - 1]?.weight || null,
    maxes: maxList,
    recentDays,
    recentWeights,
    recentPRs,
    recentProgressPhotos,
  };
}

function applyHomeAssistantActions(actions) {
  const summaries = [];
  let logChanged = false;
  let workoutsChanged = false;
  let weightsChanged = false;
  let maxesChanged = false;
  const list = Array.isArray(actions) ? actions : [];
  list.forEach((action) => {
    if (!action || typeof action !== 'object') return;
    const type = String(action.type || '').trim();
    const dateKey = resolveAssistantDate(action.date);
    if (type === 'add_meals') {
      const rawMeals = (Array.isArray(action.meals) ? action.meals : action.meal ? [action.meal] : []).slice(0, 8);
      const targetList = Array.isArray(log[dateKey]) ? log[dateKey].slice() : [];
      let added = 0;
      rawMeals.forEach((raw, index) => {
        if (!raw || typeof raw !== 'object') return;
        const meal = normalizeMeal(raw);
        const group = isMealGroup(raw.group || raw.meal_type)
          ? raw.group || raw.meal_type
          : guessDayMealGroup(raw.group || raw.meal_type, meal.name, index, rawMeals.length);
        targetList.push({
          id: assistantMealId(),
          name: meal.name,
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fat: meal.fat,
          ingredients: meal.ingredients,
          group,
          description: String(raw.description || '')
            .trim()
            .slice(0, LIMITS.description),
          source: 'text',
          createdAt: new Date().toISOString(),
        });
        added += 1;
      });
      if (added) {
        log[dateKey] = targetList;
        logChanged = true;
        summaries.push(`Added ${added} meal${added === 1 ? '' : 's'} to ${assistantDateLabel(dateKey)}`);
      }
    } else if (type === 'add_workout') {
      const rawExercises = (Array.isArray(action.exercises) ? action.exercises : []).slice(0, 30);
      const targetList = Array.isArray(workouts[dateKey]) ? workouts[dateKey].slice() : [];
      const room = Math.max(0, 30 - targetList.filter((entry) => !isCardioEntry(entry)).length);
      const added = [];
      rawExercises.slice(0, room).forEach((raw) => {
        if (!raw || (typeof raw !== 'object' && typeof raw !== 'string')) return;
        const exercise = normalizeExercise({
          ...(typeof raw === 'string' ? { name: raw } : raw),
          id: workoutId(),
          createdAt: new Date().toISOString(),
        });
        targetList.push(exercise);
        added.push(exercise);
      });
      if (added.length) {
        workouts[dateKey] = targetList;
        workoutsChanged = true;
        const updatedMaxes = syncMaxesFromExercises(added);
        if (updatedMaxes.length) maxesChanged = true;
        summaries.push(
          `Added ${added.length} exercise${added.length === 1 ? '' : 's'} to ${assistantDateLabel(dateKey)}`
        );
      }
    } else if (type === 'add_cardio') {
      const raws = (Array.isArray(action.entries) ? action.entries : [action]).slice(0, 6);
      const targetList = Array.isArray(workouts[dateKey]) ? workouts[dateKey].slice() : [];
      const room = Math.max(0, 30 - targetList.filter((entry) => isCardioEntry(entry)).length);
      let added = 0;
      raws.slice(0, room).forEach((raw) => {
        if (!raw || typeof raw !== 'object') return;
        const name = String(raw.name || raw.activity || 'Cardio')
          .trim()
          .slice(0, 80);
        const minutes = Math.round(safeNumber(raw.minutes !== undefined ? raw.minutes : raw.duration, 600));
        if (!name || minutes < 1) return;
        const pace = String(raw.pace || raw.speed || '')
          .trim()
          .slice(0, 80);
        let estimate = { met: 0, kcal: 0, weightKg: 0 };
        if (typeof estimateCardioBurn === 'function') {
          try {
            estimate = estimateCardioBurn({
              name,
              minutes,
              pace,
              weightKg: typeof cardioWeightKg === 'function' ? cardioWeightKg() : latestWeightKg() || 65,
            });
          } catch {
            estimate = { met: 0, kcal: 0, weightKg: 0 };
          }
        }
        targetList.push(
          normalizeCardioEntry({
            id: workoutId(),
            kind: 'cardio',
            name,
            minutes,
            pace,
            met: estimate.met,
            kcal: estimate.kcal,
            weightKg: estimate.weightKg,
            createdAt: new Date().toISOString(),
          })
        );
        added += 1;
      });
      if (added) {
        workouts[dateKey] = targetList;
        workoutsChanged = true;
        summaries.push(
          `Added ${added} cardio ${added === 1 ? 'activity' : 'activities'} to ${assistantDateLabel(dateKey)}`
        );
      }
    } else if (type === 'add_weight') {
      const value = sanitizeWeightValue(action.weight);
      if (value !== null) {
        weights[dateKey] = value;
        weightsChanged = true;
        summaries.push(`Set weight ${formatNumber(value, 1)} kg for ${assistantDateLabel(dateKey)}`);
      }
    } else if (type === 'set_max' || type === 'update_max' || type === 'add_max') {
      const name = String(action.name || action.exercise || '')
        .trim()
        .slice(0, 80);
      if (!name) return;
      const weight = clampWorkoutNumber(action.weight, 0, 500);
      const reps = Math.round(clampWorkoutNumber(action.reps, 0, 500));
      if (!weight && !reps) return;
      const entry = normalizeMaxEntry({ name, weight, reps, updatedAt: new Date().toISOString() });
      maxes[name.toLowerCase()] = entry;
      maxesChanged = true;
      summaries.push(`Set max for ${entry.name}: ${maxLabel(entry)}`);
    }
  });
  if (logChanged) saveLog();
  if (workoutsChanged) saveWorkouts();
  if (weightsChanged) saveWeights();
  if (maxesChanged) saveMaxes();
  const changed = logChanged || workoutsChanged || weightsChanged || maxesChanged;
  return { changed, summaries, message: summaries.join(' · ') };
}

let homeAiBusy = false;

function setHomeAiError(message) {
  if (!el.homeAiError || !el.homeAiErrorText) return;
  el.homeAiError.hidden = !message;
  el.homeAiErrorText.textContent = message || '';
}

async function sendHomeAiMessage() {
  if (homeAiBusy || !el.homeAiInput || !el.homeAiSend) return;
  const text = el.homeAiInput.value.trim().slice(0, LIMITS.assistantText);
  if (!text) {
    setHomeAiError('Type what you want to ask or log.');
    return;
  }
  setHomeAiError('');
  el.homeAiResult.hidden = true;
  homeAiBusy = true;
  el.homeAiSend.disabled = true;
  el.homeAiSend.textContent = 'Thinking…';
  try {
    const context = await buildRecentAppData();
    const result = await analyzeHomeAssistant({ text, context });
    const snapshot = {
      log: clone(log),
      workouts: clone(workouts),
      weights: clone(weights),
      maxes: clone(maxes),
    };
    const applied = applyHomeAssistantActions(result.actions);
    let reply = result.reply;
    if (!reply && applied.changed) reply = `Done — ${applied.message}.`;
    if (!reply) throw new Error('The AI did not return an answer. Try again.');
    el.homeAiReply.textContent = reply;
    el.homeAiApplied.textContent = applied.changed ? applied.message : '';
    el.homeAiApplied.hidden = !applied.changed;
    el.homeAiResult.hidden = false;
    el.homeAiInput.value = '';
    if (applied.changed) {
      renderAll();
      toast(applied.message, {
        actionLabel: 'Undo',
        duration: 10000,
        onAction: () => {
          log = snapshot.log;
          workouts = snapshot.workouts;
          weights = snapshot.weights;
          maxes = snapshot.maxes;
          saveLog();
          saveWorkouts();
          saveWeights();
          saveMaxes();
          renderAll();
          toast('AI changes undone');
        },
      });
    }
  } catch (err) {
    setHomeAiError((err && err.message) || 'Could not complete that request.');
  } finally {
    homeAiBusy = false;
    el.homeAiSend.disabled = false;
    el.homeAiSend.textContent = 'Send';
  }
}

function setupHomeAi() {
  if (!el.homeAiSend || el.homeAiSend.dataset.bound === '1') return;
  el.homeAiSend.dataset.bound = '1';
  el.homeAiSend.addEventListener('click', sendHomeAiMessage);
  if (el.homeAiInput) {
    el.homeAiInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        sendHomeAiMessage();
      }
    });
  }
}
