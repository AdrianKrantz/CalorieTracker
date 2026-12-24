'use strict';

function dayNumber(date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function easterSunday(year) {
  // Anonymous Gregorian computus (Meeus/Jones/Butcher), valid for every Gregorian year.
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function isKingsDayWindow(date) {
  const year = date.getFullYear();
  const april27 = new Date(year, 3, 27);
  // King's Day is 27 April, or 26 April when the 27th is a Sunday. Koningsnacht is the evening before.
  const observed = april27.getDay() === 0 ? new Date(year, 3, 26) : april27;
  const diff = dayNumber(date) - dayNumber(observed);
  return diff === -1 || diff === 0;
}

function jalaliDiv(a, b) {
  return Math.trunc(a / b);
}

function jalaliMod(a, b) {
  return a - Math.trunc(a / b) * b;
}

const JALALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy) {
  // Jalali calendar break years (jalaali algorithm); valid for Solar Hijri years 1178-3177.
  const gy = jy + 621;
  let leapJ = -14;
  let jp = JALALI_BREAKS[0];
  let jump = 0;
  for (let i = 1; i < JALALI_BREAKS.length; i += 1) {
    const jm = JALALI_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + jalaliDiv(jump, 33) * 8 + jalaliDiv(jalaliMod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + jalaliDiv(n, 33) * 8 + jalaliDiv(jalaliMod(n, 33) + 3, 4);
  if (jalaliMod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = jalaliDiv(gy, 4) - jalaliDiv((jalaliDiv(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + jalaliDiv(jump + 4, 33) * 33;
  let leap = jalaliMod(jalaliMod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function gregorianToDay(gy, gm, gd) {
  let d =
    jalaliDiv((gy + jalaliDiv(gm - 8, 6) + 100100) * 1461, 4) +
    jalaliDiv(153 * jalaliMod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - jalaliDiv(jalaliDiv(gy + 100100 + jalaliDiv(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function dayToGregorian(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + jalaliDiv(jalaliDiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = jalaliDiv(jalaliMod(j, 1461), 4) * 5 + 308;
  const gd = jalaliDiv(jalaliMod(i, 153), 5) + 1;
  const gm = jalaliMod(jalaliDiv(i, 153), 12) + 1;
  const gy = jalaliDiv(j, 1461) - 100100 + jalaliDiv(8 - gm, 6);
  return { gy, gm, gd };
}

function jalaliToDay(jy, jm, jd) {
  const r = jalCal(jy);
  return gregorianToDay(r.gy, 3, r.march) + (jm - 1) * 31 - jalaliDiv(jm, 7) * (jm - 7) + jd - 1;
}

function dayToJalali(jdn) {
  const gy = dayToGregorian(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = gregorianToDay(gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) return { jy, jm: 1 + jalaliDiv(k, 31), jd: jalaliMod(k, 31) + 1 };
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + jalaliDiv(k, 30), jd: jalaliMod(k, 30) + 1 };
}

function jalaliOf(date) {
  return dayToJalali(gregorianToDay(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}

function nowruzDate(gy) {
  const g = dayToGregorian(jalaliToDay(gy - 621, 1, 1));
  return new Date(g.gy, g.gm - 1, g.gd);
}

function chaharshanbeSuriWindow(date) {
  // Last Wednesday before Nowruz, plus the Tuesday evening before it.
  const nowruz = nowruzDate(date.getFullYear());
  const lastWed = new Date(nowruz.getFullYear(), nowruz.getMonth(), nowruz.getDate());
  do {
    lastWed.setDate(lastWed.getDate() - 1);
  } while (lastWed.getDay() !== 3);
  const diff = dayNumber(date) - dayNumber(lastWed);
  return diff === -1 || diff === 0;
}

function keyOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function isValidDateKey(key) {
  if (typeof key !== 'string' || !DATE_KEY_RE.test(key)) return false;
  return keyOf(parseKey(key)) === key;
}

function todayKey() {
  return keyOf(new Date());
}

function shiftKey(key, delta) {
  const date = parseKey(key);
  date.setDate(date.getDate() + delta);
  return keyOf(date);
}

function dateLabel(key) {
  const today = todayKey();
  if (key === today) return 'Today';
  if (key === shiftKey(today, -1)) return 'Yesterday';
  if (key === shiftKey(today, 1)) return 'Tomorrow';
  return parseKey(key).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function dateSubLabel(key) {
  return parseKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function monthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
