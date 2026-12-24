'use strict';

// Builds the lookups the app uses from the registered season packs.
// Higher priority wins when two seasons overlap on the same date.
const SEASON_CONTEXT = { dayNumber, easterSunday, isKingsDayWindow, chaharshanbeSuriWindow };
const SEASON_ORDER = SEASON_PACKS.slice().sort((a, b) => b.priority - a.priority);
const SEASON_GREETINGS = {};
const SEASON_PRAISE = {};
const SEASON_MOTIFS = {};
const SEASON_MOTIF_COLORS = {};
const SEASON_BULB_COLORS = {};

SEASON_ORDER.forEach((pack) => {
  SEASON_GREETINGS[pack.key] = { terms: pack.greetingTerms, emojis: pack.emojis };
  SEASON_PRAISE[pack.key] = pack.praise;
  SEASON_MOTIFS[pack.key] = pack.motifs;
  SEASON_MOTIF_COLORS[pack.key] = pack.motifColors;
  SEASON_BULB_COLORS[pack.key] = pack.bulbColors;
});

function seasonInfo(date) {
  try {
    if (settings.showSeasonalThemes === false) return null;
  } catch {
    /* settings not ready yet */
  }
  const j = jalaliOf(date);
  for (const pack of SEASON_ORDER) {
    if (pack.matches(date, SEASON_CONTEXT, j)) return { key: pack.key, year: date.getFullYear() };
  }
  return null;
}
