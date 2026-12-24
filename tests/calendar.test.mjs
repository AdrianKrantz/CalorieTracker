import test from 'node:test';
import assert from 'node:assert/strict';
import { launchBrowser, openApp, startServer } from './helpers.mjs';

test('calendar: Easter, Solar Hijri conversion, Kings Day rule and season priority across years', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    const res = await page.evaluate(() => {
      const key = (dt) => {
        const s = seasonInfo(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12, 0, 0));
        return s ? s.key : 'none';
      };
      const keyOfYmd = (y, m0, d) => key(new Date(y, m0, d));
      const fromJdn = (jdn) => {
        const g = dayToGregorian(jdn);
        return new Date(g.gy, g.gm - 1, g.gd);
      };
      const jalDate = (jy, jm, jd) => fromJdn(jalaliToDay(jy, jm, jd));
      const failures = [];

      // --- Easter computus anchors (Gregorian Easter Sunday) ---
      const easterAnchors = {
        2026: [3, 5],
        2027: [2, 28],
        2028: [3, 16],
        2029: [3, 1],
        2030: [3, 21],
        2031: [3, 13],
        2032: [2, 28],
        2033: [3, 17],
        2034: [3, 9],
        2035: [2, 25],
      };
      for (const [year, [m, d]] of Object.entries(easterAnchors)) {
        const e = easterSunday(Number(year));
        if (e.getMonth() !== m || e.getDate() !== d) failures.push(`Easter ${year}: got ${e.toDateString()}`);
      }
      // Easter window in a year without Persian overlap (2026: Good Friday 3 Apr, Easter Monday 6 Apr)
      for (const [m0, d, want] of [
        [3, 2, 'sizdah-bedar'],
        [3, 3, 'easter'],
        [3, 5, 'easter'],
        [3, 6, 'easter'],
        [3, 7, 'lente'],
      ]) {
        const got = keyOfYmd(2026, m0, d);
        if (got !== want) failures.push(`2026-${m0 + 1}-${d}: expected ${want}, got ${got}`);
      }
      // 2027 Easter falls inside Nowruz -> Persian priority wins
      if (keyOfYmd(2027, 2, 28) !== 'nowruz')
        failures.push(`2027-03-28 should be nowruz, got ${keyOfYmd(2027, 2, 28)}`);

      // --- Kings Day rule (27 April, or 26 April if 27 April is a Sunday) ---
      const sundayYears = [];
      for (let y = 2026; y <= 2060; y += 1) if (new Date(y, 3, 27).getDay() === 0) sundayYears.push(y);
      if (sundayYears.length < 2) failures.push('expected years where 27 April is a Sunday');
      for (const y of sundayYears) {
        if (keyOfYmd(y, 3, 25) !== 'kings-day') failures.push(`${y}-04-25 should be kings-day (eve of observed 26th)`);
        if (keyOfYmd(y, 3, 26) !== 'kings-day') failures.push(`${y}-04-26 should be kings-day (observed)`);
        if (keyOfYmd(y, 3, 27) === 'kings-day') failures.push(`${y}-04-27 should not be kings-day (moved to 26th)`);
      }
      if (keyOfYmd(2026, 3, 26) !== 'kings-day' || keyOfYmd(2026, 3, 27) !== 'kings-day')
        failures.push('2026 Kings Day eve/day');
      if (keyOfYmd(2026, 3, 25) !== 'lente' || keyOfYmd(2026, 3, 28) !== 'lente')
        failures.push('2026 around Kings Day');

      // --- Solar Hijri conversion anchors + round trips 2025-2200 ---
      const nowruzAnchors = {
        2015: '2015-03-21',
        2016: '2016-03-20',
        2018: '2018-03-21',
        2020: '2020-03-20',
        2021: '2021-03-21',
        2023: '2023-03-21',
        2024: '2024-03-20',
        2025: '2025-03-21',
      };
      const fmt = (dt) =>
        `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      for (const [gy, expected] of Object.entries(nowruzAnchors)) {
        const got = fmt(nowruzDate(Number(gy)));
        if (got !== expected) failures.push(`Nowruz ${gy}: got ${got}, expected ${expected}`);
      }
      for (let gy = 2025; gy <= 2200; gy += 1) {
        const n = nowruzDate(gy);
        if (n.getMonth() !== 2 || ![19, 20, 21, 22].includes(n.getDate()))
          failures.push(`Nowruz ${gy} out of range: ${fmt(n)}`);
        const j = jalaliOf(n);
        if (!(j.jm === 1 && j.jd === 1)) failures.push(`Nowruz ${gy} jalaliOf ${JSON.stringify(j)}`);
        const len = dayNumber(nowruzDate(gy + 1)) - dayNumber(n);
        if (len !== 365 && len !== 366) failures.push(`Jalali year ${gy - 621} length ${len}`);
      }
      for (let jy = 1400; jy <= 1600; jy += 1) {
        for (const [jm, jd] of [
          [1, 1],
          [1, 31],
          [3, 15],
          [6, 31],
          [7, 1],
          [9, 30],
          [10, 1],
          [11, 10],
          [11, 29],
          [12, 5],
          [12, 29],
        ]) {
          const back = dayToJalali(jalaliToDay(jy, jm, jd));
          if (!(back.jy === jy && back.jm === jm && back.jd === jd))
            failures.push(`Jalali roundtrip ${jy}/${jm}/${jd} -> ${JSON.stringify(back)}`);
        }
      }

      // --- Persian festival windows for every year 2025-2200 ---
      let festivalChecks = 0;
      for (let jy = 1403; jy <= 1579; jy += 1) {
        const gy = jy + 621;
        const inRange = gy >= 2025 && gy <= 2200;
        const checks = [
          [1, 1, 'nowruz'],
          [1, 12, 'nowruz'],
          [1, 13, 'sizdah-bedar'],
          [7, 16, 'mehregan'],
          [9, 30, 'yalda'],
          [10, 1, 'yalda'],
          [11, 10, 'sadeh'],
          [11, 29, 'sepandarmazgan'],
          [12, 5, 'sepandarmazgan'],
        ];
        if (!inRange) continue;
        for (const [jm, jd, want] of checks) {
          festivalChecks += 1;
          const got = key(jalDate(jy, jm, jd));
          if (got !== want)
            failures.push(`${jy}/${jm}/${jd} (${fmt(jalDate(jy, jm, jd))}): expected ${want}, got ${got}`);
        }
        const nowruz = jalDate(jy, 1, 1);
        const lastWed = new Date(nowruz.getFullYear(), nowruz.getMonth(), nowruz.getDate());
        do {
          lastWed.setDate(lastWed.getDate() - 1);
        } while (lastWed.getDay() !== 3);
        const tue = new Date(lastWed.getFullYear(), lastWed.getMonth(), lastWed.getDate() - 1);
        festivalChecks += 3;
        if (key(tue) !== 'chaharshanbe-suri') failures.push(`${jy}: Chaharshanbe Tuesday ${fmt(tue)} got ${key(tue)}`);
        if (key(lastWed) !== 'chaharshanbe-suri')
          failures.push(`${jy}: Chaharshanbe Wednesday ${fmt(lastWed)} got ${key(lastWed)}`);
        const dayBefore = new Date(tue.getFullYear(), tue.getMonth(), tue.getDate() - 1);
        if (key(dayBefore) === 'chaharshanbe-suri')
          failures.push(`${jy}: day before Chaharshanbe window still matches`);
        const afterSizdah = new Date(nowruz.getFullYear(), nowruz.getMonth(), nowruz.getDate() + 13);
        if (['nowruz', 'sizdah-bedar'].includes(key(afterSizdah)))
          failures.push(`${jy}: day after Sizdah still Persian`);
      }

      // --- season windows and priorities ---
      const windowChecks = {
        dec1: keyOfYmd(2026, 11, 1),
        dec19: keyOfYmd(2026, 11, 19),
        dec26: keyOfYmd(2026, 11, 26),
        dec27: keyOfYmd(2026, 11, 27),
        dec31: keyOfYmd(2026, 11, 31),
        jan1: keyOfYmd(2027, 0, 1),
        jan15: keyOfYmd(2027, 0, 15),
        jan16: keyOfYmd(2027, 0, 16),
        mar19: keyOfYmd(2026, 2, 19),
        mar20: keyOfYmd(2026, 2, 20),
        may31: keyOfYmd(2026, 4, 31),
        jun1: keyOfYmd(2026, 5, 1),
        aug31: keyOfYmd(2026, 7, 31),
        sep1: keyOfYmd(2026, 8, 1),
        nov30: keyOfYmd(2026, 10, 30),
      };
      const expectedWindows = {
        dec1: 'christmas',
        dec19: 'christmas',
        dec26: 'christmas',
        dec27: 'none',
        dec31: 'none',
        jan1: 'new-year',
        jan15: 'new-year',
        jan16: 'none',
        mar19: 'none',
        mar20: 'lente',
        may31: 'lente',
        jun1: 'zomer',
        aug31: 'zomer',
        sep1: 'none',
        nov30: 'none',
      };
      for (const [k, want] of Object.entries(expectedWindows)) {
        if (windowChecks[k] !== want) failures.push(`window ${k}: expected ${want}, got ${windowChecks[k]}`);
      }
      // Yalda overrides Christmas and Christmas resumes afterwards
      const yaldaDates = [jalDate(1405, 9, 30), jalDate(1405, 10, 1)];
      if (key(yaldaDates[0]) !== 'yalda' || key(yaldaDates[1]) !== 'yalda')
        failures.push('Yalda should override Christmas');
      const afterYalda = new Date(yaldaDates[1].getFullYear(), yaldaDates[1].getMonth(), yaldaDates[1].getDate() + 1);
      if (key(afterYalda) !== 'christmas') failures.push(`day after Yalda should be christmas, got ${key(afterYalda)}`);
      // Spring resumes after Sizdah Bedar in 1404 (2025, no Easter collision)
      const springResume = jalDate(1404, 1, 14);
      if (key(springResume) !== 'lente')
        failures.push(`spring should resume after Sizdah 1404, got ${key(springResume)}`);

      return { failures: failures.slice(0, 20), failCount: failures.length, festivalChecks, sundayYears };
    });
    assert.strictEqual(res.failCount, 0, res.failures.join('\n'));
    assert.ok(res.festivalChecks >= 1900, `expected 1900+ festival checks, ran ${res.festivalChecks}`);
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
