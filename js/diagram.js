// CW16: A v2 board strips.
//
// renderBoardStrips(container, boards): one card per board, each with a
// horizontal SVG strip whose cuts are labeled inside wood-tone fills.
// On-hand boards get the green card variant and a "free" badge.
//
// renderDiagrams / wireAssignListHover are kept as compatibility shims
// so legacy code (and the CW15 tests) don't break.

import { isFreeStock } from './models.js';
import { stockCost, fmtMoney } from './cost.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const WOOD_PALETTE = ['#D9BE94', '#C4A574', '#A58050', '#E8DCC2'];
const SCRAP_FILL     = 'rgba(181, 101, 29, 0.65)';
// Own-board scrap uses a lighter variant of the own tone so the trailing
// scrap doesn't paint the same colour as the used pieces — otherwise a
// partially-used own board renders as one unbroken OWN_FILL rectangle
// with no visual boundary between used and leftover length.
const SCRAP_FILL_OWN = 'rgba(165, 128, 80, 0.30)';
const OWN_FILL   = '#A58050';
const PAPER      = '#FBF7EF';
const PAPER_OWN  = '#F0F5EA';
const BORDER     = '#E4DACB';
const BORDER_OWN = '#C8DBB8';
const JOIN_LINE  = '#1A1510';

function makeSvg(doc, viewBoxW, viewBoxH) {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${viewBoxW} ${viewBoxH}`);
  svg.setAttribute('class', 'board-svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', String(viewBoxH));
  return svg;
}

function isOwnBoard(board) {
  // Shared predicate — see isFreeStock in models.js. Keeps diagram, hero
  // meta, and shopping list in agreement on which boards read as "free".
  return board ? isFreeStock(board.stock) : false;
}

// Pick which library to show when a stock belongs to several. Prefer one
// that is in the current workbench filter (activeLibraries) so the chip
// the user just clicked is the one that gets echoed on the board card;
// otherwise fall back to the first library on the stock.
function boardLibraryTag(board, activeLibraries) {
  const libs = board.stock && board.stock.libraries;
  if (!Array.isArray(libs) || libs.length === 0) return '';
  if (Array.isArray(activeLibraries) && activeLibraries.length > 0) {
    for (const name of activeLibraries) {
      if (libs.includes(name)) return name;
    }
  }
  return libs[0];
}

// Layout a single board along its length. This is a projection, not a
// true 2D layout: we flatten all placed-sections into a horizontal
// strip for the one-row visual in the mockup. To keep the strip from
// drawing pieces past the board's edge when the solver plans two or
// more rip columns (whose section-lengths together sum to more than
// the board's length), we scale by max(stripLen, Σ lengths). Pieces
// then fit within the SVG, and the strip correctly shows no trailing
// scrap in that case — matching the area-based utilization %.
//
// This under-represents multi-rip layouts (stacked ripples read as
// end-to-end here), but it never shows a visually impossible overflow.
// A true 2D stacked-row layout is a follow-up card.
function sectionsToStrip(board, stripLen, stripWidthPx) {
  const sections = [];
  for (const bp of board.pieces || []) {
    for (const sec of bp.sections || []) {
      sections.push({ length: sec.length, width: sec.width, bp });
    }
  }
  if (sections.length === 0) return [];
  // Sort widest-first so the visual reads like a rip-then-cross plan.
  sections.sort((a, b) => b.width - a.width);
  const totalLen = sections.reduce((a, s) => a + (s.length || 0), 0);
  const effectiveLen = Math.max(stripLen, totalLen);
  const kerfPx = 1; // 1 px visual separator between adjacent cuts
  // Reserve (N−1) pixels for the per-section kerfs in the scale, so
  // packing Σlength to the full strip-length ends at exactly stripWidthPx
  // instead of bleeding off the right edge by (N−1) px when kerfPx is
  // added to xOffset per section.
  const totalKerfPx = Math.max(0, (sections.length - 1) * kerfPx);
  const drawableWidth = Math.max(0, stripWidthPx - totalKerfPx);
  const scale = effectiveLen > 0 ? drawableWidth / effectiveLen : 1;
  const rects = [];
  let xOffset = 0;
  for (const s of sections) {
    const w = s.length * scale;
    rects.push({
      x: xOffset,
      w,
      piece: s.bp.piece,
      glueUp: s.bp.glueUp || null,
      rotated: s.bp.rotated || false,
    });
    xOffset += w + kerfPx;
  }
  return rects;
}

function computeUtilization(board) {
  const stockLen = board.stock && board.stock.length;
  const stockWid = board.stock && board.stock.width;
  if (!stockLen || !stockWid) return null;
  const stockArea = stockLen * stockWid;
  let usedArea = 0;
  for (const bp of board.pieces || []) {
    for (const sec of bp.sections || []) {
      usedArea += (sec.length || 0) * (sec.width || 0);
    }
  }
  if (stockArea <= 0) return null;
  return Math.min(100, Math.round((usedArea / stockArea) * 100));
}

function wordInitials(name) {
  if (!name) return '';
  const words = String(name).trim().split(/\s+/);
  // Iterate words by codepoint for the multi-word case too so a
  // Persian / emoji-leading word contributes a whole grapheme, not
  // half of a surrogate pair.
  if (words.length >= 2) {
    return words.map(w => [...w][0] || '').join('').slice(0, 3).toUpperCase();
  }
  // Single-word: take first 2 codepoints (not UTF-16 code units) so a
  // leading surrogate-pair emoji or multi-byte CJK char isn't sliced
  // down the middle.
  return [...String(name)].slice(0, 2).join('').toUpperCase();
}

export function renderBoardStrips(container, boards, activeLibraries) {
  if (!container) return;
  while (container.firstChild) container.removeChild(container.firstChild);
  if (!boards || boards.length === 0) return;

  // Assign a stable wood tone per piece-name across boards.
  const palette = new Map();
  let paletteIdx = 0;
  for (const b of boards) {
    for (const bp of b.pieces || []) {
      const key = (bp.piece && bp.piece.name) || 'piece';
      if (!palette.has(key)) {
        palette.set(key, WOOD_PALETTE[paletteIdx % WOOD_PALETTE.length]);
        paletteIdx++;
      }
    }
  }

  // Scale all boards to a common world width so the viewer can compare
  // lengths visually.
  const SVG_WIDTH = 700;
  const SVG_H = 46;
  let longest = 0;
  for (const b of boards) if (b.stock && b.stock.length > longest) longest = b.stock.length;

  boards.forEach((board, idx) => {
    const own = isOwnBoard(board);
    const card = document.createElement('div');
    card.className = 'board-card' + (own ? ' board--own' : '');

    const head = document.createElement('div');
    head.className = 'board-card-head';
    const headLeft = document.createElement('span');
    const name = (board.stock && board.stock.name) || 'Stock';
    const lenStr = (board.stock && board.stock.length) ? `${board.stock.length}"` : '';
    const libTag = boardLibraryTag(board, activeLibraries);
    headLeft.appendChild((() => {
      const strong = document.createElement('strong');
      strong.textContent = `Board ${idx + 1}`;
      return strong;
    })());
    const tail = document.createElement('span');
    tail.textContent = ` · ${name}${lenStr ? ' · ' + lenStr : ''}`;
    headLeft.appendChild(tail);
    if (libTag) {
      const libSpan = document.createElement('span');
      libSpan.className = own ? 'own-tag' : 'muted-2';
      libSpan.textContent = own ? ' · ★ ' + libTag : ' · ' + libTag;
      headLeft.appendChild(libSpan);
    } else if (own) {
      // Own board with no library tag — show just the star; don't bake
      // an English fallback name like "Shop" into the UI.
      const libSpan = document.createElement('span');
      libSpan.className = 'own-tag';
      libSpan.textContent = ' · ★';
      headLeft.appendChild(libSpan);
    }
    // "multi-rip" indicator: the strip below is a horizontal flatten
    // of all section lengths, so when the sum of section-lengths
    // exceeds the board length the pieces are compressed to fit (the
    // real layout has 2+ stacked rip columns). The badge warns the
    // reader that the strip is a projection, not the physical layout.
    // A true 2D-rip diagram is tracked as a follow-up.
    let sectionTotal = 0;
    for (const bp of board.pieces || []) for (const sec of bp.sections || []) sectionTotal += (sec.length || 0);
    const boardLenForBadge = (board.stock && board.stock.length) || 0;
    if (sectionTotal > boardLenForBadge && boardLenForBadge > 0) {
      const badge = document.createElement('span');
      badge.className = 'board-card-badge';
      badge.title = 'Pieces span 2+ rip columns; strip below compresses them end-to-end';
      badge.textContent = ' · multi-rip';
      headLeft.appendChild(badge);
    }
    head.appendChild(headLeft);

    const util = computeUtilization(board);
    const price = board.stock ? stockCost(board.stock) : 0;
    const right = document.createElement('span');
    right.className = 'util' + (own ? ' free' : '');
    const priceText = own ? 'free' : (price > 0 ? fmtMoney(price) : '');
    right.textContent = [priceText, util != null ? `${util}%` : null].filter(Boolean).join(' · ');
    head.appendChild(right);
    card.appendChild(head);

    const boardLen = (board.stock && board.stock.length) || longest || 1;
    const scale = longest > 0 ? boardLen / longest : 1;
    const svgW = SVG_WIDTH * scale;

    const svg = makeSvg(document, SVG_WIDTH, SVG_H);
    svg.setAttribute('viewBox', `0 0 ${SVG_WIDTH} ${SVG_H}`);

    // Board background
    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', String(svgW));
    bg.setAttribute('height', String(SVG_H));
    bg.setAttribute('fill', own ? PAPER_OWN : PAPER);
    bg.setAttribute('stroke', own ? BORDER_OWN : BORDER);
    svg.appendChild(bg);

    // Pieces
    const rects = sectionsToStrip(board, boardLen, svgW);
    for (const r of rects) {
      const rectEl = document.createElementNS(SVG_NS, 'rect');
      rectEl.setAttribute('class', 'piece-rect');
      rectEl.setAttribute('x', String(r.x));
      rectEl.setAttribute('y', '0');
      rectEl.setAttribute('width', String(Math.max(0, r.w)));
      rectEl.setAttribute('height', String(SVG_H));
      const fill = own ? OWN_FILL : (palette.get((r.piece && r.piece.name) || 'piece') || WOOD_PALETTE[0]);
      rectEl.setAttribute('fill', fill);
      svg.appendChild(rectEl);

      // Thin dark join line between adjacent cuts on own boards (mockup).
      if (own && r.x > 0.5) {
        const join = document.createElementNS(SVG_NS, 'line');
        join.setAttribute('x1', String(r.x));
        join.setAttribute('y1', '0');
        join.setAttribute('x2', String(r.x));
        join.setAttribute('y2', String(SVG_H));
        join.setAttribute('stroke', JOIN_LINE);
        svg.appendChild(join);
      }

      // Label (hide if the rect is too narrow).
      if (r.w > 32) {
        const label = document.createElementNS(SVG_NS, 'text');
        label.setAttribute('x', String(r.x + 8));
        label.setAttribute('y', String(SVG_H / 2 + 4));
        label.setAttribute('font-size', '12');
        label.setAttribute('font-family', 'Georgia, serif');
        label.setAttribute('fill', own ? '#FFFFFF' : '#1A1510');
        const name = (r.piece && r.piece.name) || 'piece';
        const lenTxt = (r.piece && r.piece.length) ? `${r.piece.length}"` : '';
        const txt = r.w > 90 ? `${name} · ${lenTxt}` : (r.w > 50 ? name : wordInitials(name));
        label.textContent = txt;
        svg.appendChild(label);
      }
    }

    // Trailing scrap region: if the strips didn't use the full board, show
    // a translucent rust band after them. The 1 px per-rect kerf plus
    // float rounding leaves a tiny sliver on boards that are packed to
    // their exact length; widen the threshold so we only draw a scrap
    // band when there's real waste the user can see (6 px ≈ 2% of the
    // strip, below which the band is just visual noise).
    const used = rects.length > 0 ? rects[rects.length - 1].x + rects[rects.length - 1].w : 0;
    if (used < svgW - 6) {
      const scrap = document.createElementNS(SVG_NS, 'rect');
      scrap.setAttribute('x', String(used));
      scrap.setAttribute('y', '0');
      scrap.setAttribute('width', String(svgW - used));
      scrap.setAttribute('height', String(SVG_H));
      scrap.setAttribute('fill', own ? SCRAP_FILL_OWN : SCRAP_FILL);
      svg.appendChild(scrap);
      // If not own, label "scrap".
      if (!own && (svgW - used) > 42) {
        const label = document.createElementNS(SVG_NS, 'text');
        label.setAttribute('x', String(used + 6));
        label.setAttribute('y', String(SVG_H / 2 + 4));
        label.setAttribute('font-size', '11');
        label.setAttribute('fill', '#FFFFFF');
        label.textContent = 'scrap';
        svg.appendChild(label);
      }
    }

    card.appendChild(svg);
    container.appendChild(card);
  });
}

// Legacy shims — preserved so other callers keep working.
export function renderDiagrams(container, boards /* assignList */) {
  renderBoardStrips(container, boards);
}

export function wireAssignListHover(_assignList, _diagramContainer) {
  // CW16 no longer renders a parallel assignment list; hover-wiring is a
  // no-op. Kept as an export for callers that still reference it.
}
