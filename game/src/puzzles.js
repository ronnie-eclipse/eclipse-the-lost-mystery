// ECLIPSE — puzzles. The wall safe (a four-digit date assembled from three
// documents and a photograph), the eclipse-symbol inner compartment, and the
// Chapter 2 newspaper archive (four digits from the hour the sun died).
// Every puzzle is solvable from clues in the story; wrong answers teach, never punish.
import { SAFE_CODE, INNER_SYMBOL, ARCHIVE_CODE, OBSERVATORY_CODE, FALSE_CODE, HOSPITAL_CODE, FALSE_CODE_HOSPITAL, VAULT_CODE, FALSE_CODE_VAULT, FOREST_GATE_CODE, FALSE_CODE_GATE, CRYPT_CODE, FALSE_CODE_CRYPT, TIMETABLE_CODE, FALSE_CODE_TIMETABLE } from './story.js';

export class Puzzles {
  constructor(game) {
    this.game = game;
    this.panel = document.getElementById('puzzle-panel');
    this.titleEl = document.getElementById('puzzle-title');
    this.bodyEl = document.getElementById('puzzle-body');
    this.msgEl = null;
    this.digits = ['0', '0', '0', '0'];
    this.active = null;
    document.getElementById('puzzle-close').addEventListener('click', () => this.close());
  }

  open(kind) {
    this.game.audio.ensure();
    this.active = kind;
    this.panel.classList.remove('hidden');
    if (kind === 'safe') this.renderSafe();
    else if (kind === 'symbol') this.renderSymbol();
    else if (kind === 'archive') this.renderArchive();
    else if (kind === 'telescope') this.renderTelescope();
    else if (kind === 'drawer') this.renderDrawer();
    else if (kind === 'medicine') this.renderMedicine();
    else if (kind === 'filing') this.renderFiling();
    else if (kind === 'engine') this.renderEngine();
    else if (kind === 'vault') this.renderVault();
    else if (kind === 'trail') this.renderTrail();
    else if (kind === 'lanterns') this.renderLanterns();
    else if (kind === 'gate') this.renderGate();
    else if (kind === 'crypt') this.renderCrypt();
    else if (kind === 'bell') this.renderBell();
    else if (kind === 'timetable') this.renderTimetable();
    else if (kind === 'signal') this.renderSignal();
  }

  close() {
    this.active = null;
    this.panel.classList.add('hidden');
  }

  setMessage(text) {
    if (this.msgEl) this.msgEl.textContent = text;
  }

  renderSafe() {
    this.renderDials({
      title: 'WALL SAFE — FOUR DIALS',
      note: 'Four brass dials. Above them, a small eclipse. The combination is a date the family kept private.',
      code: SAFE_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.safe = true;
        this.setMessage('The bolts draw back with a deep clunk. Inside: her journal — and beneath it, a panel of four symbols.');
        this.game.addClue('journalPage');
        setTimeout(() => { this.renderSymbol(); }, 900);
      },
      wrongNone: 'Nothing moves. The dials feel wrong in my hand — this is not the family\u2019s date.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The date is close.`,
    });
  }

  renderArchive() {
    this.renderDials({
      title: 'ARCHIVE BOX 1914 — FOUR DIALS',
      note: 'Four brass dials on the tin box. Mrs. Aldous said it opens at the hour the sun died — and my watch stopped at that hour.',
      code: ARCHIVE_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.archive = true;
        this.game.state.flags.archiveOpen = true;
        this.setMessage('The lock gives with a soft click. Inside, wrapped in brown paper: the Gazette of 14 March 1914, a library badge — and a letter, folded small.');
        this.game.inventory.add('gazette1914');
        this.game.inventory.add('badge');
        this.game.inventory.add('letter3');
        this.game.addClue('gazette1914');
        this.game.addClue('badge');
        this.game.showDocument('gazette1914');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1400);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the hour the sun died.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The hour is close.`,
    });
  }

  renderDrawer() {
    this.renderDials({
      title: 'OBSERVATORY DRAWER — FOUR DIALS',
      note: 'Four brass dials set into the telescope\u2019s base. A faded note is pinned above them — but the star log and the chart say something else.',
      code: OBSERVATORY_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.drawer = true;
        this.game.state.flags.drawer3Open = true;
        this.setMessage('The drawer slides open on oiled runners. Inside, wrapped in oilcloth: a letter in Harrow\u2019s hand — and one in Elena\u2019s.');
        this.game.inventory.add('harrowLetter');
        this.game.inventory.add('finalLetter');
        this.game.addClue('harrow');
        this.game.addClue('finalLetter');
        this.game.showDocument('harrowConfession');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the year the sky went dark.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The year is close.`,
      wrongSpecial: (code) => {
        if (code === FALSE_CODE) return 'Nothing — and the note is signed H. Harrow. The man who sealed the house. His numbers lie, like everything else he wrote.';
        return null;
      },
    });
  }

  // The medicine cabinet (Chapter 4): four symbols in the order of the night
  // rounds — moon, cross, star, key. The chart is torn where the third symbol
  // was; the wristband from bed 7 bears it. A wrong order teaches, then resets.
  renderMedicine() {
    this.renderSequence({
      title: 'THE MEDICINE CABINET — FOUR SYMBOLS, IN ORDER',
      note: 'Four symbols in a row: moon, cross, star, key. The night rounds chart gives the order — but its third symbol was torn away. Bed 7 remembers what it was.',
      options: [
        { id: 'moon', glyph: '☾', label: 'Moon' },
        { id: 'cross', glyph: '✚', label: 'Cross' },
        { id: 'star', glyph: '✦', label: 'Star' },
        { id: 'key', glyph: '⚿', label: 'Key' },
      ],
      answer: ['moon', 'cross', 'star', 'key'],
      onSolve: () => {
        this.game.state.puzzles.medicine = true;
        this.setMessage('The cabinet swings open. Inside, wrapped in brown paper: a medical file — MARSH, Elena — and a smell of carbolic and dust.');
        this.game.inventory.add('medicalFile');
        this.game.addClue('medicalFile');
        this.game.showDocument('hartFile');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongMsg: 'Nothing moves. The order is wrong — the night rounds are not kept this way. Start again, and read the chart.',
    });
  }

  // The Eclipse Engine (Chapter 5): three levers, pulled in the order the
  // eclipse itself kept — sun, moon, eclipse. Hart's log gives the order.
  renderEngine() {
    this.renderSequence({
      title: 'THE ECLIPSE ENGINE — THREE LEVERS',
      note: 'Three great levers: sun, moon, eclipse. The engine is dead — it wakes only in the order the eclipse itself kept. Hart\u2019s log, on his desk, says how.',
      options: [
        { id: 'sun', glyph: '☀', label: 'Sun' },
        { id: 'moon', glyph: '☾', label: 'Moon' },
        { id: 'eclipse', glyph: '◉', label: 'Eclipse' },
      ],
      answer: ['sun', 'moon', 'eclipse'],
      onSolve: () => {
        this.game.state.puzzles.engine = true;
        this.game.state.flags.engineOn = true;
        this.setMessage('The levers fall, one by one — sun, moon, eclipse — and the engine wakes with a deep, slow hum. Somewhere in the wall, the vault\u2019s dials turn free.');
        this.game.audio.chime();
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongMsg: 'The machine sputters and dies. That is not the order the eclipse kept. Start again — first the sun, then the moon, then the dark.',
    });
  }

  // The filing cabinet (Chapter 4): four dials. The admission ledger gives the
  // date the east wing was sealed — 22 March 1914. Harrow's planted 1403 lies.
  renderFiling() {
    this.renderDials({
      title: 'FILING CABINET 1914 — FOUR DIALS',
      note: 'Four brass dials on the 1914 drawer. A note is pinned above them — but the admission ledger on the nurse\u2019s desk says when the east wing was sealed.',
      code: HOSPITAL_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.filing = true;
        this.game.state.flags.filingOpen = true;
        this.setMessage('The drawer slides open. Inside: a leather ledger of payments — and a heavy steel key, stamped with a small eclipse.');
        this.game.inventory.add('hospitalLedger');
        this.game.inventory.add('labKey');
        this.game.addClue('ledger');
        this.game.addClue('labKey');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the day the wing was sealed.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The date is close.`,
      wrongSpecial: (code) => {
        if (code === FALSE_CODE_HOSPITAL) return 'Nothing — and the note is signed H. Harrow. The family\u2019s date again. His numbers lie, like everything else he wrote.';
        return null;
      },
    });
  }

  // The vault (Chapter 5): four dials. Hart's log and the chalkboard agree —
  // the month, then the day, never the year: 03, 14. The year 1914 is a trap.
  renderVault() {
    this.renderDials({
      title: 'THE VAULT — FOUR DIALS',
      note: 'Four brass dials set into the steel vault. Hart\u2019s log and the chalkboard agree: the vault opens for the month, then the day — never the year.',
      code: VAULT_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.vault = true;
        this.game.state.flags.vaultOpen = true;
        this.setMessage('The vault swings open on silent hinges. Inside: a deed, a confession — and a letter, in a hand I know.');
        this.game.inventory.add('deed');
        this.game.inventory.add('confession');
        this.game.inventory.add('elenaFinal');
        this.game.addClue('deed');
        this.game.addClue('confession');
        this.game.addClue('elenaFinal');
        // Full evidence: the Gazette, Harrow's own letter, and the hospital
        // ledger — everything the town needs to believe the truth.
        const g = this.game;
        if (g.hasItem('gazette1914') && g.hasItem('harrowLetter') && g.hasItem('hospitalLedger')) {
          g.state.flags.fullEvidence = true;
        }
        this.game.showDocument('forgedDeed');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the vault\u2019s number.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The number is close.`,
      wrongSpecial: (code) => {
        if (code === FALSE_CODE_VAULT) return 'Nothing. The year is not the answer here — Hart\u2019s own log says the vault opens for the month, then the day.';
        return null;
      },
    });
  }

  // The Ribbon Trail (Chapter 6): four trees, in the order of the warden's
  // rhyme — oak, ash, thorn. The willow wears a blue ribbon, not Elena's red.
  renderTrail() {
    this.renderSequence({
      title: 'THE RIBBON TRAIL — FOUR TREES, IN ORDER',
      note: 'Four trees, each marked with a ribbon. The warden’s rhyme gives the order — and the willow’s ribbon is blue, not red. Follow the red ribbons, in the order she left them.',
      options: [
        { id: 'oak', glyph: '🌳', label: 'Oak' },
        { id: 'ash', glyph: '🌲', label: 'Ash' },
        { id: 'thorn', glyph: '🌿', label: 'Thorn' },
        { id: 'willow', glyph: '🍃', label: 'Willow' },
      ],
      answer: ['oak', 'ash', 'thorn'],
      onSolve: () => {
        this.game.state.puzzles.trail = true;
        this.game.state.flags.trailDone = true;
        this.setMessage('The fog thins, and the path opens — oak, ash, thorn, in the order she left them. On the oak, tied where the sun sets: a red ribbon, Elena’s mark.');
        this.game.inventory.add('ribbon');
        this.game.addClue('ribbon');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongMsg: 'The fog thickens, and the path folds back on itself. That is not the order she left them — start again, and read the warden’s rhyme.',
    });
  }

  // The Stone Lanterns (Chapter 6): three lanterns, lit in the order the
  // fireflies dance — moon, star, eclipse. The warden's log gives the order.
  renderLanterns() {
    this.renderSequence({
      title: 'THE STONE LANTERNS — THREE LIGHTS, IN ORDER',
      note: 'Three stone lanterns, cold and dark. The fireflies dance above them in the order the eclipse kept: first the moon, then the star, then the dark.',
      options: [
        { id: 'moon', glyph: '☾', label: 'Moon' },
        { id: 'star', glyph: '✦', label: 'Star' },
        { id: 'eclipse', glyph: '◉', label: 'Eclipse' },
        { id: 'sun', glyph: '☀', label: 'Sun' },
      ],
      answer: ['moon', 'star', 'eclipse'],
      onSolve: () => {
        this.game.state.puzzles.lanterns = true;
        this.game.state.flags.lanternsLit = true;
        this.setMessage('Moon, star, eclipse — and the lanterns catch, one by one, warm against the fog. In the middle of the clearing, left burning for whoever found it: Elena’s lantern, and a note in her hand.');
        this.game.inventory.add('elenaLantern');
        this.game.addClue('elenaLantern');
        this.game.addClue('elenaNote');
        this.game.showDocument('elenaForestNote');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongMsg: 'The lanterns gutter and die. That is not the order the fireflies dance — start again, and watch them.',
    });
  }

  // The Forest Gate (Chapter 6): four dials. The warden's log gives the year
  // the lighthouse was first lit — 1831. Harrow's planted 1803 lies.
  renderGate() {
    this.renderDials({
      title: 'THE FOREST GATE — FOUR DIALS',
      note: 'Four brass dials on the old iron gate. A note is pinned above them — but the warden’s log says the gate remembers the year the light first burned.',
      code: FOREST_GATE_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.gate = true;
        this.game.state.flags.gateOpen = true;
        this.setMessage('The gate swings open on silent hinges. Beyond it, through the trees: the roof of the old church, and the first light of the morning on its east window.');
        this.game.save.autosave();
        setTimeout(() => {
          this.close();
          this.game.startForestEnding();
        }, 1100);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the year the light first burned.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The year is close.`,
      wrongSpecial: (code) => {
        if (code === FALSE_CODE_GATE) return 'Nothing — and the note is signed H. Harrow. The year the house was built, again. His numbers lie, like everything else he wrote.';
        return null;
      },
    });
  }

  // The Crypt (Chapter 7): four dials. Elena's note on the altar gives the
  // code — the day the sun died and the hour it died: 14, and 11.
  renderCrypt() {
    this.renderDials({
      title: 'THE CRYPT — FOUR DIALS',
      note: 'Four brass dials set into the stone slab beneath the altar. Elena’s note on the altar gives the code — the day the sun died, and the hour it died.',
      code: CRYPT_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.crypt = true;
        this.game.state.flags.cryptOpen = true;
        this.setMessage('The slab grinds aside. Below, in a cedar box: the true deed — Elena’s father’s own hand, signed in 1909. The deed in Harrow’s vault was a copy.');
        this.game.inventory.add('trueDeed');
        this.game.addClue('trueDeed');
        this.game.showDocument('trueDeedDoc');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the day and the hour.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The day and the hour are close.`,
      wrongSpecial: (code) => {
        if (code === FALSE_CODE_CRYPT) return 'Nothing. The year is never the answer here — Elena’s own note says so, and the watch stopped at 11:47 on the fourteenth.';
        return null;
      },
    });
  }

  // The Church Bell (Chapter 7): three pulls, in the rhythm of the eclipse —
  // long, short, long. The hymn board gives the rhythm.
  renderBell() {
    this.renderSequence({
      title: 'THE CHURCH BELL — THREE PULLS, IN RHYTHM',
      note: 'A bell rope, hanging from the tower. The hymn board beside it gives the rhythm: long, short, long — the rhythm of the eclipse: dark, light, dark.',
      options: [
        { id: 'long', glyph: '🔔', label: 'Long' },
        { id: 'short', glyph: '🔕', label: 'Short' },
        { id: 'peal', glyph: '🎐', label: 'Peal' },
      ],
      answer: ['long', 'short', 'long'],
      onSolve: () => {
        this.game.state.puzzles.bell = true;
        this.game.state.flags.bellRung = true;
        this.setMessage('Long — short — long. The bell rings out over the forest, and high in the tower, the lantern light catches and burns — gold and steady, for the first time in fifteen years.');
        this.game.audio.chime();
        this.game.save.autosave();
        setTimeout(() => {
          this.close();
          this.game.startChurchFinale();
        }, 1100);
      },
      wrongMsg: 'The bell tolls flat and wrong, and the tower stays dark. That is not the rhythm of the eclipse — start again, and read the hymn board.',
    });
  }

  // The Station Office (Chapter 8): four dials. The departures board gives
  // the hour the last train left — 23:40, on eclipse night. Harrow's planted
  // 1147 (the hour the sun died) lies.
  renderTimetable() {
    this.renderDials({
      title: 'THE STATION OFFICE — FOUR DIALS',
      note: 'Four brass dials on the office door. The departures board says when the last train left on eclipse night — and the station clock stopped at the same hour, so the town would never forget it.',
      code: TIMETABLE_CODE,
      tryLabel: 'TRY THE COMBINATION',
      onSolve: () => {
        this.game.state.puzzles.timetable = true;
        this.game.state.flags.officeOpen = true;
        this.setMessage('The door swings open. Inside, on the station master’s desk: a waybill, stamped and signed — and a single ticket for the morning train.');
        this.game.inventory.add('waybill');
        this.game.inventory.add('ticket');
        this.game.addClue('waybill');
        this.game.showDocument('waybillDoc');
        this.game.save.autosave();
        setTimeout(() => { this.close(); }, 1600);
      },
      wrongNone: 'Nothing moves. The dials feel wrong — this is not the hour the last train left.',
      wrongSome: (n) => `Nothing moves — but ${n} of the four dials feel right. The hour is close.`,
      wrongSpecial: (code) => {
        if (code === FALSE_CODE_TIMETABLE) return 'Nothing — and the note is signed H. Harrow. The hour the sun died, again. His numbers lie, like everything else he wrote.';
        return null;
      },
    });
  }

  // The Signal Box (Chapter 8): three levers, worked in the order the
  // signals ran the night the last train left — green, amber, red. The
  // station master's log gives the order.
  renderSignal() {
    this.renderSequence({
      title: 'THE SIGNAL BOX — THREE LEVERS, IN ORDER',
      note: 'Three great levers: green, amber, red. The station master’s log says the order the signals ran the night the last train left — first green, then amber, then red.',
      options: [
        { id: 'green', glyph: '🟢', label: 'Green' },
        { id: 'amber', glyph: '🟡', label: 'Amber' },
        { id: 'red', glyph: '🔴', label: 'Red' },
        { id: 'white', glyph: '⚪', label: 'White' },
      ],
      answer: ['green', 'amber', 'red'],
      onSolve: () => {
        this.game.state.puzzles.signal = true;
        this.game.state.flags.signalDone = true;
        this.setMessage('Green — amber — red. The levers fall, one by one, and down the platform the gate swings open — and the morning train, waiting at platform 1, answers with a long breath of steam.');
        this.game.audio.chime();
        this.game.save.autosave();
        setTimeout(() => {
          this.close();
          this.game.startStationFinale();
        }, 1100);
      },
      wrongMsg: 'The levers jam and fall back. That is not the order the signals ran — start again, and read the station master’s log.',
    });
  }

  // One sequence panel serves every ordered-symbols puzzle; only the story
  // around it changes. A wrong order teaches, then resets — never punishes.
  renderSequence(cfg) {
    this.titleEl.textContent = cfg.title;
    this.bodyEl.innerHTML = '';
    this.seqCfg = cfg;
    this.seqPicked = [];
    const note = document.createElement('p');
    note.style.cssText = 'text-align:center;font-style:italic;color:#b8a888;font-size:18px;';
    note.textContent = cfg.note;
    this.bodyEl.appendChild(note);
    const row = document.createElement('div');
    row.className = 'symbol-row';
    for (const o of cfg.options) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'symbol-btn';
      b.textContent = o.glyph;
      b.title = o.label;
      b.addEventListener('click', () => this.trySequence(o.id));
      row.appendChild(b);
    }
    this.bodyEl.appendChild(row);
    const labels = document.createElement('div');
    labels.style.cssText = 'text-align:center;color:#9a8a68;font-size:16px;letter-spacing:.1em;';
    labels.textContent = cfg.options.map((o) => o.label.toUpperCase()).join(' · ');
    this.bodyEl.appendChild(labels);
    this.seqProgress = document.createElement('div');
    this.seqProgress.style.cssText = 'text-align:center;color:#ffd97a;font-size:18px;letter-spacing:.3em;margin-top:10px;';
    this.bodyEl.appendChild(this.seqProgress);
    this.msgEl = document.createElement('div');
    this.msgEl.id = 'puzzle-message';
    this.bodyEl.appendChild(this.msgEl);
    this.updateSeqProgress();
  }

  updateSeqProgress() {
    if (!this.seqProgress || !this.seqCfg) return;
    const n = this.seqCfg.answer.length;
    const picked = this.seqPicked || [];
    const marks = [];
    for (let i = 0; i < n; i++) marks.push(i < picked.length ? '●' : '○');
    this.seqProgress.textContent = marks.join(' ');
  }

  trySequence(id) {
    const cfg = this.seqCfg;
    if (!cfg || !this.seqPicked) return;
    if (this.seqPicked.length >= cfg.answer.length) return;
    this.seqPicked.push(id);
    this.game.audio.safeClick();
    this.updateSeqProgress();
    if (this.seqPicked.length < cfg.answer.length) return;
    if (this.seqPicked.join(',') === cfg.answer.join(',')) {
      this.game.audio.unlock();
      cfg.onSolve();
    } else {
      this.game.audio.wrong();
      this.setMessage(cfg.wrongMsg);
      this.seqPicked = [];
      this.updateSeqProgress();
    }
  }

  // The great telescope: aim it at the right constellation. The star log says
  // the Swan hid its third star on the night of the eclipse — the other three
  // constellations are fair misdirection, and each wrong choice teaches why.
  renderTelescope() {
    this.titleEl.textContent = 'THE GREAT TELESCOPE — AIM AT A CONSTELLATION';
    this.bodyEl.innerHTML = '';
    const note = document.createElement('p');
    note.style.cssText = 'text-align:center;font-style:italic;color:#b8a888;font-size:18px;';
    note.textContent = 'Four constellations wheel above the dome slit. The star log says one of them hid its third star on the night of the eclipse.';
    this.bodyEl.appendChild(note);
    const row = document.createElement('div');
    row.className = 'symbol-row';
    const options = [
      { id: 'swan', glyph: '🦢', label: 'The Swan' },
      { id: 'lyre', glyph: '🎻', label: 'The Lyre' },
      { id: 'crown', glyph: '♛', label: 'The Crown' },
      { id: 'dragon', glyph: '🐉', label: 'The Dragon' },
    ];
    for (const o of options) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'symbol-btn';
      b.textContent = o.glyph;
      b.title = o.label;
      b.addEventListener('click', () => this.tryConstellation(o.id));
      row.appendChild(b);
    }
    this.bodyEl.appendChild(row);
    const labels = document.createElement('div');
    labels.style.cssText = 'text-align:center;color:#9a8a68;font-size:16px;letter-spacing:.1em;';
    labels.textContent = 'THE SWAN · THE LYRE · THE CROWN · THE DRAGON';
    this.bodyEl.appendChild(labels);
    this.msgEl = document.createElement('div');
    this.msgEl.id = 'puzzle-message';
    this.bodyEl.appendChild(this.msgEl);
  }

  tryConstellation(id) {
    if (id === 'swan') {
      this.game.audio.unlock();
      this.game.state.puzzles.telescope = true;
      this.game.state.flags.telescopeAligned = true;
      this.setMessage('The gears turn, slow and sure. The Swan\u2019s third star swings into the centre of the lens — and on the chart beside the telescope, that very star is ringed in Elena\u2019s hand.');
      this.game.save.autosave();
      setTimeout(() => { this.close(); }, 1600);
      return;
    }
    this.game.audio.wrong();
    const why = {
      lyre: 'The Lyre\u2019s stars are all bright tonight — nothing hides there. The log spoke of a star that hid.',
      crown: 'The Crown hangs low and dim, but every one of its stars is accounted for. Not this one.',
      dragon: 'The Dragon coils across the north — but the log never mentions it, and the orrery\u2019s paper swan points elsewhere.',
    };
    this.setMessage(why[id] || 'Cold brass. Nothing.');
  }

  // One dial panel serves every four-digit lock; only the story around it changes.
  renderDials(cfg) {
    this.titleEl.textContent = cfg.title;
    this.bodyEl.innerHTML = '';
    this.digits = ['0', '0', '0', '0'];
    this.dialCfg = cfg;
    const note = document.createElement('p');
    note.style.cssText = 'text-align:center;font-style:italic;color:#b8a888;font-size:18px;';
    note.textContent = cfg.note;
    this.bodyEl.appendChild(note);
    const row = document.createElement('div');
    row.className = 'safe-dial-row';
    for (let i = 0; i < 4; i++) {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'safe-digit';
      d.textContent = '0';
      d.addEventListener('click', () => {
        this.digits[i] = String((parseInt(this.digits[i], 10) + 1) % 10);
        d.textContent = this.digits[i];
        this.game.audio.safeClick();
      });
      row.appendChild(d);
    }
    this.bodyEl.appendChild(row);
    const tryBtn = document.createElement('button');
    tryBtn.type = 'button';
    tryBtn.textContent = cfg.tryLabel;
    tryBtn.style.cssText = 'display:block;margin:6px auto;';
    tryBtn.addEventListener('click', () => this.tryDials());
    this.bodyEl.appendChild(tryBtn);
    this.msgEl = document.createElement('div');
    this.msgEl.id = 'puzzle-message';
    this.bodyEl.appendChild(this.msgEl);
  }

  tryDials() {
    const cfg = this.dialCfg;
    const code = this.digits.join('');
    if (code === cfg.code) {
      this.game.audio.unlock();
      cfg.onSolve();
    } else {
      this.game.audio.wrong();
      // A wrong answer teaches: count how many digits are right, never which.
      // A fair misdirection (Harrow's 1803) gets its own answer.
      const special = cfg.wrongSpecial ? cfg.wrongSpecial(code) : null;
      if (special) { this.setMessage(special); return; }
      let right = 0;
      for (let i = 0; i < 4; i++) if (this.digits[i] === cfg.code[i]) right += 1;
      this.setMessage(right === 0 ? cfg.wrongNone : cfg.wrongSome(right));
    }
  }

  renderSymbol() {
    this.titleEl.textContent = 'THE INNER PANEL — FOUR SYMBOLS';
    this.bodyEl.innerHTML = '';
    const note = document.createElement('p');
    note.style.cssText = 'text-align:center;font-style:italic;color:#b8a888;font-size:18px;';
    note.textContent = 'Four symbols, cold brass: sun, moon, star, eclipse. The medallion in my pocket bears one of them.';
    this.bodyEl.appendChild(note);
    const row = document.createElement('div');
    row.className = 'symbol-row';
    const symbols = [
      { id: 'sun', glyph: '☀', label: 'Sun' },
      { id: 'moon', glyph: '☾', label: 'Moon' },
      { id: 'star', glyph: '✦', label: 'Star' },
      { id: 'eclipse', glyph: '◉', label: 'Eclipse' },
    ];
    for (const s of symbols) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'symbol-btn';
      b.textContent = s.glyph;
      b.title = s.label;
      b.addEventListener('click', () => this.trySymbol(s.id));
      row.appendChild(b);
    }
    this.bodyEl.appendChild(row);
    this.msgEl = document.createElement('div');
    this.msgEl.id = 'puzzle-message';
    this.bodyEl.appendChild(this.msgEl);
  }

  trySymbol(id) {
    if (id === INNER_SYMBOL) {
      if (!this.game.hasItem('medallion')) {
        this.game.audio.wrong();
        this.setMessage('The eclipse symbol is the right one — I can feel it — but the panel will not move. It wants the medallion itself.');
        return;
      }
      this.game.audio.unlock();
      this.game.state.puzzles.symbol = true;
      this.setMessage('The medallion seats itself with a click. The panel swings open: Elena\u2019s journal, and a second letter.');
      this.game.inventory.add('journal');
      this.game.inventory.add('letter2');
      this.game.addClue('medallion');
      setTimeout(() => {
        this.close();
        this.game.startConfrontation();
      }, 1100);
    } else {
      this.game.audio.wrong();
      this.setMessage('Cold brass. Nothing. The sun, the moon, the star — none of them is what this panel remembers.');
    }
  }
}
