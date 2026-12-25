'use strict';

/* ---------- settings ---------- */

function fillSettingsForm() {
  el.sApiKey.value = settings.apiKey || '';
  el.sBaseUrl.value = settings.baseUrl || DEFAULT_SETTINGS.baseUrl;
  el.sModel.value = settings.model || DEFAULT_SETTINGS.model;
  el.sFavourites.checked = settings.showFavourites !== false;
  el.sSeasonalThemes.checked = settings.showSeasonalThemes !== false;
  const sexRadio = document.querySelector(
    `input[name="profileSex"][value="${settings.profileSex === 'man' ? 'man' : 'woman'}"]`
  );
  if (sexRadio) sexRadio.checked = true;
  if (el.habitSummary) el.habitSummary.textContent = typeof habitSummaryText === 'function' ? habitSummaryText() : '';
  el.sCal.value = String(settings.targets.calories);
  el.sPro.value = String(settings.targets.protein);
  el.sCarb.value = String(settings.targets.carbs);
  el.sFat.value = String(settings.targets.fat);
  const themeRadio = document.querySelector(`input[name="theme"][value="${normalizeTheme(settings.theme)}"]`);
  if (themeRadio) themeRadio.checked = true;
  syncThemeLock(isKingsDayActive());
}

function saveSettingsForm() {
  const previousTheme = settings.theme;
  settings.apiKey = el.sApiKey.value.trim().slice(0, LIMITS.apiKey);
  settings.baseUrl = el.sBaseUrl.value.trim().slice(0, LIMITS.baseUrl) || DEFAULT_SETTINGS.baseUrl;
  settings.model = el.sModel.value.trim().slice(0, LIMITS.model) || DEFAULT_SETTINGS.model;
  settings.showFavourites = el.sFavourites.checked;
  settings.showSeasonalThemes = el.sSeasonalThemes.checked;
  const sexRadio = document.querySelector('input[name="profileSex"]:checked');
  settings.profileSex = sexRadio && sexRadio.value === 'man' ? 'man' : 'woman';
  const themeRadio = document.querySelector('input[name="theme"]:checked');
  // King's Day locks the orange theme; the saved choice must stay untouched for the next day.
  if (!isKingsDayActive()) settings.theme = normalizeTheme(themeRadio ? themeRadio.value : settings.theme);
  settings.targets = {
    calories: positiveOr(el.sCal.value, DEFAULT_SETTINGS.targets.calories, LIMITS.targetCalories),
    protein: positiveOr(el.sPro.value, DEFAULT_SETTINGS.targets.protein, LIMITS.targetMacro),
    carbs: positiveOr(el.sCarb.value, DEFAULT_SETTINGS.targets.carbs, LIMITS.targetMacro),
    fat: positiveOr(el.sFat.value, DEFAULT_SETTINGS.targets.fat, LIMITS.targetMacro),
  };
  saveSettings();
  applyTheme(settings.theme);
  renderAll();
  return settings.theme !== previousTheme;
}

/* ---------- install / platform hints ---------- */

function isStandalone() {
  return (
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true
  );
}

function isIOS() {
  const ua = navigator.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function installHintText() {
  if (isStandalone()) return 'FitnessTracker is already installed on this device.';
  if (isIOS()) return 'On iPhone: open this page in Safari, tap the Share button, then choose “Add to Home Screen”.';
  return 'On Android: open this page in Chrome, tap the ⋮ menu, then choose “Install app” or “Add to Home screen”.';
}

function setupInstallUI() {
  el.installHint.textContent = installHintText();

  if (isIOS() && !isStandalone()) {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(IOS_HINT_KEY) === '1';
    } catch {
      /* storage blocked */
    }
    el.iosHint.hidden = dismissed;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    el.installBtn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    el.installBtn.hidden = true;
  });
}
