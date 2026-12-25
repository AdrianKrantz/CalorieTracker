'use strict';

const BODY_PARTS = ['chest', 'shoulders', 'back', 'arms', 'abs', 'glutes', 'legs', 'calves', 'endurance'];
const BODY_PART_LABELS = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  back: 'Back',
  arms: 'Arms',
  abs: 'Abs',
  glutes: 'Glutes',
  legs: 'Legs',
  calves: 'Calves',
  endurance: 'Endurance',
};

const EXERCISE_CATALOG = typeof TAMADU_EXERCISES !== 'undefined' ? TAMADU_EXERCISES : [];

const PER_ARM_HINT =
  /(lateral|front|side) raise|rear delt|dumbbell|hammer curl|biceps? curl|wrist curl|chest fly|shrug/;
const TOTAL_WEIGHT_HINT =
  /\b(barbell|machine|cable|smith|total|goblet|pullover|crunch|russian twist|side bend|bus drivers)\b|single-leg hip thrust|seated calf raise|deficit push-up|calf raise, seated|arms extended forward|sumo deadlift|push-up/;

function canonicalExerciseName(name) {
  const text = String(name || '').trim();
  if (!text) return '';
  const key = text.toLowerCase();
  if (typeof LEGACY_EXERCISE_ALIASES !== 'undefined' && LEGACY_EXERCISE_ALIASES[key]) {
    return LEGACY_EXERCISE_ALIASES[key];
  }
  return text;
}

function canonicalExerciseKey(name) {
  return canonicalExerciseName(name).toLowerCase();
}

function exerciseImageFor(name) {
  const key = canonicalExerciseKey(name);
  if (!key) return '';
  const entry = EXERCISE_CATALOG.find((exercise) => exercise.name.toLowerCase() === key);
  return entry && entry.image ? entry.image : '';
}

function exerciseMatchesSearch(exercise, query) {
  const text = String(query || '')
    .trim()
    .toLowerCase();
  if (!text || !exercise) return true;
  if (
    String(exercise.name || '')
      .toLowerCase()
      .includes(text)
  )
    return true;
  if ((BODY_PART_LABELS[exercise.bodyPart] || '').toLowerCase().includes(text)) return true;
  if (typeof LEGACY_EXERCISE_ALIASES === 'undefined') return false;
  const canonical = String(exercise.name || '').toLowerCase();
  const compact = text.replace(/[^a-z0-9]/g, '');
  return Object.entries(LEGACY_EXERCISE_ALIASES).some(([legacy, target]) => {
    const legacyKey = legacy.toLowerCase();
    return (
      target.toLowerCase() === canonical &&
      (legacyKey.includes(text) || (compact && legacyKey.replace(/[^a-z0-9]/g, '').includes(compact)))
    );
  });
}

function exerciseUsesPerArmWeight(name) {
  const key = canonicalExerciseKey(name);
  if (!key) return false;
  if (TOTAL_WEIGHT_HINT.test(key)) return false;
  const catalogEntry = EXERCISE_CATALOG.find((exercise) => exercise.name.toLowerCase() === key);
  if (catalogEntry && typeof catalogEntry.perArm === 'boolean') return catalogEntry.perArm;
  return PER_ARM_HINT.test(key);
}

const BODY_PART_KEYWORDS = {
  arms: ['curl', 'tricep', 'bicep', 'wrist', 'forearm', 'arm'],
  legs: ['squat', 'deadlift', 'lunge', 'leg press', 'leg extension', 'leg curl', 'hip thrust', 'hamstring', 'quad'],
  back: ['row', 'pulldown', 'pull-up', 'pullup', 'back', 'lat', 'face pull', 'shrug'],
  shoulders: [
    'shoulder',
    'overhead',
    'lateral',
    'front raise',
    'rear delt',
    'press',
    'reverse fly',
    'face pull',
    'upright row',
  ],
  chest: ['bench', 'push-up', 'pushup', 'chest', 'fly', 'crossover', 'pec'],
  abs: [
    'abs',
    'abdominal',
    'crunch',
    'plank',
    'sit-up',
    'situp',
    'leg raise',
    'knee raise',
    'russian twist',
    'hollow',
    'dead bug',
    'v-up',
    'core',
  ],
  glutes: [
    'glute',
    'bridge',
    'kickback',
    'abduction',
    'clamshell',
    'donkey kick',
    'fire hydrant',
    'hip hinge',
    'hyperextension',
    'hyper extension',
  ],
  calves: ['calf', 'calves', 'tibialis', 'heel walk', 'ankle'],
  endurance: [
    'burpee',
    'battle rope',
    'jump rope',
    'jumping jack',
    'high knee',
    'box jump',
    'butt kick',
    'run',
    'jog',
    'cycling',
    'sprint',
    'shuttle',
    'bear crawl',
  ],
};

function emptyHabitMemory() {
  return { meals: [], ingredients: [], exercises: [], maxes: [], groups: {}, weightKg: null, updatedAt: 0 };
}

function workoutId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function clampWorkoutNumber(value, min, max) {
  const num =
    typeof value === 'number'
      ? value
      : parseFloat(String(value === undefined || value === null ? '' : value).replace(',', '.'));
  if (!Number.isFinite(num) || num < min) return min;
  return Math.min(max, Math.round(num * 10) / 10);
}

function normalizeBodyPart(value) {
  const text = String(value || '')
    .trim()
    .toLowerCase();
  if (BODY_PARTS.includes(text)) return text;
  if (/arm|bicep|tricep/.test(text)) return 'arms';
  if (/\babs?\b|abdominal|core|crunch|plank/.test(text)) return 'abs';
  if (/glute|abduct/.test(text)) return 'glutes';
  if (/calf|calves|tibialis|shin/.test(text)) return 'calves';
  if (/endurance|conditioning|cardio/.test(text)) return 'endurance';
  if (/leg|quad|ham/.test(text)) return 'legs';
  if (/back|lat|trap|rear/.test(text)) return 'back';
  if (/shoulder|delt/.test(text)) return 'shoulders';
  if (/chest|pec|bench/.test(text)) return 'chest';
  return '';
}

function keywordMatches(text, word) {
  const escaped = String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(text);
}

function guessBodyPart(name, rawPart) {
  const direct = normalizeBodyPart(rawPart);
  if (direct) return direct;
  const canonical = canonicalExerciseName(name);
  const catalogEntry = EXERCISE_CATALOG.find((exercise) => exercise.name.toLowerCase() === canonical.toLowerCase());
  if (catalogEntry) return catalogEntry.bodyPart;
  const text = String(name || '').toLowerCase();
  let bestPart = '';
  let bestLength = 0;
  BODY_PARTS.forEach((part) => {
    (BODY_PART_KEYWORDS[part] || []).forEach((word) => {
      if (word.length > bestLength && keywordMatches(text, word)) {
        bestPart = part;
        bestLength = word.length;
      }
    });
  });
  return bestPart || 'chest';
}

function normalizeSets(rawSets) {
  const list = Array.isArray(rawSets) ? rawSets : [];
  const sets = [];
  list.slice(0, 30).forEach((raw) => {
    if (raw && typeof raw === 'object') {
      const reps = Math.round(clampWorkoutNumber(raw.reps !== undefined ? raw.reps : raw.repetitions, 0, 500));
      const weight = clampWorkoutNumber(
        raw.weight !== undefined ? raw.weight : raw.weight_kg !== undefined ? raw.weight_kg : raw.kg,
        0,
        500
      );
      sets.push({ reps, weight });
    } else if (typeof raw === 'number' || typeof raw === 'string') {
      sets.push({ reps: Math.round(clampWorkoutNumber(raw, 0, 500)), weight: 0 });
    }
  });
  return sets;
}

function normalizeExercise(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const name =
    String(data.name || data.exercise || data.title || 'Exercise')
      .trim()
      .slice(0, 80) || 'Exercise';
  const bodyPart = guessBodyPart(name, data.body_part || data.bodyPart || data.part);
  const notes = String(data.notes || data.note || '')
    .trim()
    .slice(0, LIMITS.note);
  const out = {
    id: typeof data.id === 'string' && data.id ? data.id.slice(0, 100) : workoutId(),
    name,
    bodyPart,
    sets: normalizeSets(data.sets || data.sets_reps || data.set_details),
    createdAt: typeof data.createdAt === 'string' ? data.createdAt.slice(0, 40) : new Date().toISOString(),
  };
  if (notes) out.notes = notes;
  return out;
}

function normalizeWorkoutPayload(raw) {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (raw && typeof raw === 'object') {
    if (Array.isArray(raw.exercises)) list = raw.exercises;
    else if (Array.isArray(raw.workout)) list = raw.workout;
    else if (Array.isArray(raw.items)) list = raw.items;
  }
  return list.slice(0, 30).map((item) => {
    if (typeof item === 'string') return normalizeExercise({ name: item });
    return normalizeExercise(item);
  });
}

function isCardioEntry(entry) {
  return Boolean(entry && typeof entry === 'object' && entry.kind === 'cardio');
}

function normalizeCardioEntry(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const name =
    String(data.name || data.type || data.activity || 'Cardio')
      .trim()
      .slice(0, 80) || 'Cardio';
  const minutes = Math.round(clampWorkoutNumber(data.minutes !== undefined ? data.minutes : data.duration, 1, 600));
  const pace = String(data.pace || data.speed || '')
    .trim()
    .slice(0, 80);
  const metValue = Number(data.met);
  const met = Number.isFinite(metValue) && metValue > 0 ? Math.min(25, Math.round(metValue * 10) / 10) : 0;
  const kcalValue = Number(data.kcal !== undefined ? data.kcal : data.calories);
  const kcal = Number.isFinite(kcalValue) && kcalValue > 0 ? Math.round(Math.min(5000, kcalValue)) : 0;
  const weightValue = Number(data.weightKg);
  const weightKg =
    Number.isFinite(weightValue) && weightValue >= 20 && weightValue <= 500 ? Math.round(weightValue * 10) / 10 : 0;
  return {
    id: typeof data.id === 'string' && data.id ? data.id.slice(0, 100) : workoutId(),
    kind: 'cardio',
    name,
    minutes,
    pace,
    met,
    kcal,
    weightKg,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt.slice(0, 40) : new Date().toISOString(),
  };
}

function normalizeWorkoutEntry(raw) {
  return isCardioEntry(raw) ? normalizeCardioEntry(raw) : normalizeExercise(raw);
}

function normalizeWorkoutsStore(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  Object.keys(raw).forEach((dateKey) => {
    if (!isValidDateKey(dateKey)) return;
    const list = Array.isArray(raw[dateKey]) ? raw[dateKey] : [];
    let exerciseCount = 0;
    let cardioCount = 0;
    const cleaned = [];
    list.forEach((item) => {
      if (cleaned.length >= 60 || !item || typeof item !== 'object') return;
      const entry = normalizeWorkoutEntry(item);
      if (isCardioEntry(entry)) {
        if (cardioCount >= 30) return;
        cardioCount += 1;
      } else {
        if (exerciseCount >= 30) return;
        exerciseCount += 1;
      }
      cleaned.push(entry);
    });
    if (cleaned.length) out[dateKey] = cleaned;
  });
  return out;
}

function normalizeWeightStore(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  Object.keys(raw).forEach((dateKey) => {
    if (!isValidDateKey(dateKey)) return;
    const value = clampWorkoutNumber(raw[dateKey], 0, 500);
    if (value >= 20) out[dateKey] = Math.round(value * 10) / 10;
  });
  return out;
}

function normalizeMaxEntry(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const name =
    String(data.name || data.exercise || 'Exercise')
      .trim()
      .slice(0, 80) || 'Exercise';
  const bodyPart = guessBodyPart(name, data.body_part || data.bodyPart || data.part);
  const weight = clampWorkoutNumber(data.weight !== undefined ? data.weight : data.weight_kg, 0, 500);
  const reps = Math.round(clampWorkoutNumber(data.reps !== undefined ? data.reps : data.repetitions, 0, 500));
  return {
    name,
    bodyPart,
    weight,
    reps,
    updatedAt:
      typeof data.updatedAt === 'string' && data.updatedAt ? data.updatedAt.slice(0, 40) : new Date().toISOString(),
  };
}

function normalizeMaxesStore(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  Object.keys(raw).forEach((key) => {
    const entry = normalizeMaxEntry(raw[key]);
    if (!entry.weight && !entry.reps) return;
    out[String(entry.name).toLowerCase()] = entry;
  });
  return out;
}

function parseLooseNumber(value) {
  const num = parseFloat(String(value === undefined || value === null ? '' : value).replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

function parseMaxLine(rawLine) {
  const line = String(rawLine || '')
    .trim()
    .replace(/^[-*•]\s*/, '')
    .replace(/^\d+[.)]\s+/, '');
  if (!line) return null;

  // CSV: "Bench Press, 60, 8" (optionally with a body part column).
  const csvParts = line.split(',').map((part) => part.trim());
  if (csvParts.length >= 3) {
    const last = parseLooseNumber(csvParts[csvParts.length - 1]);
    const prev = parseLooseNumber(csvParts[csvParts.length - 2]);
    if (last !== null && prev !== null && csvParts[0]) {
      return {
        name: csvParts[0],
        weight: clampWorkoutNumber(prev, 0, 500),
        reps: Math.round(clampWorkoutNumber(last, 0, 500)),
      };
    }
  }

  let nameText = line;
  let weight = null;
  let reps = null;
  const takeMatch = (regex, apply) => {
    const match = nameText.match(regex);
    if (!match) return;
    apply(match);
    nameText = nameText.replace(match[0], ' ');
  };

  takeMatch(/(\d+(?:[.,]\d+)?)\s*(?:kg|kgs|kilos?|kilograms?)\b/i, (match) => {
    if (weight === null) weight = parseLooseNumber(match[1]);
  });
  takeMatch(/(\d+)\s*(?:reps?|repetitions?)\b/i, (match) => {
    if (reps === null) reps = parseInt(match[1], 10);
  });
  if (weight === null) {
    takeMatch(/@\s*(\d+(?:[.,]\d+)?)/i, (match) => {
      weight = parseLooseNumber(match[1]);
    });
  }
  if (weight === null || reps === null) {
    const weightFirst = nameText.match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+)/i);
    if (weightFirst) {
      if (weight === null) weight = parseLooseNumber(weightFirst[1]);
      if (reps === null) reps = parseInt(weightFirst[2], 10);
      nameText = nameText.replace(weightFirst[0], ' ');
    } else {
      const repsFirst = nameText.match(/(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)/i);
      if (repsFirst) {
        if (reps === null) reps = parseInt(repsFirst[1], 10);
        if (weight === null) weight = parseLooseNumber(repsFirst[2]);
        nameText = nameText.replace(repsFirst[0], ' ');
      }
    }
  }
  if (weight === null || reps === null) {
    const numbers = [...nameText.matchAll(/\d+(?:[.,]\d+)?/g)].map((match) => match[0]);
    if (numbers.length) {
      if (weight === null && reps === null && numbers.length >= 2) {
        weight = parseLooseNumber(numbers[0]);
        reps = Math.round(parseLooseNumber(numbers[1]) || 0);
        nameText = nameText.replace(numbers[0], ' ').replace(numbers[1], ' ');
      } else if (weight === null) {
        weight = parseLooseNumber(numbers[0]);
        nameText = nameText.replace(numbers[0], ' ');
      } else if (reps === null) {
        reps = Math.round(parseLooseNumber(numbers[0]) || 0);
        nameText = nameText.replace(numbers[0], ' ');
      }
    }
  }

  const name = nameText
    .replace(/(^|\s)[x×](?=\s|$)/gi, ' ')
    .replace(/[:=–—,;@]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—]+|[\s\-–—]+$/g, '')
    .trim()
    .slice(0, 80);
  if (!name) return { error: line };
  const finalWeight = weight === null ? 0 : clampWorkoutNumber(weight, 0, 500);
  const finalReps = reps === null ? 0 : Math.round(clampWorkoutNumber(reps, 0, 500));
  if (!finalWeight && !finalReps) return { error: line };
  return { name, weight: finalWeight, reps: finalReps };
}

function parseMaxesText(text) {
  const lines = String(text || '')
    .split(/\r?\n|;/)
    .map((line) => line.trim())
    .filter(Boolean);
  const entries = [];
  const errors = [];
  lines.forEach((line) => {
    const parsed = parseMaxLine(line);
    if (!parsed) return;
    if (parsed.error) {
      errors.push(parsed.error);
      return;
    }
    entries.push(
      normalizeMaxEntry({
        name: parsed.name,
        bodyPart: guessBodyPart(parsed.name),
        weight: parsed.weight,
        reps: parsed.reps,
      })
    );
  });
  return { entries, errors };
}

function cardioIconFor(name) {
  const text = String(name || '').toLowerCase();
  if (/run|jog|treadmill/.test(text)) return 'mdiRun';
  if (/bike|cycl|spin/.test(text)) return 'mdiBike';
  if (/swim|pool/.test(text)) return 'mdiSwim';
  if (/walk|hik|stroll/.test(text)) return 'mdiWalk';
  if (/row|erg/.test(text)) return 'mdiRowing';
  if (/jump.?rope|skip/.test(text)) return 'mdiJumpRope';
  return APP_ICONS.cardio;
}

function cardioArt(name) {
  const iconName = cardioIconFor(name);
  const iconKey = iconName
    .replace(/^mdi/, '')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
  return (
    `<svg class="ex-art cardio-art" viewBox="0 0 120 96" data-icon="${iconKey}" aria-hidden="true">` +
    `<rect x="0" y="0" width="120" height="96" rx="14" fill="var(--card-2)"/>` +
    `<circle cx="60" cy="48" r="31" fill="var(--accent)" opacity="0.08"/>` +
    `<path d="${mdiPath(iconName)}" fill="var(--accent)" transform="translate(27 15) scale(2.75)"/>` +
    `</svg>`
  );
}

// Tamadu exercise drawings (CC BY-SA 4.0) with Material Design Icons as fallback.
function exerciseArt(part, name) {
  const key = BODY_PARTS.includes(part) ? part : 'chest';
  const image = exerciseImageFor(name);
  if (image) {
    return `<img class="ex-art exercise-photo" src="${escapeHtml(image)}" alt="" width="224" height="224" loading="lazy" decoding="async" data-part="${key}" aria-hidden="true">`;
  }
  const iconName = exerciseIconName(name, key);
  const iconKey = iconName
    .replace(/^mdi/, '')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
  return (
    `<svg class="ex-art" viewBox="0 0 120 96" data-part="${key}" data-icon="${iconKey}" aria-hidden="true">` +
    `<rect x="0" y="0" width="120" height="96" rx="14" fill="var(--card-2)"/>` +
    `<circle cx="60" cy="48" r="31" fill="var(--accent)" opacity="0.08"/>` +
    `<path d="${mdiPath(iconName)}" fill="var(--accent)" transform="translate(27 15) scale(2.75)"/>` +
    `</svg>`
  );
}
