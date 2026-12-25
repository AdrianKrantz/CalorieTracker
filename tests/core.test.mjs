import test from 'node:test';
import assert from 'node:assert/strict';
import {
  launchBrowser,
  openApp,
  startServer,
  addMealViaTextDialog,
  waitToastHidden,
  enterDayView,
} from './helpers.mjs';

test('boot renders the app cleanly with camera + library inputs and no backup banner', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    // App light theme must stay light even when the phone system is in dark mode.
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      colorScheme: 'dark',
    });
    const bootTheme = await page.evaluate(() => ({
      scheme: getComputedStyle(document.documentElement).colorScheme,
      metaScheme: document.querySelector('meta[name="color-scheme"]').getAttribute('content'),
      inlineScheme: document.documentElement.style.colorScheme,
      themeColor: document.querySelector('meta[name="theme-color"]').getAttribute('content'),
    }));
    assert.strictEqual(bootTheme.scheme, 'light');
    assert.strictEqual(bootTheme.metaScheme, 'light');
    assert.strictEqual(bootTheme.inlineScheme, 'light');
    assert.strictEqual(bootTheme.themeColor, '#ffeef6');
    assert.strictEqual((await page.textContent('.brand-name')).trim(), 'FitnessTracker');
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
    assert.strictEqual(
      await page.evaluate(() => window.apiEndpoint('https://api.deepseek.com/v1')),
      'https://api.deepseek.com/v1/chat/completions'
    );
    assert.strictEqual(
      await page.evaluate(() => window.apiEndpoint('https://api.deepseek.com/v1/chat/completions/')),
      'https://api.deepseek.com/v1/chat/completions'
    );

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

test('home screen lets you choose calories or workout and the logo returns home', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      startView: 'home',
    });
    assert.strictEqual(await page.isVisible('#homeView'), true);
    assert.strictEqual(await page.isVisible('#dayView'), false);
    assert.strictEqual(await page.isVisible('#fitnessView'), false);
    assert.strictEqual((await page.textContent('.brand-name')).trim(), 'FitnessTracker');
    assert.strictEqual(await page.isVisible('#homeCalorieBtn'), true);
    assert.strictEqual(await page.isVisible('#homeFitnessBtn'), true);
    assert.strictEqual(await page.locator('input[name="profileSex"]').count(), 0, 'profile sex option removed');

    await page.click('#homeCalorieBtn');
    await page.waitForSelector('#dayView:not([hidden])');
    assert.strictEqual(await page.isVisible('#homeView'), false);
    assert.strictEqual(await page.isVisible('#fitnessBtn'), true);

    await page.click('#homeBtn');
    await page.waitForSelector('#homeView:not([hidden])');
    assert.strictEqual(await page.isVisible('#dayView'), false);

    await page.click('#homeFitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.isVisible('#homeView'), false);

    await page.click('#homeBtn');
    await page.waitForSelector('#homeView:not([hidden])');
    assert.deepStrictEqual(errors, []);
    await context.close();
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

test('favourites log again, meal groups and undo delete keep the day tidy', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    assert.strictEqual(await page.isVisible('#favouritesSection'), false, 'favourites hidden with no history');

    await addMealViaTextDialog(page, { name: 'Greek yogurt', calories: 200 });
    assert.strictEqual((await page.textContent('.meal-group-head h3')).trim(), 'Breakfast');
    assert.strictEqual(await page.isVisible('#favouritesSection'), true);
    assert.match(await page.locator('.favourite-chip').first().innerText(), /Greek yogurt/);

    await page.click('.favourite-chip >> nth=0');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 2);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '400 / 2000 kcal');
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Logged again');
    assert.strictEqual((await page.textContent('#toastAction')).trim(), 'Undo');
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 1);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '200 / 2000 kcal');
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Undone');

    await addMealViaTextDialog(page, { name: 'Chicken wrap', calories: 300, group: 'Lunch' });
    await page.waitForFunction(() => document.querySelectorAll('.meal-group-head').length === 2);
    const heads = await page.locator('.meal-group-head h3').allTextContents();
    assert.deepStrictEqual(
      heads.map((text) => text.trim()),
      ['Breakfast', 'Lunch']
    );
    assert.match(await page.locator('.meal-group-head').nth(1).innerText(), /300 kcal/);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '500 / 2000 kcal');

    await page.click('.meal-delete >> nth=0');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 1);
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Meal deleted');
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 2);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '500 / 2000 kcal');
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Meal restored');

    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.strictEqual(await page.isChecked('#sFavourites'), true);
    await page.uncheck('#sFavourites');
    await page.click('#settingsForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('settingsDialog').open);
    assert.strictEqual(await page.isVisible('#favouritesSection'), false, 'favourites can be turned off');
    assert.strictEqual(
      await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.settings.v1')).showFavourites),
      false
    );
    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForSelector('.meal');
    assert.strictEqual(await page.isVisible('#favouritesSection'), false, 'favourites stay hidden after reload');
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.strictEqual(await page.isChecked('#sFavourites'), false);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('hitting the protein target launches confetti once', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const settings = {
      apiKey: '',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      theme: 'princess',
      targets: { calories: 2000, protein: 50, carbs: 250, fat: 70 },
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.settings.v1': settings },
    });

    await addMealViaTextDialog(page, { name: 'Eggs', calories: 150, protein: 20 });
    assert.strictEqual(await page.locator('#confetti.active').count(), 0, 'no confetti before the target');
    await waitToastHidden(page);

    await addMealViaTextDialog(page, { name: 'Chicken bowl', calories: 400, protein: 35 });
    await page.waitForSelector('#confetti.active');
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Protein goal hit! 🎉');
    await waitToastHidden(page);
    await page.waitForFunction(() => !document.getElementById('confetti').classList.contains('active'));

    await addMealViaTextDialog(page, { name: 'Extra snack', calories: 100, protein: 10 });
    assert.strictEqual(await page.locator('#confetti.active').count(), 0, 'no confetti after the target is passed');
    assert.notStrictEqual((await page.textContent('#toastText')).trim(), 'Protein goal hit! 🎉');

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('editing a meal can ask AI to re-analyze from new details', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    let capture = null;
    const settings = {
      apiKey: 'sk-test',
      baseUrl: `${server.url}mock`,
      model: 'deepseek-chat',
      theme: 'princess',
      targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
    };
    const seededLog = {
      '2026-09-15': [
        {
          id: 'meal-1',
          name: 'Chicken salad',
          calories: 300,
          protein: 20,
          carbs: 10,
          fat: 10,
          ingredients: ['chicken', 'lettuce'],
          group: 'lunch',
          source: 'text',
          createdAt: '2026-09-15T08:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.settings.v1': settings, 'calorietracker.log.v1': seededLog },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          capture = route.request().postDataJSON();
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      meal_name: 'Chicken salad with feta',
                      estimated_calories: 520,
                      protein_g: 42,
                      carbs_g: 30,
                      fat_g: 28,
                      ingredients: ['chicken', 'lettuce', 'feta'],
                    }),
                  },
                },
              ],
            }),
          });
        });
      },
    });

    await page.waitForSelector('.meal');
    assert.strictEqual((await page.textContent('.meal-group-head h3')).trim(), 'Lunch');
    await page.click('.meal-edit');
    await page.waitForSelector('#editorDialog[open]');
    assert.strictEqual(await page.isVisible('#reanalyzeBtn'), true);
    await page.fill('#fName', 'Chicken salad with feta');
    await page.fill('#fIng', 'chicken\nlettuce\nextra feta');
    await page.click('#reanalyzeBtn');
    await page.waitForFunction(() => document.getElementById('fCal').value === '520');

    assert.strictEqual(await page.inputValue('#fPro'), '42');
    assert.strictEqual(await page.inputValue('#fCarb'), '30');
    assert.strictEqual(await page.inputValue('#fFat'), '28');
    assert.strictEqual(await page.inputValue('#fName'), 'Chicken salad with feta', 'typed name preserved');
    assert.strictEqual(await page.inputValue('#fIng'), 'chicken\nlettuce\nextra feta', 'typed ingredients preserved');
    assert.ok(capture && capture.model === 'deepseek-chat');
    const promptText = String(capture.messages[0].content);
    assert.match(promptText, /Chicken salad with feta/);
    assert.match(promptText, /extra feta/);
    assert.match(promptText, /Previous analysis context/, 'previous meal analysis is sent as context');
    assert.match(promptText, /Chicken salad/);
    assert.match(promptText, /300 kcal/);
    assert.match(promptText, /chicken, lettuce/);

    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '520 / 2000 kcal');
    assert.match(await page.locator('.meal-meta').first().innerText(), /P 42 g/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('typed meal specifics stay in the title and are sent when re-analyzing', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const prompts = [];
    const settings = {
      apiKey: 'sk-test',
      baseUrl: `${server.url}mock`,
      model: 'deepseek-chat',
      theme: 'princess',
      targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.settings.v1': settings },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          prompts.push(String(body.messages[0].content));
          const estimate =
            prompts.length === 1
              ? {
                  meal_name: 'Hummus and bread',
                  estimated_calories: 300,
                  protein_g: 12,
                  carbs_g: 35,
                  fat_g: 12,
                  ingredients: ['hummus', 'bread', 'egg'],
                }
              : prompts.length === 2
                ? {
                    meal_name: 'Hummus and bread',
                    estimated_calories: 330,
                    protein_g: 14,
                    carbs_g: 35,
                    fat_g: 14,
                    ingredients: ['hummus', 'bread', 'egg'],
                  }
                : {
                    meal_name: 'Hummus and bread with olive oil',
                    estimated_calories: 420,
                    protein_g: 14,
                    carbs_g: 35,
                    fat_g: 23,
                    ingredients: ['hummus', 'bread', 'egg', 'olive oil'],
                  };
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(estimate) } }] }),
          });
        });
      },
    });

    const typed = '1 egg, 40 grams hummus, 50 grams bread';
    await page.click('#textLogBtn');
    await page.waitForSelector('#textDialog[open]');
    await page.fill('#textInput', typed);
    await page.click('#textAnalyze');
    await page.waitForSelector('#editorDialog[open]');
    await page.waitForFunction(() => document.getElementById('fCal').value === '300');
    assert.strictEqual(await page.inputValue('#fName'), typed, 'AI name does not replace the typed specifics');
    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    assert.strictEqual((await page.locator('.meal-title').innerText()).trim(), typed);

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.log.v1'))['2026-09-15'][0]);
    assert.strictEqual(saved.name, typed);
    assert.strictEqual(saved.description, typed, 'typed description is stored on the meal');

    await page.click('.meal-edit');
    await page.waitForSelector('#editorDialog[open]');
    await page.click('#reanalyzeBtn');
    await page.waitForFunction(() => document.getElementById('fCal').value === '330');
    assert.strictEqual(await page.inputValue('#fName'), typed);
    assert.ok(prompts[1].includes(typed), 'unchanged re-analyze sends the original typed description');

    await page.fill('#fIng', 'hummus\nbread\negg\n10 grams olive oil');
    await page.click('#reanalyzeBtn');
    await page.waitForFunction(() => document.getElementById('fCal').value === '420');
    assert.ok(prompts[2].includes('10 grams olive oil'), 'edited details are sent to the AI');
    assert.ok(prompts[2].includes(typed), 'title specifics remain in the re-analyze prompt');
    assert.strictEqual(await page.inputValue('#fPro'), '14');
    assert.strictEqual(await page.inputValue('#fFat'), '23');

    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    const updated = await page.evaluate(
      () => JSON.parse(localStorage.getItem('calorietracker.log.v1'))['2026-09-15'][0]
    );
    assert.strictEqual(updated.name, typed);
    assert.match(updated.description, /10 grams olive oil/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('new meal review can be re-analyzed before saving', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const prompts = [];
    const settings = {
      apiKey: 'sk-test',
      baseUrl: `${server.url}mock`,
      model: 'deepseek-chat',
      theme: 'princess',
      targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.settings.v1': settings },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          prompts.push(String(body.messages[0].content));
          const estimate =
            prompts.length === 1
              ? {
                  meal_name: 'Eggs on toast',
                  estimated_calories: 300,
                  protein_g: 16,
                  carbs_g: 30,
                  fat_g: 12,
                  ingredients: ['2 eggs', 'toast'],
                }
              : {
                  meal_name: 'Eggs on toast with avocado',
                  estimated_calories: 430,
                  protein_g: 19,
                  carbs_g: 38,
                  fat_g: 22,
                  ingredients: ['2 eggs', 'toast', 'avocado'],
                };
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(estimate) } }] }),
          });
        });
      },
    });

    const typed = '2 eggs on toast';
    await page.click('#textLogBtn');
    await page.waitForSelector('#textDialog[open]');
    await page.fill('#textInput', typed);
    await page.click('#textAnalyze');
    await page.waitForSelector('#editorDialog[open]');
    await page.waitForFunction(() => document.getElementById('fCal').value === '300');
    assert.strictEqual(await page.isVisible('#reanalyzeBtn'), true, 're-analyze is available before saving');
    assert.strictEqual(await page.inputValue('#fName'), typed);
    assert.match(prompts[0], /2 eggs on toast/);

    await page.fill('#fIng', '2 eggs\ntoast\nhalf an avocado');
    await page.click('#reanalyzeBtn');
    await page.waitForFunction(() => document.getElementById('fCal').value === '430');
    assert.ok(prompts[1].includes('half an avocado'), 'edited review details are sent to the AI');
    assert.ok(prompts[1].includes(typed), 'typed title stays in the re-analyze prompt');
    assert.ok(prompts[1].includes('Previous analysis context'), 'previous analysis context is sent');
    assert.ok(prompts[1].includes('300 kcal'), 'previous calories are explained to the AI');
    assert.ok(prompts[1].includes('2 eggs, toast'), 'previous ingredients are in the context');
    assert.strictEqual(await page.inputValue('#fName'), typed, 'typed meal name preserved');
    assert.strictEqual(await page.inputValue('#fIng'), '2 eggs\ntoast\nhalf an avocado', 'typed ingredients preserved');
    assert.strictEqual(await page.inputValue('#fPro'), '19');
    assert.strictEqual(await page.inputValue('#fFat'), '22');

    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '430 / 2000 kcal');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.log.v1'))['2026-09-15'][0]);
    assert.strictEqual(saved.name, typed);
    assert.match(saved.description, /half an avocado/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('voice input dictates meal descriptions in the text dialog and editor', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const seededLog = {
      '2026-09-15': [
        {
          id: 'meal-voice',
          name: 'Test meal',
          calories: 200,
          protein: 10,
          carbs: 20,
          fat: 5,
          ingredients: ['egg'],
          group: 'breakfast',
          source: 'text',
          createdAt: '2026-09-15T08:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.log.v1': seededLog },
      addInitScript: () => {
        let index = 0;
        const spoken = ['1 egg and hummus', 'Greek yogurt', 'strawberries and honey'];
        class FakeRecognition {
          start() {
            const transcript = spoken[index % spoken.length];
            index += 1;
            setTimeout(() => {
              if (this.onresult) this.onresult({ results: [[{ transcript, confidence: 0.9 }]] });
              if (this.onend) this.onend();
            }, 5);
          }
          stop() {
            if (this.onend) this.onend();
          }
          abort() {}
        }
        window.SpeechRecognition = FakeRecognition;
        window.webkitSpeechRecognition = FakeRecognition;
      },
    });

    await page.click('#textLogBtn');
    await page.waitForSelector('#textDialog[open]');
    assert.strictEqual(await page.isVisible('#textDialog .mic-btn'), true);
    await page.click('#textDialog .mic-btn');
    await page.waitForFunction(() => document.getElementById('textInput').value === '1 egg and hummus');
    assert.strictEqual(await page.getAttribute('#textDialog .mic-btn', 'aria-pressed'), 'false');
    await page.click('#textCancel');
    await page.waitForFunction(() => !document.getElementById('textDialog').open);

    await page.waitForSelector('.meal');
    await page.click('.meal-edit');
    await page.waitForSelector('#editorDialog[open]');
    assert.strictEqual(await page.isVisible('[data-voice-target="fName"]'), true);
    assert.strictEqual(await page.isVisible('[data-voice-target="fIng"]'), true);
    await page.click('[data-voice-target="fName"]');
    await page.waitForFunction(() => document.getElementById('fName').value === 'Test meal Greek yogurt');
    await page.click('[data-voice-target="fIng"]');
    await page.waitForFunction(() => document.getElementById('fIng').value === 'egg\nstrawberries and honey');

    const untouchedCalories = await page.inputValue('#fCal');
    assert.strictEqual(untouchedCalories, '200', 'voice does not touch macro inputs');

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('voice buttons are hidden when the browser has no speech recognition', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      addInitScript: () => {
        window.SpeechRecognition = undefined;
        window.webkitSpeechRecognition = undefined;
      },
    });
    await page.click('#textLogBtn');
    await page.waitForSelector('#textDialog[open]');
    assert.strictEqual(await page.isVisible('#textDialog .mic-btn'), false);
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('whole-day text logging splits one description into meals and saves them together', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const prompts = [];
    const settings = {
      apiKey: 'sk-test',
      baseUrl: `${server.url}mock`,
      model: 'deepseek-chat',
      theme: 'princess',
      targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 18, 0],
      seed: { 'calorietracker.settings.v1': settings },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          prompts.push(String(body.messages[0].content));
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      meals: [
                        {
                          meal_name: 'Eggs and toast',
                          meal_type: 'breakfast',
                          estimated_calories: 320,
                          protein_g: 18,
                          carbs_g: 30,
                          fat_g: 14,
                          ingredients: ['2 eggs', 'toast'],
                        },
                        {
                          meal_name: 'Chicken wrap',
                          meal_type: 'lunch',
                          estimated_calories: 520,
                          protein_g: 36,
                          carbs_g: 45,
                          fat_g: 20,
                          ingredients: ['chicken', 'wrap'],
                        },
                        {
                          meal_name: 'Apple',
                          meal_type: 'snack',
                          estimated_calories: 80,
                          protein_g: 0,
                          carbs_g: 21,
                          fat_g: 0,
                          ingredients: ['apple'],
                        },
                      ],
                    }),
                  },
                },
              ],
            }),
          });
        });
      },
    });

    const typed = 'Breakfast: 2 eggs and toast; lunch: chicken wrap; snack: apple';
    await page.click('#textLogBtn');
    await page.waitForSelector('#textDialog[open]');
    assert.strictEqual((await page.textContent('#textInputLabel')).trim(), 'What did you eat?');
    await page.click('.text-mode label:has-text("Whole day")');
    assert.strictEqual((await page.textContent('#textTitle')).trim(), 'Describe your day');
    assert.strictEqual((await page.textContent('#textAnalyze')).trim(), 'Analyze day');
    await page.fill('#textInput', typed);
    await page.click('#textAnalyze');
    await page.waitForSelector('#editorDialog[open]');
    await page.waitForSelector('#batchReview:not([hidden])');

    assert.ok(prompts[0].includes('Day description:'), 'day prompt used');
    assert.ok(prompts[0].includes(typed));
    assert.strictEqual(await page.locator('.batch-item').count(), 3);
    const groups = await page.locator('.batch-group').allTextContents();
    assert.deepStrictEqual(groups, ['Breakfast', 'Lunch', 'Snack']);

    await page.click('[data-batch-edit="0"]');
    await page.waitForSelector('#editorFields:not([hidden])');
    assert.strictEqual(await page.inputValue('#fName'), 'Eggs and toast');
    await page.fill('#fCal', '350');
    await page.click('#editorSave');
    await page.waitForSelector('#batchReview:not([hidden])');
    assert.strictEqual((await page.locator('.batch-kcal').first().textContent()).trim(), '350 kcal');

    await page.click('[data-batch-remove="2"]');
    await page.waitForFunction(() => document.querySelectorAll('.batch-item').length === 2);
    assert.strictEqual(await page.locator('.batch-item').count(), 2);

    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 2);
    const titles = await page.locator('.meal-title').allTextContents();
    assert.deepStrictEqual(
      titles.map((text) => text.trim()),
      ['Eggs and toast', 'Chicken wrap']
    );
    const dayHeads = await page.locator('.meal-group-head h3').allTextContents();
    assert.deepStrictEqual(dayHeads, ['Breakfast', 'Lunch']);
    assert.strictEqual((await page.textContent('#calValue')).trim(), '870 / 2000 kcal');
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Logged 2 meals');
    assert.strictEqual((await page.textContent('#toastAction')).trim(), 'Undo');

    await page.click('#toastAction');
    await page.waitForSelector('#emptyState:not([hidden])');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '0 / 2000 kcal');
    assert.strictEqual((await page.textContent('#toastText')).trim(), 'Meals removed');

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
    // A theme change reloads once so native system bars re-read meta/manifest colours.
    await Promise.all([page.waitForEvent('load'), page.click('#settingsForm button[type="submit"]')]);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(150);

    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess-dark');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '0 / 2100 kcal');
    const darkSurfaces = await page.evaluate(async () => ({
      rootBg: getComputedStyle(document.documentElement).backgroundColor,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      scheme: getComputedStyle(document.documentElement).colorScheme,
      metaScheme: document.querySelector('meta[name="color-scheme"]').getAttribute('content'),
      inlineScheme: document.documentElement.style.colorScheme,
      themeColor: document.querySelector('meta[name="theme-color"]').getAttribute('content'),
      manifest: document.querySelector('link[rel="manifest"]').getAttribute('href'),
      manifestColors: await (await fetch('manifest-dark.json')).json().then((m) => ({
        background: m.background_color,
        hasThemeColor: Object.prototype.hasOwnProperty.call(m, 'theme_color'),
      })),
    }));
    assert.strictEqual(darkSurfaces.rootBg, 'rgb(12, 12, 15)', 'root/safe-area background matches dark theme');
    assert.strictEqual(darkSurfaces.bodyBg, 'rgb(12, 12, 15)', 'body background matches dark theme');
    assert.strictEqual(darkSurfaces.scheme, 'dark', 'system UI / safe area prefers dark scheme');
    assert.strictEqual(
      darkSurfaces.metaScheme,
      'dark',
      'meta color-scheme follows the app theme for Android system bars'
    );
    assert.strictEqual(darkSurfaces.inlineScheme, 'dark');
    assert.strictEqual(darkSurfaces.themeColor, '#1a0f16');
    assert.strictEqual(darkSurfaces.manifest, 'manifest-dark.json', 'dark manifest used for Android system bars');
    assert.deepStrictEqual(
      darkSurfaces.manifestColors,
      { background: '#0c0c0f', hasThemeColor: false },
      'manifest omits theme_color so installed Android WebAPKs do not lock the bottom bar'
    );
    const lightManifest = await page.evaluate(async () => {
      const m = await (await fetch('manifest.json')).json();
      return { background: m.background_color, hasThemeColor: Object.prototype.hasOwnProperty.call(m, 'theme_color') };
    });
    assert.deepStrictEqual(lightManifest, { background: '#ffeef6', hasThemeColor: false });

    await page.reload({ waitUntil: 'networkidle' });
    await enterDayView(page);
    await page.waitForTimeout(250);
    assert.strictEqual(await page.evaluate(() => document.documentElement.dataset.theme), 'princess-dark');
    assert.strictEqual((await page.textContent('#calValue')).trim(), '0 / 2100 kcal');
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.strictEqual(await page.inputValue('#sApiKey'), 'sk-test-key');
    assert.strictEqual(await page.inputValue('#sCal'), '2100');

    await page.click('.theme-option:has(input[value="princess"])');
    await Promise.all([page.waitForEvent('load'), page.click('#settingsForm button[type="submit"]')]);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(150);
    const lightSurfaces = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      rootBg: getComputedStyle(document.documentElement).backgroundColor,
      scheme: getComputedStyle(document.documentElement).colorScheme,
      metaScheme: document.querySelector('meta[name="color-scheme"]').getAttribute('content'),
      inlineScheme: document.documentElement.style.colorScheme,
      themeColor: document.querySelector('meta[name="theme-color"]').getAttribute('content'),
      manifest: document.querySelector('link[rel="manifest"]').getAttribute('href'),
    }));
    assert.strictEqual(lightSurfaces.theme, 'princess');
    assert.strictEqual(lightSurfaces.rootBg, 'rgb(251, 251, 253)', 'root/safe-area background returns to light');
    assert.strictEqual(lightSurfaces.scheme, 'light');
    assert.strictEqual(lightSurfaces.metaScheme, 'light');
    assert.strictEqual(lightSurfaces.inlineScheme, 'light');
    assert.strictEqual(lightSurfaces.themeColor, '#ffeef6');
    assert.strictEqual(lightSurfaces.manifest, 'manifest.json', 'light manifest restored for Android system bars');
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('legacy meal data with missing ids or string ingredients stays editable and deletable', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const badLog = {
      '2026-09-15': [
        {
          name: 'Old meal',
          calories: '400',
          protein: '20',
          carbs: '30',
          fat: '10',
          ingredients: 'bread, egg',
          group: 'lunch',
          createdAt: '2026-09-15T10:00:00.000Z',
        },
      ],
      '2026-02-30': [{ id: 'bad-date', name: 'Dropped', calories: 100 }],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.log.v1': badLog },
    });
    assert.strictEqual(await page.locator('.meal').count(), 1);
    assert.strictEqual((await page.textContent('.meal-title')).trim(), 'Old meal');

    await page.click('.meal-edit');
    await page.waitForSelector('#editorDialog[open]');
    assert.strictEqual(await page.inputValue('#fIng'), 'bread\negg');
    assert.strictEqual(await page.inputValue('#fCal'), '400');
    await page.fill('#fName', 'Old meal edited');
    await page.click('#editorSave');
    await page.waitForFunction(() => !document.getElementById('editorDialog').open);
    assert.strictEqual((await page.textContent('.meal-title')).trim(), 'Old meal edited');

    await page.click('.meal-delete');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 0);
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 1);
    assert.strictEqual((await page.textContent('.meal-title')).trim(), 'Old meal edited');
    assert.ok(
      await page.evaluate(() => Boolean(JSON.parse(localStorage.getItem('calorietracker.log.v1'))['2026-09-15'][0].id))
    );
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
