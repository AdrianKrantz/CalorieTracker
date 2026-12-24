'use strict';

function normalizeTheme(value) {
  if (value === 'princess-dark') return 'princess-dark';
  if (value === 'black-red' || value === 'midnight') return 'black-red';
  return 'princess';
}

function isKingsDayActive(date) {
  const season = seasonInfo(date || new Date());
  return Boolean(season && season.key === 'kings-day');
}

function syncThemeLock(forced) {
  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.disabled = forced;
  });
  if (el.themeLockHint) el.themeLockHint.hidden = !forced;
}

function isDarkTheme(theme) {
  const name = normalizeTheme(theme);
  return name === 'princess-dark' || name === 'black-red';
}

function applyTheme(theme) {
  // On King's Day every theme is orange and cannot be changed.
  const forcedOrange = isKingsDayActive();
  const name = forcedOrange ? 'orange' : normalizeTheme(theme);
  const dark = isDarkTheme(name);
  document.documentElement.dataset.theme = name;
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[name]);
  const schemeMeta = document.querySelector('meta[name="color-scheme"]');
  if (schemeMeta) schemeMeta.setAttribute('content', dark ? 'dark' : 'light');
  // Android reads the manifest for system bars when installed, so swap it for dark themes too.
  const manifest = document.querySelector('link[rel="manifest"]');
  if (manifest) manifest.setAttribute('href', dark ? 'manifest-dark.json' : 'manifest.json');
  syncThemeLock(forcedOrange);
  updateGreeting(forcedOrange ? 'princess' : name);
}

function isPrincessTheme(theme) {
  const name = normalizeTheme(theme);
  return name === 'princess' || name === 'princess-dark';
}
