import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT, dutchHits, firstPersonHits } from './helpers.mjs';

function loadSeasonPacks() {
  const dir = path.join(ROOT, 'js/seasons');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !['registry.js', 'index.js'].includes(f));
  const packs = [];
  for (const file of files) {
    let pack = null;
    vm.runInNewContext(fs.readFileSync(path.join(dir, file), 'utf8'), {
      registerSeason: (p) => {
        pack = p;
      },
    });
    assert.ok(pack, `${file} did not call registerSeason`);
    packs.push({ file, ...pack });
  }
  return packs;
}

function loadBaseContent() {
  const src = fs.readFileSync(path.join(ROOT, 'js/content.js'), 'utf8');
  return vm.runInNewContext(`${src}\n;({ GREETING_TERMS, GREETING_OPENERS, GREETING_EMOJIS, PRAISE_MESSAGES })`, {});
}

const packs = loadSeasonPacks();
const base = loadBaseContent();
const byKey = Object.fromEntries(packs.map((p) => [p.key, p]));

test('all seasonal themes are registered as one data pack per file', () => {
  assert.deepStrictEqual(packs.map((p) => p.key).sort(), [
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
  ]);
  for (const p of packs) {
    assert.strictEqual(p.file, `${p.key}.js`, 'file name matches key');
    assert.strictEqual(typeof p.matches, 'function', `${p.key} matches function`);
    assert.strictEqual(typeof p.priority, 'number', `${p.key} priority`);
    assert.ok(p.greetingTerms.length >= 25, `${p.key} greeting terms`);
    assert.ok(p.emojis.length >= 8, `${p.key} emojis`);
    assert.ok(p.praise.length >= 25, `${p.key} praise`);
    assert.ok(p.bulbColors.length >= 6, `${p.key} bulb palette`);
    assert.ok(p.motifColors.length >= 6, `${p.key} motif palette`);
    assert.ok(p.motifs.length >= 5, `${p.key} motifs`);
    for (const [name, list] of [
      ['greetingTerms', p.greetingTerms],
      ['emojis', p.emojis],
      ['praise', p.praise],
      ['bulbColors', p.bulbColors],
      ['motifColors', p.motifColors],
    ]) {
      assert.strictEqual(new Set(list).size, list.length, `${p.key} ${name} has no duplicates`);
      assert.ok(
        list.every((x) => typeof x === 'string' && x.trim().length > 0),
        `${p.key} ${name} non-empty strings`
      );
    }
    assert.ok(
      p.motifs.every((m) => typeof m.rotate === 'boolean' && typeof m.paths === 'string' && m.paths.length > 10),
      `${p.key} motifs valid`
    );
  }
  const priorities = packs.map((p) => p.priority);
  assert.strictEqual(new Set(priorities).size, priorities.length, 'priorities unique');
  assert.strictEqual(byKey['kings-day'].priority, Math.max(...priorities), "King's Day has top priority");
});

test("Dutch wording and the Dutch flag appear on King's Day only", () => {
  for (const p of packs) {
    const texts = [...p.greetingTerms, ...p.praise];
    const hasDutch = texts.some((t) => dutchHits(t).length > 0);
    const hasFlag = p.emojis.includes('🇳🇱');
    if (p.key === 'kings-day') {
      assert.ok(hasDutch, "King's Day must keep Dutch wording");
      assert.ok(hasFlag, "King's Day includes the Dutch flag");
    } else {
      assert.strictEqual(hasDutch, false, `${p.key} must not contain Dutch words`);
      assert.strictEqual(hasFlag, false, `${p.key} must not show the Dutch flag`);
    }
  }
  for (const item of [...base.GREETING_TERMS, ...base.PRAISE_MESSAGES]) {
    assert.deepStrictEqual(dutchHits(item), [], `base content must not contain Dutch: ${item}`);
  }
});

test('praise messages never use first person', () => {
  for (const p of packs) {
    for (const line of p.praise) {
      assert.deepStrictEqual(firstPersonHits(line), [], `${p.key} praise uses first person: ${line}`);
    }
  }
  for (const line of base.PRAISE_MESSAGES) {
    assert.deepStrictEqual(firstPersonHits(line), [], `base praise uses first person: ${line}`);
  }
});

test('base lists stay rich and bilingual', () => {
  assert.ok(base.GREETING_TERMS.length >= 50, 'base greeting terms');
  assert.ok(base.GREETING_EMOJIS.length >= 10, 'base greeting emojis');
  assert.ok(base.PRAISE_MESSAGES.length >= 150, 'base praise messages');
  assert.deepStrictEqual(Object.keys(base.GREETING_OPENERS).sort(), ['afternoon', 'evening', 'morning', 'night']);
  assert.ok(
    base.GREETING_TERMS.some((t) => /[آ-ی]/.test(t)),
    'Persian script in base greeting terms'
  );
  assert.ok(
    base.PRAISE_MESSAGES.some((t) => /[آ-ی]/.test(t)),
    'Persian script in base praise'
  );
  assert.ok(
    base.GREETING_TERMS.some((t) => t === 'Budapest princess'),
    'Budapest references kept'
  );
  assert.ok(
    base.PRAISE_MESSAGES.some((t) => /Budapest/.test(t)),
    'Budapest praise kept'
  );
});

test('no hardcoded years or "{year}" leftovers in content', () => {
  for (const p of packs) {
    for (const text of [...p.greetingTerms, ...p.praise]) {
      assert.ok(!/\b(19|20)\d{2}\b/.test(text), `${p.key} has a literal year: ${text}`);
    }
  }
  for (const text of [...base.GREETING_TERMS, ...base.PRAISE_MESSAGES]) {
    assert.ok(!/\b(19|20)\d{2}\b/.test(text), `base content has a literal year: ${text}`);
  }
  const newYear = byKey['new-year'];
  assert.ok(
    newYear.greetingTerms.some((t) => t.includes('{year}')),
    'New Year greeting fills {year}'
  );
  assert.ok(
    newYear.praise.some((t) => t.includes('{year}')),
    'New Year praise fills {year}'
  );
});
