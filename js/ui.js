'use strict';

let greetingSignature = '';
let favouriteCache = [];

function pickGreeting(date) {
  const now = date || new Date();
  const opener = randomFrom(GREETING_OPENERS[greetingPeriod(now.getHours())]);
  const season = seasonInfo(now);
  const set = season ? SEASON_GREETINGS[season.key] : null;
  if (set) {
    const term = randomFrom(set.terms).replace('{year}', String(season.year));
    return `${opener} ${term} ${randomFrom(set.emojis)}`;
  }
  return `${opener} ${randomFrom(GREETING_TERMS)} ${randomFrom(GREETING_EMOJIS)}`;
}

function praiseMessage() {
  const season = seasonInfo(new Date());
  // King's Day is orange for everyone, so its praise is forced for every theme too.
  if (season && season.key === 'kings-day') return randomFrom(SEASON_PRAISE['kings-day']);
  if (!isPrincessTheme(settings.theme)) return 'Meal saved';
  if (season) return randomFrom(SEASON_PRAISE[season.key]).replace('{year}', String(season.year));
  return randomFrom(PRAISE_MESSAGES);
}

function updateGreeting(theme) {
  const activeTheme = normalizeTheme(theme === undefined ? settings.theme : theme);
  const now = new Date();
  const season = seasonInfo(now);
  // Forced greeting on King's Day, even for the Demon theme.
  if (!(season && season.key === 'kings-day') && !isPrincessTheme(activeTheme)) {
    el.greeting.hidden = true;
    el.greeting.textContent = '';
    greetingSignature = '';
    return;
  }
  const signature = `${greetingPeriod(now.getHours())}|${activeTheme}|${season ? `${season.key}${season.year}` : 'none'}`;
  if (signature !== greetingSignature) {
    el.greeting.textContent = pickGreeting(now);
    greetingSignature = signature;
  }
  el.greeting.hidden = false;
}

/* ---------- rendering ---------- */

function mealsFor(key) {
  const meals = log[key];
  return Array.isArray(meals) ? meals : [];
}

function sumMeals(meals) {
  return meals.reduce(
    (acc, meal) => {
      acc.calories += safeNumber(meal.calories, LIMITS.calories);
      acc.protein += safeNumber(meal.protein, LIMITS.macro);
      acc.carbs += safeNumber(meal.carbs, LIMITS.macro);
      acc.fat += safeNumber(meal.fat, LIMITS.macro);
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function setMeter(meterEl, barEl, valueEl, subEl, value, target, unit, decimals) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : value > 0 ? 100 : 0;
  barEl.style.width = `${pct}%`;
  valueEl.textContent = `${formatNumber(value, decimals)} / ${formatNumber(target, decimals)} ${unit}`;
  meterEl.classList.toggle('over', target > 0 && value > target);
  if (subEl) {
    if (target <= 0) {
      subEl.textContent = '';
    } else if (value > target) {
      subEl.textContent = `${formatNumber(value - target, decimals)} ${unit} over`;
    } else {
      subEl.textContent = `${formatNumber(target - value, decimals)} ${unit} left`;
    }
  }
}

function renderDate() {
  el.dateLabel.textContent = dateLabel(currentDate);
  el.dateSub.textContent = dateSubLabel(currentDate);
  el.todayBtn.hidden = currentDate === todayKey();
  el.prevDay.disabled = currentDate <= MIN_DATE_KEY;
  el.nextDay.disabled = currentDate >= todayKey();
  updateSeason();
  updateGreeting();
}

function renderProgress() {
  const totals = sumMeals(mealsFor(currentDate));
  const targets = settings.targets;
  setMeter(el.meterCal, el.calBar, el.calValue, el.calSub, totals.calories, Number(targets.calories) || 0, 'kcal', 0);
  setMeter(el.meterPro, el.proBar, el.proValue, el.proSub, totals.protein, Number(targets.protein) || 0, 'g', 1);
  setMeter(el.meterCarb, el.carbBar, el.carbValue, null, totals.carbs, Number(targets.carbs) || 0, 'g', 1);
  setMeter(el.meterFat, el.fatBar, el.fatValue, null, totals.fat, Number(targets.fat) || 0, 'g', 1);
}

const TRASH_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2zm-3 6h12l-1 12H7L6 9zm4 2v8h2v-8h-2zm4 0v8h2v-8h-2z"/></svg>';

const PENCIL_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 17.2V21h3.8L17.9 9.9l-3.8-3.8L3 17.2zM20.7 7.1c.4-.4.4-1 0-1.4l-2.4-2.4a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8 1.8-1.8z"/></svg>';

const REPEAT_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/></svg>';

function favouriteMeals() {
  const grouped = new Map();
  Object.keys(log)
    .sort()
    .forEach((dateKey) => {
      mealsFor(dateKey).forEach((meal) => {
        const name = String((meal && meal.name) || 'Meal').trim() || 'Meal';
        const key = name.toLowerCase();
        const stamp = Date.parse((meal && meal.createdAt) || `${dateKey}T12:00:00`) || 0;
        const entry = grouped.get(key);
        if (!entry) {
          grouped.set(key, { count: 1, stamp, meal });
          return;
        }
        entry.count += 1;
        if (stamp >= entry.stamp) {
          entry.stamp = stamp;
          entry.meal = meal;
        }
      });
    });
  return [...grouped.values()]
    .sort((a, b) => b.count - a.count || b.stamp - a.stamp)
    .slice(0, 5)
    .map((entry) => entry.meal);
}

function renderFavourites() {
  favouriteCache = favouriteMeals();
  const show = settings.showFavourites !== false && favouriteCache.length > 0;
  el.favouritesSection.hidden = !show;
  el.favouriteList.innerHTML = '';
  if (!show) return;
  favouriteCache.forEach((meal, index) => {
    const name = meal.name || 'Meal';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'favourite-chip';
    button.dataset.favourite = String(index);
    button.setAttribute('aria-label', `Log ${name} again`);
    button.title = `${name} · ${formatNumber(safeNumber(meal.calories, LIMITS.calories), 0)} kcal`;
    button.innerHTML = `${REPEAT_ICON}<span>${escapeHtml(name)}</span>`;
    el.favouriteList.appendChild(button);
  });
}

function buildMealItem(meal) {
  const li = document.createElement('li');
  li.className = 'meal';

  const time = meal.createdAt ? new Date(meal.createdAt) : null;
  const timeText =
    time && !Number.isNaN(time.getTime()) ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  const meta = [
    timeText,
    `${formatNumber(safeNumber(meal.calories, LIMITS.calories), 0)} kcal`,
    `P ${formatNumber(safeNumber(meal.protein, LIMITS.macro), 1)} g`,
    `C ${formatNumber(safeNumber(meal.carbs, LIMITS.macro), 1)} g`,
    `F ${formatNumber(safeNumber(meal.fat, LIMITS.macro), 1)} g`,
  ]
    .filter(Boolean)
    .join(' · ');

  const ingredients = Array.isArray(meal.ingredients) ? meal.ingredients : [];
  li.innerHTML =
    `<div class="meal-main">` +
    `<div class="meal-title">${escapeHtml(meal.name || 'Meal')}</div>` +
    `<div class="meal-meta">${escapeHtml(meta)}</div>` +
    (ingredients.length ? `<div class="meal-ing">${escapeHtml(ingredients.join(', '))}</div>` : '') +
    `</div>` +
    `<div class="meal-tools">` +
    `<button class="meal-edit" type="button" data-edit="${escapeHtml(meal.id)}" aria-label="Edit ${escapeHtml(meal.name || 'meal')}">${PENCIL_ICON}</button>` +
    `<button class="meal-delete" type="button" data-delete="${escapeHtml(meal.id)}" aria-label="Delete ${escapeHtml(meal.name || 'meal')}">${TRASH_ICON}</button>` +
    `</div>`;
  return li;
}

function renderMeals() {
  const meals = mealsFor(currentDate);
  el.mealList.innerHTML = '';
  el.emptyState.hidden = meals.length > 0;

  MEAL_GROUPS.forEach((group) => {
    const groupMeals = meals.filter((meal) => mealGroupOf(meal) === group);
    if (!groupMeals.length) return;
    const head = document.createElement('li');
    head.className = 'meal-group-head';
    const totals = sumMeals(groupMeals);
    head.innerHTML = `<h3>${escapeHtml(MEAL_GROUP_LABELS[group])}</h3><span class="meal-group-kcal">${formatNumber(
      totals.calories,
      0
    )} kcal</span>`;
    el.mealList.appendChild(head);
    groupMeals.forEach((meal) => el.mealList.appendChild(buildMealItem(meal)));
  });
}

function renderAll() {
  renderDate();
  renderProgress();
  renderFavourites();
  renderMeals();
  if (typeof updateWorkoutBonusHint === 'function') updateWorkoutBonusHint();
  if (view === 'month') renderMonth();
  if (view === 'fitness' && typeof renderFitness === 'function') renderFitness();
  if (view === 'workoutMonth' && typeof renderWorkoutMonth === 'function') renderWorkoutMonth();
}

function scrollSearchBarToTop(input) {
  if (!input) return;
  const reduceMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const behavior = reduceMotion ? 'auto' : 'smooth';
  const topGap = 8;
  requestAnimationFrame(() => {
    const dialog = input.closest('dialog[open]');
    if (dialog) {
      const container = input.closest('.sheet-body');
      if (!container || container.scrollHeight <= container.clientHeight) return;
      const desired = Math.max(
        0,
        input.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - topGap
      );
      if (Math.abs(container.scrollTop - desired) > 2) container.scrollTo({ top: desired, behavior });
      return;
    }
    const topbar = document.querySelector('.topbar');
    const stickyHeight = topbar ? topbar.getBoundingClientRect().height : 0;
    const desired = Math.max(0, window.scrollY + input.getBoundingClientRect().top - stickyHeight - topGap);
    if (Math.abs(window.scrollY - desired) > 2) window.scrollTo({ top: desired, behavior });
  });
}

function weekdayRowHtml() {
  const cells = [];
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    cells.push(`<span>${escapeHtml(day.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2))}</span>`);
  }
  return cells.join('');
}

function renderWeekdayRow() {
  el.weekdayRow.innerHTML = weekdayRowHtml();
}

function renderMonth() {
  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth();
  const now = new Date();
  const atCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const todayStr = todayKey();
  const target = Number(settings.targets.calories) || 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

  el.monthLabel.textContent = monthCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  el.prevMonth.disabled = year <= 1970 && month === 0;
  el.nextMonth.disabled = atCurrentMonth;
  el.thisMonthBtn.hidden = atCurrentMonth;

  let loggedDays = 0;
  let totalCalories = 0;
  let onTargetDays = 0;
  let net = 0;
  const cells = [];

  for (let i = 0; i < firstWeekday; i++) cells.push('<div class="day-spacer" aria-hidden="true"></div>');

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const key = keyOf(date);
    const meals = mealsFor(key);
    const logged = meals.length > 0;
    const totals = sumMeals(meals);
    const isFuture = key > todayStr;
    const isToday = key === todayStr;

    let cls = 'day-cell';
    let deltaHtml = '';
    let barHtml = '';
    let aria = date.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });

    if (logged) {
      const delta = totals.calories - target;
      const above = target > 0 && delta > 0;
      loggedDays += 1;
      totalCalories += totals.calories;
      net += delta;
      if (!above) onTargetDays += 1;
      cls += above ? ' over' : ' under';
      const pct = target > 0 ? Math.min(100, (totals.calories / target) * 100) : 100;
      deltaHtml = `<span class="day-delta">${escapeHtml(signedText(delta))}</span>`;
      barHtml = `<span class="day-bar"><span style="width:${pct.toFixed(0)}%"></span></span>`;
      aria += `: ${Math.round(totals.calories).toLocaleString()} kcal, ${Math.abs(Math.round(delta)).toLocaleString()} ${
        delta > 0 ? 'above' : delta < 0 ? 'below' : 'on'
      } goal`;
    } else {
      cls += ' empty';
      aria += ': no meals logged';
    }
    if (isToday) cls += ' today';
    if (isFuture) cls += ' future';

    cells.push(
      `<button type="button" class="${cls}" data-day="${key}"${isFuture ? ' disabled' : ''} aria-label="${escapeHtml(aria)}">` +
        `<span class="day-num">${day}</span>` +
        `<span class="day-kcal">${logged ? Math.round(totals.calories).toLocaleString() : '–'}</span>` +
        deltaHtml +
        barHtml +
        `</button>`
    );
  }

  el.monthGrid.innerHTML = cells.join('');

  const avg = loggedDays ? Math.round(totalCalories / loggedDays) : 0;
  const netRounded = Math.round(net);
  el.monthSub.textContent = loggedDays ? `${loggedDays} of ${daysInMonth} days logged` : 'No meals logged this month';
  el.sumLogged.textContent = String(loggedDays);
  el.sumAvg.textContent = loggedDays ? `${avg.toLocaleString()} kcal` : '–';
  el.sumOnTarget.textContent = String(onTargetDays);
  el.sumOnTarget.classList.toggle('good', loggedDays > 0 && onTargetDays === loggedDays);
  el.sumNet.textContent = loggedDays ? signedText(netRounded) : '–';
  el.sumNet.classList.toggle('good', loggedDays > 0 && netRounded <= 0);
}

function setView(name) {
  view =
    name === 'month'
      ? 'month'
      : name === 'fitness'
        ? 'fitness'
        : name === 'workoutMonth'
          ? 'workoutMonth'
          : name === 'day'
            ? 'day'
            : 'home';
  const showHome = view === 'home';
  const showDay = view === 'day';
  const showMonth = view === 'month';
  const showFitness = view === 'fitness';
  const showWorkoutMonth = view === 'workoutMonth';
  if (el.homeView) el.homeView.hidden = !showHome;
  el.dayView.hidden = !showDay;
  el.monthView.hidden = !showMonth;
  if (el.workoutMonthView) el.workoutMonthView.hidden = !showWorkoutMonth;
  el.fitnessView.hidden = !showFitness;
  if (el.mainTabs) el.mainTabs.hidden = showHome;
  if (el.monthBtn) el.monthBtn.hidden = showHome;
  el.monthBtn.classList.toggle('active', showMonth);
  el.monthBtn.setAttribute('aria-label', showMonth ? 'Back to day view' : 'Month overview');
  const calorieActive = showDay || showMonth;
  const workoutActive = showFitness || showWorkoutMonth;
  if (el.calorieTabBtn) {
    el.calorieTabBtn.classList.toggle('active', calorieActive);
    el.calorieTabBtn.setAttribute('aria-selected', calorieActive ? 'true' : 'false');
  }
  if (el.fitnessBtn) {
    el.fitnessBtn.classList.toggle('active', workoutActive);
    el.fitnessBtn.setAttribute('aria-selected', workoutActive ? 'true' : 'false');
  }
  if (showHome) return;
  if (showMonth) {
    monthCursor = monthStart(parseKey(currentDate));
    renderMonth();
  } else if (showFitness) {
    if (typeof renderFitness === 'function') renderFitness();
  } else if (showWorkoutMonth) {
    if (typeof renderWorkoutMonth === 'function') renderWorkoutMonth();
  } else {
    renderAll();
  }
}

/* ---------- toast ---------- */

function hideToast() {
  clearTimeout(toastTimer);
  clearTimeout(toastHideTimer);
  toastActionHandler = null;
  el.toast.classList.remove('show');
  toastHideTimer = setTimeout(() => {
    el.toast.hidden = true;
    el.toastAction.hidden = true;
    el.toastAction.textContent = '';
  }, 200);
}

function toast(message, options = {}) {
  clearTimeout(toastTimer);
  clearTimeout(toastHideTimer);
  el.toastText.textContent = message;
  const hasAction = Boolean(options.actionLabel && typeof options.onAction === 'function');
  el.toastAction.hidden = !hasAction;
  el.toastAction.disabled = false;
  el.toastAction.textContent = hasAction ? options.actionLabel : '';
  toastActionHandler = hasAction ? options.onAction : null;
  el.toast.hidden = false;
  requestAnimationFrame(() => el.toast.classList.add('show'));
  const duration = options.duration || (hasAction ? 6000 : 2800);
  toastTimer = setTimeout(hideToast, duration);
}
