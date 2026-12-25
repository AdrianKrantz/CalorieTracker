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

/* ---------- image compression ---------- */

function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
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
  return `${baseUrl.trim().replace(/\/+$/, '')}/chat/completions`;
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

async function analyzeMeal({ dataUrl, description }) {
  const descriptionText = description ? String(description).trim().slice(0, LIMITS.description) : '';
  let content;
  if (dataUrl) {
    const promptText = descriptionText ? `${PROMPT}\n\nExtra details from the user: ${descriptionText}` : PROMPT;
    content = [
      { type: 'text', text: promptText },
      { type: 'image_url', image_url: { url: dataUrl } },
    ];
  } else {
    content = descriptionText ? `${PROMPT}\n\nMeal description: ${descriptionText}` : PROMPT;
  }
  return normalizeMeal(await requestAi(content));
}

async function analyzeDay(description) {
  const descriptionText = description ? String(description).trim().slice(0, LIMITS.dayDescription) : '';
  if (!descriptionText) throw new Error('Describe your day first.');
  const raw = await requestAi(`${DAY_PROMPT}\n\nDay description: ${descriptionText}`);
  const meals = normalizeDayMeals(raw);
  if (!meals.length) throw new Error('The AI did not find any meals. Try adding meal names.');
  return meals;
}
