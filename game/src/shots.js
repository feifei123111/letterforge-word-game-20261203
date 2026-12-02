// Screenshot scenes: the four frames the entry is judged by, staged deterministically.
// Each board below is a fixed layout whose every row spells a word, so the frame shows the
// game exactly as it is played — a chain mid-spell, a forge bursting, the clock running out,
// and the end of a round — and the same scene always renders the same frame.
import { Board } from './board.js';
import { LETTER_POINTS } from './config.js';
import { heatMultiplier, rankTitle } from './scoring.js';

/** Two staged boards, row by row; every row is a word a player could chain. */
const FORGE_BOARD = 'STARED' + 'QUARTZ' + 'BLAZES' + 'MOUNTS' + 'PLANET' + 'GRINDS';
const RUSH_BOARD = 'JIGSAW' + 'FLAMES' + 'CRATER' + 'VULCAN' + 'BASALT' + 'ANGLER';

let stagedId = 1;

/** Turn a 36-letter layout string into tiles, in row-major order. */
function tilesFromString(layout) {
  return [...layout].map((letter) => ({
    id: stagedId++,
    letter,
    wild: false,
    points: LETTER_POINTS[letter],
  }));
}

/** A tiny seeded generator (mulberry32) so staged ember bursts never vary between renders. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stage the named scene on the view (and the effects layer, for the rush scene's burst) and
 * return nothing: the caller just lets the browser paint it. Unknown names stage the title.
 */
export function stageShot(name, view, effects) {
  if (name === 'forge') {
    const board = Board.fromTiles(tilesFromString(FORGE_BOARD));
    const selection = [6, 7, 8, 9, 10, 11]; // Q U A R T Z, the whole second row
    view.showScreen('play');
    view.drawBoard(board, selection, true);
    view.drawHud({ score: 1240, best: 1980, heat: 47, heatMult: heatMultiplier(47), timeLeft: 47 });
    view.drawChain({ display: 'QUARTZ', points: 144, canForge: true });
    view.toast('A 6-letter word also feeds the clock: +3s', 'info');
    return;
  }
  if (name === 'rush') {
    const board = Board.fromTiles(tilesFromString(RUSH_BOARD));
    view.showScreen('play');
    view.drawBoard(board, [], true);
    view.drawHud({ score: 2860, best: 2860, heat: 88, heatMult: heatMultiplier(88), timeLeft: 8 });
    view.drawChain({ display: '', points: null, canForge: false });
    view.toast('FORGED! JIGSAW +170 · +3s TIME EMBER', 'good');
    // The burst that JIGSAW left behind, frozen a fifth of a second after it went off.
    const rng = mulberry32(20261203);
    for (let index = 0; index < 6; index += 1) {
      const c = view.pixelCentreOf(index);
      effects.burst(c.x, c.y, 15, rng);
    }
    const top = view.pixelCentreOf(2);
    effects.floatText(top.x + 50, top.y - 6, '+170', '#ffc93c', 34);
    effects.settle(6, 1 / 30);
    return;
  }
  if (name === 'end') {
    const board = Board.fromTiles(tilesFromString(RUSH_BOARD));
    view.showScreen('end');
    view.drawBoard(board, [], true);
    view.drawHud({ score: 3215, best: 3215, heat: 0, heatMult: 1, timeLeft: 0 });
    view.drawChain({ display: '', points: null, canForge: false });
    view.fillEnd({
      score: 3215,
      words: 14,
      bestWord: 'MIDNIGHT',
      bestWordPoints: 255,
      longestWord: 'MIDNIGHT',
      rank: rankTitle(3215),
    });
    return;
  }
  // Title: the how-to screen over a dimmed forge board, the game's first impression.
  const board = Board.fromTiles(tilesFromString(FORGE_BOARD));
  view.showScreen('title');
  view.drawBoard(board, [], true);
  view.drawHud({ score: 0, best: 1980, heat: 0, heatMult: 1, timeLeft: 90 });
  view.drawChain({ display: '', points: null, canForge: false });
  view.toast('', 'info');
}
