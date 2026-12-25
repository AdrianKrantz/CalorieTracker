'use strict';

const BODY_PARTS = ['arms', 'legs', 'back', 'shoulders', 'chest'];
const BODY_PART_LABELS = {
  arms: 'Arms',
  legs: 'Legs',
  back: 'Back',
  shoulders: 'Shoulders',
  chest: 'Chest',
};

const EXERCISE_CATALOG = [
  { name: 'Bicep Curl', bodyPart: 'arms' },
  { name: 'Hammer Curl', bodyPart: 'arms' },
  { name: 'Tricep Dip', bodyPart: 'arms' },
  { name: 'Tricep Extension', bodyPart: 'arms' },
  { name: 'Wrist Curl', bodyPart: 'arms' },
  { name: 'Squat', bodyPart: 'legs' },
  { name: 'Romanian Deadlift', bodyPart: 'legs' },
  { name: 'Lunges', bodyPart: 'legs' },
  { name: 'Leg Press', bodyPart: 'legs' },
  { name: 'Calf Raise', bodyPart: 'legs' },
  { name: 'Hip Thrust', bodyPart: 'legs' },
  { name: 'Lat Pulldown', bodyPart: 'back' },
  { name: 'Seated Row', bodyPart: 'back' },
  { name: 'Pull-Up', bodyPart: 'back' },
  { name: 'Back Extension', bodyPart: 'back' },
  { name: 'Face Pull', bodyPart: 'back' },
  { name: 'Overhead Press', bodyPart: 'shoulders' },
  { name: 'Lateral Raise', bodyPart: 'shoulders' },
  { name: 'Front Raise', bodyPart: 'shoulders' },
  { name: 'Rear Delt Fly', bodyPart: 'shoulders' },
  { name: 'Shrug', bodyPart: 'shoulders' },
  { name: 'Bench Press', bodyPart: 'chest' },
  { name: 'Push-Up', bodyPart: 'chest' },
  { name: 'Incline Dumbbell Press', bodyPart: 'chest' },
  { name: 'Chest Fly', bodyPart: 'chest' },
  { name: 'Cable Crossover', bodyPart: 'chest' },
];

const BODY_PART_KEYWORDS = {
  arms: ['curl', 'tricep', 'bicep', 'wrist', 'forearm', 'arm'],
  legs: ['squat', 'deadlift', 'lunge', 'leg', 'calf', 'hip thrust', 'glute', 'hamstring', 'quad'],
  back: ['row', 'pulldown', 'pull-up', 'pullup', 'back', 'lat', 'face pull', 'shrug'],
  shoulders: ['shoulder', 'overhead', 'lateral', 'front raise', 'rear delt', 'press'],
  chest: ['bench', 'push-up', 'pushup', 'chest', 'fly', 'crossover', 'pec'],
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
  if (/leg|glute|quad|ham|cal[fv]/.test(text)) return 'legs';
  if (/back|lat|trap|rear/.test(text)) return 'back';
  if (/shoulder|delt/.test(text)) return 'shoulders';
  if (/chest|pec|bench/.test(text)) return 'chest';
  return '';
}

function guessBodyPart(name, rawPart) {
  const direct = normalizeBodyPart(rawPart);
  if (direct) return direct;
  const text = String(name || '').toLowerCase();
  for (const part of BODY_PARTS) {
    if (BODY_PART_KEYWORDS[part].some((word) => text.includes(word))) return part;
  }
  return 'chest';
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
  return {
    id: typeof data.id === 'string' && data.id ? data.id.slice(0, 100) : workoutId(),
    name,
    bodyPart,
    sets: normalizeSets(data.sets || data.sets_reps || data.set_details),
    createdAt: typeof data.createdAt === 'string' ? data.createdAt.slice(0, 40) : new Date().toISOString(),
  };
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

function normalizeWorkoutsStore(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  Object.keys(raw).forEach((dateKey) => {
    if (!isValidDateKey(dateKey)) return;
    const list = Array.isArray(raw[dateKey]) ? raw[dateKey] : [];
    const cleaned = list
      .slice(0, 30)
      .filter((item) => item && typeof item === 'object')
      .map((item) => normalizeExercise(item));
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
    if (value > 0) out[dateKey] = Math.round(value * 10) / 10;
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

// Original, copyright-free inline artwork drawn for this app. Sex selects the silhouette.
function exerciseArt(part, sex) {
  const key = BODY_PARTS.includes(part) ? part : 'chest';
  const isMan = sex === 'man';
  const shoulderY = 31;
  const shoulderSpan = isMan ? 15 : 12;
  const torsoPath = isMan
    ? 'M45 29 Q60 25 75 29 L73 53 Q60 58 47 53 Z'
    : 'M49 29 Q60 26 71 29 L70 48 Q72 57 60 58 Q48 57 50 48 Z';
  const armWidth = isMan ? 10 : 8;
  const legWidth = isMan ? 11 : 9;
  const muted = 'var(--muted-2)';
  const accent = 'var(--accent)';
  const armColor = key === 'arms' ? accent : muted;
  const shoulderColor = key === 'shoulders' ? accent : muted;
  const chestColor = key === 'chest' ? accent : muted;
  const torsoColor = key === 'back' ? accent : muted;
  const legColor = key === 'legs' ? accent : muted;
  const armOpacity = key === 'arms' ? 0.95 : 0.35;
  const torsoOpacity = key === 'back' ? 0.85 : 0.3;
  const chestOpacity = key === 'chest' ? 0.85 : 0.32;
  const shoulderOpacity = key === 'shoulders' ? 0.95 : 0.35;
  const legOpacity = key === 'legs' ? 0.95 : 0.35;
  return (
    `<svg class="ex-art" viewBox="0 0 120 96" data-sex="${isMan ? 'man' : 'woman'}" data-part="${key}" aria-hidden="true">` +
    `<rect x="0" y="0" width="120" height="96" rx="14" fill="var(--card-2)"/>` +
    `<circle cx="86" cy="22" r="22" fill="var(--accent)" opacity="0.08"/>` +
    `<circle cx="60" cy="17" r="8.5" fill="var(--muted-2)" opacity="0.55"/>` +
    (isMan
      ? `<path d="M51 15 Q60 8 69 15 L68 20 Q60 15 52 20 Z" fill="var(--muted-2)" opacity="0.5"/>`
      : `<path d="M51 18 Q52 8 60 8 Q68 8 69 18 L66 14 Q60 10 54 14 Z" fill="var(--muted-2)" opacity="0.5"/>` +
        `<path d="M68 16 Q78 20 76 32" fill="none" stroke="var(--muted-2)" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`) +
    `<path d="${torsoPath}" fill="${torsoColor}" opacity="${torsoOpacity}"/>` +
    `<ellipse cx="60" cy="36" rx="11" ry="7" fill="${chestColor}" opacity="${chestOpacity}"/>` +
    `<circle cx="${60 - shoulderSpan}" cy="${shoulderY}" r="${isMan ? 7.5 : 6.2}" fill="${shoulderColor}" opacity="${shoulderOpacity}"/>` +
    `<circle cx="${60 + shoulderSpan}" cy="${shoulderY}" r="${isMan ? 7.5 : 6.2}" fill="${shoulderColor}" opacity="${shoulderOpacity}"/>` +
    `<path d="M${60 - shoulderSpan} ${shoulderY + 6} Q${isMan ? 36 : 39} 46 ${isMan ? 34 : 37} 62" fill="none" stroke="${armColor}" stroke-width="${armWidth}" stroke-linecap="round" opacity="${armOpacity}"/>` +
    `<path d="M${60 + shoulderSpan} ${shoulderY + 6} Q${isMan ? 84 : 81} 46 ${isMan ? 86 : 83} 62" fill="none" stroke="${armColor}" stroke-width="${armWidth}" stroke-linecap="round" opacity="${armOpacity}"/>` +
    `<path d="M52 56 Q${isMan ? 48 : 50} 68 ${isMan ? 49 : 51} 84" fill="none" stroke="${legColor}" stroke-width="${legWidth}" stroke-linecap="round" opacity="${legOpacity}"/>` +
    `<path d="M68 56 Q${isMan ? 72 : 70} 68 ${isMan ? 71 : 69} 84" fill="none" stroke="${legColor}" stroke-width="${legWidth}" stroke-linecap="round" opacity="${legOpacity}"/>` +
    `<g transform="translate(92 66)" opacity="0.75">` +
    `<rect x="0" y="4" width="18" height="4" rx="2" fill="var(--accent)"/>` +
    `<rect x="-2" y="1" width="4" height="10" rx="1.5" fill="var(--accent)"/>` +
    `<rect x="16" y="1" width="4" height="10" rx="1.5" fill="var(--accent)"/>` +
    `</g>` +
    `</svg>`
  );
}
