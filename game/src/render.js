// Rendering: every pixel the player sees, drawn as DOM. Tiles are absolutely positioned
// faces inside the board square, so a fall or a rain-in is just a change of position with a
// CSS transition; the chain being spelled is traced by an SVG line through the tile centres.
import { COLS, ROWS, URGENT_SECONDS } from './config.js';

const CELL_PCT = 100 / COLS;

export class GameView {
  constructor(doc) {
    this.doc = doc;
    this.el = {
      score: doc.getElementById('score-value'),
      best: doc.getElementById('best-value'),
      heatFill: doc.getElementById('heat-fill'),
      heatMult: doc.getElementById('heat-mult'),
      timeFill: doc.getElementById('time-fill'),
      timeValue: doc.getElementById('time-value'),
      timeWrap: doc.getElementById('time-wrap'),
      board: doc.getElementById('board'),
      path: doc.getElementById('path-line'),
      chainWord: doc.getElementById('chain-word'),
      chainPoints: doc.getElementById('chain-points'),
      forgeBtn: doc.getElementById('forge-btn'),
      toast: doc.getElementById('toast'),
      titleScreen: doc.getElementById('title-screen'),
      endScreen: doc.getElementById('end-screen'),
      endStats: doc.getElementById('end-stats'),
      endRank: doc.getElementById('end-rank'),
    };
    this.tileEls = new Map();
  }

  /** Centre of a cell in the SVG's 600x600 coordinate space, for the chain line. */
  centreOf(index) {
    return { x: (index % COLS) * 100 + 50, y: Math.floor(index / COLS) * 100 + 50 };
  }

  /** Pixel centre of a cell within the board element, for placing ember bursts. */
  pixelCentreOf(index) {
    const rect = this.el.board.getBoundingClientRect();
    const c = this.centreOf(index);
    return { x: (c.x / 600) * rect.width, y: (c.y / 600) * rect.height };
  }

  /**
   * Sync the board's tile elements with the board state: new tiles rain in from above,
   * survivors glide to their new cells, forged tiles are removed by the caller beforehand.
   * With `instant`, new tiles appear directly in their cells (screenshot scenes use this:
   * a staged frame must not depend on animation timing).
   */
  drawBoard(board, selection, instant = false) {
    const seen = new Set();
    for (let index = 0; index < COLS * ROWS; index += 1) {
      const tile = board.tileAt(index);
      if (!tile) continue;
      seen.add(tile.id);
      let wrap = this.tileEls.get(tile.id);
      const col = index % COLS;
      const row = Math.floor(index / COLS);
      if (!wrap) {
        wrap = this.doc.createElement('div');
        wrap.className = 'tile';
        wrap.innerHTML = '<div class="tile-face"><span class="tile-letter"></span><span class="tile-points"></span><span class="tile-order"></span></div>';
        wrap.style.left = `${col * CELL_PCT}%`;
        wrap.style.top = instant ? `${row * CELL_PCT}%` : `${(row - ROWS) * CELL_PCT}%`;
        this.el.board.appendChild(wrap);
        this.tileEls.set(tile.id, wrap);
        if (!instant) {
          // Force the spawn position to paint, then glide to the real cell: the forced
          // reflow gives the transition a "before" style without waiting a frame.
          void wrap.offsetHeight;
          wrap.style.top = `${row * CELL_PCT}%`;
        }
      } else {
        wrap.style.left = `${col * CELL_PCT}%`;
        wrap.style.top = `${row * CELL_PCT}%`;
      }
      wrap.dataset.index = String(index);
      const order = selection.indexOf(index);
      const face = wrap.firstChild;
      face.classList.toggle('is-selected', order !== -1);
      face.classList.toggle('is-wild', tile.wild);
      face.querySelector('.tile-letter').textContent = tile.wild ? '★' : tile.letter;
      face.querySelector('.tile-points').textContent = String(tile.points);
      const badge = face.querySelector('.tile-order');
      badge.textContent = order === -1 ? '' : String(order + 1);
      badge.style.display = order === -1 ? 'none' : 'flex';
    }
    for (const [id, wrap] of this.tileEls) {
      if (!seen.has(id)) {
        wrap.remove();
        this.tileEls.delete(id);
      }
    }
    const points = selection.map((index) => {
      const c = this.centreOf(index);
      return `${c.x},${c.y}`;
    }).join(' ');
    this.el.path.setAttribute('points', points);
    this.el.path.style.opacity = selection.length > 1 ? '1' : '0';
  }

  /** Mark the chained tiles as bursting; they are removed from the board a beat later. */
  markPopping(selection) {
    for (const index of selection) {
      for (const wrap of this.el.board.querySelectorAll('.tile')) {
        if (Number(wrap.dataset.index) === index) wrap.firstChild.classList.add('is-popping');
      }
    }
  }

  /** Score, best, heat meter and clock: the numbers a player glances at between words. */
  drawHud({ score, best, heat, heatMult, timeLeft }) {
    this.el.score.textContent = String(score);
    this.el.best.textContent = String(best);
    this.el.heatFill.style.width = `${Math.min(100, heat)}%`;
    this.el.heatMult.textContent = `×${heatMult}`;
    this.el.heatMult.classList.toggle('is-hot', heatMult >= 4);
    const pct = Math.max(0, Math.min(100, (timeLeft / 90) * 100));
    this.el.timeFill.style.width = `${pct}%`;
    this.el.timeValue.textContent = `${Math.max(0, Math.ceil(timeLeft))}s`;
    this.el.timeWrap.classList.toggle('is-urgent', timeLeft <= URGENT_SECONDS);
  }

  /** The chain being built: its letters, what it would score, and whether it can be forged. */
  drawChain({ display, points, canForge }) {
    this.el.chainWord.textContent = display === '' ? '— pick letters to spell a word —' : display;
    this.el.chainWord.classList.toggle('is-empty', display === '');
    this.el.chainPoints.textContent = points === null ? '' : `${points} pts`;
    this.el.forgeBtn.disabled = !canForge;
    this.el.forgeBtn.classList.toggle('is-ready', canForge);
  }

  /** One line of feedback under the board: green-gold for a forge, ember-red for a miss. */
  toast(text, kind = 'info') {
    this.el.toast.textContent = text;
    this.el.toast.className = `toast toast-${kind}`;
  }

  /** Show exactly one screen: the title (with the how-to), the game, or the end of a round. */
  showScreen(name) {
    this.el.titleScreen.style.display = name === 'title' ? 'flex' : 'none';
    this.el.endScreen.style.display = name === 'end' ? 'flex' : 'none';
  }

  /** Fill the end screen: the round's score, its best and longest words, and its rank title. */
  fillEnd({ score, words, bestWord, bestWordPoints, longestWord, rank }) {
    this.el.endRank.textContent = rank;
    this.el.endStats.innerHTML = [
      `<div class="end-stat"><span class="end-stat-num">${score}</span><span class="end-stat-label">final score</span></div>`,
      `<div class="end-stat"><span class="end-stat-num">${words}</span><span class="end-stat-label">words forged</span></div>`,
      `<div class="end-stat"><span class="end-stat-num">${bestWord || '—'}</span><span class="end-stat-label">best word · ${bestWordPoints} pts</span></div>`,
      `<div class="end-stat"><span class="end-stat-num">${longestWord || '—'}</span><span class="end-stat-label">longest word</span></div>`,
    ].join('');
  }
}
