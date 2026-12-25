'use strict';

/* ---------- habit memory (what the AI learns about the user) ---------- */

function topEntries(map, limit) {
  return [...map.entries()]
    .sort((a, b) => b[1].count - a[1].count || b[1].stamp - a[1].stamp)
    .slice(0, limit)
    .map(([, value]) => value);
}

function buildHabitMemory() {
  const mealMap = new Map();
  const ingredientMap = new Map();
  const exerciseMap = new Map();
  const groups = {};

  Object.keys(log).forEach((dateKey) => {
    const meals = Array.isArray(log[dateKey]) ? log[dateKey] : [];
    meals.forEach((meal) => {
      if (!meal || typeof meal !== 'object') return;
      const name = String(meal.name || 'Meal').trim();
      if (name) {
        const key = name.toLowerCase();
        const stamp = Date.parse(meal.createdAt || `${dateKey}T12:00:00`) || 0;
        const entry = mealMap.get(key) || { name, count: 0, stamp: 0 };
        entry.count += 1;
        if (stamp >= entry.stamp) {
          entry.stamp = stamp;
          entry.name = name;
        }
        mealMap.set(key, entry);
      }
      const group = mealGroupOf(meal);
      groups[group] = (groups[group] || 0) + 1;
      (Array.isArray(meal.ingredients) ? meal.ingredients : []).forEach((raw) => {
        const item = String(raw || '')
          .trim()
          .toLowerCase()
          .slice(0, 60);
        if (!item) return;
        const entry = ingredientMap.get(item) || { name: item, count: 0, stamp: 0 };
        entry.count += 1;
        entry.stamp = Date.parse(meal.createdAt || `${dateKey}T12:00:00`) || 0;
        ingredientMap.set(item, entry);
      });
    });
  });

  Object.keys(workouts || {})
    .sort()
    .forEach((dateKey) => {
      const list = Array.isArray(workouts[dateKey]) ? workouts[dateKey] : [];
      list.forEach((exercise) => {
        if (!exercise || typeof exercise !== 'object') return;
        if (typeof isCardioEntry === 'function' && isCardioEntry(exercise)) return;
        const name = String(exercise.name || 'Exercise').trim();
        const key = name.toLowerCase();
        const sets = Array.isArray(exercise.sets) ? exercise.sets : [];
        const maxWeight = sets.reduce((max, set) => Math.max(max, safeNumber(set && set.weight, 500)), 0);
        const totalReps = sets.reduce((sum, set) => sum + safeNumber(set && set.reps, 500), 0);
        const entry = exerciseMap.get(key) || {
          name,
          bodyPart: exercise.bodyPart || 'chest',
          count: 0,
          lastWeight: 0,
          lastReps: 0,
          lastSets: [],
          lastDate: '',
        };
        entry.count += 1;
        if (dateKey >= entry.lastDate) {
          entry.name = name;
          entry.bodyPart = exercise.bodyPart || entry.bodyPart;
          entry.lastWeight = maxWeight;
          entry.lastReps = totalReps;
          entry.lastSets = sets.slice(0, 10);
          entry.lastDate = dateKey;
        }
        exerciseMap.set(key, entry);
      });
    });

  let weightKg = null;
  Object.keys(weights || {})
    .sort()
    .forEach((dateKey) => {
      const value = safeNumber(weights[dateKey], 500);
      if (value > 0) weightKg = value;
    });

  const maxEntries = Object.values(maxes || {})
    .map((entry) => ({
      name: String(entry.name || 'Exercise').trim(),
      bodyPart: entry.bodyPart || 'chest',
      weight: safeNumber(entry.weight, 500),
      reps: Math.round(safeNumber(entry.reps, 500)),
      updatedAt: String(entry.updatedAt || ''),
    }))
    .filter((entry) => entry.name)
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    meals: topEntries(mealMap, 8),
    ingredients: topEntries(ingredientMap, 12),
    exercises: [...exerciseMap.values()]
      .sort((a, b) => b.count - a.count || b.lastDate.localeCompare(a.lastDate))
      .slice(0, 12),
    maxes: maxEntries.slice(0, 20),
    groups,
    weightKg,
    updatedAt: Date.now(),
  };
}

function refreshHabitMemory() {
  habits = buildHabitMemory();
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  } catch {
    /* best effort */
  }
  return habits;
}

function normalizedHabitMemory() {
  const raw = habits && typeof habits === 'object' && !Array.isArray(habits) ? habits : emptyHabitMemory();
  return {
    meals: Array.isArray(raw.meals) ? raw.meals : [],
    ingredients: Array.isArray(raw.ingredients) ? raw.ingredients : [],
    exercises: Array.isArray(raw.exercises) ? raw.exercises : [],
    maxes: Array.isArray(raw.maxes) ? raw.maxes : [],
    groups: raw.groups && typeof raw.groups === 'object' ? raw.groups : {},
    weightKg: typeof raw.weightKg === 'number' ? raw.weightKg : null,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  };
}

function habitMemoryPrompt() {
  const memory = normalizedHabitMemory();
  const parts = [];
  const meals = memory.meals
    .slice(0, 6)
    .map((item) => item.name)
    .filter(Boolean);
  const ingredients = memory.ingredients
    .slice(0, 10)
    .map((item) => item.name)
    .filter(Boolean);
  const exercises = memory.exercises.slice(0, 6).map((item) => {
    const perArm = typeof exerciseUsesPerArmWeight === 'function' && exerciseUsesPerArmWeight(item.name);
    const weight = item.lastWeight ? `, last ${item.lastWeight} ${perArm ? 'kg per arm' : 'kg'}` : '';
    return `${item.name}${weight}`;
  });
  const maxesList = memory.maxes.slice(0, 10).map((item) => `${item.name} ${item.weight} kg × ${item.reps} reps`);
  if (meals.length) parts.push(`Frequent meals: ${meals.join(', ')}.`);
  if (ingredients.length) parts.push(`Common ingredients: ${ingredients.join(', ')}.`);
  if (exercises.length) parts.push(`Usual exercises: ${exercises.join('; ')}.`);
  if (maxesList.length) parts.push(`Personal maxes: ${maxesList.join('; ')}.`);
  if (memory.weightKg) parts.push(`Latest body weight: ${memory.weightKg} kg.`);
  if (!parts.length) return '';
  return `User habits and memory (personalise estimates, keep familiar ingredients and exercises in mind, never invent details): ${parts.join(' ')}`;
}

function habitSummaryText() {
  const memory = normalizedHabitMemory();
  const bits = [];
  const meals = memory.meals.slice(0, 4).map((item) => item.name);
  const ingredients = memory.ingredients.slice(0, 6).map((item) => item.name);
  const exercises = memory.exercises.slice(0, 4).map((item) => item.name);
  const maxesList = memory.maxes.slice(0, 4).map((item) => `${item.name} ${item.weight} kg × ${item.reps}`);
  if (meals.length) bits.push(`Frequent meals: ${meals.join(', ')}`);
  if (ingredients.length) bits.push(`Common ingredients: ${ingredients.join(', ')}`);
  if (exercises.length) bits.push(`Usual exercises: ${exercises.join(', ')}`);
  if (maxesList.length) bits.push(`Personal maxes: ${maxesList.join(', ')}`);
  if (memory.weightKg) bits.push(`Latest weight: ${memory.weightKg} kg`);
  return bits.length
    ? bits.join(' · ')
    : 'Nothing learned yet — log meals and workouts and the AI will remember your usual choices.';
}
