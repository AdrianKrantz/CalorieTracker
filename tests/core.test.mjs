import test from 'node:test';
import assert from 'node:assert/strict';
import { launchBrowser, openApp, startServer, addMealViaTextDialog, waitToastHidden } from './helpers.mjs';

test('boot renders the app cleanly with camera + library inputs and no backup banner', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    assert.strictEqual((await page.textContent('.brand-name')).trim(), 'CalorieTracker');
    assert.strictEqual(await page.isVisible('#greeting'), true, 'princess greeting visible');
    assert.strictEqual(await page.isVisible('#seasonGarland'), false, 'no decor on a normal date');
    assert.strictEqual(await page.locator('#backupHint').count(), 0, 'no backup reminder banner');
    assert.strictEqual(await page.locator('#seasonBadge').count(), 0, 'no permanent season badge');

    const camera = await page.evaluate(() => {
      const c = document.getElementById('cameraInput');
      const p = document.getElementById('photoInput');
      return {
        cameraAccept: c.getAttribute('accept'),
        cameraCapture: c.getAttribute('capture'),
        photoAccept: p.getAttribute('accept'),
        photoCapture: p.getAttribute('capture'),
      };
    });
    assert.strictEqual(camera.cameraAccept, 'image/*');
    assert.strictEqual(camera.cameraCapture, 'environment');
    assert.strictEqual(camera.photoAccept, 'image/*');
    assert.strictEqual(camera.photoCapture, null);

    assert.deepStrictEqual(errors, []);
    await context.close();

    // 320px narrow layout still fits (no horizontal overflow) on a seasonal date
    const small = await openApp(browser, server.url, {
      date: [2026, 11, 24, 10, 30],
      viewport: { width: 320, height: 568 },
    });
    const overflow = await small.page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: window.innerWidth,
    }));
    assert.ok(overflow.doc <= overflow.win, `no overflow at 320px: ${overflow.doc} <= ${overflow.win}`);
    await small.page.click('#settingsBtn');
    await small.page.waitForSelector('#settingsDialog[open]');
    assert.deepStrictEqual(small.errors, []);
    await small.context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('manual meal logging flow: add, edit, month overview, delete', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });

    await addMealViaTextDialog(page, { name: 'French toast', calories: 350 });
    assert.strictEqual((await page.locator('.meal-title').first().innerText()).trim(), 'French toast');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '350 / 2000 kcal');

    await waitToastHidden(page);
    await page.click('.meal-edit >> nth=0');
    await page.waitForSelector('#editorDialog[open]');
    await page.fill('#fCal', '450');
    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '450 / 2000 kcal');
    assert.strictEqual((await page.textContent('#toast')).trim(), 'Meal updated');

    await waitToastHidden(page);
    await page.click('#monthBtn');
    await page.waitForSelector('#monthView:not([hidden])');
    assert.strictEqual((await page.textContent('#sumLogged')).trim(), '1');
    await page.click('#monthBack');
    await page.waitForSelector('#dayView:not([hidden])');

    await page.click('.meal-delete >> nth=0');
    await page.waitForSelector('#emptyState:not([hidden])');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '0 / 2000 kcal');

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('settings persist theme, targets and API key across reloads', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    await page.click('.theme-option:has-text("Dark Princess")');
    await page.fill('#sCal', '2100');
    await page.fill('#sApiKey', 'sk-test-key');
    await page.click('#settingsForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('settingsDialog').open);

    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess-dark');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '0 / 2100 kcal');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess-dark');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '0 / 2100 kcal');
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.strictEqual(await page.inputValue('#sApiKey'), 'sk-test-key');
    assert.strictEqual(await page.inputValue('#sCal'), '2100');
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
