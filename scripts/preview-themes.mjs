import fs from 'node:fs';
import path from 'node:path';
import { ROOT, launchBrowser, openApp, startServer } from '../tests/helpers.mjs';

const OUT_DIR = path.join(ROOT, 'previews');

const server = await startServer();
const browser = await launchBrowser();
try {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Find the next occurrence of every registered seasonal theme using the app's own calendar.
  const today = new Date();
  const probe = await openApp(browser, server.url, {
    date: [today.getFullYear(), today.getMonth(), today.getDate(), 12, 0],
  });
  const sampleDates = await probe.page.evaluate(() => {
    const found = {};
    const start = new Date();
    for (let i = 0; i < 800; i += 1) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12, 0, 0);
      const s = seasonInfo(d);
      if (s && !found[s.key]) found[s.key] = [d.getFullYear(), d.getMonth(), d.getDate()];
    }
    return { keys: SEASON_ORDER.map((p) => p.key), found };
  });
  await probe.context.close();

  for (const key of sampleDates.keys) {
    const date = sampleDates.found[key];
    if (!date) {
      console.warn(`skipping ${key}: no occurrence found in the next 800 days`);
      continue;
    }
    const { context, page } = await openApp(browser, server.url, {
      date: [date[0], date[1], date[2], 10, 30],
      scale: 2,
    });
    const file = path.join(OUT_DIR, `${key}.png`);
    await page.screenshot({ path: file });
    const season = await page.evaluate(() => seasonInfo(new Date()).key);
    console.log(`${path.relative(ROOT, file)}  (${date.join('-')}, season=${season})`);
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
