'use strict';

/* ---------- events ---------- */

function bindEvents() {
  el.homeBtn.addEventListener('click', () => setView('home'));
  el.homeCalorieBtn.addEventListener('click', () => setView('day'));
  el.homeFitnessBtn.addEventListener('click', () => setView('fitness'));
  if (el.calorieTabBtn) {
    el.calorieTabBtn.addEventListener('click', () => {
      if (view !== 'day' && view !== 'month') setView('day');
    });
  }
  if (el.fitnessBtn) {
    el.fitnessBtn.addEventListener('click', () => {
      if (view !== 'fitness' && view !== 'workoutMonth') setView('fitness');
    });
  }
  if (el.updateReloadBtn) el.updateReloadBtn.addEventListener('click', () => window.location.reload());
  if (el.copyDayBtn) el.copyDayBtn.addEventListener('click', openCopyDayDialog);

  el.prevDay.addEventListener('click', () => {
    if (currentDate <= MIN_DATE_KEY) return;
    currentDate = shiftKey(currentDate, -1);
    renderAll();
  });

  el.nextDay.addEventListener('click', () => {
    if (currentDate >= todayKey()) return;
    currentDate = shiftKey(currentDate, 1);
    renderAll();
  });

  el.todayBtn.addEventListener('click', () => {
    currentDate = todayKey();
    renderAll();
  });

  el.monthBtn.addEventListener('click', () => setView(view === 'month' ? 'day' : 'month'));
  el.monthBack.addEventListener('click', () => setView('day'));
  el.prevMonth.addEventListener('click', () => {
    if (monthCursor.getFullYear() <= 1970 && monthCursor.getMonth() === 0) return;
    monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
    renderMonth();
  });
  el.nextMonth.addEventListener('click', () => {
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (monthCursor.getTime() >= thisMonth.getTime()) return;
    monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
    renderMonth();
  });
  el.thisMonthBtn.addEventListener('click', () => {
    monthCursor = monthStart(new Date());
    renderMonth();
  });
  el.monthGrid.addEventListener('click', (event) => {
    const cell = event.target.closest('[data-day]');
    if (!cell || cell.disabled) return;
    currentDate = cell.getAttribute('data-day');
    setView('day');
  });

  const onPhotoPicked = async (event) => {
    const input = event.target;
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      showEditor({ source: 'photo', dataUrl });
    } catch (err) {
      toast((err && err.message) || 'Could not read that photo.');
    }
  };
  el.photoInput.addEventListener('change', onPhotoPicked);
  el.cameraInput.addEventListener('change', onPhotoPicked);

  el.textLogBtn.addEventListener('click', () => {
    setTextLogMode('single');
    el.textInput.value = '';
    el.textDialog.showModal();
    setTimeout(() => el.textInput.focus(), 60);
  });

  document.querySelectorAll('input[name="textMode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) setTextLogMode(radio.value);
    });
  });

  el.textForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const mode = textLogMode();
    const limit = mode === 'day' ? LIMITS.dayDescription : LIMITS.description;
    const description = el.textInput.value.trim().slice(0, limit);
    if (!description) {
      toast(mode === 'day' ? 'Describe your day first.' : 'Describe the meal first.');
      return;
    }
    el.textDialog.close();
    if (mode === 'day') showBatchEditor({ description });
    else showEditor({ source: 'text', description });
  });

  el.textClose.addEventListener('click', () => el.textDialog.close());
  el.textCancel.addEventListener('click', () => el.textDialog.close());

  el.editorForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (editor.busy) return;
    saveEditorMeal();
  });

  const closeEditor = () => {
    if (editor.batchIndex != null && batchDraft) {
      showBatchReview();
      return;
    }
    el.editorDialog.close();
  };
  el.editorClose.addEventListener('click', closeEditor);
  el.editorCancel.addEventListener('click', closeEditor);
  el.editorDialog.addEventListener('cancel', (event) => {
    if (editor.batchIndex != null && batchDraft) {
      event.preventDefault();
      showBatchReview();
    }
  });
  el.editorDialog.addEventListener('close', () => clearBatchDraft());
  el.retryBtn.addEventListener('click', () => {
    if (editor.retry) editor.retry();
    else runEditorAnalysis();
  });
  el.reanalyzeBtn.addEventListener('click', () => runEditorReanalyze());

  el.batchList.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-batch-edit]');
    if (editButton) {
      openBatchItemEditor(Number(editButton.getAttribute('data-batch-edit')));
      return;
    }
    const removeButton = event.target.closest('[data-batch-remove]');
    if (!removeButton || !batchDraft) return;
    batchDraft.splice(Number(removeButton.getAttribute('data-batch-remove')), 1);
    renderBatchList();
    el.editorSave.disabled = batchDraft.length === 0;
  });

  el.toastAction.addEventListener('click', () => {
    if (!toastActionHandler) return;
    const handler = toastActionHandler;
    toastActionHandler = null;
    el.toastAction.disabled = true;
    handler();
  });

  el.favouriteList.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-favourite]');
    if (!chip) return;
    const index = Number(chip.getAttribute('data-favourite'));
    const meal = favouriteCache[index];
    if (meal) quickLogMeal(meal);
  });

  el.mealList.addEventListener('click', (event) => {
    const editButton = event.target.closest('[data-edit]');
    if (editButton) {
      const id = editButton.getAttribute('data-edit');
      const meal = mealsFor(currentDate).find((item) => item.id === id);
      if (meal) openEditMeal(meal);
      return;
    }
    const button = event.target.closest('[data-delete]');
    if (!button) return;
    const id = button.getAttribute('data-delete');
    const dateKey = currentDate;
    const meals = mealsFor(dateKey);
    const index = meals.findIndex((meal) => meal.id === id);
    if (index < 0) return;
    const removed = meals.splice(index, 1)[0];
    if (meals.length) log[dateKey] = meals;
    else delete log[dateKey];
    if (typeof addTrashItem === 'function') addTrashItem('meal', removed.name || 'Meal', removed, { dateKey, index });
    saveLog();
    renderAll();
    toast('Meal deleted', {
      actionLabel: 'Undo',
      duration: 6000,
      onAction: () => {
        const current = Array.isArray(log[dateKey]) ? log[dateKey] : [];
        if (current.some((meal) => meal.id === removed.id)) return;
        current.splice(Math.min(index, current.length), 0, removed);
        log[dateKey] = current;
        saveLog();
        renderAll();
        toast('Meal restored');
      },
    });
  });

  el.settingsBtn.addEventListener('click', () => {
    fillSettingsForm();
    el.installHint.textContent = installHintText();
    el.settingsDialog.showModal();
  });

  el.settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const themeChanged = saveSettingsForm();
    el.settingsDialog.close();
    // Native system bars (Android manifest / iOS toolbar) only re-read on a fresh load.
    if (themeChanged) {
      window.location.reload();
      return;
    }
    toast('Settings saved');
  });

  // Live preview while picking; revert to the saved theme if the dialog is dismissed.
  document.querySelectorAll('input[name="theme"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      applyTheme(isKingsDayActive() ? settings.theme : radio.value);
    });
  });
  el.settingsDialog.addEventListener('close', () => applyTheme(settings.theme));

  el.settingsClose.addEventListener('click', () => el.settingsDialog.close());
  el.settingsCancel.addEventListener('click', () => el.settingsDialog.close());

  el.exportBtn.addEventListener('click', exportBackup);

  el.importBtn.addEventListener('click', () => el.importInput.click());
  el.importInput.addEventListener('change', () => {
    const file = el.importInput.files && el.importInput.files[0];
    el.importInput.value = '';
    if (file) importBackup(file);
  });

  el.installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      /* ignore */
    }
    deferredPrompt = null;
    el.installBtn.hidden = true;
  });

  el.iosHintDismiss.addEventListener('click', () => {
    el.iosHint.hidden = true;
    try {
      localStorage.setItem(IOS_HINT_KEY, '1');
    } catch {
      /* storage blocked */
    }
  });

  // Debounced so orientation changes re-place the decor without reacting to every address-bar shift.
  let decorResizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(decorResizeTimer);
    decorResizeTimer = setTimeout(updateSeason, 180);
  });

  // Flush a pending mirror write if the app is being closed or backgrounded.
  window.addEventListener('pagehide', () => {
    if (mirrorTimer) {
      clearTimeout(mirrorTimer);
      mirrorTimer = 0;
      writeMirror();
    }
  });

  // Keep "today" fresh if the app stays open past midnight.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const now = todayKey();
    if (now !== lastToday) {
      if (currentDate === lastToday) currentDate = now;
      lastToday = now;
      applyTheme(settings.theme);
      renderAll();
    } else {
      renderDate();
    }
  });
}

/* ---------- boot ---------- */

function warmExerciseImageCache() {
  if (!('serviceWorker' in navigator) || typeof TAMADU_EXERCISES === 'undefined') return;
  const urls = [...new Set(TAMADU_EXERCISES.map((exercise) => exercise && exercise.image).filter(Boolean))].map(
    (relative) => new URL(relative, document.baseURI).href
  );
  if (!urls.length) return;
  navigator.serviceWorker.ready
    .then((registration) => {
      const worker = registration.active || navigator.serviceWorker.controller;
      if (worker) worker.postMessage({ type: 'CACHE_EXERCISE_IMAGES', urls });
    })
    .catch(() => {});
}

let updateBannerShown = false;

function showUpdateBanner() {
  if (!el.updateBanner || updateBannerShown) return;
  updateBannerShown = true;
  el.updateBanner.hidden = false;
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) showUpdateBanner();
  });
  const register = () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        if (registration.waiting && hadController) showUpdateBanner();
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && hadController) showUpdateBanner();
          });
        });
        warmExerciseImageCache();
      })
      .catch(() => {
        /* offline support is optional */
      });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}

async function init() {
  try {
    await restoreFromMirror();
  } catch {
    /* never block the app on mirror errors */
  }
  applyTheme(settings.theme);
  renderWeekdayRow();
  bindEvents();
  setupVoiceInputs();
  if (typeof setupFitness === 'function') setupFitness();
  if (typeof setupHomeAi === 'function') setupHomeAi();
  if (typeof setupTrashUi === 'function') setupTrashUi();
  if (typeof purgeExpiredTrash === 'function') purgeExpiredTrash();
  if (typeof refreshHabitMemory === 'function') refreshHabitMemory();
  setupInstallUI();
  renderAll();
  setView('home');
  registerServiceWorker();
  requestPersistentStorage();
  writeMirror();
  if (restoredFromMirror) setTimeout(() => toast('Backup restored'), 250);
}

init();
