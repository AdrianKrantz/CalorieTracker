import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexFile = path.join(ROOT, 'index.html');
const swFile = path.join(ROOT, 'sw.js');

const sw = fs.readFileSync(swFile, 'utf8');
const index = fs.readFileSync(indexFile, 'utf8');

const cacheMatch = /const CACHE = 'calorietracker-v(\d+)'/.exec(sw);
if (!cacheMatch) {
  console.error("Could not find CACHE = 'calorietracker-vN' in sw.js");
  process.exit(1);
}
const next = String(Number(cacheMatch[1]) + 1);

const bump = (text) =>
  text
    .replace(/(\.?\/?styles\.css\?v=)\d+/g, (m, prefix) => prefix + next)
    .replace(/(\.?\/?js\/[\w./-]+\.js\?v=)\d+/g, (m, prefix) => prefix + next);

const nextSw = bump(sw.replace(/const CACHE = 'calorietracker-v\d+'/, `const CACHE = 'calorietracker-v${next}'`));
const nextIndex = bump(index);

if (!/\?v=/.test(nextIndex)) {
  console.error('No ?v=N asset references found in index.html');
  process.exit(1);
}

fs.writeFileSync(swFile, nextSw, 'utf8');
fs.writeFileSync(indexFile, nextIndex, 'utf8');

console.log(`Bumped asset/cache version to v${next}.`);
console.log('Next: run npm run check:assets and npm test before pushing.');
