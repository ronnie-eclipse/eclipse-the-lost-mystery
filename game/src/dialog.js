// ECLIPSE — dialogue. Branching conversations with a typewriter line, a portrait
// that changes with the speaker's mood, and choices that set story flags —
// the NPC remembers what the player did, because the script reads the flags back.
import { DIALOG } from './story.js';
import { drawSilasPortrait, drawVanePortrait, drawAldousPortrait, drawAgnesPortrait, drawHarrowPortrait, drawWardenPortrait, drawElenaPortrait, drawStationmasterPortrait, drawPortraitFace } from './art.js';

export class Dialogue {
  constructor(game) {
    this.game = game;
    this.el = document.getElementById('dialogue');
    this.textEl = document.getElementById('dialogue-text');
    this.nameEl = document.getElementById('speaker-name');
    this.choicesEl = document.getElementById('dialogue-choices');
    this.nextBtn = document.getElementById('dialogue-next');
    this.portraitEl = document.getElementById('speaker-portrait');
    this.node = null;
    this.lineIndex = 0;
    this.typing = null;
    this.active = false;
    this.onDone = null;

    this.nextBtn.addEventListener('click', () => this.advance());
  }

  start(nodeId, onDone) {
    this.game.audio.ensure();
    this.active = true;
    this.onDone = onDone || null;
    this.el.classList.remove('hidden');
    this.showNode(nodeId);
  }

  showNode(nodeId) {
    const node = DIALOG[nodeId];
    if (!node) {
      this.close();
      return;
    }
    this.node = node;
    this.lineIndex = 0;
    this.nameEl.textContent = node.speaker.toUpperCase();
    this.choicesEl.innerHTML = '';
    this.renderPortrait(node.speaker);
    this.showLine();
  }

  renderPortrait(speaker) {
    this.portraitEl.innerHTML = '';
    const cv = document.createElement('canvas');
    cv.width = 92;
    cv.height = 92;
    const ctx = cv.getContext('2d');
    if (speaker === 'Silas Crowe') {
      const mood = this.game.state.flags.silasKnowsPhoto ? 'knowing'
        : this.game.state.flags.silasCold ? 'cold' : 'neutral';
      drawSilasPortrait(cv, mood);
    } else if (speaker === 'Professor Vane') {
      drawVanePortrait(cv);
    } else if (speaker === 'Mrs. Aldous') {
      drawAldousPortrait(cv);
    } else if (speaker === 'Sister Agnes') {
      drawAgnesPortrait(cv);
    } else if (speaker === 'Councillor Harrow') {
      drawHarrowPortrait(cv);
    } else if (speaker === 'Rowan Hale') {
      drawWardenPortrait(cv);
    } else if (speaker === 'Elena Marsh') {
      drawElenaPortrait(cv);
    } else if (speaker === 'Elias Bram') {
      drawStationmasterPortrait(cv);
    } else {
      ctx.save();
      ctx.translate(46, 46);
      drawPortraitFace(ctx, 0, 0, 0.42, 'adrian');
      ctx.restore();
    }
    this.portraitEl.appendChild(cv);
  }

  showLine() {
    const line = this.node.lines[this.lineIndex];
    this.typewrite(line);
    const isLast = this.lineIndex >= this.node.lines.length - 1;
    this.nextBtn.style.display = isLast ? 'none' : '';
    if (isLast) this.showChoices();
  }

  typewrite(text) {
    if (this.typing) clearInterval(this.typing);
    this.textEl.textContent = '';
    let i = 0;
    this.typing = setInterval(() => {
      i += 2;
      this.textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(this.typing);
        this.typing = null;
      }
    }, 14);
  }

  advance() {
    if (this.typing) {
      clearInterval(this.typing);
      this.typing = null;
      this.textEl.textContent = this.node.lines[this.lineIndex];
      return;
    }
    this.lineIndex += 1;
    if (this.lineIndex < this.node.lines.length) this.showLine();
  }

  showChoices() {
    this.choicesEl.innerHTML = '';
    const usable = this.node.choices.filter((c) => {
      if (c.need && !this.game.hasItem(c.need)) return false;
      if (c.needFlag && !this.game.state.flags[c.needFlag]) return false;
      return true;
    });
    if (usable.length === 0) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '“I should keep looking.”';
      b.addEventListener('click', () => this.close());
      this.choicesEl.appendChild(b);
      return;
    }
    for (const choice of usable) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = choice.text;
      b.addEventListener('click', () => {
        if (choice.set) Object.assign(this.game.state.flags, choice.set);
        this.game.audio.pageTurn();
        if (choice.next && DIALOG[choice.next]) {
          this.showNode(choice.next);
        } else if (choice.next && choice.next.startsWith('ending-')) {
          this.close();
          this.game.reachEnding(choice.next.replace('ending-', ''));
        } else {
          this.close();
        }
      });
      this.choicesEl.appendChild(b);
    }
  }

  close() {
    if (this.typing) {
      clearInterval(this.typing);
      this.typing = null;
    }
    this.active = false;
    this.el.classList.add('hidden');
    if (this.onDone) {
      const cb = this.onDone;
      this.onDone = null;
      cb();
    }
  }
}
