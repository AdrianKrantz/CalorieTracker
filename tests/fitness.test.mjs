import test from 'node:test';
import assert from 'node:assert/strict';
import { launchBrowser, openApp, startServer } from './helpers.mjs';

const TODAY = '2026-09-15';
const PHOTO_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nXcAAAAASUVORK5CYII=',
  'base64'
);

const MOCK_SETTINGS = (baseUrl) => ({
  apiKey: 'sk-test',
  baseUrl: `${baseUrl}mock`,
  model: 'deepseek-chat',
  theme: 'princess',
  targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
});

test('fitness: add exercises with sets, remembers last weights, clarifies weight entry and shows burn bonus', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.isVisible('#workoutEmpty'), true);

    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    const catalogCounts = {
      chest: 30,
      shoulders: 44,
      back: 46,
      arms: 50,
      abs: 55,
      glutes: 40,
      legs: 67,
      calves: 14,
      endurance: 25,
    };
    let totalExercises = 0;
    for (const [part, count] of Object.entries(catalogCounts)) {
      await page.click(`label:has(input[name="exercisePart"][value="${part}"])`);
      await page.waitForFunction((expected) => document.querySelectorAll('.exercise-card').length === expected, count);
      const media = await page
        .locator('.exercise-card .ex-art')
        .evaluateAll((nodes) => nodes.map((node) => ({ tag: node.tagName, src: node.getAttribute('src') || '' })));
      assert.ok(
        media.every((item) => item.tag === 'IMG' && /^images\/exercises\/.+\.webp$/.test(item.src)),
        `${part} cards use local Tamadu drawings`
      );
      totalExercises += media.length;
    }
    assert.strictEqual(totalExercises, 371);

    await page.click('label:has(input[name="exercisePart"][value="arms"])');
    await page.fill('#exerciseSearch', 'lateral');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length > 0);
    const lateralResults = await page.locator('.exercise-card').allInnerTexts();
    assert.ok(lateralResults.some((text) => text.includes('Lateral raise (Dumbbell)')));
    assert.ok(lateralResults.some((text) => text.includes('Shoulders')));
    await page.fill('#exerciseSearch', 'bicep curl');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    assert.match(await page.locator('.exercise-card').innerText(), /Biceps curl \(Dumbbell\)/);
    await page.fill('#exerciseSearch', 'hip abduction');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 4);
    const hipAbductionCard = page.locator('.exercise-card', { hasText: 'Hip abduction (Machine)' });
    assert.match(await hipAbductionCard.innerText(), /Hip abduction \(Machine\)/);
    assert.strictEqual(
      await hipAbductionCard.locator('img').getAttribute('src'),
      'images/exercises/hip-abduction-machine-start.webp'
    );
    await page.fill('#exerciseSearch', 'hyper extension');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    assert.match(await page.locator('.exercise-card').innerText(), /Hyperextension/);
    assert.strictEqual(
      await page.locator('.exercise-card img').getAttribute('src'),
      'images/exercises/hyperextension-start.webp'
    );
    await page.fill('#exerciseSearch', 'vertical incline bench press machine');
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.exercise-card')].some((card) =>
        card.textContent.includes('Incline bench press (Machine)')
      )
    );
    assert.strictEqual(
      await page
        .locator('.exercise-card', { hasText: 'Incline bench press (Machine)' })
        .locator('img')
        .getAttribute('src'),
      'images/exercises/vertical-incline-bench-press-machine-start.webp'
    );
    await page.fill('#exerciseSearch', 'single arm preacher curl machine');
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.exercise-card')].some((card) =>
        card.textContent.includes('Preacher curl (Machine, single arm)')
      )
    );
    assert.strictEqual(
      await page
        .locator('.exercise-card', { hasText: 'Preacher curl (Machine, single arm)' })
        .locator('img')
        .getAttribute('src'),
      'images/exercises/preacher-curl-machine-single-arm-start.webp'
    );
    await page.fill('#exerciseSearch', 'chest press machine');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    assert.strictEqual(
      await page.locator('.exercise-card img').getAttribute('src'),
      'images/exercises/chest-press-machine-start.webp'
    );
    await page.fill('#exerciseSearch', 'zzzz');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 0);
    assert.match(await page.textContent('#exerciseGrid'), /No exercises match/);
    await page.fill('#exerciseSearch', 'Biceps curl (Dumbbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual(await page.inputValue('#exerciseName'), 'Biceps curl (Dumbbell)');
    assert.strictEqual((await page.textContent('.set-weight-label')).trim(), 'kg / arm');
    assert.match(await page.textContent('#exerciseWeightHint'), /weight of ONE dumbbell per arm/);
    await page.fill('[data-set-reps] >> nth=0', '12');
    await page.fill('[data-set-weight] >> nth=0', '12');
    await page.click('#exerciseSave');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);
    await page.waitForSelector('.workout-item');

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.workouts.v1')));
    assert.strictEqual(stored[TODAY][0].name, 'Biceps curl (Dumbbell)');
    assert.strictEqual(stored[TODAY][0].bodyPart, 'arms');
    assert.strictEqual(stored[TODAY][0].sets.length, 3);
    assert.deepStrictEqual(stored[TODAY][0].sets[0], { reps: 12, weight: 12 });
    assert.match(await page.locator('.workout-meta').innerText(), /12×12 kg\/arm/);
    assert.strictEqual(
      await page.locator('.workout-art .ex-art').getAttribute('src'),
      'images/exercises/biceps-curl-dumbbell-start.webp'
    );
    assert.strictEqual((await page.locator('.workout-burn').innerText()).trim(), '≈ 23 kcal burned');
    assert.match(await page.textContent('#burnKcal'), /^23 kcal$/);
    assert.match(await page.textContent('#burnHint'), /Suggested intake today: 2000 \+ 23 = 2023 kcal/);

    // Re-adding the same exercise prefills last session's reps and weight.
    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.fill('#exerciseSearch', 'Biceps curl (Dumbbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    assert.match(await page.locator('.exercise-card').first().innerText(), /Last: 12×12 kg\/arm/);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual(await page.inputValue('[data-set-reps] >> nth=0'), '12');
    assert.strictEqual(await page.inputValue('[data-set-weight] >> nth=0'), '12');
    assert.strictEqual(await page.isVisible('#exerciseLastHint'), true);
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    // Day view shows the suggested workout calorie bonus.
    await page.click('#calorieTabBtn');
    await page.waitForSelector('#dayView:not([hidden])');
    assert.strictEqual(await page.isVisible('#workoutBonusHint'), true);
    assert.match(await page.textContent('#workoutBonusHint'), /23 kcal workout today · suggested budget 2023 kcal/);

    // Single-weight exercises clearly say the weight is the total for the set.
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.fill('#exerciseSearch', 'Bench press (Barbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length > 0);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual(await page.inputValue('#exerciseName'), 'Bench press (Barbell)');
    assert.strictEqual((await page.textContent('.set-weight-label')).trim(), 'kg total');
    assert.match(await page.textContent('#exerciseWeightHint'), /Enter the total weight for the set/);
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: each workout shows its own burn and deleting clears the progress view', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const seeded = {
      [TODAY]: [
        {
          id: 'burn-a',
          name: 'Bicep Curl',
          bodyPart: 'arms',
          sets: [
            { reps: 12, weight: 12 },
            { reps: 12, weight: 12 },
            { reps: 12, weight: 12 },
          ],
          createdAt: '2026-09-15T10:00:00.000Z',
        },
        {
          id: 'burn-b',
          name: 'Squat',
          bodyPart: 'legs',
          sets: [
            { reps: 8, weight: 60 },
            { reps: 8, weight: 60 },
            { reps: 8, weight: 60 },
          ],
          createdAt: '2026-09-15T10:05:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.workouts.v1': seeded },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    const itemBurns = await page.locator('.workout-burn').allInnerTexts();
    assert.deepStrictEqual(
      itemBurns.map((text) => text.trim()),
      ['≈ 19 kcal burned', '≈ 22 kcal burned']
    );
    assert.match(await page.textContent('#burnKcal'), /^41 kcal$/);
    assert.match(await page.textContent('#burnHint'), /2000 \+ 41 = 2041 kcal/);

    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    assert.strictEqual((await page.textContent('#progressPrTitle')).trim(), 'Max set PR (reps + weight)');
    assert.strictEqual((await page.textContent('#progressWeightTitle')).trim(), 'Max weight (kg per arm)');
    assert.match(await page.textContent('#progressSummary'), /Max weight all time 12 kg per arm/);

    await page.click('label:has(input[name="fitnessTab"][value="workouts"])');
    await page.waitForSelector('#fitnessWorkouts:not([hidden])');
    await page.click('[data-workout-delete="0"]');
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 1);
    await page.waitForFunction(
      () => document.querySelectorAll('#progressExerciseList [data-progress-exercise]').length === 1
    );
    assert.deepStrictEqual(await page.locator('#progressExerciseList [data-progress-exercise]').allTextContents(), [
      'Squat (Barbell)',
    ]);
    assert.strictEqual(
      await page.locator('#progressExerciseList [data-progress-exercise][aria-pressed="true"]').textContent(),
      'Squat (Barbell)'
    );

    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    assert.strictEqual((await page.textContent('#progressWeightTitle')).trim(), 'Max weight (kg)');
    assert.match(await page.textContent('#progressSummary'), /Max weight all time 60 kg/);

    await page.click('label:has(input[name="fitnessTab"][value="workouts"])');
    await page.waitForSelector('#fitnessWorkouts:not([hidden])');
    await page.click('[data-workout-delete="0"]');
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 0);
    await page.waitForFunction(
      () => document.querySelectorAll('#progressExerciseList [data-progress-exercise]').length === 0
    );
    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    assert.strictEqual(await page.isVisible('#progressEmpty'), true);
    assert.strictEqual(await page.isVisible('#progressSearchWrap'), false);
    assert.strictEqual(await page.isVisible('#progressCharts'), false);
    assert.strictEqual((await page.textContent('#progressSummary')).trim(), '');

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: strength burn uses work done and cardio log estimates realistically', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const seeded = {
      [TODAY]: [
        {
          id: 'bench-burn',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [{ reps: 10, weight: 100 }],
          createdAt: '2026-09-15T10:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.workouts.v1': seeded },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual((await page.locator('.workout-burn').innerText()).trim(), '≈ 10 kcal burned');
    assert.match(await page.textContent('#burnKcal'), /^10 kcal$/);

    await page.click('#addCardioBtn');
    await page.waitForSelector('#cardioDialog[open]');
    await page.fill('#cardioName', 'Running');
    await page.fill('#cardioMinutes', '30');
    await page.fill('#cardioPace', '5:30 /km');
    assert.match(await page.textContent('#cardioEstimate'), /≈ 358 kcal/);
    await page.click('#cardioSave');
    await page.waitForFunction(() => !document.getElementById('cardioDialog').open);
    await page.waitForSelector('.cardio-item');
    assert.match(
      (await page.locator('.cardio-item').innerText()).replace(/\s+/g, ' '),
      /Running 30 min · 5:30 \/km ≈ 358 kcal burned/
    );
    assert.match(await page.textContent('#burnKcal'), /^368 kcal$/);
    assert.match(await page.textContent('#burnHint'), /2000 \+ 368 = 2368 kcal/);

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.workouts.v1')));
    const cardio = stored[TODAY].find((entry) => entry.kind === 'cardio');
    assert.strictEqual(cardio.name, 'Running');
    assert.strictEqual(cardio.minutes, 30);
    assert.strictEqual(cardio.pace, '5:30 /km');
    assert.strictEqual(cardio.met, 11);
    assert.strictEqual(cardio.kcal, 358);
    assert.strictEqual(cardio.weightKg, 65);

    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    assert.deepStrictEqual(await page.locator('#progressExerciseList [data-progress-exercise]').allTextContents(), [
      'Bench press (Barbell)',
    ]);

    await page.click('label:has(input[name="fitnessTab"][value="workouts"])');
    await page.waitForSelector('#fitnessWorkouts:not([hidden])');
    await page.click('[data-cardio-edit]');
    await page.waitForSelector('#cardioDialog[open]');
    assert.strictEqual(await page.inputValue('#cardioName'), 'Running');
    await page.fill('#cardioMinutes', '45');
    await page.click('#cardioSave');
    await page.waitForFunction(() => !document.getElementById('cardioDialog').open);
    assert.strictEqual((await page.locator('.cardio-item .workout-burn').innerText()).trim(), '≈ 536 kcal burned');
    assert.match(await page.textContent('#burnKcal'), /^546 kcal$/);

    await page.click('[data-cardio-delete]');
    await page.waitForFunction(() => document.querySelectorAll('.cardio-item').length === 0);
    assert.match(await page.textContent('#burnKcal'), /^10 kcal$/);
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.cardio-item').length === 1);
    assert.match(await page.textContent('#burnKcal'), /^546 kcal$/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: AI estimates workout burn and caches per-day results', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const prompts = [];
    const seeded = {
      [TODAY]: [
        {
          id: 'ai-ex-1',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [
            { reps: 10, weight: 100 },
            { reps: 8, weight: 100 },
            { reps: 10, weight: 90 },
          ],
          createdAt: '2026-09-15T10:00:00.000Z',
        },
        {
          id: 'ai-ex-2',
          name: 'Squat',
          bodyPart: 'legs',
          sets: [
            { reps: 10, weight: 80 },
            { reps: 10, weight: 80 },
            { reps: 10, weight: 80 },
          ],
          createdAt: '2026-09-15T10:05:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: {
        'calorietracker.settings.v1': MOCK_SETTINGS(server.url),
        'calorietracker.workouts.v1': seeded,
      },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          const prompt = String(body.messages[0].content);
          prompts.push(prompt);
          const payload = JSON.parse(prompt.slice(prompt.indexOf('Workout data:\n') + 'Workout data:\n'.length));
          const items = payload.items.map((item) => ({
            id: item.id,
            kcal: item.id === 'ai-ex-1' ? 140 : 90,
          }));
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({ items, total: items.reduce((sum, item) => sum + item.kcal, 0) }),
                  },
                },
              ],
            }),
          });
        });
      },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.waitForFunction(() => document.getElementById('burnKcal').textContent === '230 kcal');
    const burns = await page.locator('.workout-burn').allInnerTexts();
    assert.deepStrictEqual(
      burns.map((text) => text.trim()),
      ['≈ 140 kcal burned', '≈ 90 kcal burned']
    );
    assert.match(await page.textContent('#burnSource'), /AI estimate/);
    assert.ok(prompts.length >= 1);
    assert.ok(prompts[0].includes('exercise physiologist'));
    assert.ok(prompts[0].includes('100 kg bench press for 10 reps is about 10-15 kcal'));
    assert.ok(prompts[0].includes('"bodyWeightKg":70'));
    assert.ok(prompts[0].includes('"id":"ai-ex-1"'));
    assert.ok(prompts[0].includes('"id":"ai-ex-2"'));
    const cached = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.aiburn.v1') || '{}'));
    assert.strictEqual(cached[TODAY].items['ai-ex-1'], 140);
    assert.strictEqual(cached[TODAY].items['ai-ex-2'], 90);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: progress shows combined max set PR and all-time max weight', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const day = (dateKey, reps, weight) => ({
      [dateKey]: [{ id: dateKey, name: 'Bicep Curl', bodyPart: 'arms', sets: [{ reps, weight }] }],
    });
    const seeded = {
      ...day('2026-09-12', 10, 50),
      ...day('2026-09-13', 8, 60),
      ...day('2026-09-14', 10, 55),
      ...day('2026-09-15', 10, 50),
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.workouts.v1': seeded },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');

    assert.strictEqual((await page.textContent('#progressPrTitle')).trim(), 'Max set PR (reps + weight)');
    assert.match(await page.textContent('#progressSummary'), /PR set 8 × 60 kg\/arm/);
    assert.match(await page.textContent('#progressSummary'), /76 kg\/arm e1RM/);
    assert.match(await page.textContent('#progressSummary'), /Max weight all time 60 kg per arm/);
    assert.deepStrictEqual(await page.locator('#progressPrChart .chart-badge').allTextContents(), ['PR', 'PR']);
    assert.deepStrictEqual(await page.locator('#progressWeightChart .chart-badge').allTextContents(), ['MAX']);
    assert.strictEqual(await page.locator('#progressPrChart svg circle').count(), 4);
    assert.strictEqual(await page.locator('#progressWeightChart svg circle').count(), 4);
    assert.strictEqual(await page.locator('#progressPrChart svg circle[fill="var(--accent)"]').count(), 2);
    assert.strictEqual(await page.locator('#progressWeightChart svg circle[fill="var(--accent)"]').count(), 1);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: personal maxes can be saved, prefilled into exercises and remembered', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.isVisible('#maxEmpty'), true);
    await page.click('#myMaxesBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    assert.strictEqual((await page.textContent('#exercisePickerTitle')).trim(), 'Choose exercise for your max');
    await page.fill('#exerciseSearch', 'Biceps curl (Dumbbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#maxDialog[open]');
    assert.strictEqual(await page.inputValue('#maxName'), 'Biceps curl (Dumbbell)');
    assert.strictEqual((await page.textContent('#maxWeightLabel')).trim(), 'Max weight per arm (kg)');
    await page.fill('#maxWeight', '22.5');
    await page.fill('#maxReps', '12');
    await page.click('#maxSave');
    await page.waitForFunction(() => !document.getElementById('maxDialog').open);
    await page.waitForSelector('.max-item');
    assert.match(await page.textContent('.max-meta'), /Max 22\.5 kg\/arm × 12 reps/);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.maxes.v1')));
    assert.deepStrictEqual(stored['biceps curl (dumbbell)'].weight, 22.5);
    assert.deepStrictEqual(stored['biceps curl (dumbbell)'].reps, 12);
    assert.strictEqual(stored['biceps curl (dumbbell)'].bodyPart, 'arms');
    const habits = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.habits.v1')));
    assert.ok(
      habits.maxes.some((item) => item.name === 'Biceps curl (Dumbbell)' && item.weight === 22.5 && item.reps === 12)
    );

    // Adding the exercise prefills the saved max and shows the max in the picker.
    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.fill('#exerciseSearch', 'Biceps curl (Dumbbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    assert.match(await page.locator('.exercise-card').first().innerText(), /Max: 22\.5 kg\/arm × 12 reps/);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual(await page.inputValue('[data-set-reps] >> nth=0'), '12');
    assert.strictEqual(await page.inputValue('[data-set-weight] >> nth=0'), '22.5');
    assert.match(await page.textContent('#exerciseLastHint'), /Your max: 22\.5 kg\/arm × 12 reps/);
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    // Editing and deleting a max works.
    await page.click('.max-item .meal-edit');
    await page.waitForSelector('#maxDialog[open]');
    assert.strictEqual(await page.inputValue('#maxWeight'), '22.5');
    await page.fill('#maxWeight', '25');
    await page.click('#maxSave');
    await page.waitForFunction(() => !document.getElementById('maxDialog').open);
    assert.match(await page.textContent('.max-meta'), /Max 25 kg\/arm × 12 reps/);
    await page.click('.max-item .meal-delete');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 0);
    assert.strictEqual(await page.isVisible('#maxEmpty'), true);
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 1);
    assert.match(await page.textContent('.max-meta'), /Max 25 kg\/arm × 12 reps/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: all personal maxes can be imported from pasted text at once', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('#bulkMaxesBtn');
    await page.waitForSelector('#maxBulkDialog[open]');
    await page.fill(
      '#maxBulkInput',
      [
        'Bench Press: 60 kg x 8',
        'Squat 80kg 10 reps',
        'Pull-Up: 12 reps',
        'Bicep Curl, 12.5, 15',
        '- Lateral Raise: 8 kg x 12 reps',
      ].join('\n')
    );
    await page.click('#maxBulkForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('maxBulkDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 5);
    assert.strictEqual(await page.textContent('#toastText'), 'Saved 5 maxes');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.maxes.v1')));
    assert.deepStrictEqual(stored['bench press'], {
      ...stored['bench press'],
      name: 'Bench Press',
      bodyPart: 'chest',
      weight: 60,
      reps: 8,
    });
    assert.strictEqual(stored['squat'].weight, 80);
    assert.strictEqual(stored['squat'].reps, 10);
    assert.strictEqual(stored['squat'].bodyPart, 'legs');
    assert.strictEqual(stored['pull-up'].weight, 0);
    assert.strictEqual(stored['pull-up'].reps, 12);
    assert.strictEqual(stored['bicep curl'].weight, 12.5);
    assert.strictEqual(stored['bicep curl'].reps, 15);
    assert.strictEqual(stored['lateral raise'].weight, 8);
    assert.strictEqual(stored['lateral raise'].reps, 12);
    assert.strictEqual(stored['lateral raise'].bodyPart, 'shoulders');
    assert.match(await page.textContent('#maxList'), /Bench Press/);
    assert.match(await page.textContent('#maxList'), /Max 80 kg × 10 reps/);
    assert.match(await page.textContent('#maxList'), /Max 8 kg\/arm × 12 reps/);

    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 0);
    assert.deepStrictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.maxes.v1'))), {});

    // Unreadable text shows an error instead of saving nonsense.
    await page.click('#bulkMaxesBtn');
    await page.waitForSelector('#maxBulkDialog[open]');
    await page.fill('#maxBulkInput', 'just some exercise names');
    await page.click('#maxBulkForm button[type="submit"]');
    await page.waitForSelector('#maxBulkError:not([hidden])');
    assert.match(await page.textContent('#maxBulkErrorText'), /Could not read/);
    assert.strictEqual(await page.isVisible('#maxBulkDialog'), true);
    await page.click('#maxBulkCancel');
    await page.waitForFunction(() => !document.getElementById('maxBulkDialog').open);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: AI workout parsing, file upload, progress charts and habit memory', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const prompts = [];
    const seededLog = {
      '2026-09-14': [
        {
          id: 'm1',
          name: 'Chicken rice bowl',
          calories: 500,
          protein: 40,
          carbs: 55,
          fat: 12,
          ingredients: ['chicken', 'rice'],
          group: 'lunch',
          source: 'text',
          createdAt: '2026-09-14T12:00:00.000Z',
        },
      ],
    };
    const seededWorkouts = {
      '2026-09-10': [
        {
          id: 'w1',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [{ reps: 10, weight: 40 }],
          createdAt: '2026-09-10T12:00:00.000Z',
        },
      ],
      '2026-09-12': [
        {
          id: 'w2',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [
            { reps: 10, weight: 45 },
            { reps: 8, weight: 45 },
          ],
          createdAt: '2026-09-12T12:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: {
        'calorietracker.settings.v1': MOCK_SETTINGS(server.url),
        'calorietracker.log.v1': seededLog,
        'calorietracker.workouts.v1': seededWorkouts,
        'calorietracker.weights.v1': { '2026-09-14': 65.5 },
      },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          const prompt = String(body.messages[0].content);
          if (prompt.includes('exercise physiologist')) {
            let items = [];
            try {
              const payload = JSON.parse(prompt.slice(prompt.indexOf('Workout data:\n') + 'Workout data:\n'.length));
              items = (payload.items || []).map((item, index) => ({ id: item.id, kcal: 80 + index }));
            } catch {
              /* keep empty */
            }
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                choices: [
                  {
                    message: {
                      content: JSON.stringify({
                        items,
                        total: items.reduce((sum, item) => sum + item.kcal, 0),
                      }),
                    },
                  },
                ],
              }),
            });
            return;
          }
          prompts.push(prompt);
          const data =
            prompts.length === 1
              ? {
                  exercises: [
                    {
                      name: 'Bench Press',
                      body_part: 'chest',
                      sets: [
                        { reps: 8, weight_kg: 50 },
                        { reps: 6, weight_kg: 55 },
                      ],
                    },
                    { name: 'Squats', body_part: 'legs', sets: [{ reps: 8, weight_kg: 60 }] },
                  ],
                }
              : {
                  exercises: [{ name: 'Bicep Curl', body_part: 'arms', sets: [{ reps: 12, weight_kg: 10 }] }],
                };
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(data) } }] }),
          });
        });
      },
    });

    // AI text workout.
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('#aiWorkoutBtn');
    await page.waitForSelector('#workoutAiDialog[open]');
    await page.fill('#workoutAiInput', 'Bench press 8x50kg, 6x55kg and squats 8x60kg');
    await page.click('#workoutAiSubmit');
    await page.waitForFunction(() => !document.getElementById('workoutAiDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 2);
    assert.ok(prompts[0].includes('Body parts are exactly: arms, legs, back, shoulders, chest'));
    assert.ok(prompts[0].includes('Common ingredients: chicken, rice'), 'habit memory feeds the AI prompt');
    assert.ok(prompts[0].includes('Usual exercises: Bench Press, last 45 kg'), 'usual exercise + weight remembered');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.workouts.v1')));
    assert.deepStrictEqual(stored[TODAY][0].sets, [
      { reps: 8, weight: 50 },
      { reps: 6, weight: 55 },
    ]);
    assert.strictEqual(stored[TODAY][1].bodyPart, 'legs');

    // Undo the AI batch.
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 0);

    // Upload a workout file.
    await page.click('#aiWorkoutBtn');
    await page.waitForSelector('#workoutAiDialog[open]');
    await page.setInputFiles('#workoutAiFile', {
      name: 'workout.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('exercise,sets,reps,weight\nBicep Curl,3,12,10\n'),
    });
    await page.waitForFunction(() =>
      /File loaded: workout.csv/.test(document.getElementById('workoutAiFileHint').textContent)
    );
    await page.click('#workoutAiSubmit');
    await page.waitForFunction(() => !document.getElementById('workoutAiDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 1);
    assert.ok(prompts[1].includes('Uploaded workout data:'));
    assert.ok(prompts[1].includes('Bicep Curl,3,12,10'));

    // Habits persisted and visible in Settings.
    const habits = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.habits.v1')));
    assert.ok(habits.meals.some((item) => item.name === 'Chicken rice bowl'));
    assert.ok(habits.ingredients.some((item) => item.name === 'chicken'));
    assert.ok(habits.exercises.some((item) => item.name === 'Bench Press' && item.lastWeight === 45));
    await page.click('#fitnessBtn');
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    assert.match(await page.textContent('#habitSummary'), /Frequent meals: Chicken rice bowl/);
    assert.match(await page.textContent('#habitSummary'), /Common ingredients: chicken, rice/);
    await page.click('#settingsCancel');
    await page.waitForFunction(() => !document.getElementById('settingsDialog').open);

    // Progress graphs.
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    assert.strictEqual(await page.locator('#progressExerciseList [data-progress-exercise]').count(), 2);
    assert.strictEqual(await page.locator('#progressPrChart svg').count(), 1);
    assert.strictEqual(await page.locator('#progressWeightChart svg').count(), 1);
    assert.match(await page.textContent('#progressSummary'), /Max weight all time 45 kg/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: weight tracker persists, charts and deletes entries', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, { date: [2026, 8, 15, 10, 30] });
    await page.click('#fitnessBtn');
    await page.click('label:has(input[name="fitnessTab"][value="weight"])');
    await page.waitForSelector('#fitnessWeight:not([hidden])');
    assert.strictEqual(await page.isVisible('#weightEmpty'), true);
    await page.fill('#weightDate', '2026-09-10');
    await page.fill('#weightInput', '66.2');
    await page.click('#saveWeightBtn');
    await page.waitForFunction(() => /66\.2/.test(document.getElementById('weightSummary').textContent));
    await page.fill('#weightDate', '2026-09-15');
    await page.fill('#weightInput', '65.5');
    await page.click('#saveWeightBtn');
    await page.waitForFunction(() => /65\.5 kg/.test(document.getElementById('weightSummary').textContent));
    assert.match(await page.textContent('#weightSummary'), /−0\.7 kg vs previous/);
    assert.strictEqual(await page.locator('#weightChart svg').count(), 1);
    assert.strictEqual(await page.locator('.weight-item').count(), 2);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.weights.v1')));
    assert.deepStrictEqual(stored, { '2026-09-10': 66.2, '2026-09-15': 65.5 });

    await page.fill('#weightDate', '2026-09-16');
    await page.fill('#weightInput', '70');
    await page.click('#saveWeightBtn');
    await page.waitForTimeout(80);
    assert.match(await page.textContent('#toastText'), /today or earlier/);
    assert.strictEqual(await page.locator('.weight-item').count(), 2);

    await page.click('.weight-item .meal-delete >> nth=0');
    await page.waitForFunction(() => document.querySelectorAll('.weight-item').length === 1);
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.weights.v1')));
    assert.deepStrictEqual(after, { '2026-09-10': 66.2 });
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.weight-item').length === 2);
    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: progress photos are saved locally, analyzed by AI and survive reload', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const prompts = [];
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.settings.v1': MOCK_SETTINGS(server.url) },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          prompts.push(JSON.stringify(body.messages[0].content));
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      summary: 'Shoulders look a little fuller compared with the earlier photo.',
                      parts: {
                        arms: 'Arms look steady.',
                        legs: 'Legs look steady.',
                        back: 'Back posture looks stronger.',
                        shoulders: 'Shoulders show more definition.',
                        chest: 'Chest looks unchanged.',
                        glutes: 'Glutes look slightly firmer.',
                        stomach: 'Waist looks a little slimmer.',
                      },
                      suggestions: ['Keep logging workouts consistently.'],
                    }),
                  },
                },
              ],
            }),
          });
        });
      },
    });

    await page.click('#fitnessBtn');
    await page.click('label:has(input[name="fitnessTab"][value="photos"])');
    await page.waitForSelector('#fitnessPhotos:not([hidden])');
    assert.strictEqual(await page.isVisible('#photoEmpty'), true);
    await page.setInputFiles('#progressPhotoInput', { name: 'before.png', mimeType: 'image/png', buffer: PHOTO_PNG });
    await page.waitForFunction(() => document.querySelectorAll('.photo-card').length === 1);
    await page.setInputFiles('#progressPhotoInput', { name: 'after.png', mimeType: 'image/png', buffer: PHOTO_PNG });
    await page.waitForFunction(() => document.querySelectorAll('.photo-card').length === 2);

    // Photos can be backdated so earlier progress photos sort and compare correctly.
    await page.click('.photo-card [data-photo-date] >> nth=0');
    await page.waitForSelector('#photoDateDialog[open]');
    assert.strictEqual(await page.inputValue('#photoDateInput'), '2026-09-15');
    await page.fill('#photoDateInput', '2026-09-01');
    await page.click('#photoDateForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('photoDateDialog').open);
    const photoDates = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const req = indexedDB.open('calorietracker-photos', 1);
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction('photos', 'readonly');
            const get = tx.objectStore('photos').getAll();
            get.onsuccess = () => {
              db.close();
              resolve(get.result.map((item) => item.date).sort());
            };
          };
        })
    );
    assert.deepStrictEqual(photoDates, ['2026-09-01', '2026-09-15']);
    assert.strictEqual(await page.isEnabled('#analyzePhotosBtn'), true);

    await page.click('#analyzePhotosBtn');
    await page.waitForSelector('#photoAnalysis:not([hidden])');
    assert.match(await page.textContent('#photoAnalysis'), /Shoulders look a little fuller/);
    assert.match(await page.textContent('#photoAnalysis'), /Shoulders show more definition/);
    assert.match(await page.textContent('#photoAnalysis'), /Butt \/ Glutes/);
    assert.match(await page.textContent('#photoAnalysis'), /Glutes look slightly firmer/);
    assert.match(await page.textContent('#photoAnalysis'), /Stomach/);
    assert.match(await page.textContent('#photoAnalysis'), /Waist looks a little slimmer/);
    assert.match(await page.textContent('#photoAnalysis'), /Keep logging workouts consistently/);
    assert.ok(prompts[0].includes('Previous progress photo'), 'compares with the previous photo');
    assert.ok(prompts[0].includes('Current progress photo'));
    assert.ok(prompts[0].includes('glutes'), 'glutes analysed');
    assert.ok(prompts[0].includes('stomach'), 'stomach analysed');
    assert.strictEqual((prompts[0].match(/"type":"image_url"/g) || []).length, 2, 'two photos sent to the AI');

    const saved = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const req = indexedDB.open('calorietracker-photos', 1);
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction('photos', 'readonly');
            const get = tx.objectStore('photos').getAll();
            get.onsuccess = () => {
              db.close();
              resolve(get.result.length);
            };
          };
        })
    );
    assert.strictEqual(saved, 2, 'photos stored in IndexedDB');

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    await page.click('#homeFitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('label:has(input[name="fitnessTab"][value="photos"])');
    await page.waitForFunction(() => document.querySelectorAll('.photo-card').length === 2);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: personal maxes can be searched, logged into today and mapped onto alias progress', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const seededWorkouts = {
      '2026-09-14': [
        {
          id: 'prev-bicep',
          name: 'Biceps curl (Dumbbell)',
          bodyPart: 'arms',
          sets: [{ reps: 10, weight: 14 }],
          createdAt: '2026-09-14T10:00:00.000Z',
        },
      ],
    };
    const seededMaxes = {
      'bicep curl': {
        name: 'Bicep Curl',
        bodyPart: 'arms',
        weight: 12,
        reps: 10,
        updatedAt: '2026-09-14T10:00:00.000Z',
      },
      'goblet squat (dumbbell)': {
        name: 'Goblet squat (Dumbbell)',
        bodyPart: 'legs',
        weight: 24,
        reps: 10,
        updatedAt: '2026-09-14T10:00:00.000Z',
      },
      'lateral raise (dumbbell)': {
        name: 'Lateral raise (Dumbbell)',
        bodyPart: 'shoulders',
        weight: 8,
        reps: 12,
        updatedAt: '2026-09-14T10:00:00.000Z',
      },
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.workouts.v1': seededWorkouts, 'calorietracker.maxes.v1': seededMaxes },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.isVisible('#maxSearch'), true);
    assert.strictEqual(await page.locator('.max-item').count(), 3);

    await page.fill('#maxSearch', 'biceps curl');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 1);
    const bicepMax = await page.locator('.max-item').innerText();
    assert.match(bicepMax, /Bicep Curl/);
    assert.match(bicepMax, /12 kg\/arm × 10 reps/);

    await page.fill('#maxSearch', 'zzzz');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 0);
    assert.match(await page.textContent('#maxEmpty'), /No maxes match/);

    // Quick-log a legacy-named max into today even while the workout panel is on another day.
    await page.click('#fitPrevDay');
    await page.waitForFunction(() => document.getElementById('fitDateLabel').textContent === 'Yesterday');
    await page.fill('#maxSearch', 'biceps curl');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 1);
    await page.click('[data-max-log]');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual(await page.inputValue('#exerciseName'), 'Bicep Curl');
    assert.strictEqual((await page.textContent('.set-weight-label')).trim(), 'kg / arm');
    assert.match(await page.textContent('#exerciseLastHint'), /change sets, weight and reps for today/);
    assert.deepStrictEqual(
      await page.locator('[data-set-reps]').evaluateAll((nodes) => nodes.map((node) => node.value)),
      ['10', '10', '10']
    );
    assert.deepStrictEqual(
      await page.locator('[data-set-weight]').evaluateAll((nodes) => nodes.map((node) => node.value)),
      ['12', '12', '12']
    );
    await page.fill('[data-set-reps] >> nth=0', '8');
    await page.fill('[data-set-weight] >> nth=0', '14');
    await page.click('#exerciseSave');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);
    assert.strictEqual((await page.textContent('#fitDateLabel')).trim(), 'Today');
    assert.match(await page.locator('.workout-item').first().innerText(), /Bicep Curl/);
    assert.match(await page.locator('.workout-item').first().innerText(), /8×14 kg\/arm/);

    // A single-dumbbell goblet squat is total weight; lateral raises remain per arm.
    await page.fill('#maxSearch', 'goblet');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 1);
    await page.click('[data-max-log]');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual((await page.textContent('.set-weight-label')).trim(), 'kg total');
    await page.fill('[data-set-reps] >> nth=0', '6');
    await page.fill('[data-set-weight] >> nth=0', '30');
    await page.click('#exerciseSave');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.fill('#exerciseSearch', 'Lateral raise (Dumbbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length > 0);
    await page.locator('.exercise-card', { hasText: 'Lateral raise (Dumbbell)' }).first().click();
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual((await page.textContent('.set-weight-label')).trim(), 'kg / arm');
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.fill('#exerciseSearch', 'Goblet squat (Dumbbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 1);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual((await page.textContent('.set-weight-label')).trim(), 'kg total');
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    const options = await page.locator('#progressExerciseList [data-progress-exercise]').allTextContents();
    assert.deepStrictEqual(options, ['Biceps curl (Dumbbell)', 'Goblet squat (Dumbbell)']);
    assert.match(await page.textContent('#progressSummary'), /2\s*sessions/);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: searching scrolls the search bar to the top and keeps few results tidy', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const seededMaxes = {};
    for (let index = 0; index < 25; index += 1) {
      const name = `Exercise ${String(index).padStart(2, '0')}`;
      seededMaxes[name.toLowerCase()] = {
        name,
        bodyPart: 'arms',
        weight: 10 + index,
        reps: 10,
        updatedAt: '2026-09-14T10:00:00.000Z',
      };
    }
    seededMaxes['bench press'] = {
      name: 'Bench press (Barbell)',
      bodyPart: 'chest',
      weight: 60,
      reps: 8,
      updatedAt: '2026-09-14T10:00:00.000Z',
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.maxes.v1': seededMaxes },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.evaluate(() => document.getElementById('maxSearch').scrollIntoView({ block: 'center' }));
    const topbarHeight = await page.evaluate(() => document.querySelector('.topbar').getBoundingClientRect().height);
    await page.fill('#maxSearch', 'bench');
    await page.waitForFunction(
      (expected) => Math.abs(document.getElementById('maxSearch').getBoundingClientRect().top - expected) <= 2,
      topbarHeight + 8
    );
    assert.strictEqual(await page.locator('.max-item').count(), 1);
    assert.match(await page.getAttribute('.maxes-section', 'class'), /is-searching/);
    await page.fill('#maxSearch', '');
    await page.waitForFunction(() => document.querySelectorAll('.max-item').length === 26);
    assert.doesNotMatch(await page.getAttribute('.maxes-section', 'class'), /is-searching/);

    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.waitForTimeout(150);
    const pickerMetrics = () =>
      page.evaluate(() => {
        const dialog = document.getElementById('exercisePickerDialog');
        const input = document.getElementById('exerciseSearch');
        const body = dialog.querySelector('.sheet-body');
        return {
          dialogTop: dialog.getBoundingClientRect().top,
          dialogHeight: dialog.getBoundingClientRect().height,
          inputTop: input.getBoundingClientRect().top,
          bodyScrollTop: body.scrollTop,
          searching: dialog.classList.contains('is-searching'),
        };
      });
    const before = await pickerMetrics();
    await page.fill('#exerciseSearch', 'zzzz');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length === 0);
    await page.waitForTimeout(250);
    const fewResults = await pickerMetrics();
    assert.strictEqual(fewResults.searching, true);
    assert.ok(
      Math.abs(fewResults.inputTop - before.inputTop) <= 2,
      `search bar stays near the top: ${fewResults.inputTop} vs ${before.inputTop}`
    );
    assert.ok(
      Math.abs(fewResults.dialogHeight - before.dialogHeight) <= 2,
      'picker does not collapse and jump when there are no matches'
    );

    // If the list is scrolled down before a new query, the dialog scrolls itself back so the search bar is at the top.
    await page.fill('#exerciseSearch', 'a');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length > 5);
    await page.evaluate(() => {
      const body = document.querySelector('#exercisePickerDialog .sheet-body');
      body.scrollTop = 300;
      const input = document.getElementById('exerciseSearch');
      input.value = 'press';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForFunction(() => {
      const dialog = document.getElementById('exercisePickerDialog');
      const input = document.getElementById('exerciseSearch');
      const body = dialog.querySelector('.sheet-body');
      return (
        dialog.classList.contains('is-searching') &&
        body.scrollHeight > body.clientHeight &&
        Math.abs(input.getBoundingClientRect().top - (dialog.getBoundingClientRect().top + 8)) <= 2
      );
    });

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: progress uses a searchable exercise list instead of a dropdown', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const workout = (id, name, bodyPart, reps, weight) => ({
      id,
      name,
      bodyPart,
      sets: [{ reps, weight }],
      createdAt: '2026-09-15T10:00:00.000Z',
    });
    const seeded = {
      '2026-09-12': [workout('b1', 'Bench press (Barbell)', 'chest', 10, 40)],
      '2026-09-13': [workout('b2', 'Bench press (Barbell)', 'chest', 8, 50)],
      '2026-09-14': [
        workout('b3', 'Bench press (Barbell)', 'chest', 8, 60),
        workout('s1', 'Squat (Barbell)', 'legs', 10, 60),
      ],
      '2026-09-15': [
        workout('s2', 'Squat (Barbell)', 'legs', 8, 80),
        workout('g1', 'Goblet squat (Dumbbell)', 'legs', 10, 24),
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.workouts.v1': seeded },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    const buttons = page.locator('#progressExerciseList [data-progress-exercise]');
    await page.waitForFunction(
      () => document.querySelectorAll('#progressExerciseList [data-progress-exercise]').length === 3
    );
    assert.strictEqual(await page.locator('#progressExercise').count(), 0, 'dropdown removed');
    assert.match(await page.textContent('#progressSelected'), /Showing progress for Bench press \(Barbell\)/);
    assert.match(await page.textContent('#progressSummary'), /3\s*sessions/);

    await page.evaluate(() => document.getElementById('progressSearch').scrollIntoView({ block: 'center' }));
    await page.fill('#progressSearch', 'squat');
    await page.waitForFunction(() => {
      const input = document.getElementById('progressSearch');
      return (
        Math.abs(
          input.getBoundingClientRect().top - (document.querySelector('.topbar').getBoundingClientRect().height + 8)
        ) <= 2
      );
    });
    assert.deepStrictEqual(await buttons.allTextContents(), ['Squat (Barbell)', 'Goblet squat (Dumbbell)']);
    assert.strictEqual(
      await page.locator('#progressExerciseList [aria-pressed="true"]').textContent(),
      'Squat (Barbell)'
    );
    assert.match(await page.textContent('#progressSelected'), /Showing progress for Squat \(Barbell\)/);
    assert.match(await page.textContent('#progressSummary'), /2\s*sessions/);
    assert.match(await page.textContent('#progressSummary'), /Max weight all time 80 kg/);

    await page.fill('#progressSearch', 'zzzz');
    await page.waitForFunction(() => document.getElementById('progressSearchEmpty').hidden === false);
    assert.match(await page.textContent('#progressSearchEmpty'), /No exercises match/);
    assert.strictEqual(await page.isVisible('#progressCharts'), false);
    assert.strictEqual(await page.isVisible('#progressSelected'), false);
    assert.ok(await page.evaluate(() => document.querySelector('.progress-panel').classList.contains('is-searching')));

    await page.fill('#progressSearch', '');
    await page.waitForFunction(
      () => document.querySelectorAll('#progressExerciseList [data-progress-exercise]').length === 3
    );
    assert.strictEqual(await page.isVisible('#progressCharts'), true);
    await page.click('#progressExerciseList [data-progress-exercise]:has-text("Goblet squat (Dumbbell)")');
    assert.strictEqual(
      await page.locator('#progressExerciseList [aria-pressed="true"]').textContent(),
      'Goblet squat (Dumbbell)'
    );
    assert.match(await page.textContent('#progressSelected'), /Showing progress for Goblet squat \(Dumbbell\)/);
    assert.match(await page.textContent('#progressSummary'), /Max weight all time 24 kg/);

    // Leaving the tab clears any search query for next time.
    await page.fill('#progressSearch', 'squat');
    await page.click('label:has(input[name="fitnessTab"][value="workouts"])');
    await page.click('label:has(input[name="fitnessTab"][value="progress"])');
    await page.waitForSelector('#fitnessProgress:not([hidden])');
    assert.strictEqual(await page.inputValue('#progressSearch'), '');
    assert.strictEqual(await buttons.count(), 3);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: workout calendar shows workouts, calories burnt and PRs broken per day', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const ex = (id, name, bodyPart, reps, weight) => ({
      id,
      name,
      bodyPart,
      sets: [{ reps, weight }],
      createdAt: '2026-09-15T10:00:00.000Z',
    });
    const cardio = (id, name, minutes, kcal) => ({
      id,
      kind: 'cardio',
      name,
      minutes,
      pace: '',
      met: 9.8,
      kcal,
      weightKg: 65,
      createdAt: '2026-09-15T10:00:00.000Z',
    });
    const seeded = {
      '2026-09-10': [ex('a', 'Bench press (Barbell)', 'chest', 8, 60)],
      '2026-09-12': [ex('b', 'Bench press (Barbell)', 'chest', 8, 65), ex('c', 'Squat (Barbell)', 'legs', 5, 80)],
      '2026-09-14': [ex('d', 'Bench press (Barbell)', 'chest', 8, 60), cardio('e', 'Running', 30, 358)],
      '2026-09-15': [ex('f', 'Bench press (Barbell)', 'chest', 8, 70)],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.workouts.v1': seeded },
    });
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.isVisible('#workoutCalendarBtn'), true);
    await page.click('#workoutCalendarBtn');
    await page.waitForSelector('#workoutMonthView:not([hidden])');
    assert.strictEqual(await page.isVisible('#fitnessView'), false);
    assert.strictEqual((await page.textContent('#workoutMonthLabel')).trim(), 'September 2026');
    assert.strictEqual((await page.textContent('#workoutMonthSub')).trim(), '4 of 30 days worked out');
    assert.strictEqual((await page.textContent('#workoutSumDays')).trim(), '4');
    assert.strictEqual((await page.textContent('#workoutSumBurn')).trim(), '395 kcal');
    assert.strictEqual((await page.textContent('#workoutSumAvg')).trim(), '99 kcal');
    assert.strictEqual((await page.textContent('#workoutSumPrs')).trim(), '4');
    assert.strictEqual(await page.locator('.workout-day-cell.worked-out').count(), 4);
    assert.match(await page.locator('[data-workout-day="2026-09-10"]').innerText(), /10[\s\S]*7[\s\S]*1 PR/);
    assert.match(await page.locator('[data-workout-day="2026-09-12"]').innerText(), /12[\s\S]*15[\s\S]*2 PRs/);
    assert.match(await page.locator('[data-workout-day="2026-09-14"]').innerText(), /14[\s\S]*365[\s\S]*0 PRs/);
    assert.match(await page.locator('[data-workout-day="2026-09-15"]').innerText(), /15[\s\S]*8[\s\S]*1 PR/);
    assert.match(
      await page.getAttribute('[data-workout-day="2026-09-12"]', 'aria-label'),
      /worked out, 15 kcal burnt, 2 PRs broken/
    );
    assert.strictEqual(await page.locator('[data-workout-day="2026-09-16"]').isDisabled(), true);

    await page.click('#workoutMonthPrev');
    await page.waitForFunction(() => document.getElementById('workoutMonthLabel').textContent === 'August 2026');
    assert.strictEqual(await page.locator('.workout-day-cell.worked-out').count(), 0);
    assert.strictEqual((await page.textContent('#workoutSumDays')).trim(), '0');
    assert.strictEqual((await page.textContent('#workoutSumBurn')).trim(), '–');
    assert.strictEqual(await page.isVisible('#workoutMonthThis'), true);
    await page.click('#workoutMonthThis');
    await page.waitForFunction(() => document.getElementById('workoutMonthLabel').textContent === 'September 2026');
    assert.strictEqual(await page.isVisible('#workoutMonthThis'), false);

    await page.click('[data-workout-day="2026-09-12"]');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual((await page.textContent('#fitDateSub')).trim(), 'Saturday, 12 September 2026');
    assert.strictEqual(await page.locator('.workout-item').count(), 2);
    await page.click('#workoutCalendarBtn');
    await page.waitForSelector('#workoutMonthView:not([hidden])');
    await page.click('#workoutMonthBack');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.isVisible('#fitnessWorkouts'), true);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: cardio input validation and daily exercise/set limits are enforced', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const seeded = Array.from({ length: 29 }, (_, index) => ({
      id: `seed-${index}`,
      name: 'Bench press (Barbell)',
      bodyPart: 'chest',
      sets: [{ reps: 10, weight: 50 }],
      createdAt: '2026-09-15T10:00:00.000Z',
    }));
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seedGuard: true,
      seed: {
        'calorietracker.settings.v1': MOCK_SETTINGS(server.url),
        'calorietracker.workouts.v1': { [TODAY]: seeded },
      },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          const prompt = String(body.messages[0].content);
          if (prompt.includes('exercise physiologist')) {
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({ choices: [{ message: { content: JSON.stringify({ items: [], total: 0 }) } }] }),
            });
            return;
          }
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      exercises: [
                        { name: 'Squat (Barbell)', sets: [{ reps: 5, weight: 80 }] },
                        { name: 'Bench press (Barbell)', sets: [{ reps: 5, weight: 60 }] },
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
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.locator('.workout-item').count(), 29);

    await page.click('#addCardioBtn');
    await page.waitForSelector('#cardioDialog[open]');
    await page.fill('#cardioName', 'Running');
    for (const invalid of ['', '0', '-5', '601']) {
      await page.fill('#cardioMinutes', invalid);
      await page.click('#cardioSave');
      await page.waitForTimeout(60);
      assert.strictEqual(await page.isVisible('#cardioDialog'), true, `minutes ${JSON.stringify(invalid)} rejected`);
    }
    await page.fill('#cardioMinutes', '30');
    await page.click('#cardioSave');
    await page.waitForFunction(() => !document.getElementById('cardioDialog').open);
    assert.strictEqual(await page.locator('.cardio-item').count(), 1);

    await page.click('#aiWorkoutBtn');
    await page.waitForSelector('#workoutAiDialog[open]');
    await page.fill('#workoutAiInput', 'Squat and bench press');
    await page.click('#workoutAiSubmit');
    await page.waitForFunction(() => !document.getElementById('workoutAiDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 30);
    assert.match(await page.textContent('#toastText'), /Added 1 exercise \(1 skipped — daily limit\)/);

    await page.click('#addExerciseBtn');
    await page.waitForSelector('#exercisePickerDialog[open]');
    await page.fill('#exerciseSearch', 'Squat (Barbell)');
    await page.waitForFunction(() => document.querySelectorAll('.exercise-card').length > 0);
    await page.click('.exercise-card >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    await page.click('#exerciseSave');
    await page.waitForTimeout(80);
    assert.strictEqual(await page.isVisible('#exerciseDialog'), true);
    assert.match(await page.textContent('#toastText'), /already has 30 exercises/);
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    await page.click('[data-workout-edit] >> nth=0');
    await page.waitForSelector('#exerciseDialog[open]');
    for (let index = 0; index < 35; index += 1) await page.click('#addSetBtn');
    assert.strictEqual(await page.locator('[data-set-row]').count(), 30);
    assert.match(await page.textContent('#toastText'), /at most 30 sets/);
    await page.click('#exerciseCancel');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    await page.click('#homeFitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.locator('.workout-item').count(), 30);
    assert.strictEqual(await page.locator('.cardio-item').count(), 1);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: deleting a progress photo during analysis does not resurrect it and Undo restores it', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: { 'calorietracker.settings.v1': MOCK_SETTINGS(server.url) },
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      summary: 'Looks stronger.',
                      parts: { glutes: 'Glutes look firmer.', stomach: 'Waist looks slimmer.' },
                      suggestions: [],
                    }),
                  },
                },
              ],
            }),
          });
        });
      },
    });
    const photoCountInDb = () =>
      page.evaluate(
        () =>
          new Promise((resolve) => {
            const request = indexedDB.open('calorietracker-photos', 1);
            request.onsuccess = () => {
              const db = request.result;
              const tx = db.transaction('photos', 'readonly');
              const get = tx.objectStore('photos').getAll();
              get.onsuccess = () => {
                db.close();
                resolve(get.result.filter((photo) => !photo.deletedAt).length);
              };
            };
          })
      );
    await page.click('#fitnessBtn');
    await page.click('label:has(input[name="fitnessTab"][value="photos"])');
    await page.waitForSelector('#fitnessPhotos:not([hidden])');
    await page.setInputFiles('#progressPhotoInput', { name: 'p.png', mimeType: 'image/png', buffer: PHOTO_PNG });
    await page.waitForSelector('.photo-card');
    await page.click('#analyzePhotosBtn');
    await page.waitForTimeout(120);
    await page.click('[data-photo-delete]');
    await page.waitForFunction(() => document.querySelectorAll('.photo-card').length === 0);
    await page.waitForTimeout(1100);
    assert.strictEqual(await page.locator('.photo-card').count(), 0);
    assert.strictEqual(await photoCountInDb(), 0, 'deleted photo is not written back by the finishing analysis');
    assert.strictEqual(await page.textContent('#analyzePhotosBtn'), 'Analyze progress');
    assert.strictEqual(await page.isDisabled('#analyzePhotosBtn'), true);
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.photo-card').length === 1);
    assert.strictEqual(await page.isEnabled('#analyzePhotosBtn'), true);
    assert.strictEqual(await photoCountInDb(), 1);

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: copy previous day, templates, same as last time, notes, auto max and PR badges', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const yesterday = '2026-09-14';
    const seededLog = {
      [yesterday]: [
        {
          id: 'prev-meal',
          name: 'Chicken rice',
          calories: 520,
          protein: 40,
          carbs: 55,
          fat: 12,
          ingredients: ['chicken', 'rice'],
          group: 'lunch',
          source: 'text',
          createdAt: '2026-09-14T12:00:00.000Z',
        },
      ],
    };
    const seededWorkouts = {
      [yesterday]: [
        {
          id: 'prev-ex',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [
            { reps: 8, weight: 60 },
            { reps: 6, weight: 65 },
          ],
          notes: 'Pause reps',
          createdAt: '2026-09-14T12:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: {
        'calorietracker.log.v1': seededLog,
        'calorietracker.workouts.v1': seededWorkouts,
      },
    });

    await page.click('#copyDayBtn');
    await page.waitForSelector('#copyDayDialog[open]');
    assert.strictEqual(await page.inputValue('#copyDayDate'), yesterday);
    await page.click('#copyDayForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('copyDayDialog').open);
    await page.waitForFunction(() => {
      const stored = JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}');
      return stored['2026-09-15'] && stored['2026-09-15'].length === 1;
    });
    const copied = await page.evaluate(() => ({
      log: JSON.parse(localStorage.getItem('calorietracker.log.v1') || '{}')['2026-09-15'],
      workouts: JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}')['2026-09-15'],
      maxes: JSON.parse(localStorage.getItem('calorietracker.maxes.v1') || '{}'),
    }));
    assert.strictEqual(copied.log.length, 1);
    assert.strictEqual(copied.log[0].name, 'Chicken rice');
    assert.notStrictEqual(copied.log[0].id, 'prev-meal');
    assert.strictEqual(copied.workouts[0].name, 'Bench Press');
    assert.strictEqual(copied.workouts[0].notes, 'Pause reps');
    assert.notStrictEqual(copied.workouts[0].id, 'prev-ex');
    assert.deepStrictEqual(copied.workouts[0].sets, [
      { reps: 8, weight: 60 },
      { reps: 6, weight: 65 },
    ]);
    assert.ok(Object.values(copied.maxes).some((entry) => entry.name === 'Bench Press' && entry.weight === 65));

    // Undo the copy, then copy again to keep it.
    await page.click('#toastAction');
    await page.waitForFunction(() => {
      const stored = JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}');
      return !stored['2026-09-15'];
    });
    await page.click('#copyDayBtn');
    await page.waitForSelector('#copyDayDialog[open]');
    await page.click('#copyDayForm button[type="submit"]');
    await page.waitForFunction(() => !document.getElementById('copyDayDialog').open);

    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    assert.strictEqual(await page.locator('.workout-note').innerText(), 'Pause reps');

    // Save and apply a template.
    await page.click('#templatesBtn');
    await page.waitForSelector('#templatesDialog[open]');
    await page.fill('#templateName', 'Push day');
    await page.click('#saveTemplateBtn');
    await page.waitForSelector('.template-item');
    assert.match(await page.locator('.template-item').innerText(), /Push day/);
    await page.click('[data-template-apply]');
    await page.waitForFunction(() => !document.getElementById('templatesDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 2);
    await page.click('#toastAction');
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 1);

    // Same as last time, notes, PR badge and automatic max update.
    await page.click('[data-workout-edit]');
    await page.waitForSelector('#exerciseDialog[open]');
    assert.strictEqual(await page.inputValue('#exerciseNotes'), 'Pause reps');
    await page.click('#sameAsLastTimeBtn');
    assert.deepStrictEqual(await page.locator('[data-set-reps]').evaluateAll((nodes) => nodes.map((n) => n.value)), [
      '8',
      '6',
    ]);
    assert.deepStrictEqual(await page.locator('[data-set-weight]').evaluateAll((nodes) => nodes.map((n) => n.value)), [
      '60',
      '65',
    ]);
    await page.fill('#exerciseNotes', 'Felt strong');
    await page.fill('[data-set-weight] >> nth=0', '70');
    await page.click('#exerciseSave');
    await page.waitForFunction(() => !document.getElementById('exerciseDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 1);
    assert.strictEqual(await page.locator('.workout-note').innerText(), 'Felt strong');
    assert.strictEqual(await page.locator('.pr-badge').count(), 1);
    const updatedMaxes = await page.evaluate(() => JSON.parse(localStorage.getItem('calorietracker.maxes.v1') || '{}'));
    assert.ok(
      Object.values(updatedMaxes).some(
        (entry) => entry.name === 'Bench Press' && entry.weight === 70 && entry.reps === 8
      )
    );

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('fitness: workout voice only uses history, weekly recap, persistent tabs and update banner', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const yesterday = '2026-09-14';
    const prompts = [];
    const seededWorkouts = {
      [yesterday]: [
        {
          id: 'h1',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [{ reps: 8, weight: 60 }],
          createdAt: '2026-09-14T12:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      seed: {
        'calorietracker.settings.v1': MOCK_SETTINGS(server.url),
        'calorietracker.workouts.v1': seededWorkouts,
      },
      addInitScript: () => {
        class FakeRecognition {
          start() {
            setTimeout(() => {
              if (this.onresult) this.onresult({ results: [[{ transcript: 'bench press 3 sets 8 reps 55 kilos' }]] });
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
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          const prompt = String(body.messages[0].content);
          prompts.push(prompt);
          let payload;
          if (prompt.includes('supportive fitness coach')) {
            payload = {
              summary: 'Solid week of training.',
              wins: ['Logged workouts consistently'],
              suggestions: ['Add one more protein-rich meal on workout days.'],
            };
          } else {
            payload = {
              exercises: [
                { name: 'Bench Press', body_part: 'chest', sets: [{ reps: 8, weight_kg: 55 }] },
                { name: 'Moon Jump', body_part: 'legs', sets: [{ reps: 10, weight_kg: 20 }] },
              ],
            };
          }
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(payload) } }] }),
          });
        });
      },
    });

    assert.strictEqual(await page.isVisible('#mainTabs'), true);
    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('#fitnessBtn');
    await page.waitForTimeout(100);
    assert.strictEqual(await page.isVisible('#fitnessView'), true, 'clicking Workout again never deselects it');
    assert.strictEqual(await page.getAttribute('#fitnessBtn', 'aria-selected'), 'true');
    await page.click('#calorieTabBtn');
    await page.waitForSelector('#dayView:not([hidden])');
    await page.click('#calorieTabBtn');
    await page.waitForTimeout(100);
    assert.strictEqual(await page.isVisible('#dayView'), true);
    assert.strictEqual(await page.getAttribute('#calorieTabBtn', 'aria-selected'), 'true');

    await page.click('#fitnessBtn');
    await page.waitForSelector('#fitnessView:not([hidden])');
    await page.click('#aiWorkoutBtn');
    await page.waitForSelector('#workoutAiDialog[open]');
    assert.strictEqual(await page.isVisible('#workoutAiMic'), true);
    await page.click('#workoutAiMic');
    await page.waitForFunction(() => !document.getElementById('workoutAiDialog').open);
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 1);
    const stored = await page.evaluate(
      () => JSON.parse(localStorage.getItem('calorietracker.workouts.v1'))['2026-09-15']
    );
    assert.strictEqual(stored.length, 1);
    assert.match(stored[0].name, /Bench press/i);
    assert.ok(prompts[0].includes('Exercises this user has already logged'));
    assert.ok(prompts[0].includes('Bench press (Barbell)'));
    assert.match(await page.textContent('#toastText'), /1 not in your history/);

    await page.click('#weeklyRecapBtn');
    await page.waitForSelector('#weeklyRecapDialog[open]');
    await page.waitForSelector('#weeklyRecapContent:not([hidden])');
    assert.match(await page.textContent('#weeklyRecapSummary'), /Solid week/);
    assert.match(await page.textContent('#weeklyRecapWins'), /Logged workouts consistently/);
    assert.match(await page.textContent('#weeklyRecapSuggestions'), /protein-rich meal/);
    assert.ok(prompts.some((prompt) => prompt.includes('supportive fitness coach') && prompt.includes('2026-09-15')));
    await page.click('#weeklyRecapDone');
    await page.waitForFunction(() => !document.getElementById('weeklyRecapDialog').open);

    await page.evaluate(() => window.showUpdateBanner());
    await page.waitForSelector('#updateBanner:not([hidden])');
    assert.match(await page.textContent('#updateBanner'), /new version/i);
    assert.strictEqual((await page.textContent('#updateReloadBtn')).trim(), 'Reload');

    // Delete the added exercise and restore it from Settings → Recently deleted.
    await page.click('[data-workout-delete]');
    await page.waitForFunction(() => document.querySelectorAll('.workout-item').length === 0);
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    await page.waitForSelector('#trashList .trash-item');
    assert.match(await page.textContent('#trashList'), /Bench press/i);
    await page.click('#trashList .trash-item [data-trash-restore]');
    await page.waitForFunction(() => {
      const stored = JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}');
      return stored['2026-09-15'] && stored['2026-09-15'].length === 1;
    });

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});

test('home AI answers from recent data, logs to days with undo, and settings restores deleted items', async () => {
  const server = await startServer();
  const browser = await launchBrowser();
  try {
    const yesterday = '2026-09-14';
    const prompts = [];
    const seededLog = {
      [yesterday]: [
        {
          id: 'm-chicken',
          name: 'Chicken bowl',
          calories: 500,
          protein: 40,
          carbs: 45,
          fat: 15,
          ingredients: ['chicken', 'rice'],
          group: 'lunch',
          source: 'text',
          createdAt: '2026-09-14T12:00:00.000Z',
        },
      ],
    };
    const seededWorkouts = {
      [yesterday]: [
        {
          id: 'w-bench',
          name: 'Bench Press',
          bodyPart: 'chest',
          sets: [{ reps: 8, weight: 60 }],
          createdAt: '2026-09-14T12:00:00.000Z',
        },
      ],
    };
    const { context, page, errors } = await openApp(browser, server.url, {
      date: [2026, 8, 15, 10, 30],
      startView: 'home',
      seed: {
        'calorietracker.settings.v1': MOCK_SETTINGS(server.url),
        'calorietracker.log.v1': seededLog,
        'calorietracker.workouts.v1': seededWorkouts,
        'calorietracker.weights.v1': { [yesterday]: 70 },
        'calorietracker.maxes.v1': {
          'bench press': {
            name: 'Bench Press',
            bodyPart: 'chest',
            weight: 60,
            reps: 8,
            updatedAt: '2026-09-14T12:00:00.000Z',
          },
        },
      },
      addInitScript: () => {
        class FakeRecognition {
          start() {
            setTimeout(() => {
              if (this.onresult) this.onresult({ results: [[{ transcript: 'two eggs for breakfast' }]] });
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
      setupPage: async (page) => {
        await page.route('**/mock/chat/completions', async (route) => {
          const body = route.request().postDataJSON();
          const prompt = String(body.messages[0].content);
          prompts.push(prompt);
          let payload;
          if (prompt.includes('How many calories')) {
            payload = { reply: 'You ate about 500 kcal yesterday.', actions: [] };
          } else {
            payload = {
              reply: 'Logged everything for you.',
              actions: [
                {
                  type: 'add_meals',
                  date: yesterday,
                  meals: [
                    {
                      name: 'Toast',
                      calories: 180,
                      protein: 6,
                      carbs: 30,
                      fat: 4,
                      ingredients: ['bread'],
                      group: 'breakfast',
                    },
                  ],
                },
                {
                  type: 'add_workout',
                  date: '2026-09-15',
                  exercises: [
                    {
                      name: 'Squat',
                      bodyPart: 'legs',
                      sets: [{ reps: 8, weight: 80 }],
                      notes: 'Deep',
                    },
                  ],
                },
                {
                  type: 'add_cardio',
                  date: yesterday,
                  name: 'Running',
                  minutes: 20,
                  pace: '5:30 /km',
                },
                { type: 'add_weight', date: '2026-09-15', weight: 72.5 },
                { type: 'set_max', name: 'Squat', weight: 80, reps: 8 },
              ],
            };
          }
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(payload) } }] }),
          });
        });
      },
    });

    assert.strictEqual(await page.isVisible('#homeAiInput'), true);
    assert.strictEqual(await page.isVisible('[data-voice-target="homeAiInput"]'), true);
    await page.click('[data-voice-target="homeAiInput"]');
    await page.waitForFunction(() => document.getElementById('homeAiInput').value === 'two eggs for breakfast');
    await page.fill('#homeAiInput', 'How many calories did I eat yesterday?');
    await page.click('#homeAiSend');
    await page.waitForSelector('#homeAiResult:not([hidden])');
    assert.match(await page.textContent('#homeAiReply'), /500 kcal yesterday/);
    assert.ok(prompts[0].includes('Chicken bowl'));
    assert.ok(prompts[0].includes('Bench Press'));
    assert.ok(prompts[0].includes('"weight":70'));

    await page.fill('#homeAiInput', 'Log my day, weight and squat max');
    await page.click('#homeAiSend');
    await page.waitForFunction(
      () => document.getElementById('homeAiReply').textContent === 'Logged everything for you.'
    );
    const applied = await page.evaluate(() => ({
      log: JSON.parse(localStorage.getItem('calorietracker.log.v1') || '{}')['2026-09-14'],
      today: JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}')['2026-09-15'],
      yesterday: JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}')['2026-09-14'],
      weights: JSON.parse(localStorage.getItem('calorietracker.weights.v1') || '{}'),
      maxes: JSON.parse(localStorage.getItem('calorietracker.maxes.v1') || '{}'),
    }));
    assert.strictEqual(applied.log.length, 2);
    assert.strictEqual(applied.log[1].name, 'Toast');
    assert.strictEqual(applied.today[0].name, 'Squat');
    assert.strictEqual(applied.today[0].notes, 'Deep');
    assert.ok(applied.yesterday.some((entry) => entry.kind === 'cardio' && entry.name === 'Running'));
    assert.strictEqual(applied.weights['2026-09-15'], 72.5);
    assert.ok(Object.values(applied.maxes).some((entry) => entry.name === 'Squat' && entry.weight === 80));

    await page.click('#toastAction');
    await page.waitForFunction(() => {
      const stored = JSON.parse(localStorage.getItem('calorietracker.log.v1') || '{}');
      return stored['2026-09-14'] && stored['2026-09-14'].length === 1;
    });
    const undone = await page.evaluate(() => ({
      today: JSON.parse(localStorage.getItem('calorietracker.workouts.v1') || '{}')['2026-09-15'],
      weights: JSON.parse(localStorage.getItem('calorietracker.weights.v1') || '{}'),
      maxes: JSON.parse(localStorage.getItem('calorietracker.maxes.v1') || '{}'),
    }));
    assert.strictEqual(undone.today, undefined);
    assert.strictEqual(undone.weights['2026-09-15'], undefined);
    assert.ok(!Object.values(undone.maxes).some((entry) => entry.name === 'Squat'));

    // Delete a meal, restore it from Settings, and check expired trash is purged.
    await page.click('#homeCalorieBtn');
    await page.waitForSelector('#dayView:not([hidden])');
    await page.click('#prevDay');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 1);
    await page.click('.meal-delete');
    await page.waitForFunction(() => document.querySelectorAll('.meal').length === 0);
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    await page.waitForSelector('#trashList .trash-item');
    assert.match(await page.textContent('#trashList'), /Chicken bowl/);
    await page.click('#trashList .trash-item [data-trash-restore]');
    await page.waitForFunction(() => {
      const stored = JSON.parse(localStorage.getItem('calorietracker.log.v1') || '{}');
      return stored['2026-09-14'] && stored['2026-09-14'].length === 1;
    });
    await page.evaluate(() => {
      const items = JSON.parse(localStorage.getItem('calorietracker.trash.v1') || '[]');
      items.push({
        id: 'old-item',
        kind: 'meal',
        label: 'Old expired meal',
        deletedAt: Date.now() - 8 * 24 * 60 * 60 * 1000,
        data: { id: 'old-meal', name: 'Old meal', calories: 100 },
      });
      localStorage.setItem('calorietracker.trash.v1', JSON.stringify(items));
    });
    await page.click('#settingsClose');
    await page.waitForFunction(() => !document.getElementById('settingsDialog').open);
    await page.click('#settingsBtn');
    await page.waitForSelector('#settingsDialog[open]');
    await page.waitForTimeout(150);
    assert.doesNotMatch(await page.textContent('#trashList'), /Old expired meal/);
    await page.click('#settingsClose');

    assert.deepStrictEqual(errors, []);
    await context.close();
  } finally {
    await browser.close();
    await server.close();
  }
});
