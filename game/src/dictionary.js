// Dictionary logic: whether a chained word may be forged, and what a golden wild tile can
// stand for. The word list itself is data and lives in words-data.js beside this file.
import { WORDS_BY_LENGTH } from './words-data.js';

/** Every accepted word, uppercased, in one set for O(1) lookups. */
export const WORD_SET = new Set();
for (const words of Object.values(WORDS_BY_LENGTH)) {
  for (const word of words.split(/\s+/)) {
    if (word) WORD_SET.add(word);
  }
}

/**
 * A hand-picked supplement of forge, fire and gem words (plus a few game-room staples) that
 * the frequency list misses — the words this game's own boards are built to offer.
 */
const EXTRA_WORDS = `QUARTZ BLAZE JIGSAW EMBER VOLCANO OBSIDIAN KINDLE CINDER SMELT ANVIL HAMMER TONGS
QUENCH INGOT BRONZE COPPER COBALT NICKEL PUMICE BASALT GRANITE MARBLE SLATE FLINT SPARK FLAME
ASHES COALS GLOW HEAT IRON STEEL MINERAL CRYSTAL AMBER TOPAZ GARNET OPAL JADE ONYX AGATE BERYL
CORAL PEARL RUBY DIAMOND JEWEL PRISM FACET POLISH GEODE QUARRY MINER MINING SHOVEL FURNACE
BELLOWS CRUCIBLE MOLTEN LAVA MAGMA ERUPT ERUPTION CRATER CALDERA EMBERS GLOWING BURNING SEARING
SCORCH BLAZING FIERY INFERNO PYRE CHARCOAL WORDSMITH CROSSWORD SCRABBLE ANAGRAM PALINDROME VOWEL
CONSONANT SYLLABLE ALPHABET LEXICON GLOSSARY CIPHER RIDDLE RIDDLES PUZZLES JUMBLE JUMBLED SCRAMBLE
TILE TILES GRID GRIDS CHAIN CHAINS FORGE FORGED FORGES FORGING STOKE STOKED QUENCHED SMELTING
BRAVE CRAVE GRAVE SHARD SHARDS SCARF DWARF WHARF PLAZA PIZZA JAZZY FUZZY DIZZY BUZZ FIZZ JAZZ
JUMP JUMPS JUMPED JUMPER JOYFUL PLAYFUL SKILL SKILLS SWIFT SWIRL TWIRL WHIRL SWARM WARM GLOW
GLOWS SNOW SNOWY RAIN RAINY WIND WINDY STORM STORMY THUNDER RAINBOW SUNRISE SUNSET MIDNIGHT
DAYLIGHT TWILIGHT MOONLIGHT CAMPFIRE BONFIRE WILDFIRE FIREFLY FIREWORK SPARKLE TWINKLE GLIMMER
SHIMMER GLITTER DAZZLE BLAZES BLAZED TRAIL TRAILS BLAZER SAPPHIRE GEMSTONE LETTERPRESS THESAURUS`;
for (const word of EXTRA_WORDS.split(/\s+/)) {
  if (word) WORD_SET.add(word);
}

/** True when `word` (already uppercased) is in the dictionary. */
export function isWord(word) {
  return WORD_SET.has(word);
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Resolve a chain of tile letters, where a wild tile is null: if the letters as they stand
 * form a word, return it; if exactly one tile is wild, return the word some letter completes
 * it into (the first in A-Z order, so the answer is deterministic); otherwise return null.
 */
export function completeWord(letters) {
  const wildAt = letters.indexOf(null);
  if (wildAt === -1) {
    const word = letters.join('');
    return isWord(word) ? word : null;
  }
  if (letters.indexOf(null, wildAt + 1) !== -1) return null;
  for (const letter of ALPHABET) {
    const attempt = letters.slice();
    attempt[wildAt] = letter;
    const word = attempt.join('');
    if (isWord(word)) return word;
  }
  return null;
}
