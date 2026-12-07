// ECLIPSE — main controller. Owns the game state, the render loop, scene changes,
// hotspot actions, item use, documents, endings, and the staged screenshot mode.
import { CHAPTERS, SCENES, ITEMS, DOCUMENTS, ENDINGS } from './story.js';
import { W, H, drawScene, drawAdrian, drawSilas, drawHotspotGlow } from './art.js';
import { Player } from './player.js';
import { Interaction } from './interaction.js';
import { Inventory } from './inventory.js';
import { Dialogue } from './dialog.js';
import { Puzzles } from './puzzles.js';
import { Journal } from './journal.js';
import { HintSystem } from './hints.js';
import { AudioEngine } from './audio.js';
import { ChapterInfo } from './chapterInfo.js';
import { SaveSystem, loadProgress, saveProgress, unlockChapter, chapterUnlocked } from './save.js';
import { stageShot } from './shots.js';

const $ = (id) => document.getElementById(id);

export class Game {
  constructor() {
    this.canvas = $('game');
    this.ctx = this.canvas.getContext('2d');
    this.audio = new AudioEngine();
    this.player = new Player();
    this.state = this.freshState();
    this.progress = loadProgress();
    this.inventory = new Inventory(this);
    this.dialogue = new Dialogue(this);
    this.puzzles = new Puzzles(this);
    this.journal = new Journal(this);
    this.hints = new HintSystem(this);
    this.chapterInfo = new ChapterInfo(this);
    this.save = new SaveSystem(this);
    this.interaction = new Interaction(this.canvas, this);
    this.pendingAction = null;
    this.fading = false;
    this.narratorTimer = null;
    this.shotMode = null;
    this.fixedTime = 0;
    this.lastFrame = performance.now();
    this.started = false;
  }

  freshState() {
    return {
      chapter: 'ch1',
      scene: 'exterior',
      flags: {},
      inventory: [],
      selectedItem: null,
      clues: [],
      boardLinks: [],
      puzzles: { safe: false, symbol: false, archive: false, telescope: false, drawer: false, medicine: false, filing: false, engine: false, vault: false, trail: false, lanterns: false, gate: false, crypt: false, bell: false, timetable: false, signal: false },
      visited: [],
      ending: null,
      startedAt: Date.now(),
    };
  }

  hasItem(id) { return this.state.inventory.includes(id); }
  itemName(id) { return ITEMS[id] ? ITEMS[id].name : id; }

  blocked() {
    return !this.started
      || this.dialogue.active
      || this.chapterInfo.isOpen()
      || !this.puzzles.panel.classList.contains('hidden')
      || !this.journal.panel.classList.contains('hidden')
      || !$('save-panel').classList.contains('hidden')
      || !$('title-screen').classList.contains('hidden')
      || !$('ending-screen').classList.contains('hidden')
      || this.fading;
  }

  isHotspotVisible(hs) {
    const s = this.state;
    const f = s.flags;
    if (hs.once && hs.gives && this.hasItem(hs.gives)) return false;
    if (hs.id === 'silas' && s.scene === 'foyer' && f.silasGone) return false;
    return true;
  }

  // ------------------------------------------------------------ lifecycle ----
  boot() {
    this.interaction.bind();
    this.wireUI();
    this.buildChapterSelect();
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      this.shotMode = shot;
      this.started = true;
      $('title-screen').classList.add('hidden');
      stageShot(this, shot);
      this.render(0);
      window.__ECLIPSE_READY__ = true;
      return;
    }
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  wireUI() {
    $('btn-journal').addEventListener('click', () => { if (this.started) this.journal.open(); });
    $('btn-hint').addEventListener('click', () => { if (this.started) this.hints.show(); });
    $('btn-save').addEventListener('click', () => { if (this.started) this.openSavePanel(); });
    $('btn-mute').addEventListener('click', () => {
      this.audio.ensure();
      const m = !this.audio.muted;
      this.audio.setMuted(m);
      $('btn-mute').textContent = m ? 'MUTED' : 'SOUND';
    });
    $('btn-begin').addEventListener('click', () => this.beginChapter('ch1', true));
    $('btn-continue').addEventListener('click', () => this.continueGame());
    $('btn-how').addEventListener('click', () => $('how-panel').classList.toggle('hidden'));
    $('journal-close').addEventListener('click', () => this.journal.close());
    $('save-close').addEventListener('click', () => $('save-panel').classList.add('hidden'));
    $('item-detail-close').addEventListener('click', () => $('item-detail').classList.add('hidden'));
    // The cover's chapter cards open their story card; the portrait of Elena
    // opens hers. Both live on the chapter-selection screen.
    document.querySelectorAll('#cover-chapters-row .cover-card').forEach((card, i) => {
      card.addEventListener('click', () => this.chapterInfo.openChapter(CHAPTERS[i].id));
    });
    $('elena-info-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.chapterInfo.openElena();
    });
    // The ending screen's buttons are wired in reachEnding, when the chapter is known.
    document.addEventListener('keydown', (e) => {
      // Escape closes the chapter card even on the title screen, where the
      // game has not started yet.
      if (e.key === 'Escape') {
        this.chapterInfo.close();
        if (!this.started) return;
        this.journal.close();
        this.puzzles.close();
        $('save-panel').classList.add('hidden');
        $('item-detail').classList.add('hidden');
        this.inventory.clearSelection();
        return;
      }
      if (!this.started) return;
      if (e.key === 'j' || e.key === 'J') this.journal.panel.classList.contains('hidden') ? this.journal.open() : this.journal.close();
      if (e.key === 'h' || e.key === 'H') this.hints.show();
    });
    if (!this.save.hasAutosave()) $('btn-continue').disabled = true;
  }

  buildChapterSelect() {
    const host = document.createElement('div');
    host.id = 'chapter-select';
    for (const ch of CHAPTERS) {
      const card = document.createElement('div');
      const unlocked = chapterUnlocked(this.progress, ch.id);
      const done = this.progress.completed.includes(ch.id);
      card.className = 'chapter-card' + (unlocked ? '' : ' locked');
      const req = ch.requires ? CHAPTERS.find((c) => c.id === ch.requires) : null;
      card.innerHTML = `<div class="ch-num">CHAPTER ${ch.num}</div>
        <div class="ch-title">${ch.title}</div>
        <div class="ch-desc">${ch.desc}</div>
        <div class="ch-state">${done ? '✓ COMPLETE' : unlocked ? 'AVAILABLE' : `🔒 COMPLETE CHAPTER ${req ? req.num : 1} TO UNLOCK`}</div>`;
      card.addEventListener('click', () => {
        // A card opens its story card first; BEGIN inside it starts the chapter.
        // Locked cards open too — with a teaser and the unlock requirement.
        this.chapterInfo.openChapter(ch.id);
      });
      host.appendChild(card);
    }
    $('title-buttons').after(host);
  }

  beginChapter(chapterId, fresh) {
    this.audio.ensure();
    if (chapterId === 'ch2') {
      this.beginChapter2();
      return;
    }
    if (chapterId === 'ch3') {
      this.beginChapter3();
      return;
    }
    if (chapterId === 'ch4') {
      this.beginChapter4();
      return;
    }
    if (chapterId === 'ch5') {
      this.beginChapter5();
      return;
    }
    if (chapterId === 'ch6') {
      this.beginChapter6();
      return;
    }
    if (chapterId === 'ch7') {
      this.beginChapter7();
      return;
    }
    if (chapterId === 'ch8') {
      this.beginChapter8();
      return;
    }
    if (fresh || chapterId !== this.state.chapter) this.state = this.freshState();
    this.state.chapter = chapterId;
    this.state.scene = 'exterior';
    this.state.visited = ['exterior'];
    this.player.x = SCENES.exterior.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('exterior', true);
    this.narrate('Rain on the roof of the car. The letter said: Marsh Hill, Blackwood. The coordinates led here — to a house that has been empty for fifteen years.');
    setTimeout(() => this.audio.thunder(), 1200);
  }

  // Chapter 2 starts where Chapter 1 ended: the inventory, flags and clues
  // carry over. The autosave holds the Chapter 1 end-state; if it is missing
  // (a fresh browser), the canonical end-state is granted so Chapter 2 is
  // always playable. Chapter 2's own puzzles are reset for a clean replay.
  beginChapter2() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor'];
      s.puzzles = { safe: true, symbol: true, archive: false, medicine: false, filing: false, engine: false, vault: false };
      s.visited = ['exterior', 'foyer', 'study'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 2 needs the Chapter 1 end-state:
    // the watch most of all — its stopped hands are the archive's code.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.chapter = 'ch2';
    s.scene = 'library';
    s.visited = [...new Set([...(s.visited || []), 'library'])];
    s.puzzles.archive = false;
    s.flags.ch2Card = false;
    s.flags.archiveOpen = false;
    s.flags.metAldous = false;
    s.flags.aldousKnowsBadge = false;
    for (const id of ['card', 'gazette1914', 'badge', 'letter3']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
      const ci = s.clues.indexOf(id);
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    this.player.x = SCENES.library.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('library', true);
    this.narrate('Morning, and the rain has thinned to a drizzle. The old library stands at the end of the square — and somewhere inside it, the truth Elena hid fifteen years ago.');
  }

  // Chapter 3 starts where Chapter 2 ended: the Gazette, the badge and the
  // hidden letter carry over. The autosave holds the Chapter 2 end-state; if
  // it is missing (a fresh browser), the canonical end-state is granted so
  // Chapter 3 is always playable. Chapter 3's own puzzles are reset for a
  // clean replay.
  beginChapter3() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge'];
      s.puzzles = { safe: true, symbol: true, archive: true, telescope: false, drawer: false, medicine: false, filing: false, engine: false, vault: false };
      s.visited = ['exterior', 'foyer', 'study', 'library'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 3 needs the Chapter 2 end-state:
    // the Gazette most of all — it is the proof that opens Professor Vane.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.puzzles.archive = true;
    s.chapter = 'ch3';
    s.scene = 'observatory';
    s.visited = [...new Set([...(s.visited || []), 'observatory'])];
    s.puzzles.telescope = false;
    s.puzzles.drawer = false;
    s.flags.telescopeAligned = false;
    s.flags.chartRead = false;
    s.flags.drawer3Open = false;
    s.flags.metVane = false;
    s.flags.vaneTrusts = false;
    s.flags.vaneFinalDone = false;
    s.flags.ch3Choice = false;
    for (const id of ['starlog', 'harrowLetter', 'finalLetter']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
      const ci = s.clues.indexOf(id === 'starlog' ? 'starlog' : id === 'harrowLetter' ? 'harrow' : 'finalLetter');
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    const ci2 = s.clues.indexOf('chart');
    if (ci2 >= 0) s.clues.splice(ci2, 1);
    this.player.x = SCENES.observatory.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('observatory', true);
    this.narrate('Seven days, and the eclipse is coming back. The observatory stands on the hill above Blackwood — its dome open, its telescope waiting, and somewhere inside it, the last of what Elena hid.');
  }

  // Chapter 4 starts where Chapter 3 ended: the Gazette, the badge, the hidden
  // letter and Harrow's own letter carry over. The autosave holds the Chapter 3
  // end-state; if it is missing (a fresh browser), the canonical end-state is
  // granted so Chapter 4 is always playable. Chapter 4's own puzzles are reset
  // for a clean replay.
  beginChapter4() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter'];
      s.puzzles = { safe: true, symbol: true, archive: true, telescope: true, drawer: true, medicine: false, filing: false, engine: false, vault: false };
      s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 4 needs the Chapter 3 end-state:
    // Harrow's letter most of all — it is the proof that opens Sister Agnes.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.puzzles.archive = true;
    s.puzzles.telescope = true;
    s.puzzles.drawer = true;
    s.chapter = 'ch4';
    s.scene = 'hospital';
    s.visited = [...new Set([...(s.visited || []), 'hospital'])];
    s.puzzles.medicine = false;
    s.puzzles.filing = false;
    s.flags.recordsOpen = false;
    s.flags.ledgerRead = false;
    s.flags.chart4Read = false;
    s.flags.metAgnes = false;
    s.flags.agnesTrusts = false;
    s.flags.agnesFinalDone = false;
    s.flags.ch4Choice = false;
    s.flags.filingOpen = false;
    s.flags.agnesIntroDone = false;
    for (const id of ['wristband', 'hospitalLedger', 'medicalFile', 'labKey']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
    }
    for (const c of ['wristband', 'ledger', 'medicalFile', 'labKey']) {
      const ci = s.clues.indexOf(c);
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    this.player.x = SCENES.hospital.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('hospital', true);
    this.narrate('Night, and the hospital stands at the edge of Blackwood — one lamp burning in a ward that was sealed fifteen years ago. Somewhere inside it, the town kept its other secrets.');
  }

  // Chapter 5 starts where Chapter 4 ended: the hospital ledger, the medical
  // file and Hart's steel key carry over. The autosave holds the Chapter 4
  // end-state; if it is missing (a fresh browser), the canonical end-state is
  // granted so Chapter 5 is always playable. Chapter 5's own puzzles are reset
  // for a clean replay.
  beginChapter5() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey'];
      s.puzzles = { safe: true, symbol: true, archive: true, telescope: true, drawer: true, medicine: true, filing: true, engine: false, vault: false };
      s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 5 needs the Chapter 4 end-state:
    // the hospital ledger and Hart's key most of all.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.puzzles.archive = true;
    s.puzzles.telescope = true;
    s.puzzles.drawer = true;
    s.puzzles.medicine = true;
    s.puzzles.filing = true;
    s.chapter = 'ch5';
    s.scene = 'lab';
    s.visited = [...new Set([...(s.visited || []), 'lab'])];
    s.puzzles.engine = false;
    s.puzzles.vault = false;
    s.flags.engineOn = false;
    s.flags.vaultOpen = false;
    s.flags.logRead = false;
    s.flags.metHarrow = false;
    s.flags.harrowFinalDone = false;
    s.flags.ch5Choice = false;
    s.flags.fullEvidence = false;
    s.flags.harrowIntroDone = false;
    for (const id of ['experimentLog', 'deed', 'confession', 'elenaFinal']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
    }
    for (const c of ['experimentLog', 'deed', 'confession', 'elenaFinal']) {
      const ci = s.clues.indexOf(c);
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    this.player.x = SCENES.lab.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('lab', true);
    this.narrate('The steel key turns. Below the hospital, a door I was never meant to find — and beyond it, a laboratory that has been breathing for eleven years. Someone is down here. Waiting.');
  }

  // Chapter 6 starts where Chapter 5 ended: the vault's evidence and Elena's
  // final letter carry over. The autosave holds the Chapter 5 end-state; if it
  // is missing (a fresh browser), the canonical end-state is granted so
  // Chapter 6 is always playable. Chapter 6's own puzzles are reset for a
  // clean replay.
  beginChapter6() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true, metHarrow: true, harrowFinalDone: true, engineOn: true, vaultOpen: true, logRead: true, fullEvidence: true, ch5Choice: 'truth' };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal'];
      s.puzzles = { safe: true, symbol: true, archive: true, telescope: true, drawer: true, medicine: true, filing: true, engine: true, vault: true, trail: false, lanterns: false, gate: false, crypt: false, bell: false };
      s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 6 needs the Chapter 5 end-state:
    // Elena's final letter most of all — it is the road to the forest.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true, metHarrow: true, harrowFinalDone: true, engineOn: true, vaultOpen: true, logRead: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.puzzles.archive = true;
    s.puzzles.telescope = true;
    s.puzzles.drawer = true;
    s.puzzles.medicine = true;
    s.puzzles.filing = true;
    s.puzzles.engine = true;
    s.puzzles.vault = true;
    if (!s.flags.ch5Choice) s.flags.ch5Choice = 'truth';
    s.chapter = 'ch6';
    s.scene = 'forest';
    s.visited = [...new Set([...(s.visited || []), 'forest'])];
    s.puzzles.trail = false;
    s.puzzles.lanterns = false;
    s.puzzles.gate = false;
    s.flags.trailDone = false;
    s.flags.lanternsLit = false;
    s.flags.gateOpen = false;
    s.flags.metWarden = false;
    s.flags.wardenTrusts = false;
    s.flags.wardenToldRhyme = false;
    s.flags.wardenToldLanterns = false;
    s.flags.wardenFinalDone = false;
    s.flags.wardenIntroDone = false;
    s.flags.wardenLogRead = false;
    for (const id of ['ribbon', 'elenaLantern']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
    }
    for (const c of ['wardenLog', 'ribbon', 'elenaLantern', 'elenaNote']) {
      const ci = s.clues.indexOf(c);
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    this.player.x = SCENES.forest.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('forest', true);
    this.narrate('The lighthouse road runs through the Dark Forest — and the forest is waiting, fog thick on the path, a lantern burning somewhere ahead. Elena passed this way three nights ago.');
  }

  // Chapter 7 starts where Chapter 6 ended: the red ribbon and Elena's
  // lantern carry over. The autosave holds the Chapter 6 end-state; if it is
  // missing (a fresh browser), the canonical end-state is granted so Chapter 7
  // is always playable. Chapter 7's own puzzles are reset for a clean replay.
  beginChapter7() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'ribbon', 'elenaLantern'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true, metHarrow: true, harrowFinalDone: true, engineOn: true, vaultOpen: true, logRead: true, fullEvidence: true, ch5Choice: 'truth', metWarden: true, wardenTrusts: true, trailDone: true, lanternsLit: true, gateOpen: true, wardenFinalDone: true, wardenLogRead: true };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote'];
      s.puzzles = { safe: true, symbol: true, archive: true, telescope: true, drawer: true, medicine: true, filing: true, engine: true, vault: true, trail: true, lanterns: true, gate: true, crypt: false, bell: false };
      s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab', 'forest'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 7 needs the Chapter 6 end-state:
    // Elena's lantern most of all — it is the proof she will recognise.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'ribbon', 'elenaLantern']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true, metHarrow: true, harrowFinalDone: true, engineOn: true, vaultOpen: true, logRead: true, metWarden: true, wardenTrusts: true, trailDone: true, lanternsLit: true, gateOpen: true, wardenFinalDone: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.puzzles.archive = true;
    s.puzzles.telescope = true;
    s.puzzles.drawer = true;
    s.puzzles.medicine = true;
    s.puzzles.filing = true;
    s.puzzles.engine = true;
    s.puzzles.vault = true;
    s.puzzles.trail = true;
    s.puzzles.lanterns = true;
    s.puzzles.gate = true;
    if (!s.flags.ch5Choice) s.flags.ch5Choice = 'truth';
    s.chapter = 'ch7';
    s.scene = 'church';
    s.visited = [...new Set([...(s.visited || []), 'church'])];
    s.puzzles.crypt = false;
    s.puzzles.bell = false;
    s.flags.cryptOpen = false;
    s.flags.bellRung = false;
    s.flags.metElena = false;
    s.flags.elenaTrusts = false;
    s.flags.elenaToldLighthouse = false;
    s.flags.elenaToldCrypt = false;
    s.flags.elenaToldBell = false;
    s.flags.elenaFinalDone = false;
    s.flags.ch7Choice = false;
    s.flags.elenaIntroDone = false;
    s.flags.cryptNoteRead = false;
    s.flags.hymnRead = false;
    for (const id of ['trueDeed']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
    }
    for (const c of ['cryptNote', 'hymnBoard', 'trueDeed']) {
      const ci = s.clues.indexOf(c);
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    this.player.x = SCENES.church.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('church', true);
    this.narrate('The gate swings shut behind me. The old church stands in the clearing, its east window catching the first light of the morning — and the candles inside are lit. Someone is in here.');
  }

  beginChapter8() {
    const carried = this.save.loadAutosave();
    if (!carried) {
      this.state = this.freshState();
      const s = this.state;
      s.inventory = ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'ribbon', 'elenaLantern', 'trueDeed'];
      s.flags = { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, metSilas: true, silasKnowsPhoto: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true, metHarrow: true, harrowFinalDone: true, engineOn: true, vaultOpen: true, logRead: true, fullEvidence: true, ch5Choice: 'truth', metWarden: true, wardenTrusts: true, trailDone: true, lanternsLit: true, gateOpen: true, wardenFinalDone: true, wardenLogRead: true, metElena: true, elenaTrusts: true, cryptOpen: true, bellRung: true, elenaFinalDone: true, ch7Choice: 'reunion' };
      s.clues = ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote', 'cryptNote', 'hymnBoard', 'trueDeed'];
      s.puzzles = { safe: true, symbol: true, archive: true, telescope: true, drawer: true, medicine: true, filing: true, engine: true, vault: true, trail: true, lanterns: true, gate: true, crypt: true, bell: true, timetable: false, signal: false };
      s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab', 'forest', 'church'];
    }
    const s = this.state;
    // Whatever the autosave held, Chapter 8 needs the Chapter 7 end-state:
    // the true deed most of all — it is the proof the station master will recognise.
    for (const id of ['letter', 'photograph', 'key', 'watch', 'knife', 'flashlight', 'medallion', 'journal', 'letter2', 'card', 'gazette1914', 'badge', 'letter3', 'starlog', 'harrowLetter', 'finalLetter', 'wristband', 'hospitalLedger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'ribbon', 'elenaLantern', 'trueDeed']) {
      if (!s.inventory.includes(id)) s.inventory.push(id);
    }
    Object.assign(s.flags, { hasLetter: true, hasKey: true, hasFlashlight: true, hasKnife: true, hasMedallion: true, drawerOpen: true, boxOpen: true, metAldous: true, aldousKnowsBadge: true, ch2Card: true, archiveOpen: true, metVane: true, vaneTrusts: true, telescopeAligned: true, chartRead: true, drawer3Open: true, vaneFinalDone: true, metAgnes: true, agnesTrusts: true, recordsOpen: true, ledgerRead: true, filingOpen: true, agnesFinalDone: true, metHarrow: true, harrowFinalDone: true, engineOn: true, vaultOpen: true, logRead: true, metWarden: true, wardenTrusts: true, trailDone: true, lanternsLit: true, gateOpen: true, wardenFinalDone: true, metElena: true, elenaTrusts: true, cryptOpen: true, bellRung: true, elenaFinalDone: true });
    for (const c of ['letter', 'photo', 'journalPage', 'watch', 'medallion', 'solicitor', 'card', 'gazette1914', 'badge', 'starlog', 'chart', 'harrow', 'finalLetter', 'wristband', 'ledger', 'medicalFile', 'labKey', 'experimentLog', 'deed', 'confession', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote', 'cryptNote', 'hymnBoard', 'trueDeed']) {
      if (!s.clues.includes(c)) s.clues.push(c);
    }
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.puzzles.archive = true;
    s.puzzles.telescope = true;
    s.puzzles.drawer = true;
    s.puzzles.medicine = true;
    s.puzzles.filing = true;
    s.puzzles.engine = true;
    s.puzzles.vault = true;
    s.puzzles.trail = true;
    s.puzzles.lanterns = true;
    s.puzzles.gate = true;
    s.puzzles.crypt = true;
    s.puzzles.bell = true;
    if (!s.flags.ch7Choice) s.flags.ch7Choice = 'reunion';
    s.chapter = 'ch8';
    s.scene = 'station';
    s.visited = [...new Set([...(s.visited || []), 'station'])];
    s.puzzles.timetable = false;
    s.puzzles.signal = false;
    s.flags.officeOpen = false;
    s.flags.signalDone = false;
    s.flags.metBram = false;
    s.flags.bramTrusts = false;
    s.flags.bramToldOffice = false;
    s.flags.bramToldSignals = false;
    s.flags.bramFinalDone = false;
    s.flags.bramIntroDone = false;
    s.flags.ch8Choice = false;
    for (const id of ['waybill', 'ticket']) {
      const i = s.inventory.indexOf(id);
      if (i >= 0) s.inventory.splice(i, 1);
    }
    for (const c of ['timetable', 'waybill']) {
      const ci = s.clues.indexOf(c);
      if (ci >= 0) s.clues.splice(ci, 1);
    }
    this.player.x = SCENES.station.spawnX;
    this.player.targetX = null;
    this.started = true;
    $('title-screen').classList.add('hidden');
    $('ending-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene('station', true);
    this.narrate('The forest path opens onto a platform. Blackwood station — the last place in town that still keeps the truth. The station clock stands at 23:40, and a station master in an old uniform is watching me from the signal box.');
  }

  startStationFinale() {
    this.narrate('The platform gate swings open, and the morning train answers with a long breath of steam. The station master is walking toward me, the waybill in his hand.');
    setTimeout(() => {
      if (!this.dialogue.active) {
        if (this.state.flags.ch7Choice === 'lettinggo') this.dialogue.start('bram-final-alone');
        else this.dialogue.start('bram-final');
      }
    }, 1600);
  }

  continueGame() {
    if (!this.save.loadAutosave()) return;
    this.audio.ensure();
    this.started = true;
    $('title-screen').classList.add('hidden');
    this.inventory.render();
    this.enterScene(this.state.scene, true);
    this.narrate('Where was I? The house is waiting.');
  }

  // -------------------------------------------------------------- scenes ----
  enterScene(sceneId, instant) {
    const scene = SCENES[sceneId];
    this.state.scene = sceneId;
    if (!this.state.visited.includes(sceneId)) this.state.visited.push(sceneId);
    this.audio.setAmbient(scene.ambient);
    $('location-name').textContent = scene.name;
    const ch = CHAPTERS.find((c) => c.id === this.state.chapter) || CHAPTERS[0];
    $('chapter-name').textContent = `CHAPTER ${ch.num} · ${ch.title}`;
    if (this.player.x < scene.walkMin || this.player.x > scene.walkMax) this.player.x = scene.spawnX;
    this.player.targetX = null;
    if (sceneId === 'foyer' && !this.state.flags.metSilas && !this.state.flags.silasIntroDone) {
      this.state.flags.silasIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'foyer' && !this.dialogue.active) this.dialogue.start('silas-intro');
      }, 1400);
    }
    if (sceneId === 'library' && !this.state.flags.metAldous && !this.state.flags.aldousIntroDone) {
      this.state.flags.aldousIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'library' && !this.dialogue.active) this.dialogue.start('aldous-intro');
      }, 1400);
    }
    if (sceneId === 'observatory' && !this.state.flags.metVane && !this.state.flags.vaneIntroDone) {
      this.state.flags.vaneIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'observatory' && !this.dialogue.active) this.dialogue.start('vane-intro');
      }, 1400);
    }
    if (sceneId === 'hospital' && !this.state.flags.metAgnes && !this.state.flags.agnesIntroDone) {
      this.state.flags.agnesIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'hospital' && !this.dialogue.active) this.dialogue.start('agnes-intro');
      }, 1400);
    }
    if (sceneId === 'lab' && !this.state.flags.metHarrow && !this.state.flags.harrowIntroDone) {
      this.state.flags.harrowIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'lab' && !this.dialogue.active) this.dialogue.start('harrow-intro');
      }, 1400);
    }
    if (sceneId === 'forest' && !this.state.flags.metWarden && !this.state.flags.wardenIntroDone) {
      this.state.flags.wardenIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'forest' && !this.dialogue.active) this.dialogue.start('warden-intro');
      }, 1400);
    }
    if (sceneId === 'church' && !this.state.flags.metElena && !this.state.flags.elenaIntroDone) {
      this.state.flags.elenaIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'church' && !this.dialogue.active) this.dialogue.start('elena-intro');
      }, 1400);
    }
    if (sceneId === 'station' && !this.state.flags.metBram && !this.state.flags.bramIntroDone) {
      this.state.flags.bramIntroDone = true;
      setTimeout(() => {
        if (this.state.scene === 'station' && !this.dialogue.active) this.dialogue.start('bram-intro');
      }, 1400);
    }
    this.save.autosave();
  }

  changeScene(to) {
    if (this.fading) return;
    this.fading = true;
    this.audio.doorCreak();
    const fade = $('fade');
    fade.classList.add('on');
    setTimeout(() => {
      this.enterScene(to, false);
      setTimeout(() => {
        fade.classList.remove('on');
        this.fading = false;
      }, 200);
    }, 500);
  }

  walkTo(x, fast) {
    this.pendingAction = null;
    this.player.walkTo(x, fast);
  }

  // ------------------------------------------------------------ narration ----
  narrate(text, ms) {
    const el = $('narrator');
    el.textContent = text;
    el.style.display = 'block';
    if (this.narratorTimer) clearTimeout(this.narratorTimer);
    this.narratorTimer = setTimeout(() => { el.style.display = 'none'; }, ms || 4600);
  }

  showItemDetail(id) {
    const item = ITEMS[id];
    $('item-detail-name').textContent = item.name.toUpperCase();
    $('item-detail-text').textContent = item.desc;
    $('item-detail').classList.remove('hidden');
  }

  showDocument(key) {
    const doc = DOCUMENTS[key];
    if (!doc) return;
    this.audio.pageTurn();
    $('item-detail-name').textContent = doc.title.toUpperCase();
    $('item-detail-text').textContent = doc.text;
    $('item-detail').classList.remove('hidden');
  }

  addClue(id) {
    if (!this.state.clues.includes(id)) {
      this.state.clues.push(id);
      this.save.autosave();
    }
  }

  // ------------------------------------------------------------ interaction --
  onHotspotClick(hs, fast) {
    const scene = SCENES[this.state.scene];
    const approachX = Math.max(scene.walkMin, Math.min(scene.walkMax, hs.x + hs.w / 2));
    const item = this.state.selectedItem;
    if (item) {
      this.pendingAction = { type: 'useItem', item, hs, approachX };
    } else {
      this.pendingAction = { type: 'hotspot', hs, approachX };
    }
    if (Math.abs(this.player.x - approachX) < 30) {
      this.executePending();
    } else {
      this.player.walkTo(approachX, fast);
    }
  }

  onHotspotExamine(hs) {
    this.audio.ensure();
    if (hs.id === 'portrait') this.examinePortrait();
    else if (hs.id === 'bookshelf') this.examineBookshelf();
    else if (hs.id === 'chart') this.examineChart();
    else if (hs.id === 'ledger') this.examineLedger();
    else if (hs.id === 'wardchart') this.examineWardChart();
    else if (hs.id === 'chalkboard') this.examineChalkboard();
    else if (hs.id === 'hut') this.examineWardenLog();
    else if (hs.id === 'altar') this.examineAltar();
    else if (hs.id === 'hymnboard') this.examineHymnBoard();
    else if (hs.id === 'timetable') this.examineTimetable();
    else this.narrate(hs.look);
  }

  executePending() {
    const p = this.pendingAction;
    if (!p) return;
    this.pendingAction = null;
    if (p.type === 'useItem') this.useItemOn(p.item, p.hs);
    else this.doHotspot(p.hs);
  }

  doHotspot(hs) {
    const f = this.state.flags;
    switch (hs.verb) {
      case 'look':
        if (hs.id === 'portrait') this.examinePortrait();
        else if (hs.id === 'bookshelf') this.examineBookshelf();
        else if (hs.id === 'chart') this.examineChart();
        else if (hs.id === 'ledger') this.examineLedger();
        else if (hs.id === 'wardchart') this.examineWardChart();
        else if (hs.id === 'chalkboard') this.examineChalkboard();
        else if (hs.id === 'hut') this.examineWardenLog();
        else if (hs.id === 'altar') this.examineAltar();
        else if (hs.id === 'hymnboard') this.examineHymnBoard();
        else if (hs.id === 'timetable') this.examineTimetable();
        else this.narrate(hs.look);
        break;
      case 'take': {
        if (hs.id === 'bed7' && !this.hasItem('flashlight')) {
          this.narrate('The ward is dark — too dark to see what is on the bed. I need a light.');
          break;
        }
        if (hs.gives) {
          this.inventory.add(hs.gives);
          this.narrate(hs.takeText);
          if (hs.gives === 'letter') { f.hasLetter = true; this.addClue('letter'); this.showDocument('solicitorLetter'); }
          if (hs.gives === 'photograph') { this.addClue('photo'); }
          if (hs.gives === 'flashlight') { f.hasFlashlight = true; }
          if (hs.gives === 'knife') { f.hasKnife = true; }
          if (hs.gives === 'starlog') { this.addClue('starlog'); this.showDocument('starLog'); }
          if (hs.gives === 'wristband') { this.addClue('wristband'); }
          if (hs.gives === 'experimentLog') { f.logRead = true; this.addClue('experimentLog'); this.showDocument('hartLog'); }
          this.save.autosave();
        }
        break;
      }
      case 'use':
        if (hs.id === 'drawer') this.useDrawer();
        else if (hs.id === 'nailedbox') this.useBox();
        else if (hs.id === 'catalogue') this.examineCatalogue();
        else if (hs.id === 'warddoor') this.useWardDoor();
        else if (hs.id === 'gate') { this.audio.doorCreak(); this.narrate(hs.useText); }
        else this.narrate(hs.useText || hs.look);
        break;
      case 'talk':
        // All five NPCs remember you: the first talk is the introduction;
        // afterwards they pick up where you left off.
        if (hs.id === 'silas' && f.metSilas) {
          this.dialogue.start(this.state.puzzles.safe ? 'silas-safe' : 'silas-elena');
        } else if (hs.id === 'aldous' && f.metAldous) {
          if (f.archiveOpen && !f.aldousKnowsBadge) this.dialogue.start('aldous-badge');
          else this.dialogue.start('aldous-elena');
        } else if (hs.id === 'vane' && f.metVane) {
          if (f.drawer3Open && !f.vaneFinalDone) this.dialogue.start('vane-final');
          else if (f.telescopeAligned) this.dialogue.start('vane-telescope');
          else this.dialogue.start('vane-elena');
        } else if (hs.id === 'agnes' && f.metAgnes) {
          if (this.state.chapter === 'ch5') this.dialogue.start('agnes-lab');
          else if (f.filingOpen && !f.agnesFinalDone) this.dialogue.start('agnes-final');
          else if (f.agnesTrusts) this.dialogue.start('agnes-rounds');
          else this.dialogue.start('agnes-elena');
        } else if (hs.id === 'harrow' && f.metHarrow) {
          if (f.vaultOpen && !f.harrowFinalDone) this.dialogue.start(f.fullEvidence ? 'harrow-final' : 'harrow-final-weak');
          else if (f.engineOn) this.dialogue.start('harrow-vault');
          else this.dialogue.start('harrow-evidence');
        } else if (hs.id === 'warden' && f.metWarden) {
          if (f.gateOpen && !f.wardenFinalDone) this.dialogue.start('warden-final');
          else if (f.trailDone && !f.lanternsLit) this.dialogue.start('warden-trail');
          else if (f.wardenTrusts) this.dialogue.start('warden-elena');
          else this.dialogue.start('warden-elena');
        } else if (hs.id === 'elena' && f.metElena) {
          if (f.cryptOpen && !f.bellRung) this.dialogue.start('elena-bell');
          else if (f.elenaTrusts) this.dialogue.start('elena-elena');
          else this.dialogue.start('elena-remember');
        } else if (hs.id === 'bram' && f.metBram) {
          if (f.signalDone && !f.bramFinalDone) this.dialogue.start(f.ch7Choice === 'lettinggo' ? 'bram-final-alone' : 'bram-final');
          else if (f.bramTrusts) this.dialogue.start('bram-station');
          else this.dialogue.start('bram-elena');
        } else {
          this.dialogue.start(hs.talk);
        }
        break;
      case 'exit':
        this.changeScene(hs.exitTo);
        break;
      case 'puzzle':
        if (hs.puzzle === 'safe') {
          if (this.state.puzzles.safe && !this.state.puzzles.symbol) this.puzzles.open('symbol');
          else if (this.state.puzzles.symbol) this.narrate('The safe stands open. Inside, the empty velvet where the journal lay.');
          else this.puzzles.open('safe');
        } else if (hs.puzzle === 'archive') {
          if (!this.hasItem('card')) {
            this.narrate('Four boxes, 1911 to 1914 — and only the 1914 box is locked. Which year do I need? The borrower card in the catalogue would tell me.');
          } else if (this.state.puzzles.archive) {
            this.narrate('The 1914 box stands open. The Gazette, the badge, the letter — already in my hands.');
          } else this.puzzles.open('archive');
        } else if (hs.puzzle === 'telescope') {
          if (!f.vaneTrusts) {
            this.dialogue.start('vane-intro');
          } else if (this.state.puzzles.telescope) {
            this.narrate('The telescope stands trained on the Swan\u2019s third star, dead centre. The chart beside it is what I need now.');
          } else this.puzzles.open('telescope');
        } else if (hs.puzzle === 'drawer') {
          if (!f.chartRead) {
            this.narrate('Four dials, and a faded note pinned above them. The chart beside the telescope would tell me the number — but only once the telescope is aimed true.');
          } else if (this.state.puzzles.drawer) {
            this.narrate('The drawer stands open. Harrow\u2019s letter and Elena\u2019s last letter — already in my hands.');
          } else this.puzzles.open('drawer');
        } else if (hs.puzzle === 'medicine') {
          if (!f.recordsOpen) {
            this.narrate('The medicine cabinet is in the records room — and the records room is locked. Sister Agnes holds the key.');
          } else if (this.state.puzzles.medicine) {
            this.narrate('The medicine cabinet stands open. Elena\u2019s medical file — already in my hands.');
          } else this.puzzles.open('medicine');
        } else if (hs.puzzle === 'filing') {
          if (!f.recordsOpen) {
            this.narrate('The filing cabinet is in the records room — and the records room is locked. Sister Agnes holds the key.');
          } else if (!f.ledgerRead) {
            this.narrate('Four dials. The admission ledger on the nurse\u2019s desk would know the day the east wing was sealed.');
          } else if (this.state.puzzles.filing) {
            this.narrate('The filing cabinet stands open. The ledger and the steel key — already in my hands.');
          } else this.puzzles.open('filing');
        } else if (hs.puzzle === 'engine') {
          if (!f.logRead) {
            this.narrate('The engine is dead. Hart\u2019s log, on his desk, might say how to wake it.');
          } else if (this.state.puzzles.engine) {
            this.narrate('The engine hums, alive — sun, moon, eclipse, in the order the eclipse kept. The vault\u2019s dials turn free now.');
          } else this.puzzles.open('engine');
        } else if (hs.puzzle === 'vault') {
          if (!this.state.puzzles.engine) {
            this.narrate('The vault is dead — its dials will not turn until the engine breathes.');
          } else if (this.state.puzzles.vault) {
            this.narrate('The vault stands open. The deed, the confession, the letter — already in my hands.');
          } else this.puzzles.open('vault');
        } else if (hs.puzzle === 'trail') {
          if (!f.wardenTrusts) {
            this.dialogue.start('warden-intro');
          } else if (this.state.puzzles.trail) {
            this.narrate('The ribbons hang still in the fog: oak, ash, thorn — the way she went. The path to the clearing is open now.');
          } else this.puzzles.open('trail');
        } else if (hs.puzzle === 'lanterns') {
          if (!this.state.puzzles.trail) {
            this.narrate('Three stone lanterns in a clearing I have not reached yet. The ribbon trail leads there first.');
          } else if (this.state.puzzles.lanterns) {
            this.narrate('The lanterns burn warm against the fog — moon, star, eclipse, in the order the fireflies danced. Elena’s lantern is already in my hands.');
          } else this.puzzles.open('lanterns');
        } else if (hs.puzzle === 'gate') {
          if (!this.state.puzzles.lanterns) {
            this.narrate('Four dials on the old iron gate. The clearing beyond the ribbon trail holds what I need — the lanterns, and what she left there.');
          } else if (this.state.puzzles.gate) {
            this.narrate('The gate stands open. Beyond it, through the trees: the roof of the old church.');
          } else this.puzzles.open('gate');
        } else if (hs.puzzle === 'crypt') {
          if (!f.elenaTrusts) {
            this.dialogue.start('elena-intro');
          } else if (this.state.puzzles.crypt) {
            this.narrate('The crypt stands open. The true deed — already in my hands.');
          } else this.puzzles.open('crypt');
        } else if (hs.puzzle === 'bell') {
          if (!this.state.puzzles.crypt) {
            this.narrate('The bell rope hangs still. Elena asked me to open the crypt first — the true deed is below the altar, and the bell is the last thing.');
          } else if (this.state.puzzles.bell) {
            this.narrate('The bell has rung — long, short, long — and the tower light burns. Elena is waiting in the light.');
          } else this.puzzles.open('bell');
        } else if (hs.puzzle === 'timetable') {
          if (!f.bramTrusts) {
            this.dialogue.start('bram-intro');
          } else if (this.state.puzzles.timetable) {
            this.narrate('The office stands open. The waybill and the ticket — already in my hands.');
          } else this.puzzles.open('timetable');
        } else if (hs.puzzle === 'signal') {
          if (!this.state.puzzles.timetable) {
            this.narrate('The signal box is behind the office glass — and the office is locked. The departures board would know the hour that opens it.');
          } else if (this.state.puzzles.signal) {
            this.narrate('The levers stand in their order — green, amber, red — and the platform gate is open. The morning train is waiting.');
          } else this.puzzles.open('signal');
        }
        break;
      default:
        this.narrate(hs.look);
    }
  }

  useItemOn(item, hs) {
    this.inventory.clearSelection();
    if (item === 'key' && hs.id === 'drawer') { this.useDrawer(); return; }
    if (item === 'knife' && hs.id === 'nailedbox') { this.useBox(); return; }
    if (item === 'flashlight' && hs.id === 'bookshelf') { this.examineBookshelf(); return; }
    if (item === 'gazette1914' && hs.id === 'vane') {
      if (!this.state.flags.vaneTrusts) {
        this.state.flags.metVane = true;
        this.state.flags.vaneTrusts = true;
        this.dialogue.start('vane-trust');
      } else {
        this.narrate('He has seen the Gazette. He trusts me now.');
      }
      return;
    }
    if (item === 'harrowLetter' && hs.id === 'agnes') {
      if (!this.state.flags.agnesTrusts) {
        this.state.flags.metAgnes = true;
        this.state.flags.agnesTrusts = true;
        this.dialogue.start('agnes-trust');
      } else {
        this.narrate('She has seen Harrow\u2019s letter. She trusts me now.');
      }
      return;
    }
    if (item === 'gazette1914' && hs.id === 'agnes') {
      this.narrate('She glances at the Gazette, then back at me. "The newspaper is proof, Mr. Vale — but I need Harrow\u2019s own hand. His letter. That is what I am waiting for."');
      return;
    }
    if (item === 'medallion' && hs.id === 'safe') {
      if (this.state.puzzles.safe && !this.state.puzzles.symbol) this.puzzles.open('symbol');
      else if (!this.state.puzzles.safe) this.narrate('The medallion is cold in my hand. The safe must be opened first — the panel is behind its door.');
      else this.narrate('The panel is already open. The journal is gone from it now.');
      return;
    }
    if (item === 'photograph' && hs.id === 'silas') {
      this.dialogue.start('silas-photo');
      return;
    }
    if (item === 'medallion' && hs.id === 'warden') {
      if (!this.state.flags.wardenTrusts) {
        this.state.flags.metWarden = true;
        this.state.flags.wardenTrusts = true;
        this.dialogue.start('warden-trust');
      } else {
        this.narrate('He has seen the medallion. He trusts me now.');
      }
      return;
    }
    if (item === 'medallion' && hs.id === 'elena') {
      if (!this.state.flags.elenaTrusts) {
        this.state.flags.metElena = true;
        this.state.flags.elenaTrusts = true;
        this.dialogue.start('elena-trust');
      } else {
        this.narrate('She has seen the medallion. She trusts me now.');
      }
      return;
    }
    if (item === 'trueDeed' && hs.id === 'bram') {
      if (!this.state.flags.bramTrusts) {
        this.state.flags.metBram = true;
        this.state.flags.bramTrusts = true;
        this.dialogue.start('bram-trust');
      } else {
        this.narrate('He has seen the true deed. He trusts me now.');
      }
      return;
    }
    if (item === 'elenaLantern' && hs.id === 'elena') {
      if (!this.state.flags.elenaTrusts) {
        this.state.flags.metElena = true;
        this.state.flags.elenaTrusts = true;
        this.dialogue.start('elena-trust');
      } else {
        this.narrate('She has seen her lantern. She trusts me now.');
      }
      return;
    }
    this.narrate(`That does not work on the ${hs.label.toLowerCase()}.`);
  }

  tryCombine(a, b) {
    const pair = [a, b].sort().join('+');
    if (pair === 'medallion+watch') {
      this.state.flags.watchEngraving = true;
      this.audio.chime();
      this.narrate('The medallion seats into the watch case like it was made for it. Beneath it, an engraving: "14 · III · 1914 — the day the sun died." The fourteenth of March, 1914.');
      this.addClue('watch');
      return;
    }
    this.narrate('Those two do not belong together.');
  }

  examinePortrait() {
    const f = this.state.flags;
    if (!f.hasKey) {
      f.hasKey = true;
      this.inventory.add('key');
      this.audio.take();
      this.narrate('The frame hangs crooked. Behind it, taped to the backing — a small brass key, still warm from the lamplight. Someone hid it here recently.');
      this.save.autosave();
      return;
    }
    this.narrate('Elena Marsh, painted the summer before she vanished. The painter caught her exactly: clever, stubborn, unafraid.');
  }

  examineBookshelf() {
    const f = this.state.flags;
    if (!f.hasFlashlight) {
      this.narrate('Shelves of law books and atlases — except for one gap, dark as a missing tooth. Too dark to see into without a light.');
      return;
    }
    if (!f.hasMedallion) {
      f.hasMedallion = true;
      this.inventory.add('medallion');
      this.audio.take();
      this.narrate('The torch beam finds it, wedged behind the books: a bronze medallion, dark as a new moon, ringed in gold. The eclipse.');
      this.addClue('medallion');
      this.save.autosave();
      return;
    }
    this.narrate('The gap where the medallion was hidden. Dust, and nothing else.');
  }

  useDrawer() {
    const f = this.state.flags;
    if (f.drawerOpen) {
      this.narrate('The drawer stands open. The watch and the journal page are already in my hands.');
      return;
    }
    if (!this.hasItem('key')) {
      this.narrate('Locked. I need the key.');
      return;
    }
    f.drawerOpen = true;
    this.audio.unlock();
    this.inventory.add('watch');
    this.addClue('journalPage');
    this.addClue('watch');
    this.showDocument('journalPage');
    this.narrate('The key turns. Inside: a broken pocket watch, stopped at 11:47 — and a page torn from a journal.');
    this.save.autosave();
  }

  useBox() {
    const f = this.state.flags;
    if (f.boxOpen) {
      this.narrate('The box stands open, its nails bent back. The solicitor\u2019s letter is already read.');
      return;
    }
    if (!this.hasItem('knife')) {
      this.narrate('Nailed shut. I need something to pry it with.');
      return;
    }
    f.boxOpen = true;
    this.audio.pageTurn();
    this.addClue('solicitor');
    this.showDocument('solicitorLetter');
    this.narrate('The knife levers the nails out, one by one. Inside: a solicitor\u2019s letter, still sealed.');
    this.save.autosave();
  }

  examineChart() {
    const f = this.state.flags;
    if (!f.telescopeAligned) {
      this.narrate('A chart of the northern sky. The Swan is inked in careful lines — and its third star is ringed, in a hand I know. But the numbers beneath the ring mean nothing until the telescope is aimed true.');
      return;
    }
    if (!f.chartRead) {
      f.chartRead = true;
      this.audio.chime();
      this.addClue('chart');
      this.narrate('The telescope stands true — and now the chart speaks. The Swan\u2019s third star, ringed in Elena\u2019s hand, and beneath it four numbers: 1-9-1-4. The year the sky went dark.');
      this.save.autosave();
      return;
    }
    this.narrate('The Swan\u2019s third star, ringed in Elena\u2019s hand — and beneath it, the numbers 1-9-1-4. The year the sky went dark.');
  }

  examineLedger() {
    const f = this.state.flags;
    if (!f.ledgerRead) {
      f.ledgerRead = true;
      this.addClue('ledger');
      this.showDocument('ledgerPage');
      this.narrate('The ledger remembers eclipse night — and the last admission before the east wing was sealed: 22 March 1914.');
      this.save.autosave();
      return;
    }
    this.narrate('The ledger, open to eclipse night. The last admission before the sealing: 22 March 1914.');
  }

  examineWardChart() {
    const f = this.state.flags;
    if (!f.chart4Read) {
      f.chart4Read = true;
      this.showDocument('wardChart');
      this.narrate('Moon, cross — and then a tear, where the third symbol was ripped away — key. Bed 7 will tell me what it was.');
      this.save.autosave();
      return;
    }
    this.narrate('Moon, cross, torn, key. The third symbol is gone — but bed 7 remembers.');
  }

  examineChalkboard() {
    this.narrate('The chalkboard, in Hart\u2019s hand: "The vault opens for the month, then the day — never the year." March, and the day she vanished.');
  }

  examineWardenLog() {
    const f = this.state.flags;
    if (!f.wardenLogRead) {
      f.wardenLogRead = true;
      this.addClue('wardenLog');
      this.showDocument('wardenLog');
      this.narrate('The warden’s log, open to the last pages: the trail, the fireflies, and the year the light first burned.');
      this.save.autosave();
      return;
    }
    this.narrate('The warden’s log: oak, ash, thorn — moon, star, eclipse — and the gate, 1831.');
  }

  examineTimetable() {
    const f = this.state.flags;
    if (!f.timetableRead) {
      f.timetableRead = true;
      this.addClue('timetable');
      this.showDocument('timetableDoc');
      this.narrate('The departures board: the last train of eclipse night left at 23:40 — one crate, sealed, consigned to Councillor Harrow. A note is pinned beneath it, in Harrow’s hand: the office opens at the hour the sun died.');
      this.save.autosave();
      return;
    }
    this.narrate('The departures board: last train, eclipse night, 23:40. The note beneath it claims the office opens at 1147 — the hour the sun died. Harrow’s numbers have lied to me before.');
  }

  examineAltar() {
    const f = this.state.flags;
    if (!f.cryptNoteRead) {
      f.cryptNoteRead = true;
      this.addClue('cryptNote');
      this.showDocument('cryptNote');
      this.narrate('A note from Elena, left on the altar: the crypt opens for the day the sun died and the hour it died.');
      this.save.autosave();
      return;
    }
    this.narrate('The note on the altar: the fourteenth, and the eleventh hour. The year is never the answer here.');
  }

  examineHymnBoard() {
    const f = this.state.flags;
    if (!f.hymnRead) {
      f.hymnRead = true;
      this.addClue('hymnBoard');
      this.showDocument('hymnBoard');
      this.narrate('The hymn board: long, short, long — the rhythm of the eclipse.');
      this.save.autosave();
      return;
    }
    this.narrate('The hymn board: long, short, long — dark, light, dark.');
  }

  useWardDoor() {
    const f = this.state.flags;
    if (f.recordsOpen) {
      this.narrate('The records room stands open. The filing cabinet and the medicine cabinet are inside.');
      return;
    }
    if (!f.agnesTrusts) {
      this.narrate('Locked. Sister Agnes holds the key — and she does not give it to strangers.');
      return;
    }
    f.recordsOpen = true;
    this.audio.unlock();
    this.narrate('Sister Agnes unlocks the door with a heavy key. "Read everything, Mr. Vale. The hospital keeps its secrets in the records room."');
    this.save.autosave();
  }

  examineCatalogue() {
    const f = this.state.flags;
    if (f.ch2Card) {
      this.narrate('Drawer M, still a little proud of its frame. The card is already in my pocket.');
      return;
    }
    f.ch2Card = true;
    this.inventory.add('card');
    this.audio.take();
    this.addClue('card');
    this.narrate('Drawer M. There it is, yellowed at the edges: MARSH, Elena — The Eclipse Almanac (1898) — due 14 March 1914. She never returned the book. The archive box I want is 1914.');
    this.save.autosave();
  }

  startConfrontation() {
    this.state.flags.silasGone = false;
    this.narrate('Footsteps in the hall. Silas is standing in the doorway, watching me. He has been waiting for this moment for fifteen years.');
    setTimeout(() => {
      if (!this.dialogue.active) this.dialogue.start('silas-confront');
    }, 1600);
  }

  startForestEnding() {
    this.narrate('The gate stands open. The warden is waiting by the path, his lantern burning in the fog.');
    setTimeout(() => {
      if (!this.dialogue.active) this.dialogue.start('warden-final');
    }, 1600);
  }

  startChurchFinale() {
    this.narrate('The tower light burns — gold and steady, for the first time in fifteen years. Elena is coming down from the tower, into the light.');
    setTimeout(() => {
      if (!this.dialogue.active) this.dialogue.start(this.state.flags.ch5Choice === 'alt' ? 'elena-final-alt' : 'elena-final');
    }, 1600);
  }

  reachEnding(id) {
    const ending = ENDINGS[id];
    const s = this.state;
    s.ending = id;
    if (!this.progress.completed.includes(s.chapter)) this.progress.completed.push(s.chapter);
    this.progress.endings[s.chapter] = id;
    // Unlock the next chapter, if one exists.
    const idx = CHAPTERS.findIndex((c) => c.id === s.chapter);
    const next = CHAPTERS[idx + 1];
    if (next) unlockChapter(this.progress, next.id);
    saveProgress(this.progress);
    this.save.autosave();
    const ch = CHAPTERS[idx] || CHAPTERS[0];
    $('ending-kicker').textContent = `CHAPTER ${ch.num} COMPLETE`;
    $('ending-title').textContent = ending.title;
    $('ending-text').textContent = ending.text;
    $('ending-hook').textContent = ending.hook;
    if (id === 'observatory' && s.flags.ch3Choice === 'hide') {
      $('ending-hook').textContent = 'Adrian hides the letters where only he can find them, and tells the town nothing — yet. Elena stays alive because no one knows where to look. But the forgotten hospital still keeps its secrets. Chapter 4 — The Forgotten Hospital.';
    }
    if (id === 'hospital' && s.flags.ch4Choice === 'hide') {
      $('ending-hook').textContent = 'Adrian hides the ledger where only he can find it, and tells the town nothing — yet. Elena stays alive because no one knows where to look. But the east wing stairs still lead down. Chapter 5 — The Underground Laboratory.';
    }
    const clues = s.clues.length;
    const chapterPuzzles = s.chapter === 'ch8' ? ['timetable', 'signal'] : s.chapter === 'ch7' ? ['crypt', 'bell'] : s.chapter === 'ch6' ? ['trail', 'lanterns', 'gate'] : s.chapter === 'ch5' ? ['engine', 'vault'] : s.chapter === 'ch4' ? ['medicine', 'filing'] : s.chapter === 'ch3' ? ['telescope', 'drawer'] : s.chapter === 'ch2' ? ['archive'] : ['safe', 'symbol'];
    const solved = chapterPuzzles.filter((p) => s.puzzles[p]).length;
    $('ending-stats').textContent = `CLUES ${clues} · PUZZLES SOLVED ${solved} / ${chapterPuzzles.length} · ENDING ${ending.title}${next ? ` · CHAPTER ${next.num} UNLOCKED` : ''}`;
    const again = $('ending-again');
    again.textContent = `Play Chapter ${ch.num} again`;
    again.onclick = () => this.beginChapter(s.chapter, s.chapter === 'ch1');
    const nextBtn = $('ending-next');
    if (next) {
      nextBtn.classList.remove('hidden');
      nextBtn.textContent = `Begin Chapter ${next.num} — ${next.title}`;
      nextBtn.onclick = () => this.beginChapter(next.id);
    } else {
      nextBtn.classList.add('hidden');
    }
    $('ending-screen').classList.remove('hidden');
    this.audio.chime();
  }

  openSavePanel() {
    const host = $('save-slots');
    host.innerHTML = '';
    for (let n = 1; n <= 3; n++) {
      const info = this.save.slotInfo(n);
      const row = document.createElement('div');
      row.className = 'save-slot';
      row.innerHTML = `<div class="slot-info">SLOT ${n}${info ? `<small>${info.scene} · ${info.items} items · ${info.clues} clues · ${new Date(info.savedAt).toLocaleString('en-GB')}</small>` : '<small>Empty</small>'}</div>`;
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.textContent = 'SAVE';
      saveBtn.addEventListener('click', () => { this.save.saveSlot(n); this.openSavePanel(); });
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.textContent = 'LOAD';
      loadBtn.disabled = !info;
      loadBtn.addEventListener('click', () => {
        if (this.save.loadSlot(n)) {
          $('save-panel').classList.add('hidden');
          this.started = true;
          $('title-screen').classList.add('hidden');
          this.inventory.render();
          this.enterScene(this.state.scene, true);
          this.narrate('Loaded. Where was I?');
        }
      });
      row.appendChild(saveBtn);
      row.appendChild(loadBtn);
      host.appendChild(row);
    }
    $('save-panel').classList.remove('hidden');
  }

  // --------------------------------------------------------------- render ----
  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000 || 0.016);
    this.lastFrame = now;
    // One bad frame must never kill the game: log it and keep playing.
    try {
      this.update(dt);
      this.render(now / 1000);
    } catch (err) {
      console.error('ECLIPSE frame error:', err);
    }
    requestAnimationFrame(this.loop);
  }

  update(dt) {
    const scene = SCENES[this.state.scene];
    this.player.update(dt, scene, this.audio);
    if (this.pendingAction && this.player.targetX === null) {
      const approachX = this.pendingAction.approachX;
      if (Math.abs(this.player.x - approachX) < 90) this.executePending();
    }
  }

  render(t) {
    const ctx = this.ctx;
    const state = this.state;
    const scene = SCENES[state.scene];
    drawScene(ctx, state.scene, t, state);
    // Hotspot glows (only the ones that can still be used).
    for (const hs of scene.hotspots) {
      if (!this.isHotspotVisible(hs)) continue;
      if (hs.verb === 'look' && hs.id !== 'portrait' && hs.id !== 'bookshelf') continue;
      drawHotspotGlow(ctx, hs, t, this.interaction.hover === hs);
    }
    // Silas is drawn by the scene; Adrian walks the floor line.
    drawAdrian(ctx, this.player.x, scene.floorY, this.player.facing, this.player.phase, this.player.walking, 1);
    // Interaction hint when an item is selected.
    if (state.selectedItem) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,217,122,0.9)';
      ctx.font = '15px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Using ${this.itemName(state.selectedItem)} — click an object, or click the item again to put it away`, W / 2, 52);
      ctx.restore();
    }
  }
}

const game = new Game();
game.boot();
window.__ECLIPSE__ = game;
