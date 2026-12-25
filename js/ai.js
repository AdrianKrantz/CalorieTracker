'use strict';

const PROMPT = [
  'You are a nutrition estimation assistant.',
  'Identify the meal and estimate its nutrition. Be realistic and conservative.',
  'Respond with ONLY a valid JSON object, no markdown, no commentary, using exactly these keys:',
  '{"meal_name": string, "estimated_calories": number, "protein_g": number, "carbs_g": number, "fat_g": number, "ingredients": string[]}',
  'estimated_calories is the total kcal for the portion shown. The macro values are total grams. ingredients lists the visible ingredients as short strings.',
].join('\n');

const DAY_PROMPT = [
  'You are a nutrition estimation assistant.',
  'The user describes everything they ate during one day, possibly with meal labels like breakfast, lunch, dinner or snack.',
  'Split it into separate meals (1 to 8) and estimate each meal. Be realistic and conservative.',
  'Respond with ONLY a valid JSON object, no markdown, no commentary, using exactly this shape:',
  '{"meals":[{"meal_name": string, "meal_type": "breakfast"|"lunch"|"dinner"|"snack", "estimated_calories": number, "protein_g": number, "carbs_g": number, "fat_g": number, "ingredients": string[]}]}',
  'estimated_calories is the total kcal for that meal and the macro values are total grams. Return every distinct meal or snack mentioned, in order.',
].join('\n');

const WORKOUT_PROMPT = [
  'You are a strength-training assistant.',
  'Parse the workout description or uploaded workout file into separate exercises grouped by body part.',
  'Body parts are exactly: arms, legs, back, shoulders, chest.',
  'For each exercise list its sets with reps and weight in kilograms (use 0 for bodyweight or unknown weight).',
  'For two-arm dumbbell exercises (for example Lateral Raise, Front Raise, Hammer Curl), weight_kg is the weight of one dumbbell per arm, not the combined total.',
  'Respond with ONLY a valid JSON object, no markdown, no commentary, using exactly this shape:',
  '{"exercises":[{"name": string, "body_part": "arms"|"legs"|"back"|"shoulders"|"chest", "sets":[{"reps": number, "weight_kg": number}]}]}',
  'If the user gives reps without separate sets, return one set. Do not invent exercises that were not mentioned. Keep exercise names short (for example "Bench Press", "Squat", "Bicep Curl").',
].join('\n');

const WEEKLY_RECAP_PROMPT = [
  'You are a supportive fitness coach reviewing the user’s last 7 days from their tracker.',
  'Use only the provided data. Be specific, practical and encouraging; never shame or give medical diagnoses.',
  'Include actionable suggestions tied to their logged meals, workouts, cardio, weight, maxes and PRs.',
  'Respond with ONLY valid JSON: {"summary": string, "wins": string[], "suggestions": string[]}',
  'Keep summary to 2 short sentences, 2-5 wins, and 3-5 concrete actionable suggestions.',
].join('\n');

const HOME_AI_PROMPT = [
  'You are the FitnessTracker assistant inside the user’s personal tracker app.',
  'You can answer questions from the recent app data and log items when the user asks you to.',
  'Respond with ONLY valid JSON: {"reply": string, "actions": array}. No markdown, no code fences.',
  'If the user asks a question, answer it using the provided data and return "actions": []. Do not invent data; if something is not logged, say so.',
  'If the user asks to log/add/record something, return actions in this exact shape:',
  '{"type":"add_meals","date":"YYYY-MM-DD","meals":[{"name":string,"calories":number,"protein":number,"carbs":number,"fat":number,"ingredients":string[],"group":"breakfast"|"lunch"|"dinner"|"snack"}]}',
  '{"type":"add_workout","date":"YYYY-MM-DD","exercises":[{"name":string,"bodyPart":"chest"|"shoulders"|"back"|"arms"|"abs"|"glutes"|"legs"|"calves"|"endurance","sets":[{"reps":number,"weight":number}],"notes":string}]}',
  '{"type":"add_cardio","date":"YYYY-MM-DD","name":string,"minutes":number,"pace":string}',
  '{"type":"add_weight","date":"YYYY-MM-DD","weight":number}',
  '{"type":"set_max","name":string,"weight":number,"reps":number}',
  'Dates must be real local dates from the current date or earlier; default to today when the user does not name a day. Use the user’s existing exercise names when possible. Estimate meal calories and macros realistically when the user describes food. Keep reply short and friendly and say what was logged.',
].join('\n');

const BURN_PROMPT = [
  'You are an exercise physiologist estimating realistic calories burned for one workout day.',
  'Use established exercise science: resistance training averages about 3.5-6.0 METs including rest periods; 1 MET is roughly 1 kcal per kg body weight per hour; lifting work adds about 0.005-0.01 kcal per kg-rep; two-arm dumbbell exercises use both dumbbells even when weight is stored per arm.',
  'Calibrate realistically: 100 kg bench press for 10 reps is about 10-15 kcal; a typical 5-exercise, 3-set strength workout for a 65-80 kg adult is usually about 120-250 kcal, NOT 500-600 kcal.',
  'Cardio uses duration, pace/speed/intensity and body weight with standard MET tables (for example running 30 min at 5:30 /km at 65 kg is about 350-400 kcal).',
  'Use the provided body weight; if missing use 70 kg. Keep estimates conservative and realistic; do not inflate.',
  'Return ONLY valid JSON with this exact shape: {"items":[{"id": string, "kcal": number}], "total": number}',
  'Every input item id must appear exactly once. Use integer kcal values and do not invent items.',
].join('\n');

const PROGRESS_PHOTO_PARTS = ['arms', 'legs', 'back', 'shoulders', 'chest', 'glutes', 'stomach'];

const PROGRESS_PHOTO_PROMPT = [
  'You are a supportive fitness progress assistant.',
  'Compare the current body progress photo with the previous progress photo (if one is provided).',
  'Describe visible changes fairly and non-medically. Never diagnose, shame, or comment sexually; focus on posture, muscle areas and general progress.',
  'Include glutes (butt size/shape) and stomach (waist/abdomen slimming or definition) along with arms, legs, back, shoulders and chest. Keep comments neutral, supportive and goal-aware; if the user is trying to slim their stomach, note visible waist changes without pressure or shame.',
  'Respond with ONLY a valid JSON object, no markdown, no commentary:',
  '{"summary": string, "parts": {"arms": string, "legs": string, "back": string, "shoulders": string, "chest": string, "glutes": string, "stomach": string}, "suggestions": string[]}',
  'If there is only one photo, describe it as a baseline and do not claim growth. Keep each field to one short sentence.',
].join('\n');

function habitPromptSuffix() {
  return typeof habitMemoryPrompt === 'function' ? habitMemoryPrompt() : '';
}

/* ---------- image compression ---------- */

function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || (file.type && !file.type.startsWith('image/'))) {
      reject(new Error('That file is not an image.'));
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;
        if (!width || !height) throw new Error('empty image');
        const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        URL.revokeObjectURL(url);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(new Error("Couldn't read that image. Try a JPEG or a screenshot of it."));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that image. Try a JPEG or a screenshot of it."));
    };
    img.src = url;
  });
}

/* ---------- AI request ---------- */

function apiEndpoint(baseUrl) {
  const trimmed = String(baseUrl || '')
    .trim()
    .replace(/\/+$/, '');
  return /\/chat\/completions$/i.test(trimmed) ? trimmed : `${trimmed}/chat/completions`;
}

function apiError(status, bodyText) {
  let detail = bodyText || '';
  try {
    const parsed = JSON.parse(bodyText);
    detail = (parsed.error && parsed.error.message) || parsed.message || bodyText;
  } catch {
    /* keep raw body */
  }
  const suffix = detail ? `: ${String(detail).slice(0, 280)}` : '';
  return new Error(`API error ${status}${suffix}`);
}

function messageText(data) {
  const message = data && data.choices && data.choices[0] && data.choices[0].message;
  let content = message ? message.content : '';
  if (Array.isArray(content)) {
    content = content.map((part) => (typeof part === 'string' ? part : (part && part.text) || '')).join('');
  }
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('The model returned an empty response.');
  }
  return content;
}

function extractJson(text) {
  let cleaned = String(text).trim();
  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    /* fall through to brace scan */
  }
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      /* fall through */
    }
  }
  throw new Error('The model did not reply with valid JSON.');
}

function normalizeMeal(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const ingredients = Array.isArray(data.ingredients)
    ? data.ingredients
        .map((item) => String(item).trim().slice(0, LIMITS.ingredient))
        .filter(Boolean)
        .slice(0, LIMITS.ingredients)
    : [];
  const name =
    String(data.meal_name || data.name || 'Meal')
      .trim()
      .slice(0, LIMITS.mealName) || 'Meal';
  return {
    name,
    calories: Math.round(
      safeNumber(data.estimated_calories !== undefined ? data.estimated_calories : data.calories, LIMITS.calories)
    ),
    protein: safeNumber(data.protein_g !== undefined ? data.protein_g : data.protein),
    carbs: safeNumber(data.carbs_g !== undefined ? data.carbs_g : data.carbs),
    fat: safeNumber(data.fat_g !== undefined ? data.fat_g : data.fat),
    ingredients,
  };
}

function guessDayMealGroup(rawType, name, index, total) {
  const type = String(rawType || '')
    .trim()
    .toLowerCase();
  if (isMealGroup(type)) return type;
  const text = String(name || '').toLowerCase();
  if (/\bbreakfast\b|porridge|oatmeal|oats|yogurt/.test(text)) return 'breakfast';
  if (/\blunch\b|wrap|sandwich|salad/.test(text)) return 'lunch';
  if (/\bdinner\b|supper|salmon|pasta/.test(text)) return 'dinner';
  if (/\bsnack\b|cookie|dessert|apple/.test(text)) return 'snack';
  if (total >= 4) return ['breakfast', 'lunch', 'dinner', 'snack'][Math.min(index, 3)];
  if (total === 3) return ['breakfast', 'lunch', 'dinner'][Math.min(index, 2)];
  if (total === 2) return ['breakfast', 'dinner'][Math.min(index, 1)];
  return mealGroupForTime(new Date());
}

function normalizeDayMeals(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(data.meals)
      ? data.meals
      : Array.isArray(data.items)
        ? data.items
        : [];
  const capped = list.slice(0, LIMITS.dayMeals).filter((item) => item && typeof item === 'object');
  return capped.map((item, index) => {
    const meal = normalizeMeal(item);
    meal.group = guessDayMealGroup(item.meal_type || item.group, meal.name, index, capped.length);
    return meal;
  });
}

async function requestAi(content) {
  const current = loadSettings();
  const apiKey = (current.apiKey || '').trim();
  const baseUrl = (current.baseUrl || '').trim();
  const model = (current.model || '').trim();
  if (!apiKey) throw new Error('Add your API key in Settings first.');
  if (!baseUrl || !model) throw new Error('Set the API base URL and model in Settings.');

  const payload = {
    model,
    messages: [{ role: 'user', content }],
    temperature: 0.2,
    stream: false,
    response_format: { type: 'json_object' },
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const endpoint = apiEndpoint(baseUrl);
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  const post = (body) =>
    fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

  try {
    let response = await post(payload);
    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 400 && /response_format|json_object/i.test(errorText)) {
        const fallback = { ...payload };
        delete fallback.response_format;
        response = await post(fallback);
        if (!response.ok) throw apiError(response.status, await response.text());
      } else {
        throw apiError(response.status, errorText);
      }
    }
    const data = await response.json();
    return extractJson(messageText(data));
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('The AI request timed out. Try again.');
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Could not reach the API. Check the base URL, your connection, and that the endpoint allows browser (CORS) requests.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function previousMealContext(previous) {
  if (!previous || typeof previous !== 'object') return '';
  const bits = [];
  const name = String(previous.name || '')
    .trim()
    .slice(0, LIMITS.mealName);
  if (name) bits.push(`name "${name}"`);
  if (previous.calories !== undefined)
    bits.push(`${formatNumber(safeNumber(previous.calories, LIMITS.calories), 0)} kcal`);
  if (previous.protein !== undefined)
    bits.push(`${formatNumber(safeNumber(previous.protein, LIMITS.macro), 1)} g protein`);
  if (previous.carbs !== undefined) bits.push(`${formatNumber(safeNumber(previous.carbs, LIMITS.macro), 1)} g carbs`);
  if (previous.fat !== undefined) bits.push(`${formatNumber(safeNumber(previous.fat, LIMITS.macro), 1)} g fat`);
  const ingredients = Array.isArray(previous.ingredients)
    ? previous.ingredients
        .map((item) => String(item).trim())
        .filter(Boolean)
        .join(', ')
    : '';
  if (ingredients) bits.push(`ingredients: ${ingredients}`);
  if (!bits.length) return '';
  return (
    `Previous analysis context — ${bits.join('; ')}. ` +
    'The user may have added or removed details in the current description; work out what changed and update the calories and macros accordingly.'
  );
}

function mealPromptText(base, descriptionText, previous, habit) {
  const parts = [base];
  if (descriptionText) parts.push(`Current meal details from the user: ${descriptionText}`);
  const previousText = previousMealContext(previous);
  if (previousText) parts.push(previousText);
  if (habit) parts.push(habit);
  return parts.join('\n\n');
}

async function analyzeMeal({ dataUrl, description, previous }) {
  const descriptionText = description ? String(description).trim().slice(0, LIMITS.description) : '';
  const habit = habitPromptSuffix();
  const promptText = mealPromptText(PROMPT, descriptionText, previous, habit);
  let content;
  if (dataUrl) {
    content = [
      { type: 'text', text: promptText },
      { type: 'image_url', image_url: { url: dataUrl } },
    ];
  } else {
    content = promptText;
  }
  return normalizeMeal(await requestAi(content));
}

async function analyzeDay(description) {
  const descriptionText = description ? String(description).trim().slice(0, LIMITS.dayDescription) : '';
  if (!descriptionText) throw new Error('Describe your day first.');
  const habit = habitPromptSuffix();
  const raw = await requestAi(`${DAY_PROMPT}${habit ? `\n\n${habit}` : ''}\n\nDay description: ${descriptionText}`);
  const meals = normalizeDayMeals(raw);
  if (!meals.length) throw new Error('The AI did not find any meals. Try adding meal names.');
  return meals;
}

async function analyzeWorkout({ description, fileText, dataUrl, knownExercises }) {
  const parts = [];
  const descriptionText = description ? String(description).trim().slice(0, LIMITS.workoutText) : '';
  const fileContent = fileText ? String(fileText).trim().slice(0, LIMITS.workoutFile) : '';
  if (descriptionText) parts.push(descriptionText);
  if (fileContent) parts.push(`Uploaded workout data:\n${fileContent}`);
  if (!parts.length && !dataUrl) throw new Error('Describe or upload a workout first.');
  const habit = habitPromptSuffix();
  const known = Array.isArray(knownExercises)
    ? [...new Set(knownExercises.map((name) => String(name || '').trim()).filter(Boolean))].slice(0, 120)
    : [];
  const knownText = known.length
    ? `\n\nExercises this user has already logged — for voice input use these exact names and only these exercises: ${known.join(', ')}.`
    : '';
  const prompt = `${WORKOUT_PROMPT}${habit ? `\n\n${habit}` : ''}${knownText}${
    parts.length ? `\n\nWorkout data:\n${parts.join('\n\n')}` : ''
  }`;
  let content;
  if (dataUrl) {
    content = [
      { type: 'text', text: prompt },
      { type: 'image_url', image_url: { url: dataUrl } },
    ];
  } else {
    content = prompt;
  }
  const raw = await requestAi(content);
  const exercises = normalizeWorkoutPayload(raw);
  if (!exercises.length) throw new Error('No exercises found — try adding exercise names.');
  return exercises;
}

async function analyzeWorkoutBurn(entries, bodyWeightKg) {
  const list = Array.isArray(entries) ? entries.slice(0, 30) : [];
  if (!list.length) return {};
  const weight = Number(bodyWeightKg);
  const payload = {
    bodyWeightKg: Number.isFinite(weight) && weight >= 20 && weight <= 500 ? Math.round(weight * 10) / 10 : 70,
    items: list.map((entry) => {
      if (isCardioEntry(entry)) {
        return {
          id: String(entry.id || ''),
          kind: 'cardio',
          name: entry.name,
          minutes: entry.minutes,
          pace: entry.pace || '',
          localMet: entry.met || null,
          localKcal: entry.kcal || 0,
        };
      }
      return {
        id: String(entry.id || ''),
        kind: 'exercise',
        name: entry.name || 'Exercise',
        bodyPart: entry.bodyPart || 'chest',
        perArm: exerciseUsesPerArmWeight(entry.name),
        sets: (Array.isArray(entry.sets) ? entry.sets : []).map((set) => ({
          reps: Math.round(safeNumber(set && set.reps, 500)),
          weightKg: safeNumber(set && set.weight, 500),
        })),
      };
    }),
  };
  const raw = await requestAi(`${BURN_PROMPT}\n\nWorkout data:\n${JSON.stringify(payload)}`);
  const data = raw && typeof raw === 'object' ? raw : {};
  const items = Array.isArray(data.items) ? data.items : [];
  const out = {};
  items.forEach((item) => {
    const id = String((item && item.id) || '').slice(0, 100);
    const kcal = Number(item && item.kcal);
    if (id && Number.isFinite(kcal) && kcal >= 0) out[id] = Math.round(Math.min(5000, kcal));
  });
  return out;
}

function normalizeProgressAnalysis(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const parts = data.parts && typeof data.parts === 'object' ? data.parts : {};
  const outParts = {};
  PROGRESS_PHOTO_PARTS.forEach((part) => {
    outParts[part] = String(parts[part] || '')
      .trim()
      .slice(0, 240);
  });
  return {
    summary: String(data.summary || '')
      .trim()
      .slice(0, 400),
    parts: outParts,
    suggestions: Array.isArray(data.suggestions)
      ? data.suggestions
          .map((item) => String(item).trim().slice(0, 180))
          .filter(Boolean)
          .slice(0, 6)
      : [],
    createdAt: new Date().toISOString(),
  };
}

function normalizeWeeklyRecap(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const summary = String(data.summary || '')
    .trim()
    .slice(0, 500);
  const wins = (Array.isArray(data.wins) ? data.wins : [])
    .map((item) => String(item).trim().slice(0, 220))
    .filter(Boolean)
    .slice(0, 6);
  const suggestions = (Array.isArray(data.suggestions) ? data.suggestions : [])
    .map((item) => String(item).trim().slice(0, 220))
    .filter(Boolean)
    .slice(0, 6);
  if (!summary && !wins.length && !suggestions.length) {
    throw new Error('The AI returned an empty weekly recap. Try again.');
  }
  return { summary, wins, suggestions };
}

async function analyzeWeeklyRecap(context) {
  const data = context && typeof context === 'object' ? context : {};
  const habit = habitPromptSuffix();
  const prompt = `${WEEKLY_RECAP_PROMPT}${habit ? `\n\n${habit}` : ''}\n\nLast 7 days data:\n${JSON.stringify(data)}`;
  return normalizeWeeklyRecap(await requestAi(prompt));
}

function normalizeHomeAssistant(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const reply = String(data.reply || data.answer || data.message || '')
    .trim()
    .slice(0, 2000);
  const actions = (Array.isArray(data.actions) ? data.actions : [])
    .filter((item) => item && typeof item === 'object')
    .slice(0, 8);
  return { reply, actions };
}

async function analyzeHomeAssistant({ text, context }) {
  const message = String(text || '')
    .trim()
    .slice(0, LIMITS.assistantText);
  if (!message) throw new Error('Type what you want to ask or log.');
  const habit = habitPromptSuffix();
  const prompt = `${HOME_AI_PROMPT}${habit ? `\n\n${habit}` : ''}\n\nRecent app data:\n${JSON.stringify(
    context || {}
  )}\n\nUser message: ${message}`;
  const result = normalizeHomeAssistant(await requestAi(prompt));
  if (!result.reply && !result.actions.length) throw new Error('The AI did not return an answer. Try again.');
  return result;
}

async function analyzeProgressPhotos({ currentDataUrl, previousDataUrl }) {
  if (!currentDataUrl) throw new Error('Add a progress photo first.');
  const content = [{ type: 'text', text: PROGRESS_PHOTO_PROMPT }];
  if (previousDataUrl) {
    content.push({ type: 'text', text: 'Previous progress photo:' });
    content.push({ type: 'image_url', image_url: { url: previousDataUrl } });
    content.push({ type: 'text', text: 'Current progress photo:' });
  } else {
    content.push({ type: 'text', text: 'Current progress photo (no previous photo yet):' });
  }
  content.push({ type: 'image_url', image_url: { url: currentDataUrl } });
  const analysis = normalizeProgressAnalysis(await requestAi(content));
  const hasFeedback =
    Boolean(analysis.summary) ||
    analysis.suggestions.length > 0 ||
    PROGRESS_PHOTO_PARTS.some((part) => Boolean(analysis.parts[part]));
  if (!hasFeedback) throw new Error('The AI returned no progress feedback. Try again.');
  return analysis;
}
