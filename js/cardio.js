'use strict';

const CARDIO_FALLBACK_WEIGHT_KG = 65;

function cardioIntensityLevel(text) {
  const value = String(text || '').toLowerCase();
  if (/\b(hiit|interval|sprint|all[- ]?out|max|vigorous|intense|hard|fast|race|steep)\b/.test(value)) return 2;
  if (/\b(light|easy|slow|casual|recovery|gentle|stroll|leisurely)\b/.test(value)) return 0;
  if (/\b(moderate|medium|steady|normal|tempo|brisk|average)\b/.test(value)) return 1;
  return null;
}

function parseCardioSpeedKmh(text) {
  const value = String(text || '')
    .toLowerCase()
    .replace(/,/g, '.');
  const mph = value.match(/(\d+(?:\.\d+)?)\s*mph\b/);
  if (mph) return Number(mph[1]) * 1.60934;
  const kmh = value.match(/(\d+(?:\.\d+)?)\s*(?:km\s*\/\s*h|kph|kmh|km\s+per\s+hour)\b/);
  if (kmh) return Number(kmh[1]);
  const pace = value.match(/(\d{1,2})\s*[:']\s*(\d{2})\s*(?:\/\s*km|per\s*km)?/);
  if (pace) {
    const minutes = Number(pace[1]) + Number(pace[2]) / 60;
    if (minutes > 0) return 60 / minutes;
  }
  return null;
}

function pickCardioMet(table, level) {
  return table[level === null ? 1 : level];
}

function runningMet(speedKmh, level) {
  if (speedKmh) {
    if (speedKmh < 6.5) return 6;
    if (speedKmh < 8) return 7.5;
    if (speedKmh < 9.7) return 9.8;
    if (speedKmh < 11.3) return 11;
    if (speedKmh < 12.9) return 11.8;
    if (speedKmh < 14.5) return 12.8;
    if (speedKmh < 16.1) return 13.5;
    return 14.5;
  }
  return pickCardioMet([7.5, 9.8, 12.5], level);
}

function walkingMet(speedKmh, level) {
  if (speedKmh) {
    if (speedKmh < 4) return 2.5;
    if (speedKmh < 4.8) return 3;
    if (speedKmh < 5.6) return 3.8;
    if (speedKmh < 6.4) return 4.3;
    if (speedKmh < 7.2) return 5;
    return 6;
  }
  return pickCardioMet([2.8, 4.3, 5.8], level);
}

function cyclingMet(speedKmh, level) {
  if (speedKmh) {
    if (speedKmh < 16) return 4.5;
    if (speedKmh < 19) return 6.8;
    if (speedKmh < 22) return 8;
    if (speedKmh < 25) return 10;
    return 12;
  }
  return pickCardioMet([4.5, 7, 10], level);
}

function cardioMet(name, pace) {
  const text = `${name || ''} ${pace || ''}`.toLowerCase();
  const level = cardioIntensityLevel(text);
  const speed = parseCardioSpeedKmh(pace) || parseCardioSpeedKmh(name);
  if (/hiit|interval/.test(text)) return pickCardioMet([8, 10, 12], level);
  if (/run|jog|treadmill/.test(text)) return runningMet(speed, level);
  if (/walk|stroll/.test(text)) return walkingMet(speed, level);
  if (/bike|cycl|spin/.test(text)) return cyclingMet(speed, level);
  if (/swim|pool/.test(text)) return pickCardioMet([5.8, 7, 9.8], level);
  if (/row|erg/.test(text)) return pickCardioMet([4.8, 7, 8.5], level);
  if (/elliptical|cross.?trainer/.test(text)) return pickCardioMet([4.6, 5.8, 7.5], level);
  if (/jump.?rope|skip/.test(text)) return pickCardioMet([8.8, 11, 12.3], level);
  if (/stair|step/.test(text)) return pickCardioMet([4, 6, 8.8], level);
  if (/hik/.test(text)) return pickCardioMet([4.5, 6, 7.5], level);
  if (/box/.test(text)) return pickCardioMet([5.5, 7.8, 10], level);
  if (/dance|zumba|aerob/.test(text)) return pickCardioMet([4.5, 6.5, 8.5], level);
  return pickCardioMet([3.5, 5, 7], level);
}

function estimateCardioBurn({ name, minutes, pace, weightKg } = {}) {
  const rawMinutes = Number(minutes);
  const safeMinutes = Number.isFinite(rawMinutes) ? Math.min(600, Math.max(1, Math.round(rawMinutes))) : 0;
  const rawWeight = Number(weightKg);
  const kg = Number.isFinite(rawWeight) && rawWeight >= 20 && rawWeight <= 500 ? rawWeight : CARDIO_FALLBACK_WEIGHT_KG;
  const met = Math.round(cardioMet(name, pace) * 10) / 10;
  const kcal = safeMinutes > 0 ? Math.round(met * kg * (safeMinutes / 60)) : 0;
  return { met, kcal, weightKg: kg };
}
