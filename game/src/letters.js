// The letter bag: tiles are drawn from a Scrabble-like distribution so vowels and common
// consonants show up often, Q and Z stay rare treats, and every board stays spellable.
import { LETTER_POINTS, WILD_CHANCE, WILD_POINTS } from './config.js';

/** How many of each letter sit in the bag (the standard 98-tile distribution, no blanks). */
const BAG_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2,
  N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

/** The bag as one long string, built once: drawing a letter is picking a random character. */
const BAG = Object.entries(BAG_COUNTS)
  .map(([letter, count]) => letter.repeat(count))
  .join('');

let nextTileId = 1;

/** Draw one letter from the bag. `rng` is injectable so screenshot scenes stay deterministic. */
export function drawLetter(rng = Math.random) {
  return BAG[Math.floor(rng() * BAG.length)];
}

/**
 * Make a fresh tile: usually a plain letter tile, occasionally (WILD_CHANCE) a golden wild
 * tile whose `letter` is null until a word gives it one to stand for.
 */
export function makeTile(rng = Math.random) {
  const wild = rng() < WILD_CHANCE;
  const letter = wild ? null : drawLetter(rng);
  return {
    id: nextTileId++,
    letter,
    wild,
    points: wild ? WILD_POINTS : LETTER_POINTS[letter],
  };
}

/** Build a whole board's worth of tiles in row-major order. */
export function makeTileBatch(count, rng = Math.random) {
  const tiles = [];
  for (let i = 0; i < count; i += 1) tiles.push(makeTile(rng));
  return tiles;
}
