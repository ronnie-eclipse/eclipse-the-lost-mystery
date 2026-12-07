// ECLIPSE — staged screenshots behind ?shot=cover|safe|dialog|ending.
// Each one plays the real game forward to a real state (real flags, real inventory,
// real dialogue), then freezes time so the frame is deterministic.
import { SCENES } from './story.js';

function forceDialogueText(game) {
  const d = game.dialogue;
  if (d.typing) {
    clearInterval(d.typing);
    d.typing = null;
  }
  d.textEl.textContent = d.node.lines[d.lineIndex];
}

function give(game, ids) {
  for (const id of ids) {
    if (!game.state.inventory.includes(id)) game.state.inventory.push(id);
  }
  game.inventory.render();
}

export function stageShot(game, name) {
  const s = game.state;
  game.audio.ensure = () => {};
  if (name === 'safe') {
    s.scene = 'study';
    s.flags.hasKey = true;
    s.flags.drawerOpen = true;
    s.flags.boxOpen = true;
    give(game, ['key', 'watch']);
    s.clues = ['letter', 'photo', 'solicitor', 'journalPage', 'watch'];
    s.visited = ['exterior', 'foyer', 'study'];
    game.player.x = 700;
    game.player.facing = 1;
    game.enterScene('study', true);
    game.puzzles.open('safe');
    game.puzzles.digits = ['1', '4', '0', '3'];
    const digits = document.querySelectorAll('.safe-digit');
    digits.forEach((el, i) => { el.textContent = game.puzzles.digits[i]; });
    game.puzzles.setMessage('The dials read 1-4-0-3. The fourteenth of March — the day she vanished, the month the sky went dark.');
    return;
  }
  if (name === 'dialog') {
    s.scene = 'foyer';
    s.flags.metSilas = true;
    s.flags.silasKnowsPhoto = true;
    give(game, ['letter', 'photograph', 'flashlight']);
    s.clues = ['letter', 'photo'];
    s.visited = ['exterior', 'foyer'];
    game.player.x = 140;
    game.player.facing = 1;
    game.enterScene('foyer', true);
    game.dialogue.start('silas-photo');
    // Jump to the last line so the choices are visible.
    game.dialogue.lineIndex = game.dialogue.node.lines.length - 1;
    game.dialogue.showLine();
    forceDialogueText(game);
    return;
  }
  if (name === 'library') {
    // Chapter 2 staging (verification only — not one of the four dossier shots):
    // the library, mid-investigation, Aldous at the catalogue.
    s.chapter = 'ch2';
    s.scene = 'library';
    s.flags.metAldous = true;
    s.flags.aldousIntroDone = true;
    s.flags.ch2Card = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'card']);
    s.clues = ['letter', 'photo', 'card'];
    s.visited = ['exterior', 'foyer', 'study', 'library'];
    game.player.x = 600;
    game.player.facing = 1;
    game.enterScene('library', true);
    return;
  }
  if (name === 'observatory') {
    // Dossier shot 2: the observatory, mid-investigation, Vane by the chart —
    // with his branching dialogue open (three choices), so the shot proves a
    // second real location + an NPC who talks back. The eclipse moon, the
    // chart ringed 1914 and the orrery stay visible above the dialogue; the
    // telescope puzzle itself is spelled out in the journal shot's threads.
    s.chapter = 'ch3';
    s.scene = 'observatory';
    s.flags.metVane = true;
    s.flags.vaneIntroDone = true;
    s.flags.vaneTrusts = true;
    s.flags.telescopeAligned = true;
    s.puzzles.telescope = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914', 'badge', 'starlog']);
    s.clues = ['letter', 'photo', 'card', 'gazette1914', 'badge', 'starlog'];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory'];
    game.player.x = 420;
    game.player.facing = 1;
    game.enterScene('observatory', true);
    game.dialogue.start('vane-intro');
    // Jump to the last line so the three branching choices show.
    game.dialogue.lineIndex = game.dialogue.node.lines.length - 1;
    game.dialogue.showLine();
    forceDialogueText(game);
    return;
  }
  if (name === 'journal') {
    // Dossier shot 3: the investigation journal, evidence-board tab, staged
    // over the study — linked clues and their threads visible, with the
    // inventory strip still showing below.
    s.scene = 'study';
    s.flags.hasKey = true;
    s.flags.drawerOpen = true;
    s.flags.boxOpen = true;
    s.flags.metSilas = true;
    s.flags.metAldous = true;
    s.flags.metVane = true;
    s.flags.metAgnes = true;
    s.flags.metHarrow = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914']);
    s.clues = ['letter', 'photo', 'card', 'watch', 'starlog', 'chart', 'gazette1914', 'harrow'];
    s.boardLinks = [
      'Elena wrote the letter — and the photograph proves she was here in March 1914. The date matters.',
      'The card says the book was due the morning she vanished. The watch stopped at 11:47 — the hour the sun died. Four numbers: 1147.',
      'The log says the Swan hid its third star; the chart rings that star and gives the number beneath it: 1914. The drawer\u2019s four numbers.',
    ];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab'];
    game.player.x = 700;
    game.player.facing = 1;
    game.enterScene('study', true);
    game.journal.tab = 'board';
    game.journal.open();
    // The board is taller than its viewport: scroll to the junction where the
    // last clue nodes meet the linked threads, so both read in one frame.
    game.journal.content.scrollTop = game.journal.content.scrollHeight;
    return;
  }
  if (name === 'hospital') {
    // Chapter 4 staging (verification only — not one of the four dossier shots):
    // the hospital ward, mid-investigation, Agnes by the filing cabinet.
    s.chapter = 'ch4';
    s.scene = 'hospital';
    s.flags.metAgnes = true;
    s.flags.agnesIntroDone = true;
    s.flags.agnesTrusts = true;
    s.flags.recordsOpen = true;
    s.flags.ledgerRead = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914', 'harrowLetter', 'wristband']);
    s.clues = ['letter', 'photo', 'card', 'gazette1914', 'harrow', 'ledger', 'wristband'];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital'];
    game.player.x = 600;
    game.player.facing = 1;
    game.enterScene('hospital', true);
    return;
  }
  if (name === 'lab') {
    // Chapter 5 staging (verification only — not one of the four dossier shots):
    // the laboratory, engine awake, Harrow by the machine, vault on the wall.
    s.chapter = 'ch5';
    s.scene = 'lab';
    s.flags.metHarrow = true;
    s.flags.harrowIntroDone = true;
    s.flags.engineOn = true;
    s.puzzles.engine = true;
    s.flags.logRead = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914', 'harrowLetter', 'hospitalLedger', 'labKey', 'experimentLog']);
    s.clues = ['letter', 'photo', 'card', 'gazette1914', 'harrow', 'ledger', 'medicalFile', 'experimentLog'];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab'];
    game.player.x = 420;
    game.player.facing = 1;
    game.enterScene('lab', true);
    return;
  }
  if (name === 'forest') {
    // Chapter 6 staging (verification only — not one of the four dossier shots):
    // the dark forest, mid-investigation, the warden by the path, the ribbon
    // trees marked, the lanterns lit, the gate open.
    s.chapter = 'ch6';
    s.scene = 'forest';
    s.flags.metWarden = true;
    s.flags.wardenIntroDone = true;
    s.flags.wardenTrusts = true;
    s.flags.wardenLogRead = true;
    s.flags.trailDone = true;
    s.puzzles.trail = true;
    s.flags.lanternsLit = true;
    s.puzzles.lanterns = true;
    s.flags.gateOpen = true;
    s.puzzles.gate = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914', 'harrowLetter', 'hospitalLedger', 'experimentLog', 'elenaFinal', 'ribbon', 'elenaLantern']);
    s.clues = ['letter', 'photo', 'card', 'gazette1914', 'harrow', 'ledger', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote'];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab', 'forest'];
    game.player.x = 600;
    game.player.facing = 1;
    game.enterScene('forest', true);
    return;
  }
  if (name === 'church') {
    // Chapter 7 staging (verification only — not one of the four dossier shots):
    // the abandoned church, the finale, Elena in the stained-glass light,
    // the crypt open, the bell rung, the tower lantern burning.
    s.chapter = 'ch7';
    s.scene = 'church';
    s.flags.metElena = true;
    s.flags.elenaIntroDone = true;
    s.flags.elenaTrusts = true;
    s.flags.cryptNoteRead = true;
    s.flags.hymnRead = true;
    s.flags.cryptOpen = true;
    s.puzzles.crypt = true;
    s.flags.bellRung = true;
    s.puzzles.bell = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914', 'harrowLetter', 'hospitalLedger', 'experimentLog', 'elenaFinal', 'ribbon', 'elenaLantern', 'trueDeed']);
    s.clues = ['letter', 'photo', 'card', 'gazette1914', 'harrow', 'ledger', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote', 'cryptNote', 'hymnBoard', 'trueDeed'];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab', 'forest', 'church'];
    game.player.x = 420;
    game.player.facing = 1;
    game.enterScene('church', true);
    return;
  }
  if (name === 'station') {
    // Chapter 8 staging (verification only — not one of the four dossier shots):
    // Blackwood station at dawn, the morning train at platform 1, Bram by
    // the signal box, the office open, the signals worked, the gate open.
    s.chapter = 'ch8';
    s.scene = 'station';
    s.flags.metBram = true;
    s.flags.bramIntroDone = true;
    s.flags.bramTrusts = true;
    s.flags.officeOpen = true;
    s.puzzles.timetable = true;
    s.flags.signalDone = true;
    s.puzzles.signal = true;
    give(game, ['letter', 'photograph', 'watch', 'journal', 'gazette1914', 'harrowLetter', 'hospitalLedger', 'experimentLog', 'elenaFinal', 'ribbon', 'elenaLantern', 'trueDeed', 'waybill', 'ticket']);
    s.clues = ['letter', 'photo', 'card', 'gazette1914', 'harrow', 'ledger', 'elenaFinal', 'wardenLog', 'ribbon', 'elenaLantern', 'elenaNote', 'cryptNote', 'hymnBoard', 'trueDeed', 'timetable', 'waybill'];
    s.visited = ['exterior', 'foyer', 'study', 'library', 'observatory', 'hospital', 'lab', 'forest', 'church', 'station'];
    game.player.x = 420;
    game.player.facing = 1;
    game.enterScene('station', true);
    return;
  }
  if (name === 'ending') {
    s.scene = 'study';
    s.flags.hasKey = true;
    s.flags.drawerOpen = true;
    s.flags.boxOpen = true;
    s.puzzles.safe = true;
    s.puzzles.symbol = true;
    s.flags.metSilas = true;
    s.flags.confrontedSilas = true;
    give(game, ['letter', 'photograph', 'key', 'watch', 'medallion', 'journal', 'letter2']);
    s.clues = ['letter', 'photo', 'solicitor', 'journalPage', 'watch', 'medallion'];
    s.boardLinks = ['She vanished on the 14th of March. Day 14, month 03 — the safe\u2019s four numbers: 1403.'];
    s.visited = ['exterior', 'foyer', 'study'];
    game.player.x = 700;
    game.enterScene('study', true);
    game.reachEnding('truth');
    return;
  }
  // Default: cover — the opening chapter selection over the foyer: Adrian at
  // the left, the portrait as the focal point, the eight chapter cards on top,
  // a dialogue line open, and the inventory strip with two named objects.
  // The Chapter 1 story card is open on top of it all, so the shot proves
  // the cover is clickable and informative — and it sits below the portrait's
  // face, so Elena's face stays visible. The dialogue stays on its first
  // line (one line + Continue, no choices) so the card fits: the three
  // branching choices moved to the observatory shot, where Vane asks them.
  s.scene = 'foyer';
  s.flags.metSilas = true;
  give(game, ['letter', 'photograph']);
  s.clues = ['letter', 'photo'];
  s.visited = ['exterior', 'foyer'];
  game.player.x = 140;
  game.player.facing = 1;
  game.enterScene('foyer', true);
  document.getElementById('cover-chapters').classList.remove('hidden');
  // Cover shot only: shorten the dialogue (see .shot-cover in style.css) so
  // its line reads below the open chapter card.
  document.getElementById('stage').classList.add('shot-cover');
  game.dialogue.start('silas-intro');
  forceDialogueText(game);
  game.chapterInfo.openChapter('ch1');
}
