// Letterforge, the game itself: chain letter tiles that touch to spell a word, forge it to
// burst the tiles into embers and rain fresh letters down, and keep the heat — and so the
// score multiplier — up by chaining fast, all against a 90-second clock.
//
// Screens flow title -> play -> end. With ?shot=<name> in the URL the game instead stages
// one deterministic screenshot scene (see shots.js) and paints a single frame.
import { Board } from './board.js';
import { HEAT_COOL_PER_SECOND, MIN_WORD_LENGTH, POP_ANIMATION_MS, ROUND_SECONDS } from './config.js';
import { completeWord } from './dictionary.js';
import { Effects } from './effects.js';
import { GameView } from './render.js';
import { heatMultiplier, rankTitle, scoreWord, stokeHeat, timeBonus } from './scoring.js';
import { stageShot } from './shots.js';

const view = new GameView(document);
const effects = new Effects(document.getElementById('fx'));

const game = {
  screen: 'title',
  board: new Board(),
  selection: [],
  score: 0,
  best: readBest(),
  heat: 0,
  timeLeft: ROUND_SECONDS,
  wordsForged: 0,
  bestWord: '',
  bestWordPoints: 0,
  longestWord: '',
  forging: false,
  lastFrameAt: 0,
};

function readBest() {
  try {
    return Number(localStorage.getItem('letterforge-best')) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  try {
    localStorage.setItem('letterforge-best', String(game.best));
  } catch {
    // A private window may refuse storage; the best score then lives for this visit only.
  }
}

/** The letters of the current chain, with null where a wild tile stands. */
function chainLetters() {
  return game.selection.map((index) => {
    const tile = game.board.tileAt(index);
    return tile.wild ? null : tile.letter;
  });
}

/** What the chain bar shows: the resolved word (or ? for an unresolved wild), and its worth. */
function chainState() {
  const letters = chainLetters();
  if (letters.length === 0) return { display: '', points: null, canForge: false };
  const word = completeWord(letters);
  const rawDisplay = game.selection.map((index) => {
    const tile = game.board.tileAt(index);
    return tile.wild ? '★' : tile.letter;
  }).join('');
  if (!word) return { display: rawDisplay, points: null, canForge: false };
  const tiles = game.selection.map((index) => game.board.tileAt(index));
  return { display: word, points: scoreWord(tiles, game.heat), canForge: letters.length >= MIN_WORD_LENGTH };
}

function redraw() {
  view.drawBoard(game.board, game.selection);
  view.drawHud({
    score: game.score,
    best: game.best,
    heat: game.heat,
    heatMult: heatMultiplier(game.heat),
    timeLeft: game.timeLeft,
  });
  view.drawChain(chainState());
}

/** Start a fresh round: new board, full clock, cold forge. */
function startRound() {
  game.board = new Board();
  game.selection = [];
  game.score = 0;
  game.heat = 0;
  game.timeLeft = ROUND_SECONDS;
  game.wordsForged = 0;
  game.bestWord = '';
  game.bestWordPoints = 0;
  game.longestWord = '';
  game.forging = false;
  game.screen = 'play';
  view.showScreen('play');
  view.toast('Chain letters that touch — spell your first word!', 'info');
  redraw();
}

/** End the round: freeze the board, crown the score, show the round's story. */
function endRound() {
  game.screen = 'end';
  game.selection = [];
  if (game.score > game.best) {
    game.best = game.score;
    saveBest();
  }
  view.fillEnd({
    score: game.score,
    words: game.wordsForged,
    bestWord: game.bestWord,
    bestWordPoints: game.bestWordPoints,
    longestWord: game.longestWord,
    rank: rankTitle(game.score),
  });
  view.showScreen('end');
  redraw();
}

/**
 * Forge the current chain: if it resolves to a real word of at least MIN_WORD_LENGTH, burst
 * its tiles, bank the points (and any time bonus), stoke the heat, and let the board rain.
 */
function forgeChain() {
  if (game.screen !== 'play' || game.forging) return;
  const letters = chainLetters();
  const word = letters.length >= MIN_WORD_LENGTH ? completeWord(letters) : null;
  if (!word) {
    view.toast(letters.length < MIN_WORD_LENGTH ? 'Words need at least 3 letters' : 'NOT A WORD — adjust the chain', 'bad');
    document.getElementById('forgebar').classList.add('is-shaking');
    setTimeout(() => document.getElementById('forgebar').classList.remove('is-shaking'), 320);
    return;
  }
  const tiles = game.selection.map((index) => game.board.tileAt(index));
  const points = scoreWord(tiles, game.heat);
  const bonus = timeBonus(tiles);
  game.score += points;
  game.heat = stokeHeat(game.heat, tiles.length);
  game.timeLeft = Math.min(ROUND_SECONDS, game.timeLeft + bonus);
  game.wordsForged += 1;
  if (points > game.bestWordPoints) {
    game.bestWord = word;
    game.bestWordPoints = points;
  }
  if (word.length > game.longestWord.length) game.longestWord = word;
  // The burst: embers off every forged tile, the points floating up off the chain's middle.
  const middle = game.selection[Math.floor(game.selection.length / 2)];
  for (const index of game.selection) {
    const c = view.pixelCentreOf(index);
    effects.burst(c.x, c.y, 12);
  }
  const mc = view.pixelCentreOf(middle);
  effects.floatText(mc.x, mc.y - 10, `+${points}`);
  view.markPopping(game.selection);
  view.toast(bonus > 0 ? `FORGED! ${word} +${points} · +${bonus}s TIME EMBER` : `FORGED! ${word} +${points}`, 'good');
  const forged = game.selection;
  game.selection = [];
  game.forging = true;
  setTimeout(() => {
    game.board.collapse(forged);
    game.forging = false;
    redraw();
  }, POP_ANIMATION_MS);
  redraw();
}

/** Clicking a tile: start a chain, extend it, or trim it back to the tile clicked. */
function pickTile(index) {
  if (game.screen !== 'play' || game.forging) return;
  const at = game.selection.indexOf(index);
  if (at !== -1) {
    // Clicking the last tile picked pops it; clicking an earlier one trims the chain to it.
    if (at === game.selection.length - 1) game.selection.pop();
    else game.selection = game.selection.slice(0, at + 1);
    redraw();
    return;
  }
  const last = game.selection[game.selection.length - 1];
  if (last === undefined || game.board.areAdjacent(last, index)) {
    if (game.selection.length < 8) game.selection.push(index);
  } else {
    game.selection = [index];
  }
  redraw();
}

function wireInput() {
  view.el.board.addEventListener('click', (event) => {
    const wrap = event.target.closest('.tile');
    if (wrap) pickTile(Number(wrap.dataset.index));
  });
  document.getElementById('forge-btn').addEventListener('click', forgeChain);
  document.getElementById('clear-btn').addEventListener('click', () => {
    game.selection = [];
    redraw();
  });
  document.getElementById('start-btn').addEventListener('click', startRound);
  document.getElementById('again-btn').addEventListener('click', startRound);
  window.addEventListener('keydown', (event) => {
    if (game.screen !== 'play') {
      if (event.key === 'Enter' && game.screen !== 'play') startRound();
      return;
    }
    if (event.key === 'Enter') forgeChain();
    else if (event.key === 'Backspace') {
      event.preventDefault();
      game.selection.pop();
      redraw();
    } else if (event.key === 'Escape') {
      game.selection = [];
      redraw();
    }
  });
  window.addEventListener('resize', () => effects.resize());
}

/** The play loop: cool the heat, run the clock down, animate the effects, end at zero. */
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - game.lastFrameAt) / 1000 || 0);
  game.lastFrameAt = now;
  if (game.screen === 'play' && !game.forging) {
    game.heat = Math.max(0, game.heat - HEAT_COOL_PER_SECOND * dt);
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      endRound();
    }
    view.drawHud({
      score: game.score,
      best: game.best,
      heat: game.heat,
      heatMult: heatMultiplier(game.heat),
      timeLeft: game.timeLeft,
    });
    view.drawChain(chainState());
  }
  effects.update(dt);
  effects.draw();
}

// Boot: a ?shot= URL stages one frozen scene for the screenshots; anything else is the game.
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  stageShot(params.get('shot'), view, effects);
  window.__shotReady = true;
} else {
  view.showScreen('title');
  redraw();
  wireInput();
  requestAnimationFrame(loop);
}
