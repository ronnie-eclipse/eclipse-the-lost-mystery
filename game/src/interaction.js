// ECLIPSE — point & click interaction: hover labels, cursor states that say what
// answers back, left click to walk-and-use at once, right click to examine,
// double click to move fast. One click never leaves the player waiting.
import { SCENES } from './story.js';

const CURSOR_BY_VERB = {
  look: 'cursor-look',
  take: 'cursor-take',
  use: 'cursor-use',
  talk: 'cursor-talk',
  exit: 'cursor-exit',
  puzzle: 'cursor-use',
};

export class Interaction {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.hover = null;
    this.mouse = { x: 0, y: 0 };
    this.lastClickAt = 0;
    this.lastClickX = 0;
  }

  bind() {
    const c = this.canvas;
    c.addEventListener('mousemove', (e) => this.onMove(e));
    c.addEventListener('mouseleave', () => this.clearHover());
    c.addEventListener('click', (e) => this.onClick(e));
    c.addEventListener('dblclick', (e) => this.onDoubleClick(e));
    c.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.onExamine(e);
    });
  }

  toGame(e) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 720,
    };
  }

  visibleHotspots() {
    const scene = SCENES[this.game.state.scene];
    return scene.hotspots.filter((hs) => this.game.isHotspotVisible(hs));
  }

  // When hotspots overlap (a photograph on the side table in front of the
  // staircase, a drawer in the desk), the smallest one wins: the thing the
  // player is actually pointing at, not the big shape behind it.
  hotspotAt(x, y) {
    const list = this.visibleHotspots();
    let best = null;
    let bestArea = Infinity;
    for (const hs of list) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        const area = hs.w * hs.h;
        if (area <= bestArea) { best = hs; bestArea = area; }
      }
    }
    return best;
  }

  onMove(e) {
    const p = this.toGame(e);
    this.mouse = p;
    const hs = this.hotspotAt(p.x, p.y);
    this.hover = hs;
    const label = document.getElementById('hotspot-label');
    if (hs) {
      label.style.display = 'block';
      label.style.left = `${(p.x / 1280) * 100}%`;
      label.style.top = `${(p.y / 720) * 100}%`;
      const item = this.game.state.selectedItem;
      label.textContent = item ? `Use ${this.game.itemName(item)} on ${hs.label}` : hs.label;
      this.canvas.className = item ? 'cursor-use' : CURSOR_BY_VERB[hs.verb] || 'cursor-walk';
    } else {
      label.style.display = 'none';
      const item = this.game.state.selectedItem;
      this.canvas.className = item ? 'cursor-use' : 'cursor-walk';
    }
  }

  clearHover() {
    this.hover = null;
    document.getElementById('hotspot-label').style.display = 'none';
  }

  onClick(e) {
    const p = this.toGame(e);
    const now = performance.now();
    const fast = now - this.lastClickAt < 350 && Math.abs(p.x - this.lastClickX) < 40;
    this.lastClickAt = now;
    this.lastClickX = p.x;
    if (this.game.blocked()) return;
    const hs = this.hotspotAt(p.x, p.y);
    if (hs) {
      this.game.onHotspotClick(hs, fast);
    } else {
      // Empty floor: walk there (fast on double click).
      const scene = SCENES[this.game.state.scene];
      const x = Math.max(scene.walkMin, Math.min(scene.walkMax, p.x));
      this.game.walkTo(x, fast);
    }
  }

  onDoubleClick(e) {
    const p = this.toGame(e);
    if (this.game.blocked()) return;
    if (!this.hotspotAt(p.x, p.y)) {
      const scene = SCENES[this.game.state.scene];
      const x = Math.max(scene.walkMin, Math.min(scene.walkMax, p.x));
      this.game.walkTo(x, true);
    }
  }

  onExamine(e) {
    const p = this.toGame(e);
    if (this.game.blocked()) return;
    const hs = this.hotspotAt(p.x, p.y);
    if (hs) this.game.onHotspotExamine(hs);
    else this.game.narrate('Rain, stone, and the smell of wet earth. Blackwood keeps its secrets close.');
  }
}
