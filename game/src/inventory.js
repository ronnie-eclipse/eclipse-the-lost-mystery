// ECLIPSE — inventory. The strip at the bottom of the screen: take, examine,
// combine two items, and use an item on an object in the scene.
import { ITEMS } from './story.js';
import { drawItemIcon } from './art.js';

export class Inventory {
  constructor(game) {
    this.game = game;
    this.slotsEl = document.getElementById('inventory-slots');
    this.render();
  }

  has(id) {
    return this.game.state.inventory.includes(id);
  }

  add(id) {
    if (this.has(id)) return false;
    this.game.state.inventory.push(id);
    this.game.audio.take();
    this.render();
    return true;
  }

  remove(id) {
    const i = this.game.state.inventory.indexOf(id);
    if (i >= 0) this.game.state.inventory.splice(i, 1);
    if (this.game.state.selectedItem === id) this.game.state.selectedItem = null;
    this.render();
  }

  render() {
    this.slotsEl.innerHTML = '';
    const inv = this.game.state.inventory;
    // Every item the player carries is shown — the strip scrolls sideways
    // when the collection grows past the bar (by Chapter 7 there are 25).
    // Before the fix only the first eight were shown, so the lantern and
    // the Gazette could never be clicked at all.
    for (let i = 0; i < Math.max(inv.length, 8); i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot' + (i >= inv.length ? ' empty' : '');
      if (i < inv.length) {
        const id = inv[i];
        const item = ITEMS[id];
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 64;
        drawItemIcon(cv, item.icon);
        slot.appendChild(cv);
        const nm = document.createElement('div');
        nm.className = 'inv-name';
        nm.textContent = item.name;
        slot.appendChild(nm);
        if (this.game.state.selectedItem === id) slot.classList.add('selected');
        slot.addEventListener('click', () => this.onSlotClick(id));
      }
      this.slotsEl.appendChild(slot);
    }
  }

  onSlotClick(id) {
    const state = this.game.state;
    if (this.game.blocked()) return;
    // Clicking a second item while one is selected tries to combine them.
    if (state.selectedItem && state.selectedItem !== id) {
      const first = state.selectedItem;
      state.selectedItem = null;
      this.render();
      this.game.tryCombine(first, id);
      return;
    }
    if (state.selectedItem === id) {
      state.selectedItem = null;
      this.render();
      return;
    }
    // First click on an item: examine it (and select it for use on the next click).
    state.selectedItem = id;
    this.render();
    this.game.showItemDetail(id);
  }

  clearSelection() {
    this.game.state.selectedItem = null;
    this.render();
  }
}
