// ECLIPSE — tiered hints. Each puzzle has three levels: a general nudge, a
// direction, and a specific help. Hints never solve the puzzle outright on level 1.
export const HINTS = {
  gate: [
    ['The house', 'The gate is open. The house is waiting — and one of its windows is lit.'],
    ['The mailbox', 'Something white is wedged in the mailbox by the gate. A letter, perhaps.'],
    ['Read it', 'Take the letter from the mailbox and read it in your inventory. It tells you where to go.'],
  ],
  foyer: [
    ['Look around', 'The foyer keeps what the family left behind. Examine the portrait, the side table, the coat stand.'],
    ['The portrait', 'The portrait hangs crooked. Something is hidden behind the frame.'],
    ['The key', 'Examine the portrait — a brass key is hidden behind it. It fits the desk drawer in the study.'],
  ],
  drawer: [
    ['Locked', 'The drawer is locked. The key is somewhere in the foyer — behind something that hangs on a wall.'],
    ['The portrait', 'Examine the portrait of Elena in the foyer. Look behind the frame.'],
    ['Use it', 'Take the Old Key, then click the drawer in the study.'],
  ],
  safe: [
    ['A date', 'The safe wants a date the family kept private — four numbers.'],
    ['Day and month', 'The journal page says: the day she vanished, and the month the sky went dark.'],
    ['14 March', 'She vanished on the 14th; the sky went dark in March. The combination is 1403.'],
  ],
  symbol: [
    ['Four symbols', 'The inner panel shows sun, moon, star, eclipse. One of them is the family\u2019s mark.'],
    ['The medallion', 'The eclipse medallion — found behind the bookshelf, with the flashlight — bears the same mark as the watch case.'],
    ['Eclipse', 'Press the eclipse symbol. The medallion must be in your inventory.'],
  ],
  bookshelf: [
    ['A gap', 'One book is missing from the shelf. The gap is dark — too dark to see into.'],
    ['Light', 'A flashlight would show what is hidden in that gap. There is one on the coat stand in the foyer.'],
    ['The medallion', 'Shine the flashlight on the bookshelf gap. The eclipse medallion is hidden there.'],
  ],
  catalogue: [
    ['The librarian', 'Mrs. Aldous has kept this library for fifteen years. She knew Elena — ask her about the archive.'],
    ['Drawer M', 'Elena Marsh — her borrower card is in the card catalogue, drawer M. It tells you which year to open.'],
    ['The card', 'Open the card catalogue and take the card from drawer M. It says: due 14 March 1914.'],
  ],
  archive: [
    ['Four boxes', 'Four tin boxes: 1911, 1912, 1913, 1914. The borrower card says the book was due in 1914.'],
    ['The hour', 'The 1914 box opens at the hour the sun died. Mrs. Aldous knows the phrase — ask her, and ask your watch.'],
    ['11:47', 'The broken watch stopped at 11:47. The combination is 1147.'],
  ],
  vane: [
    ['The astronomer', 'Professor Vane guards the telescope, and he does not trust strangers. He knew Elena — talk to him.'],
    ['Proof', 'Vane wants proof you are Elena\u2019s friend — something the town burned. The Gazette of 14 March, from the library archive.'],
    ['Show him', 'Click Professor Vane and choose "Show him the Gazette." He will trust you then.'],
  ],
  logbook: [
    ['The desk', 'Elena left a log on the astronomer\u2019s desk. It is leather-bound, and the handwriting is hers.'],
    ['The Swan', 'The log says the Swan hid its third star on the night of the eclipse. Read it in your inventory.'],
    ['Take it', 'Take the star log from the desk — it tells you which constellation the telescope must aim at.'],
  ],
  telescope: [
    ['Four constellations', 'The Swan, the Lyre, the Crown, the Dragon. Only one of them hid its third star on the night of the eclipse.'],
    ['The log', 'Elena\u2019s star log: "The Swan hid its third star." The orrery agrees — a paper swan hangs from the third arm.'],
    ['The Swan', 'Aim the telescope at the Swan. When its third star sits dead centre, the chart will show you the number.'],
  ],
  chart: [
    ['The chart', 'The star chart on the wall, beside the telescope. Look at it closely — now that the telescope is aimed true.'],
    ['A ringed star', 'The Swan\u2019s third star is ringed in Elena\u2019s hand, and four numbers are written beneath it.'],
    ['1914', 'The chart\u2019s number is 1914 — the year the sky went dark. That is the drawer\u2019s combination.'],
  ],
  drawer: [
    ['Four dials', 'The drawer in the telescope\u2019s base wants four numbers. The chart gives them — but only after the telescope is aimed.'],
    ['The year', 'The star log says: the drawer opens for the year the sky went dark. Not the year the house was built — that is Harrow\u2019s lie.'],
    ['1914', 'The combination is 1914. Harrow\u2019s 1803 will never work — the note is signed by the man who sealed the house.'],
  ],
  agnes: [
    ['The night nurse', 'Sister Agnes guards the records room, and she does not trust strangers. She knew Elena — talk to her.'],
    ['Proof', 'Agnes wants proof you are Elena\u2019s friend — something Harrow wrote with his own hand. His letter, from the observatory drawer.'],
    ['Show her', 'Click Sister Agnes and choose "Show her Harrow\u2019s letter." She will trust you then.'],
  ],
  ledger: [
    ['The nurse\u2019s desk', 'The admission ledger is on the nurse\u2019s station desk. It remembers eclipse night.'],
    ['The last entry', 'Read the ledger — the last admission before the east wing was sealed will tell you a date.'],
    ['22 March', 'The last admission was 22 March 1914. That is the filing cabinet\u2019s date: 2203.'],
  ],
  wristband: [
    ['Bed 7', 'Thomas Beck, the groundskeeper, was brought in the night of the eclipse — bed 7. The ward is dark.'],
    ['A light', 'The ward is too dark to search without a light. You carry a flashlight — shine it on bed 7.'],
    ['The star', 'Take the wristband from bed 7. It bears a star — the third symbol of the night rounds.'],
  ],
  medicine: [
    ['Four symbols', 'The medicine cabinet wants four symbols, in the order of the night rounds.'],
    ['The torn chart', 'The night rounds chart on the wall reads moon, cross, torn, key. The wristband from bed 7 is the missing symbol.'],
    ['Moon, cross, star, key', 'Press the symbols in order: moon, cross, star, key.'],
  ],
  filing: [
    ['Four dials', 'The filing cabinet wants four numbers — the day the east wing was sealed.'],
    ['The ledger', 'The admission ledger says the last admission before the sealing was 22 March 1914.'],
    ['2203', 'The combination is 2203. Harrow\u2019s 1403 will never work — the note is signed by the man who sealed the house.'],
  ],
  log: [
    ['Hart\u2019s desk', 'Dr. Hart\u2019s log is on his desk, open to the last pages. It tells you how the engine wakes.'],
    ['The order', 'The log says: first the sun, then the moon, then the dark. The vault opens for the month, then the day.'],
    ['Take it', 'Take the experiment log from the desk — read it in your inventory.'],
  ],
  engine: [
    ['Three levers', 'The Eclipse Engine has three levers: sun, moon, eclipse. It wakes only in the order the eclipse kept.'],
    ['The log', 'Hart\u2019s log: "First the sun. Then the moon. Then the dark."'],
    ['Sun, moon, eclipse', 'Pull the levers in order: sun, moon, eclipse.'],
  ],
  vault: [
    ['Four dials', 'The vault wants four numbers — and the engine must wake before its dials will turn.'],
    ['Month, then day', 'The chalkboard and the log agree: the month, then the day — never the year. March, and the day she vanished.'],
    ['0314', 'The combination is 0314 — March 14, month first. Hart\u2019s 1914 will never work.'],
  ],
  warden: [
    ['The warden', 'Rowan Hale guards the forest paths, and he does not trust strangers. He met Elena — talk to him.'],
    ['Proof', 'The warden wants proof you are Elena’s friend — something of hers. The eclipse medallion, hidden in the study.'],
    ['Show him', 'Click Rowan Hale and choose "Show him the medallion." He will trust you then.'],
  ],
  trail: [
    ['Four trees', 'Oak, ash, thorn, willow — each marked with a ribbon. The warden’s rhyme gives the order.'],
    ['The rhyme', 'The warden’s log: "Oak first, where the sun sets; ash where the stream bends; thorn where the church bell once rang." The willow’s ribbon is blue, not red.'],
    ['Oak, ash, thorn', 'Follow the trees in order: oak, ash, thorn. The willow is a trap — it leads in circles.'],
  ],
  lanterns: [
    ['Three lanterns', 'The stone lanterns in the clearing are cold and dark. The fireflies dance above them in an order.'],
    ['The fireflies', 'The warden’s log: the fireflies dance in the order the eclipse kept — first the moon, then the star, then the dark.'],
    ['Moon, star, eclipse', 'Light the lanterns in order: moon, star, eclipse.'],
  ],
  gate: [
    ['Four dials', 'The forest gate wants four numbers — the year the light first burned.'],
    ['The log', 'The warden’s log says the lighthouse was first lit in 1831, and the gate was built the same year.'],
    ['1831', 'The combination is 1831. Harrow’s 1803 will never work — the note is signed by the man who sealed the house.'],
  ],
  elena: [
    ['Elena', 'Elena Marsh is standing in the church — alive. She has hidden for fifteen years, and she does not trust strangers.'],
    ['Proof', 'She wants proof you are Adrian — something of hers. The medallion from the study, or the lantern from the clearing.'],
    ['Show her', 'Click Elena and choose "Show her the medallion" — or the lantern. She will trust you then.'],
  ],
  crypt: [
    ['Four dials', 'The crypt wants four numbers — the day the sun died and the hour it died.'],
    ['The note', 'Elena’s note on the altar: the fourteenth, and the eleventh hour. The watch stopped at 11:47 on the 14th of March.'],
    ['1411', 'The combination is 1411 — day 14, hour 11. Harrow’s 1914 will never work.'],
  ],
  bell: [
    ['Three pulls', 'The church bell wants three pulls, in the rhythm of the eclipse.'],
    ['The hymn board', 'The hymn board beside the bell: long, short, long — the rhythm of the eclipse: dark, light, dark.'],
    ['Long, short, long', 'Pull the rope in order: long, short, long.'],
  ],
  bram: [
    ['The station master', 'Elias Bram has kept this station for thirty years — and one secret for fifteen. He does not open the office for strangers.'],
    ['Proof', 'He wants proof you are Elena’s friend — something only the house would have kept. The true deed from the crypt.'],
    ['Show him', 'Click Bram and choose "Show him the true deed" — or use the deed on him. He will trust you then.'],
  ],
  timetable: [
    ['Four dials', 'The office door wants four numbers — the hour the last train left, on eclipse night.'],
    ['The board', 'The departures board says it — and the station clock stopped at the same hour, so the town would never forget it.'],
    ['2340', 'The combination is 2340 — 23:40, the last train. Harrow’s 1147, pinned beneath the board, is his fifth lie.'],
  ],
  signal: [
    ['Three levers', 'The signal box wants three levers, in the order the signals ran the night the last train left.'],
    ['The log', 'The station master’s log, on the wall beside the box: green first, then amber, then red — the order the train left by.'],
    ['Green, amber, red', 'Work the levers in order: green, amber, red.'],
  ],
};

export class HintSystem {
  constructor(game) {
    this.game = game;
    this.levels = {};
  }

  currentPuzzle() {
    const f = this.game.state.flags;
    const s = this.game.state;
    if (s.scene === 'exterior' && !f.hasLetter) return 'gate';
    if (s.scene === 'foyer' && !f.hasKey) return 'foyer';
    if (s.scene === 'study' && !f.drawerOpen) return 'drawer';
    if (s.scene === 'study' && !s.puzzles.safe) return 'safe';
    if (s.scene === 'study' && s.puzzles.safe && !s.puzzles.symbol) return 'symbol';
    if (s.scene === 'study' && !f.hasMedallion) return 'bookshelf';
    if (s.scene === 'library' && !f.ch2Card) return 'catalogue';
    if (s.scene === 'library' && !s.puzzles.archive) return 'archive';
    if (s.scene === 'observatory' && !f.vaneTrusts) return 'vane';
    if (s.scene === 'observatory' && !this.game.hasItem('starlog')) return 'logbook';
    if (s.scene === 'observatory' && !s.puzzles.telescope) return 'telescope';
    if (s.scene === 'observatory' && !f.chartRead) return 'chart';
    if (s.scene === 'observatory' && !s.puzzles.drawer) return 'drawer';
    if (s.scene === 'hospital' && !f.agnesTrusts) return 'agnes';
    if (s.scene === 'hospital' && !f.ledgerRead) return 'ledger';
    if (s.scene === 'hospital' && !this.game.hasItem('wristband')) return 'wristband';
    if (s.scene === 'hospital' && !s.puzzles.medicine) return 'medicine';
    if (s.scene === 'hospital' && !s.puzzles.filing) return 'filing';
    if (s.scene === 'lab' && !this.game.hasItem('experimentLog')) return 'log';
    if (s.scene === 'lab' && !s.puzzles.engine) return 'engine';
    if (s.scene === 'lab' && !s.puzzles.vault) return 'vault';
    if (s.scene === 'forest' && !f.wardenTrusts) return 'warden';
    if (s.scene === 'forest' && !s.puzzles.trail) return 'trail';
    if (s.scene === 'forest' && !s.puzzles.lanterns) return 'lanterns';
    if (s.scene === 'forest' && !s.puzzles.gate) return 'gate';
    if (s.scene === 'church' && !f.elenaTrusts) return 'elena';
    if (s.scene === 'church' && !s.puzzles.crypt) return 'crypt';
    if (s.scene === 'church' && !s.puzzles.bell) return 'bell';
    if (s.scene === 'station' && !f.bramTrusts) return 'bram';
    if (s.scene === 'station' && !s.puzzles.timetable) return 'timetable';
    if (s.scene === 'station' && !s.puzzles.signal) return 'signal';
    return null;
  }

  show() {
    const key = this.currentPuzzle();
    const toast = document.getElementById('hint-toast');
    if (!key) {
      toast.innerHTML = '<b>HINT</b>Nothing left to solve here. The threads are already in your hands — talk to the people you have met, or read your journal.';
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 5000);
      return;
    }
    const level = Math.min(this.levels[key] || 0, 2);
    this.levels[key] = level + 1;
    const [title, text] = HINTS[key][level];
    toast.innerHTML = `<b>HINT ${level + 1} OF 3 — ${title.toUpperCase()}</b>${text}`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 7000);
  }
}
