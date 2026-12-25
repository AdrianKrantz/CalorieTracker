import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  launchBrowser,
  openApp,
  startServer,
  readToastAfterMeal,
  dutchHits,
  checkMotifGeometry,
  waitToastHidden,
  enterDayView,
} from './helpers.mjs';

const EXPECTED_KEYS = [
  'chaharshanbe-suri',
  'christmas',
  'easter',
  'kings-day',
  'lente',
  'mehregan',
  'new-year',
  'nowruz',
  'sadeh',
  'sepandarmazgan',
  'sizdah-bedar',
  'yalda',
  'zomer',
];

function checkGreeting(greeting, set, openers, year) {
  const allOpeners = Object.values(openers)
    .flat()
    .sort((a, b) => b.length - a.length);
  const opener = allOpeners.find((o) => greeting.startsWith(o + ' '));
  assert.ok(opener, `greeting must start with a time-of-day opener: "${greeting}"`);
  const rest = greeting.slice(opener.length + 1);
  const emoji = rest.trim().split(' ').pop();
  const term = rest.slice(0, rest.length - emoji.length).trim();
  const expectedTerms = set.terms.map((t) => t.replace('{year}', String(year)));
  assert.ok(expectedTerms.includes(term), `unexpected greeting term "${term}"`);
  assert.ok(set.emojis.includes(emoji), `unexpected greeting emoji "${emoji}"`);
  assert.ok(!/\{year\}/.test(greeting), 'year placeholder must be resolved');
}

test('every seasonal theme renders correctly: decor, greeting, praise, no Dutch', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const sample = await openApp(browser, server.url, { date: [2025, 0, 1, 12, 0] });
    const sampleDates = await sample.page.evaluate(() => {
      const found = {};
      for (let i = 0; i < 800; i += 1) {
        const d = new Date(2025, 0, 1 + i, 12, 0, 0);
        const s = seasonInfo(d);
        if (s && !found[s.key]) found[s.key] = [d.getFullYear(), d.getMonth(), d.getDate()];
      }
      return found;
    });
    assert.deepStrictEqual(Object.keys(sampleDates).sort(), EXPECTED_KEYS);
    await sample.context.close();

    for (const key of EXPECTED_KEYS) {
      const [y, m0, d] = sampleDates[key];
      const { context, page, errors } = await openApp(browser, server.url, { date: [y, m0, d, 10, 30] });
      const info = await page.evaluate(
        (seasonKey) => ({
          season: seasonInfo(new Date()),
          openers: GREETING_OPENERS,
          greetingSet: SEASON_GREETINGS[seasonKey],
          praiseList: SEASON_PRAISE[seasonKey],
          bulbPalette: SEASON_BULB_COLORS[seasonKey],
          motifPalette: SEASON_MOTIF_COLORS[seasonKey],
          renderedGreeting: document.getElementById('greeting').textContent,
          greetingSamples: Array.from({ length: 150 }, () => pickGreeting()),
          praiseSamples: Array.from({ length: 150 }, () => praiseMessage()),
          garlandHidden: document.getElementById('seasonGarland').hidden,
          backdropHidden: document.getElementById('seasonBackdrop').hidden,
          bulbs: Array.from(document.querySelectorAll('.season-bulb')).map((b) =>
            b.style.getPropertyValue('--bulb').trim()
          ),
          motifs: Array.from(document.querySelectorAll('.season-motif')).map((m) => ({
            stroke: m.getAttribute('stroke'),
            size: parseFloat(m.style.width),
            cx: parseFloat(m.style.left),
            cy: parseFloat(m.style.top),
          })),
        }),
        key
      );

      assert.ok(
        info.season && info.season.key === key,
        `${key}: expected season, got ${info.season && info.season.key}`
      );
      assert.strictEqual(info.season.year, y, `${key}: season year`);
      assert.strictEqual(info.garlandHidden, false, `${key}: garland visible`);
      assert.strictEqual(info.backdropHidden, false, `${key}: backdrop visible`);

      checkGreeting(info.renderedGreeting.trim(), info.greetingSet, info.openers, y);
      for (const g of info.greetingSamples) {
        checkGreeting(g, info.greetingSet, info.openers, y);
        if (key !== 'kings-day') assert.deepStrictEqual(dutchHits(g), [], `${key}: Dutch in greeting "${g}"`);
      }
      if (key === 'new-year') {
        assert.ok(
          info.greetingSamples.some((g) => g.includes(String(y))),
          'New Year greeting should fill {year} with the current year'
        );
      }
      const resolvedPraise = info.praiseList.map((m) => m.replace('{year}', String(y)));
      for (const p of info.praiseSamples) {
        assert.ok(resolvedPraise.includes(p), `${key}: praise not from season list: "${p}"`);
        if (key !== 'kings-day') assert.deepStrictEqual(dutchHits(p), [], `${key}: Dutch in praise "${p}"`);
      }

      // bulbs
      assert.strictEqual(info.bulbs.length, 13, `${key}: 13 bulbs`);
      assert.ok(
        info.bulbs.every((c) => info.bulbPalette.includes(c)),
        `${key}: bulbs use palette`
      );
      for (let i = 1; i < info.bulbs.length; i += 1) {
        if (key === 'christmas') {
          const isRed = (c) => ['#ef4444', '#dc2626', '#f87171'].includes(c);
          assert.notStrictEqual(
            isRed(info.bulbs[i]),
            isRed(info.bulbs[i - 1]),
            'christmas bulbs strictly alternate red/green'
          );
        } else {
          assert.notStrictEqual(info.bulbs[i], info.bulbs[i - 1], `${key}: no repeated adjacent bulb colour`);
        }
      }

      // motifs
      assert.strictEqual(info.motifs.length, 7, `${key}: 7 motifs`);
      assert.ok(
        info.motifs.every((m) => info.motifPalette.includes(m.stroke)),
        `${key}: motifs use palette`
      );
      assert.deepStrictEqual(checkMotifGeometry(info.motifs, 390, 844), [], `${key}: motif geometry`);

      // real meal log uses the seasonal praise
      const toast = await readToastAfterMeal(page, `${key} meal`);
      assert.ok(resolvedPraise.includes(toast), `${key}: real toast "${toast}" not in praise list`);
      if (key !== 'kings-day') assert.deepStrictEqual(dutchHits(toast), [], `${key}: Dutch in real toast`);

      assert.deepStrictEqual(errors, [], `${key}: no console errors`);
      await context.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }
});

test("King's Day forces orange theme, greeting and praise for every theme and locks the picker", async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    for (const savedTheme of ['princess', 'princess-dark', 'black-red']) {
      const { context, page, errors } = await openApp(browser, server.url, {
        date: [2026, 3, 27, 10, 30],
        theme: savedTheme,
      });
      assert.strictEqual(
        await page.evaluate(() => document.documentElement.dataset.theme),
        'orange',
        `${savedTheme} -> orange`
      );
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert.strictEqual(bg, 'rgb(255, 248, 241)', 'orange background applied');

      const greeting = await page.evaluate(() => ({
        text: document.getElementById('greeting').textContent,
        hidden: document.getElementById('greeting').hidden,
        openers: GREETING_OPENERS,
        set: SEASON_GREETINGS['kings-day'],
      }));
      assert.strictEqual(greeting.hidden, false, `${savedTheme}: greeting forced visible`);
      checkGreeting(greeting.text.trim(), greeting.set, greeting.openers, 2026);

      const toast = await readToastAfterMeal(page, 'Kings day meal');
      assert.ok(
        await page.evaluate((t) => SEASON_PRAISE['kings-day'].includes(t), toast),
        `forced orange praise toast: ${toast}`
      );
      assert.ok(dutchHits(toast).length > 0 || dutchHits(greeting.text).length > 0, "King's Day shows Dutch wording");

      await waitToastHidden(page);
      await page.click('#settingsBtn');
      await page.waitForSelector('#settingsDialog[open]');
      const lock = await page.evaluate(() => ({
        disabled: Array.from(document.querySelectorAll('input[name="theme"]')).map((r) => r.disabled),
        hintHidden: document.getElementById('themeLockHint').hidden,
        hintText: document.getElementById('themeLockHint').textContent,
      }));
      assert.deepStrictEqual(lock.disabled, [true, true, true], 'all theme radios disabled');
      assert.strictEqual(lock.hintHidden, false, 'lock hint visible');
      assert.match(lock.hintText, /King's Day/);

      // Even forcing a radio change programmatically must not leave orange.
      await page.evaluate(() => {
        const r = document.querySelector('input[name="theme"][value="princess-dark"]');
        r.disabled = false;
        r.checked = true;
        r.dispatchEvent(new Event('change', { bubbles: true }));
      });
      assert.strictEqual(
        await page.evaluate(() => document.documentElement.dataset.theme),
        'orange',
        'theme change ignored'
      );
      await page.click('#settingsForm button[type="submit"]');
      await page.waitForFunction(() => !document.getElementById('settingsDialog').open);
      assert.strictEqual(
        await page.evaluate(() => document.documentElement.dataset.theme),
        'orange',
        'still orange after saving'
      );
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.settings.v1')).theme);
      assert.strictEqual(saved, savedTheme, 'saved theme preserved for the next day');
      assert.deepStrictEqual(errors, []);
      await context.close();
    }

    // The day after King's Day, the saved theme and normal greeting rules return.
    const nextDay = await openApp(browser, server.url, { date: [2026, 3, 28, 10, 30], theme: 'black-red' });
    assert.strictEqual(await nextDay.page.evaluate(() => document.documentElement.dataset.theme), 'black-red');
    assert.strictEqual(await nextDay.page.isVisible('#greeting'), false, "Demon hides greeting after King's Day");
    assert.strictEqual(await nextDay.page.evaluate(() => seasonInfo(new Date()).key), 'lente');
    await nextDay.context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test("Demon theme shows decor only and plain toast outside King's Day", async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    for (const [date, expectedKey] of [
      [[2026, 3, 5, 10, 30], 'easter'],
      [[2026, 2, 21, 10, 30], 'nowruz'],
      [[2026, 11, 21, 10, 30], 'yalda'],
    ]) {
      const { context, page, errors } = await openApp(browser, server.url, { date, theme: 'black-red' });
      assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'black-red');
      assert.strictEqual(await page.evaluate(() => seasonInfo(new Date()).key), expectedKey);
      assert.strictEqual(await page.isVisible('#greeting'), false, `${expectedKey}: Demon hides greeting`);
      assert.strictEqual(await page.isVisible('#seasonGarland'), true, `${expectedKey}: Demon still shows decor`);
      const toast = await readToastAfterMeal(page, 'Demon meal');
      assert.strictEqual(toast, 'Meal saved');
      assert.deepStrictEqual(errors, []);
      await context.close();
    }
  } finally {
    await browser.close();
    await server.close();
  }
});

test("seasonal themes can be turned off, including forced King's Day orange", async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 3, 27, 10, 30],
    });
    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'orange');
    assert.strictEqual(await page.evaluate(() => seasonInfo(new Date()).key), 'kings-day');
    assert.strictEqual(await page.isVisible('#seasonGarland'), true);

    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.strictEqual(await page.isChecked('#sSeasonalThemes'), true);
    await page.uncheck('#sSeasonalThemes');
    await page.click('#settingsForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('settingsDialog').open);

    assert.strictEqual(await page.evaluate(() => seasonInfo(new Date())), null, 'no seasonal theme applies');
    assert.strictEqual(await page.isVisible('#seasonGarland'), false, 'seasonal garland removed');
    assert.strictEqual(await page.isVisible('#seasonBackdrop'), false, 'seasonal backdrop removed');
    assert.strictEqual(
      await page.evaluate(() => document.documentElement.dataset.theme),
      'princess',
      "King's Day orange is disabled together with seasonal themes"
    );
    assert.strictEqual(await page.isVisible('#greeting'), true, 'normal greeting remains');
    assert.strictEqual(
      await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.settings.v1')).showSeasonalThemes),
      false
    );
    const unlocked = await page.evaluate(() => ({
      disabled: Array.from(document.querySelectorAll('input[name="theme"]')).map((r) => r.disabled),
      hintHidden: document.getElementById('themeLockHint').hidden,
    }));
    assert.deepStrictEqual(unlocked.disabled, [false, false, false], 'theme picker unlocks');
    assert.strictEqual(unlocked.hintHidden, true, "King's Day lock hint hidden");

    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForTimeout(250);
    assert.strictEqual(await page.evaluate(() => seasonInfo(new Date())), null);
    assert.strictEqual(await page.isVisible('#seasonGarland'), false);
    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess');
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.strictEqual(await page.isChecked('#sSeasonalThemes'), false);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('reduced motion disables the twinkle and service worker caches the current build', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const cacheName = /const CACHE = '(calorietracker-v\d+)'/.exec(swSrc)[1];

    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 11, 24, 10, 30],
      reducedMotion: 'reduce',
    });
    const anim = await page.evaluate(() => {
      const bulb = document.querySelector('.season-bulb');
      return getComputedStyle(bulb).animationName;
    });
    assert.strictEqual(anim, 'none', 'twinkle disabled under prefers-reduced-motion');

    const sw = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return { active: Boolean(reg.active), caches: (await caches.keys()).sort() };
    });
    assert.strictEqual(sw.active, true, 'service worker active');
    assert.deepStrictEqual(sw.caches, [cacheName, 'calorietracker-mirror'].sort(), 'expected caches');
    const imageCount = await page.waitForFunction(
      async (expectedName) => {
        const cache = await caches.open(expectedName);
        const keys = await cache.keys();
        const count = keys.filter((request) => request.url.includes('/images/exercises/')).length;
        return count === 367 ? count : false;
      },
      cacheName,
      { timeout: 20000 }
    );
    assert.strictEqual(await imageCount.jsonValue(), 367, 'all exercise drawings are cached for offline use');
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
