// Letterforge configuration: every number the rest of the game tunes itself by lives here,
// so the balance of a round can be changed in one place.

/** The forge board is a square grid of letter tiles, COLS across by ROWS down. */
export const COLS = 6;
export const ROWS = 6;

/** Seconds on the clock when a round starts. */
export const ROUND_SECONDS = 90;

/** A word must be at least this many letters to be forged. */
export const MIN_WORD_LENGTH = 3;

/** The longest word the board can hold in one chain. */
export const MAX_WORD_LENGTH = 8;

/** Scrabble-style face value of each letter, printed small on its tile. */
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** Longer words are worth disproportionately more: the face sum is scaled by this per length. */
export const LENGTH_FACTOR = { 3: 1.0, 4: 1.2, 5: 1.5, 6: 2.0, 7: 2.6, 8: 3.4 };

/** A word of at least this many letters earns bonus seconds on the clock. */
export const TIME_BONUS_MIN_LENGTH = 6;
export const TIME_BONUS_SECONDS = 3;

/** Chance that a freshly drawn tile is a golden wild tile that stands for any letter. */
export const WILD_CHANCE = 0.035;

/** A wild tile scores this many points whichever letter it stands for. */
export const WILD_POINTS = 3;

/**
 * The heat meter: forging words stokes it, idling lets it cool. The multiplier a word is
 * scored with is read off the meter, so quick chaining is how big scores are made.
 */
export const HEAT_MAX = 100;
export const HEAT_PER_LETTER = 5;
export const HEAT_COOL_PER_SECOND = 5.5;
/** [minimum heat, multiplier] rungs, hottest last. */
export const HEAT_RUNGS = [
  [0, 1],
  [20, 2],
  [40, 3],
  [60, 4],
  [80, 5],
];

/** Milliseconds a forged word's tiles spend bursting before they leave the board. */
export const POP_ANIMATION_MS = 280;

/** The clock bar turns urgent (red, pulsing) at or below this many seconds. */
export const URGENT_SECONDS = 10;
