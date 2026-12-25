import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

export function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      let pathname = decodeURIComponent(url.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const file = path.join(ROOT, pathname);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(file).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}/`,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

export function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/opt/google/chrome/chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find((file) => fs.existsSync(file)) || null;
}

export async function launchBrowser() {
  const executablePath = findChrome();
  if (executablePath) return chromium.launch({ executablePath, headless: true });
  try {
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    throw new Error('Google Chrome was not found. Set CHROME_PATH or install Chrome.');
  }
}

/**
 * Opens the app in a mobile context.
 * opts.date: [year, monthIndex, day, hour, minute] to freeze the clock (device-local time).
 * opts.theme: saved theme in localStorage ('princess' | 'princess-dark' | 'black-red').
 * opts.seed: extra localStorage entries (values are JSON-stringified unless strings).
 * opts.viewport: {width, height}.
 */
export async function openApp(browser, baseUrl, opts = {}) {
  const context = await browser.newContext({
    viewport: opts.viewport || { width: 390, height: 844 },
    deviceScaleFactor: opts.scale || 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: opts.reducedMotion || 'no-preference',
    colorScheme: opts.colorScheme || 'light',
    userAgent: MOBILE_UA,
  });
  await context.addInitScript(
    (cfg) => {
      if (cfg.date) {
        const RealDate = Date;
        const [y, m0, d, h, min] = cfg.date;
        class FakeDate extends RealDate {
          constructor(...args) {
            if (args.length === 0) super(y, m0, d, h, min, 0);
            else super(...args);
          }
          static now() {
            return new RealDate(y, m0, d, h, min, 0).getTime();
          }
        }
        window.Date = FakeDate;
      }
      if (cfg.seedGuard && localStorage.getItem('__seed_done')) return;
      if (cfg.seedGuard) localStorage.setItem('__seed_done', '1');
      if (cfg.dismissHint) localStorage.setItem('calorietracker.installHintDismissed', '1');
      if (cfg.theme) {
        localStorage.setItem(
          'calorietracker.settings.v1',
          JSON.stringify({
            apiKey: '',
            baseUrl: 'https://api.deepseek.com/v1',
            model: 'deepseek-chat',
            theme: cfg.theme,
            targets: { calories: 2000, protein: 120, carbs: 250, fat: 70 },
          })
        );
      }
      if (cfg.seed) {
        for (const [key, value] of Object.entries(cfg.seed)) {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        }
      }
    },
    {
      date: opts.date || null,
      theme: opts.theme || null,
      seed: opts.seed || null,
      seedGuard: Boolean(opts.seedGuard),
      dismissHint: opts.dismissHint !== false,
    }
  );
  if (opts.addInitScript) await context.addInitScript(opts.addInitScript);
  const page = await context.newPage();
  if (opts.setupPage) await opts.setupPage(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console: ' + m.text());
  });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  if (opts.startView !== 'home') {
    await page.waitForSelector('#homeCalorieBtn');
    await page.click('#homeCalorieBtn');
    await page.waitForSelector('#dayView:not([hidden])');
  }
  await page.waitForTimeout(opts.settle ?? 250);
  return { context, page, errors };
}

export async function enterDayView(page) {
  if (await page.isVisible('#homeView')) {
    await page.click('#homeCalorieBtn');
    await page.waitForSelector('#dayView:not([hidden])');
  }
}

export async function enterHomeView(page) {
  if (!(await page.isVisible('#homeView'))) {
    await page.click('#homeBtn');
    await page.waitForSelector('#homeView:not([hidden])');
  }
}

export async function waitToastHidden(page) {
  await page.waitForFunction(() => document.getElementById('toast').hidden === true);
}

export async function addMealViaTextDialog(page, { name = 'Test meal', calories = 350, protein, group } = {}) {
  await page.click('#textLogBtn');
  await page.waitForSelector('#textDialog[open]');
  await page.fill('#textInput', 'placeholder meal');
  await page.click('#textAnalyze');
  await page.waitForSelector('#editorDialog[open]');
  await page.waitForSelector('#editorError:not([hidden])');
  await page.fill('#fName', String(name));
  await page.fill('#fCal', String(calories));
  if (protein !== undefined) await page.fill('#fPro', String(protein));
  if (group) await page.click(`.segment label:has-text("${group}")`);
  await page.click('#editorSave');
  await page.waitForFunction(() => !document.getElementById('editorDialog').open);
  await page.waitForSelector('.meal');
}

export async function readToastAfterMeal(page, name = 'Toast meal') {
  await addMealViaTextDialog(page, { name, calories: 100 });
  await page.waitForFunction(() => !document.getElementById('toast').hidden);
  return (await page.textContent('#toast')).trim();
}

export const DUTCH_WORDS = [
  'goedemorgen',
  'goedemiddag',
  'goedenavond',
  'mooi',
  'mooie',
  'meid',
  'meisje',
  'schat',
  'schatje',
  'lieverd',
  'koninklijk',
  'koningin',
  'prinses',
  'tulp',
  'tulpen',
  'lente',
  'zomer',
  'vakantie',
  'strand',
  'ijs',
  'ijsje',
  'zonnebloem',
  'bloem',
  'bloemen',
  'bloemetjes',
  'bloesem',
  'paas',
  'pasen',
  'paashaas',
  'eitje',
  'konijn',
  'stroopwafel',
  'koek',
  'tompouce',
  'kroontje',
  'vlaggen',
  'gezellig',
  'hollands',
  'nederland',
  'vrijmarkt',
  'koningsdag',
  'koningsnacht',
  'zonnetje',
  'strandbarbie',
  'oranje',
  'boven',
];

export function dutchHits(text) {
  const words = text.toLowerCase().match(/[a-zà-ÿ]+/g) || [];
  return DUTCH_WORDS.filter((d) => words.some((w) => w === d || w.startsWith(d)));
}

export function firstPersonHits(text) {
  const stripped = text.replace(/\{year\}/g, '');
  return /\b(me|my|mine|i)\b/i.test(stripped) ? [text] : [];
}

export function checkMotifGeometry(motifs, width, height) {
  const problems = [];
  for (let i = 0; i < motifs.length; i += 1) {
    const a = motifs[i];
    const ra = (a.size / 2) * Math.SQRT2;
    if (a.cx - ra < -0.5 || a.cx + ra > width + 0.5 || a.cy - ra < -0.5 || a.cy + ra > height + 0.5) {
      problems.push(`motif ${i} outside viewport`);
    }
    for (let j = i + 1; j < motifs.length; j += 1) {
      const b = motifs[j];
      const rb = (b.size / 2) * Math.SQRT2;
      if (Math.hypot(a.cx - b.cx, a.cy - b.cy) < ra + rb + 11.5) problems.push(`motifs ${i},${j} overlap`);
    }
  }
  return problems;
}
