'use strict';

const MEAL_GROUPS = ['breakfast', 'lunch', 'dinner', 'snack'];
const MEAL_GROUP_LABELS = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };

function isMealGroup(value) {
  return MEAL_GROUPS.includes(value);
}

function mealGroupForTime(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  if (hour >= 16 && hour < 22) return 'dinner';
  return 'snack';
}

function mealGroupOf(meal) {
  if (meal && isMealGroup(meal.group)) return meal.group;
  const created = meal && meal.createdAt ? new Date(meal.createdAt) : null;
  if (created && !Number.isNaN(created.getTime())) return mealGroupForTime(created);
  return 'snack';
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function greetingPeriod(hour) {
  if (hour < 5) return 'night';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function formatNumber(value, decimals) {
  const safe = Number.isFinite(value) ? value : 0;
  const rounded = decimals ? Math.round(safe * 10) / 10 : Math.round(safe);
  return String(rounded);
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
  );
}

function signedText(value) {
  const rounded = Math.round(value);
  if (rounded === 0) return '±0';
  return rounded > 0 ? `+${rounded.toLocaleString()}` : `−${Math.abs(rounded).toLocaleString()}`;
}

function safeNumber(value, max = LIMITS.macro) {
  const num =
    typeof value === 'number'
      ? value
      : parseFloat(String(value === undefined || value === null ? '' : value).replace(',', '.'));
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(max, Math.round(num * 10) / 10);
}

function positiveOr(value, fallback, max) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  const rounded = Math.round(num);
  return max ? Math.min(rounded, max) : rounded;
}
