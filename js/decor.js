'use strict';

function pickSeasonSpot(radius, placed, width, height, gap) {
  const minX = Math.min(radius, width / 2);
  const maxX = Math.max(width - radius, width / 2);
  const minY = Math.min(radius, height / 2);
  const maxY = Math.max(height - radius, height / 2);
  const fits = (cx, cy) => placed.every((p) => Math.hypot(p.cx - cx, p.cy - cy) >= p.radius + radius + gap);
  for (let tries = 0; tries < 500; tries++) {
    const cx = minX + Math.random() * (maxX - minX);
    const cy = minY + Math.random() * (maxY - minY);
    if (fits(cx, cy)) return { cx, cy };
  }
  for (let cy = minY; cy <= maxY + 0.01; cy += 8) {
    for (let cx = minX; cx <= maxX + 0.01; cx += 8) {
      if (fits(cx, cy)) return { cx, cy };
    }
  }
  return null;
}

function buildSeasonBackdrop(season) {
  const motifs = SEASON_MOTIFS[season];
  const colors = SEASON_MOTIF_COLORS[season];
  const width = window.innerWidth || 390;
  const height = window.innerHeight || 844;
  const gap = 12;
  const placed = [];
  const pieces = [];
  for (let i = 0; i < 7; i++) {
    const motif = randomFrom(motifs);
    // Each motif's rotated bounding circle must clear the others by `gap`, so they never overlap.
    let size = 52 + Math.round(Math.random() * 48);
    let spot = null;
    for (let shrink = 0; shrink < 3 && !spot; shrink++) {
      const radius = (size / 2) * Math.SQRT2;
      const found = pickSeasonSpot(radius, placed, width, height, gap);
      if (found) spot = { cx: found.cx, cy: found.cy, radius, size };
      else size = Math.max(36, size - 18);
    }
    if (!spot) continue;
    placed.push(spot);
    const color = randomFrom(colors);
    const angle = motif.rotate ? Math.round(Math.random() * 360) : Math.round((Math.random() - 0.5) * 50);
    pieces.push(
      `<svg class="season-motif" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="left:${spot.cx.toFixed(1)}px;top:${spot.cy.toFixed(1)}px;width:${spot.size}px;height:${spot.size}px;transform:translate(-50%,-50%) rotate(${angle}deg)">${motif.paths}</svg>`
    );
  }
  return pieces.join('');
}

function bulbColours(season, count) {
  if (season === 'christmas') {
    // Alternate red and green shades so there is never a run of one colour.
    const reds = ['#ef4444', '#dc2626', '#f87171'];
    const greens = ['#16a34a', '#22c55e', '#4ade80'];
    const redFirst = Math.random() < 0.5;
    return Array.from({ length: count }, (_, i) =>
      (i % 2 === 0) === redFirst ? randomFrom(reds) : randomFrom(greens)
    );
  }
  const palette = SEASON_BULB_COLORS[season];
  const sequence = [];
  for (let i = 0; i < count; i++) {
    let color = randomFrom(palette);
    // Never put the same bulb colour twice in a row; the rest stays random.
    if (i > 0) {
      while (color === sequence[i - 1]) color = randomFrom(palette);
    }
    sequence.push(color);
  }
  return sequence;
}

function buildSeasonGarland(season) {
  const count = 13;
  const colors = bulbColours(season, count);
  const bulbs = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    // Quadratic curve matching the wire path M0 3 Q50 15 100 3 so bulbs hang from the wire.
    const wireY = 3 * ((1 - t) * (1 - t) + t * t) + 30 * t * (1 - t);
    bulbs.push(
      `<span class="season-bulb" style="left:${(t * 100).toFixed(2)}%;top:${(wireY + 1.5).toFixed(1)}px;--bulb:${colors[i]};animation-delay:${(Math.random() * 2.6).toFixed(2)}s"></span>`
    );
  }
  return (
    '<svg class="season-wire" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="M0 3 Q50 15 100 3" vector-effect="non-scaling-stroke"/></svg>' +
    bulbs.join('')
  );
}

let seasonSignature = '';
let seasonDims = { w: 0, h: 0 };

function updateSeason() {
  if (!el.seasonGarland || !el.seasonBackdrop) return;
  const season = seasonInfo(new Date());
  const signature = season ? `${season.key}${season.year}` : 'none';
  const w = window.innerWidth || 390;
  const h = window.innerHeight || 844;
  // Re-lay out on real viewport changes (rotation, window resize) but ignore small browser-bar shifts.
  const resized = Math.abs(w - seasonDims.w) > 24 || Math.abs(h - seasonDims.h) > 120;
  if (signature === seasonSignature && !resized) return;
  seasonSignature = signature;
  seasonDims = { w, h };
  if (!season) {
    el.seasonGarland.hidden = true;
    el.seasonBackdrop.hidden = true;
    el.seasonGarland.innerHTML = '';
    el.seasonBackdrop.innerHTML = '';
    return;
  }
  el.seasonBackdrop.innerHTML = buildSeasonBackdrop(season.key);
  el.seasonGarland.innerHTML = buildSeasonGarland(season.key);
  el.seasonBackdrop.hidden = false;
  el.seasonGarland.hidden = false;
}
