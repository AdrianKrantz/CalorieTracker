import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const index = read('index.html');
const sw = read('sw.js');

const problems = [];

const swCache = /const CACHE = 'calorietracker-v(\d+)'/.exec(sw);
if (!swCache) problems.push("sw.js: CACHE name 'calorietracker-vN' not found");
const cacheVersion = swCache ? swCache[1] : null;

const assetsBlock = /const ASSETS = \[([\s\S]*?)\];/.exec(sw);
if (!assetsBlock) problems.push('sw.js: ASSETS list not found');
const assets = assetsBlock ? [...assetsBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];

const indexScripts = [...index.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
const indexStyles = [...index.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map((m) => m[1]);
const indexIcons = [...index.matchAll(/href="(icons\/[^"]+)"/g)].map((m) => m[1]);

// 1. Every script/style/icon referenced by index.html must be in ASSETS with the exact same URL.
for (const ref of [...new Set([...indexScripts, ...indexStyles, ...indexIcons])]) {
  const asset = assets.find((a) => a.replace(/^\.\//, '') === ref);
  if (!asset) problems.push(`asset missing from sw.js ASSETS: ${ref}`);
}
for (const required of ['./', './index.html', './manifest.json']) {
  if (!assets.includes(required)) problems.push(`sw.js ASSETS missing ${required}`);
}

// 2. Every ASSETS file must exist.
for (const asset of assets) {
  if (asset === './') continue;
  const rel = asset.replace(/^\.\//, '').split('?')[0];
  if (!fs.existsSync(path.join(ROOT, rel))) problems.push(`ASSETS file does not exist: ${asset}`);
}

// 3. All versioned app assets (scripts + styles) must use the same version as CACHE.
if (cacheVersion) {
  for (const ref of [...indexScripts, ...indexStyles]) {
    const v = /\?v=(\d+)$/.exec(ref);
    if (!v) problems.push(`asset has no ?v=N: ${ref}`);
    else if (v[1] !== cacheVersion) problems.push(`asset version mismatch (CACHE v${cacheVersion}): ${ref}`);
  }
}

// 4. Every file under js/ must be loaded by index.html (no forgotten scripts) and listed in ASSETS.
const jsFiles = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(rel);
    else if (entry.name.endsWith('.js')) jsFiles.push(rel);
  }
};
walk('js');
for (const file of jsFiles) {
  if (!indexScripts.some((s) => s.split('?')[0] === file)) problems.push(`js file not loaded by index.html: ${file}`);
  if (!assets.some((a) => a.replace(/^\.\//, '').split('?')[0] === file))
    problems.push(`js file not in sw.js ASSETS: ${file}`);
}
for (const script of indexScripts) {
  const rel = script.split('?')[0];
  if (rel.startsWith('js/') && !jsFiles.includes(rel)) problems.push(`index.html loads missing script: ${script}`);
}

// 5. Every exercise-library image must exist locally.
const library = read('js/exercise-library.js');
const exerciseImages = [...library.matchAll(/image:\s*'([^']+)'/g)].map((m) => m[1]);
if (!exerciseImages.length) problems.push('exercise-library.js: no local exercise images found');
for (const image of exerciseImages) {
  if (!fs.existsSync(path.join(ROOT, image))) problems.push(`exercise image does not exist: ${image}`);
}

if (problems.length) {
  console.error('Asset check failed:\n' + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log(
  `Asset check passed (${indexScripts.length} scripts, ${assets.length} cached assets, ${exerciseImages.length} exercise images, cache v${cacheVersion}).`
);
