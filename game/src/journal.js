// ECLIPSE — the investigation journal. It writes itself as the player discovers
// things: clues, people, places — and an evidence board where two linked clues
// reveal a deduction.
import { CLUES, BOARD_LINKS } from './story.js';

export class Journal {
  constructor(game) {
    this.game = game;
    this.panel = document.getElementById('journal-panel');
    this.content = document.getElementById('journal-content');
    this.tab = 'clues';
    this.selectedBoard = null;
    document.getElementById('journal-close').addEventListener('click', () => this.close());
    document.querySelectorAll('#journal-tabs button').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#journal-tabs button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        this.tab = b.dataset.tab;
        this.render();
      });
    });
  }

  open() {
    this.game.audio.ensure();
    this.panel.classList.remove('hidden');
    this.render();
  }

  close() {
    this.panel.classList.add('hidden');
  }

  render() {
    const state = this.game.state;
    if (this.tab === 'clues') {
      let html = '<h3>CLUES FOUND</h3>';
      if (state.clues.length === 0) html += '<p>Nothing yet. The house is waiting.</p>';
      for (const id of state.clues) {
        const c = CLUES[id];
        if (c) html += `<p><b>${c.title}.</b> ${c.text}</p>`;
      }
      this.content.innerHTML = html;
    } else if (this.tab === 'people') {
      let html = '<h3>PEOPLE</h3>';
      html += '<p><b>Adrian Vale</b> — investigator. Hired by no one; here because a dead woman wrote to him.</p>';
      html += '<p><b>Elena Marsh</b> — declared dead in the eclipse of 14 March 1914, aged 24. The letter says otherwise.</p>';
      if (state.flags.metSilas) {
        html += '<p><b>Silas Crowe</b> — caretaker of the Marsh house. He has kept it for fifteen years, and he lights the candles every eclipse week.</p>';
      } else {
        html += '<p><b>???</b> — someone lit the candles in the foyer. Someone is in this house.</p>';
      }
      if (state.flags.metAldous) {
        html += '<p><b>Mrs. Hester Aldous</b> — librarian of the Blackwood Old Library. She kept the lamps lit for fifteen years, waiting for someone to read.</p>';
      }
      if (state.flags.metVane) {
        html += '<p><b>Professor Elias Vane</b> — astronomer of the Blackwood Observatory. He has kept the telescope aimed at the Swan since the night the sun died.</p>';
      }
      if (state.flags.metAgnes) {
        html += '<p><b>Sister Agnes Wren</b> — night nurse of the Forgotten Hospital. She has kept the lamps lit for thirty years, and a secret for fifteen.</p>';
      }
      if (state.flags.metHarrow) {
        html += '<p><b>Councillor Harrow</b> — the man who signed the order sealing the Marsh house, before Elena was even reported missing. He is waiting in the laboratory below.</p>';
      }
      if (state.flags.metWarden) {
        html += '<p><b>Rowan Hale</b> — warden of the Dark Forest. He keeps the forest paths, and he met Elena three nights ago — she left red ribbons on the trees, heading for the old church.</p>';
      }
      if (state.flags.metElena) {
        html += '<p><b>Elena Marsh</b> — alive, and waiting in the abandoned church. She has been hiding for fifteen years, and she knows every clue Adrian has followed.</p>';
      }
      if (state.flags.metBram) {
        html += '<p><b>Elias Bram</b> — station master of Blackwood, thirty years on this platform. He kept Harrow’s waybill for fifteen years, and he remembers the night the sun died.</p>';
      }
      if (state.clues.includes('medicalFile')) {
        html += '<p><b>Dr. Anselm Hart</b> — the doctor of the underground laboratory. Dead in 1915, but his log and his confession are still down there, waiting to be read.</p>';
      }
      this.content.innerHTML = html;
    } else if (this.tab === 'places') {
      let html = '<h3>PLACES</h3>';
      html += '<p><b>Blackwood</b> — a town that emptied itself after the eclipse. The Gazette stopped printing in 1915.</p>';
      for (const s of state.visited) {
        if (s === 'exterior') html += '<p><b>Marsh Hill</b> — the house on the hill, one lamp burning.</p>';
        if (s === 'foyer') html += '<p><b>The Foyer</b> — portraits, candles, and a caretaker who watches.</p>';
        if (s === 'study') html += '<p><b>The Study</b> — a desk, a safe, and a fireplace full of burned letters.</p>';
        if (s === 'library') html += '<p><b>The Old Library</b> — card catalogue, newspaper archive, and a librarian who never left.</p>';
        if (s === 'observatory') html += '<p><b>The Observatory</b> — a brass telescope under an open dome, aimed at the Swan.</p>';
        if (s === 'hospital') html += '<p><b>The Forgotten Hospital</b> — a sealed ward, flickering lamps, and a night nurse who remembers.</p>';
        if (s === 'lab') html += '<p><b>The Underground Laboratory</b> — an engine built to catch the eclipse, a vault, and the man who started it all.</p>';
        if (s === 'forest') html += '<p><b>The Dark Forest</b> — fog, fireflies, and a warden who keeps the paths. Elena’s red ribbons mark the way to the old church.</p>';
        if (s === 'church') html += '<p><b>The Abandoned Church</b> — empty pews, cracked stained glass, and candles lit by a hand that has waited fifteen years. Elena is here.</p>';
        if (s === 'station') html += '<p><b>Blackwood Railway Station</b> — the morning train at platform 1, a departures board that still says 23:40, and a station master who kept the waybill for fifteen years.</p>';
      }
      this.content.innerHTML = html;
    } else {
      // Evidence board: click two clues; a real link reveals a deduction.
      this.content.innerHTML = '<h3>EVIDENCE BOARD</h3><p>Click two clues. If they are connected, the thread appears.</p>';
      const wrap = document.createElement('div');
      for (const id of state.clues) {
        const c = CLUES[id];
        if (!c) continue;
        const n = document.createElement('div');
        n.className = 'board-node' + (this.selectedBoard === id ? ' linked' : '');
        n.innerHTML = `<b>${c.title}.</b> ${c.text}`;
        n.addEventListener('click', () => this.onBoardNode(id));
        wrap.appendChild(n);
      }
      this.content.appendChild(wrap);
      const linked = state.boardLinks || [];
      for (const link of linked) {
        const d = document.createElement('div');
        d.className = 'board-node linked';
        d.innerHTML = `<div class="board-link">— thread: ${link}</div>`;
        this.content.appendChild(d);
      }
    }
  }

  onBoardNode(id) {
    const state = this.game.state;
    if (this.selectedBoard === null) {
      this.selectedBoard = id;
      this.render();
      return;
    }
    const a = this.selectedBoard;
    const b = id;
    this.selectedBoard = null;
    if (a === b) {
      this.render();
      return;
    }
    const link = BOARD_LINKS.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
    if (link) {
      if (!state.boardLinks) state.boardLinks = [];
      if (!state.boardLinks.includes(link.text)) {
        state.boardLinks.push(link.text);
        this.game.audio.chime();
        this.game.narrate('A thread connects. ' + link.text);
      }
    } else {
      this.game.narrate('These two do not connect. Not yet, anyway.');
    }
    this.render();
  }
}
