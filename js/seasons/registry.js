'use strict';

// Every season file calls registerSeason(...) with its dates rule, wording, palette and motifs.
const SEASON_PACKS = [];

function registerSeason(pack) {
  SEASON_PACKS.push(pack);
}
