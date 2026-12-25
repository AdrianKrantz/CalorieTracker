import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {
  ROOT,
  launchBrowser,
  openApp,
  startServer,
  addMealViaTextDialog,
  waitToastHidden,
  enterDayView,
} from './helpers.mjs';

const DATE = [2026, 8, 15, 10, 30];
const TODAY = '2026-09-15';

async function readMirrors(page) {
  return page.evaluate(async () => {
    const out = { idb: null, cache: null };
    try {
      out.idb = await new Promise((resolve) => {
        const req = indexedDB.open('calorietracker-mirror', 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv');
        };
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('kv', 'readonly');
          const get = tx.objectStore('kv').get('snapshot');
          get.onsuccess = () => {
            db.close();
            resolve(get.result || null);
          };
          get.onerror = () => {
            db.close();
            resolve(null);
          };
        };
        req.onerror = () => resolve(null);
      });
    } catch {
      /* ignore */
    }
    try {
      const cache = await caches.open('calorietracker-mirror');
      const res = await cache.match('__calorietracker_mirror__');
      if (res) out.cache = await res.json();
    } catch {
      /* ignore */
    }
    return out;
  });
}

const wipeLocal = (page) =>
  page.evaluate(() => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('calorietracker.')) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  });

const deleteIdb = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.deleteDatabase('calorietracker-mirror');
        req.onsuccess = req.onerror = req.onblocked = () => resolve();
      })
  );

const deleteMirrorCache = (page) =>
  page.evaluate(async () => {
    try {
      await caches.delete('calorietracker-mirror');
    } catch {
      /* ignore */
    }
  });

test('automatic mirror writes snapshots and restores them after localStorage is wiped', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: DATE });
    await addMealViaTextDialog(page, { name: 'Precious data', calories: 420 });
    await waitToastHidden(page);
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    await page.click('.theme-option:has-text("Dark Princess")');
    await page.fill('#sCal', '2100');
    await Promise.all([page.waitForEvent('load'), page.click('#settingsForm button[type="submit"]')]);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(450);

    const before = await page.evaluate(() => ({
      log: localStorage.getItem('calorietracker.log.v1'),
      settings: localStorage.getItem('calorietracker.settings.v1'),
      savedAt: localStorage.getItem('calorietracker.savedAt.v1'),
    }));
    const mirrors = await readMirrors(page);
    assert.ok(mirrors.idb && mirrors.idb.log[TODAY].length === 1, 'IDB snapshot has the meal');
    assert.deepStrictEqual(mirrors.cache.log, mirrors.idb.log, 'cache snapshot mirrors IDB');
    assert.strictEqual(mirrors.idb.savedAt, Number(before.savedAt), 'mirror savedAt matches localStorage');

    await wipeLocal(page);
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForSelector('.meal');
    assert.strictEqual((await page.locator('.meal-title').innerText()).trim(), 'Precious data');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '420 / 2100 kcal');
    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess-dark');
    await page.waitForFunction(() => /Backup restored/.test(document.getElementById('toast').textContent));
    const after = await page.evaluate(() => ({
      log: localStorage.getItem('calorietracker.log.v1'),
      settings: localStorage.getItem('calorietracker.settings.v1'),
      savedAt: localStorage.getItem('calorietracker.savedAt.v1'),
    }));
    assert.strictEqual(after.log, before.log);
    assert.strictEqual(after.settings, before.settings);
    assert.strictEqual(after.savedAt, before.savedAt);
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fallback copies: cache only, IDB only, newest wins, corrupt ignored', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: DATE });
    await addMealViaTextDialog(page, { name: 'Rescue meal', calories: 500 });
    await page.waitForTimeout(450);

    // Cache only
    await deleteIdb(page);
    await wipeLocal(page);
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForSelector('.meal');
    assert.strictEqual((await page.locator('.meal-title').innerText()).trim(), 'Rescue meal');
    await page.waitForTimeout(400);

    // IDB only
    await deleteMirrorCache(page);
    await wipeLocal(page);
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForSelector('.meal');
    assert.strictEqual((await page.locator('.meal-title').innerText()).trim(), 'Rescue meal');
    await page.waitForTimeout(400);

    // Newest snapshot wins: older snapshot in IDB, newer one stays in cache
    await page.evaluate(() => {
      return new Promise((resolve) => {
        const req = indexedDB.open('calorietracker-mirror', 1);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(
            {
              savedAt: 1000,
              log: {
                '2026-01-01': [
                  {
                    id: 'old',
                    name: 'Old snapshot',
                    calories: 1,
                    protein: 0,
                    carbs: 0,
                    fat: 0,
                    ingredients: [],
                    source: 'text',
                    createdAt: '2026-01-01T00:00:00.000Z',
                  },
                ],
              },
              settings: {},
            },
            'snapshot'
          );
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
      });
    });
    await wipeLocal(page);
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForSelector('.meal');
    assert.strictEqual((await page.locator('.meal-title').innerText()).trim(), 'Rescue meal', 'newest copy wins');

    // Newer local data is kept and mirrored again
    await page.evaluate(() => {
      const log = JSON.parse(localStorage.getItem('calorietracker.log.v1'));
      log['2026-09-15'].push({
        id: 'local-new',
        name: 'Local newer meal',
        calories: 111,
        protein: 1,
        carbs: 1,
        fat: 1,
        ingredients: [],
        source: 'text',
        createdAt: '2026-09-15T08:00:00.000Z',
      });
      localStorage.setItem('calorietracker.log.v1', JSON.stringify(log));
      localStorage.setItem('calorietracker.savedAt.v1', String(Date.now() + 5000));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForSelector('.meal');
    assert.strictEqual(await page.locator('.meal').count(), 2);
    assert.match(await page.locator('.meal-list').innerText(), /Local newer meal/);
    assert.strictEqual(
      await page.evaluate(() => document.getElementById('toast').hidden),
      true,
      'no restore toast when local is newer'
    );
    await page.waitForTimeout(450);
    const mirrors = await readMirrors(page);
    assert.strictEqual(mirrors.idb.log['2026-09-15'].length, 2, 'mirror rewritten from newer local data');

    // Corrupt mirror ignored, app still boots
    await page.evaluate(async () => {
      const cache = await caches.open('calorietracker-mirror');
      await cache.put('__calorietracker_mirror__', new Response('{broken json'));
    });
    await deleteIdb(page);
    await wipeLocal(page);
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    assert.strictEqual(await page.isVisible('#emptyState'), true);
    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess');
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('no backup banner; export and import round-trip without duplicating meals', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  const tmpFile = path.join(os.tmpdir(), `ct-export-${Date.now()}.json`);
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: DATE });
    await addMealViaTextDialog(page, { name: 'Logged meal', calories: 350 });
    assert.strictEqual(await page.locator('#backupHint').count(), 0, 'no reminder banner element');
    assert.ok(!/Save a backup copy/i.test(await page.textContent('body')), 'no reminder text');

    await waitToastHidden(page);
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportBtn')]);
    assert.strictEqual(download.suggestedFilename(), 'fitnesstracker-backup-2026-09-15.json');
    assert.strictEqual((await page.textContent('#toast')).trim(), 'Backup exported');
    assert.strictEqual(await page.evaluate(() => localStorage.getItem('calorietracker.lastExport.v1')), null);
    await download.saveAs(tmpFile);

    await page.setInputFiles('#importInput', tmpFile);
    await page.waitForFunction(() => /Backup imported/.test(document.getElementById('toast').textContent));
    assert.strictEqual(await page.locator('.meal').count(), 1, 'import merges by id without duplicates');
    // A partial import also updates the still-open Settings form instead of showing stale targets.
    await page.setInputFiles('#importInput', {
      name: 'partial.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({
          targets: { calories: 2222 },
          maxes: {
            'bench press': {
              name: 'Bench Press',
              bodyPart: 'chest',
              weight: 60,
              reps: 8,
              updatedAt: '2026-09-15T10:00:00.000Z',
            },
          },
        })
      ),
    });
    await page.waitForFunction(() => document.getElementById('sCal').value === '2222');
    assert.strictEqual(await page.inputValue('#sCal'), '2222');
    assert.ok(
      await page.evaluate(() => Boolean(JSON.parse(localStorage.getItem('calorietracker.maxes.v1'))['bench press']))
    );
    await page.click('#settingsCancel');
    await page.waitForFunction(() => !document.getElementById('settingsDialog').open);
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    fs.rmSync(tmpFile, { force: true });
    await browser.close();
    await server.close();
  }
});

test('requests persistent storage and registers the service worker with the mirror cache kept', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const cacheName = /const CACHE = '(calorietracker-v\d+)'/.exec(swSrc)[1];
    const { context, page, errors } = await openApp(browser, server.url, {
      date: DATE,
      addInitScript: () => {
        window.__persistCalls = 0;
        if (navigator.storage) {
          navigator.storage.persist = () => {
            window.__persistCalls += 1;
            return Promise.resolve(true);
          };
        }
      },
    });
    assert.ok((await page.evaluate(() => window.__persistCalls)) >= 1, 'navigator.storage.persist requested');
    const sw = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return { active: Boolean(reg.active), caches: (await caches.keys()).sort() };
    });
    assert.strictEqual(sw.active, true);
    assert.deepStrictEqual(sw.caches, [cacheName, 'calorietracker-mirror'].sort());
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
