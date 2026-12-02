// Scoring: what a chained word is worth, and the heat multiplier that rewards chaining fast.
import { HEAT_MAX, HEAT_PER_LETTER, HEAT_RUNGS, LENGTH_FACTOR, TIME_BONUS_MIN_LENGTH, TIME_BONUS_SECONDS } from './config.js';

/** The multiplier the heat meter currently grants: the hottest rung the heat has reached. */
export function heatMultiplier(heat) {
  let multiplier = 1;
  for (const [minimum, value] of HEAT_RUNGS) {
    if (heat >= minimum) multiplier = value;
  }
  return multiplier;
}

/** Heat is capped, so a long chain cannot push the meter past its top rung's doorstep. */
export function stokeHeat(heat, wordLength) {
  return Math.min(HEAT_MAX, heat + wordLength * HEAT_PER_LETTER);
}

/**
 * Score a word from its tiles: the face values added up, scaled by the word's length, then
 * multiplied by the heat the forge had *before* this word stoked it further.
 */
export function scoreWord(tiles, heat) {
  const face = tiles.reduce((sum, tile) => sum + tile.points, 0);
  const lengthFactor = LENGTH_FACTOR[tiles.length] ?? LENGTH_FACTOR[8];
  return Math.round(face * lengthFactor) * heatMultiplier(heat);
}

/** Bonus seconds a word earns for the clock: long words feed the fire and the clock alike. */
export function timeBonus(tiles) {
  return tiles.length >= TIME_BONUS_MIN_LENGTH ? TIME_BONUS_SECONDS : 0;
}

/** A name for a finished score, shown on the end screen from first forge to legend. */
export function rankTitle(score) {
  if (score >= 4000) return 'Grand Lexicographer';
  if (score >= 3000) return 'Master Wordsmith';
  if (score >= 2000) return 'Wordsmith';
  if (score >= 1200) return 'Journeyman Forger';
  if (score >= 500) return 'Apprentice Forger';
  return 'Ember Tender';
}
