// The board: a COLS x ROWS field of tiles in row-major order, with the two things the game
// asks of it — which tiles touch a given tile (for chaining a word), and gravity: when tiles
// are forged away, the ones above fall and fresh tiles rain in from the top.
import { COLS, ROWS } from './config.js';
import { makeTile } from './letters.js';

export class Board {
  /** Start from a full field of fresh tiles. */
  constructor(rng = Math.random) {
    this.cells = [];
    for (let i = 0; i < COLS * ROWS; i += 1) this.cells.push(makeTile(rng));
  }

  /** Replace the field with a fixed layout (an array of tile objects), used by staged scenes. */
  static fromTiles(tiles) {
    const board = Object.create(Board.prototype);
    board.cells = tiles.slice();
    return board;
  }

  index(col, row) {
    return row * COLS + col;
  }

  colOf(index) {
    return index % COLS;
  }

  rowOf(index) {
    return Math.floor(index / COLS);
  }

  tileAt(index) {
    return this.cells[index];
  }

  /** True when two cells touch, diagonals included: a chain may step in any of 8 directions. */
  areAdjacent(a, b) {
    const dc = Math.abs(this.colOf(a) - this.colOf(b));
    const dr = Math.abs(this.rowOf(a) - this.rowOf(b));
    return dc <= 1 && dr <= 1 && a !== b;
  }

  /**
   * Forge the given cells away: null them out, let each column's surviving tiles fall to the
   * bottom, and drop fresh tiles into the gaps at the top. Returns the moves made, as
   * {tile, from, to} index triples, so the renderer can animate the fall.
   */
  collapse(forgedIndices, rng = Math.random) {
    const gone = new Set(forgedIndices);
    for (const index of gone) this.cells[index] = null;
    const moves = [];
    for (let col = 0; col < COLS; col += 1) {
      const survivors = [];
      for (let row = ROWS - 1; row >= 0; row -= 1) {
        const index = this.index(col, row);
        if (this.cells[index] !== null) survivors.push({ tile: this.cells[index], from: index });
      }
      let writeRow = ROWS - 1;
      for (const { tile, from } of survivors) {
        const to = this.index(col, writeRow);
        this.cells[to] = tile;
        if (to !== from) moves.push({ tile, from, to });
        writeRow -= 1;
      }
      for (let row = writeRow; row >= 0; row -= 1) {
        const tile = makeTile(rng);
        const to = this.index(col, row);
        this.cells[to] = tile;
        moves.push({ tile, from: -1, to });
      }
    }
    return moves;
  }
}
