// ECLIPSE: The Lost Mystery — story data, chapter registry, scenes, items, dialogue.
// Every string the player reads is written here, in English. Flags drive the story:
// an NPC who remembers is a flag the dialogue reads back.

export const CHAPTERS = [
  {
    id: 'ch1',
    num: 1,
    title: 'THE LETTER',
    desc: 'A letter from a woman dead fifteen years leads Adrian Vale to the Marsh house in Blackwood.',
    synopsis: 'A letter from Elena Marsh — dead fifteen years — gives Adrian Vale coordinates to an old house in Blackwood. The town looks abandoned, but someone has kept the candles lit. Find the key, open the safe, and decide what the truth is worth.',
    location: 'The Marsh House',
    npc: 'Silas Crowe',
    puzzles: ['safe', 'symbol'],
    endings: 2,
    unlocked: true,
    scenes: ['exterior', 'foyer', 'study'],
  },
  {
    id: 'ch2',
    num: 2,
    title: 'THE OLD LIBRARY',
    desc: 'Elena once worked among the stacks. The newspaper archive of fifteen years ago keeps what the town tried to forget.',
    synopsis: 'Elena once worked among these stacks, and the library keeps what the town tried to forget. A borrower card, an archive box, and a newspaper the town pulped — read them, and the sealing of the Marsh house starts to look like a crime, not a tragedy.',
    location: 'Blackwood Old Library',
    npc: 'Mrs. Hester Aldous',
    puzzles: ['archive'],
    endings: 1,
    unlocked: false,
    scenes: ['library'],
    requires: 'ch1',
  },
  {
    id: 'ch3',
    num: 3,
    title: 'THE OBSERVATORY',
    desc: 'On the hill above Blackwood, under the returning eclipse, the astronomer keeps a telescope trained on the Swan — and a drawer that opens only for the year the sky went dark.',
    synopsis: 'On the hill above Blackwood, under the returning eclipse, Professor Vane keeps a telescope aimed where Elena left it. Win his trust, read the sky the way she did, and the drawer in the telescope’s base will answer you — with a letter in Harrow’s own hand.',
    location: 'Blackwood Observatory Hill',
    npc: 'Professor Elias Vane',
    puzzles: ['telescope', 'drawer'],
    endings: 1,
    unlocked: false,
    scenes: ['observatory'],
    requires: 'ch2',
  },
  {
    id: 'ch4',
    num: 4,
    title: 'THE FORGOTTEN HOSPITAL',
    desc: 'Behind the hospital’s sealed east wing, the night nurse keeps a ward that was never meant to be found — and a ledger that says what the town paid to forget.',
    synopsis: 'Behind the hospital’s sealed east wing, Sister Agnes keeps a ward that was never meant to be found. A medicine cabinet, a filing cabinet, and a ledger that says what the town paid to forget — earn her trust, and read what the hospital kept.',
    location: 'Blackwood Forgotten Hospital',
    npc: 'Sister Agnes',
    puzzles: ['medicine', 'filing'],
    endings: 1,
    unlocked: false,
    scenes: ['hospital'],
    requires: 'ch3',
  },
  {
    id: 'ch5',
    num: 5,
    title: 'THE UNDERGROUND LABORATORY',
    desc: 'Below the hospital, behind a steel door, Dr. Hart’s laboratory still breathes — and Councillor Harrow is waiting there, with the last of the truth.',
    synopsis: 'Below the hospital, behind a steel door, Dr. Hart’s laboratory still breathes — and Councillor Harrow is waiting there with the last of the truth. Wake the engine, open the vault, and choose: print the truth, or let it go quietly.',
    location: 'Beneath the Forgotten Hospital',
    npc: 'Councillor Harrow',
    puzzles: ['engine', 'vault'],
    endings: 2,
    unlocked: false,
    scenes: ['lab'],
    requires: 'ch4',
  },
  {
    id: 'ch6',
    num: 6,
    title: 'THE DARK FOREST',
    desc: 'The lighthouse road runs through the Dark Forest — and the forest keeps its own secrets. A warden, a trail of red ribbons, and a gate that remembers the year the light first burned.',
    synopsis: 'The lighthouse road runs through the Dark Forest, and the forest keeps its own secrets. Follow Elena’s red ribbons in the order of the warden’s rhyme, light the stone lanterns the fireflies dance around, and open the gate that remembers the year the light first burned.',
    location: 'Blackwood Dark Forest',
    npc: 'Rowan Hale',
    puzzles: ['trail', 'lanterns', 'gate'],
    endings: 1,
    unlocked: false,
    scenes: ['forest'],
    requires: 'ch5',
  },
  {
    id: 'ch7',
    num: 7,
    title: 'THE ABANDONED CHURCH',
    desc: 'At the end of the forest road, in a church the town forgot, Adrian finds Elena at last — and the final choice is his.',
    synopsis: 'At the end of the forest road, in a church the town forgot, Adrian finds Elena at last. Open the crypt for the true deed, ring the bell in the rhythm of the eclipse, and decide what home means — reunion, or letting go.',
    location: 'Blackwood Abandoned Church',
    npc: 'Elena Marsh',
    puzzles: ['crypt', 'bell'],
    endings: 2,
    unlocked: false,
    scenes: ['church'],
    requires: 'ch6',
  },
  {
    id: 'ch8',
    num: 8,
    title: 'THE RAILWAY STATION',
    desc: 'Beyond the forest, the morning train waits at Blackwood station — and the station master has kept one last secret since the night of the eclipse.',
    synopsis: 'Beyond the forest, the morning train waits at Blackwood station. The station master saw Harrow’s men load a sealed crate onto the last train of eclipse night — and he kept the waybill. Open the office, work the signals, and decide: does the truth ride out of Blackwood, or stay in the town that buried it?',
    location: 'Blackwood Railway Station',
    npc: 'Elias Bram',
    puzzles: ['timetable', 'signal'],
    endings: 2,
    unlocked: false,
    scenes: ['station'],
    requires: 'ch7',
  },
];

export const SAFE_CODE = '1403'; // 14 March — the day she vanished, the month the sky went dark.
export const INNER_SYMBOL = 'eclipse';
export const ARCHIVE_CODE = '1147'; // 11:47 — the hour the sun died, when the broken watch stopped.
export const OBSERVATORY_CODE = '1914'; // The year the sky went dark — the eclipse year, from the star chart.
export const FALSE_CODE = '1803'; // Harrow's lie: the year the Marsh house was built.
export const HOSPITAL_CODE = '2203'; // 22 March 1914 — the last admission before the east wing was sealed.
export const FALSE_CODE_HOSPITAL = '1403'; // Harrow's second lie: the Marsh date, planted in the hospital.
export const VAULT_CODE = '0314'; // Month, then day — the opposite of the family safe: 03, 14.
export const FALSE_CODE_VAULT = '1914'; // Hart's misdirection: the year the sky went dark is not the vault's answer.
export const FOREST_GATE_CODE = '1831'; // The year the lighthouse was first lit — from the warden's log.
export const FALSE_CODE_GATE = '1803'; // Harrow's third lie: the year the house was built, pinned to the gate.
export const CRYPT_CODE = '1411'; // The day the sun died (14) and the hour it died (11) — from Elena's note on the altar.
export const FALSE_CODE_CRYPT = '1914'; // Harrow's fourth lie: the year the sky went dark, pinned to the crypt.
export const TIMETABLE_CODE = '2340'; // 23:40 — the last train of eclipse night, from the departures board and Elena's discharge time.
export const FALSE_CODE_TIMETABLE = '1147'; // Harrow's fifth lie: the hour the sun died, pinned to the board.

export const ITEMS = {
  letter: {
    name: 'Secret Letter',
    desc: 'A letter in a hand I know too well. "Adrian — if you are reading this, then the town lied to you, as it lied to everyone. Come to the house on Marsh Hill. The coordinates are inside. — E." Elena Marsh has been dead for fifteen years.',
    icon: 'letter',
  },
  photograph: {
    name: 'Old Photograph',
    desc: 'Elena on the steps of this very house, summer 1914. On the back, in her hand: "March 1914 — the last spring before the dark." She is smiling. She looks straight at the camera, as if she knew someone would need this.',
    icon: 'photo',
  },
  key: {
    name: 'Old Key',
    desc: 'A small brass key, cold from behind the portrait frame. It fits a desk drawer, by the look of it.',
    icon: 'key',
  },
  watch: {
    name: 'Broken Watch',
    desc: 'A gentleman\u2019s pocket watch, its glass cracked. The hands stopped at 11:47 — the hour the eclipse swallowed the sun. The case is engraved with a tiny eclipse: a dark disc ringed in gold.',
    icon: 'watch',
  },
  knife: {
    name: 'Rusty Knife',
    desc: 'A kitchen knife, its edge gone grey with rust. Not a weapon — a tool. It will pry a nailed lid, or cut a cord, or scrape paint from a nameplate.',
    icon: 'knife',
  },
  flashlight: {
    name: 'Flashlight',
    desc: 'A heavy brass torch. The lens is dusty but the beam is strong. Some corners of this house are darker than the night outside.',
    icon: 'flashlight',
  },
  medallion: {
    name: 'Eclipse Medallion',
    desc: 'A bronze medallion, dark as a new moon, ringed in gold. The same eclipse as the portrait, the same as the watch case. It feels like a key that was never meant for a door.',
    icon: 'medallion',
  },
  journal: {
    name: 'Elena\u2019s Journal',
    desc: 'Her handwriting, page after page, up to the night of the eclipse. The last entry: "They will say I died. Let them. The truth is in the library now — and in whoever is brave enough to read it."',
    icon: 'journal',
  },
  letter2: {
    name: 'Second Letter',
    desc: '"If you found this, you believed me when no one else would. I am alive, Adrian. I have been alive for fifteen years, hiding in plain sight. Come to the old library. Ask for the archive of March 1914. — E."',
    icon: 'letter',
  },
  card: {
    name: 'Borrower Card',
    desc: 'A yellowed card from the catalogue, drawer M. "MARSH, Elena — The Eclipse Almanac (1898) — due 14 March 1914." She never returned it. The book is still listed as out.',
    icon: 'journal',
  },
  gazette1914: {
    name: 'Gazette, 14 March 1914',
    desc: 'The morning edition — the one the town pulped. Its front page names Councillor Harrow: he signed the order sealing the Marsh house before Elena was even reported missing.',
    icon: 'letter',
  },
  badge: {
    name: 'Library Badge',
    desc: 'A small brass badge, green with age: "E. MARSH — ASSISTANT LIBRARIAN, BLACKWOOD OLD LIBRARY." She worked here. She hid the evidence where only a librarian would look.',
    icon: 'medallion',
  },
  letter3: {
    name: 'Hidden Letter',
    desc: '"The observatory on the hill, Adrian — where the sky is closest. The eclipse returns in seven days. Come then, and bring the Gazette. — E." Folded inside the newspaper, in the same hand as the first letter.',
    icon: 'letter',
  },
  starlog: {
    name: 'Elena\u2019s Star Log',
    desc: 'A leather-bound log, kept in Elena\u2019s hand. Its last entries chart the eclipse of 14 March 1914 — and one line, underlined twice: "The Swan hid its third star. The drawer opens for the year the sky went dark."',
    icon: 'journal',
  },
  harrowLetter: {
    name: 'Harrow\u2019s Letter',
    desc: 'A letter from Councillor Harrow to the town council, in his own hand: "Declare her dead. The Marsh house and the hill are worth more than one girl\u2019s life, and the eclipse gives us the excuse. Seal it before anyone asks." Dated 14 March 1914.',
    icon: 'letter',
  },
  finalLetter: {
    name: 'Elena\u2019s Last Letter',
    desc: '"Adrian — if you are reading this, you have followed the sky to the truth. Harrow took my name; the town took my house. But the stars keep better records than men. I am alive, and I am waiting where the eclipse ends. — E."',
    icon: 'letter',
  },
  wristband: {
    name: 'Patient\u2019s Wristband',
    desc: 'A cloth wristband from bed 7, stiff with age: "BECK, T. — 14 MARCH 1914." Stamped on it, in faded ink, a single symbol — a star. The night chart is missing one symbol, and this is it.',
    icon: 'wristband',
  },
  hospitalLedger: {
    name: 'Hospital Ledger',
    desc: 'A leather ledger of payments, kept in Harrow\u2019s own hand: "14 March 1914 — to the Forgotten Hospital, for the care and the silence of one patient, and for the sealing of the east wing. Paid in full."',
    icon: 'journal',
  },
  medicalFile: {
    name: 'Elena\u2019s Medical File',
    desc: '"MARSH, Elena — admitted 14 March 1914, eclipse shock. Discharged the same night to the care of Dr. Anselm Hart, below. The east wing stairs are behind the filing cabinet." She was never dead. She was moved — down.',
    icon: 'journal',
  },
  labKey: {
    name: 'Hart\u2019s Steel Key',
    desc: 'A heavy steel key, stamped with a small eclipse: "HART — BELOW." It fits the steel door at the bottom of the east wing stairs.',
    icon: 'key',
  },
  experimentLog: {
    name: 'Hart\u2019s Experiment Log',
    desc: 'Dr. Hart\u2019s log, in a careful hand: "First the sun. Then the moon. Then the dark. The engine wakes only in that order — the order the eclipse itself kept. The vault opens for the month, then the day — never the year."',
    icon: 'journal',
  },
  deed: {
    name: 'The Forged Deed',
    desc: 'A deed to the Marsh house and the hill, signed in Elena Marsh\u2019s name — but the signature is a copy, and the date is 15 March 1914, the day after she "died." Forged, while she was still alive.',
    icon: 'letter',
  },
  confession: {
    name: 'Hart\u2019s Confession',
    desc: '"I built the engine to catch the eclipse, and Harrow used it to catch a girl. She found the forged deed in my desk and I let him take her name. I write this so that someone, someday, reads it aloud. — Dr. Anselm Hart, 1915."',
    icon: 'letter',
  },
  elenaFinal: {
    name: 'Elena\u2019s Final Letter',
    desc: '"Adrian — if you have come this far, you have already found me. I am not in the hospital, and I am not in the laboratory. I am waiting where the eclipse ends — at the old lighthouse, where the sun comes back. Come and take me home. — E."',
    icon: 'letter',
  },
  ribbon: {
    name: 'Elena’s Red Ribbon',
    desc: 'A red ribbon, tied to an oak branch in the forest — Elena’s mark. She left them along the path, one for each tree she passed, so that someone who knew her would know the way.',
    icon: 'ribbon',
  },
  elenaLantern: {
    name: 'Elena’s Lantern',
    desc: 'A small brass lantern, still warm, left burning in the clearing. Inside it, folded small, a note in Elena’s hand. She meant for someone to find this.',
    icon: 'lantern',
  },
  trueDeed: {
    name: 'The True Deed',
    desc: 'The original deed to the Marsh house and the hill, signed by Elena’s father in 1909 — never Harrow’s, never the council’s. The forged deed in the vault was a copy of this. This is the proof that the house was never his to sell.',
    icon: 'deed',
  },
  waybill: {
    name: 'Harrow’s Waybill',
    desc: 'A railway waybill, stamped and signed: "One crate, sealed, consigned to Councillor Harrow — contents: the Marsh papers, to be burned in the city. Last train, eclipse night, 23:40." The station master kept it for fifteen years.',
    icon: 'waybill',
  },
  ticket: {
    name: 'A Single Ticket',
    desc: 'One way, Blackwood to the city. The morning train, platform 1. Valid for one passenger — and one truth.',
    icon: 'ticket',
  },
};

export const DOCUMENTS = {
  solicitorLetter: {
    title: 'Letter from the solicitor',
    text: '“Mr. Vale — In the matter of the Marsh estate: the house on Marsh Hill was sealed by order of the town council on 15 March 1914, the day after the eclipse. The family safe was never opened; its combination is a date the family kept private. Miss Marsh\u2019s journal is believed to be inside. — H. Aldous, Solicitor.”',
  },
  journalPage: {
    title: 'A page from the desk journal',
    text: '“Four numbers guard the truth: the day she vanished, and the month the sky went dark. The town remembers the eclipse; it has forgotten her. I have written the rest where no fire can reach it.”',
  },
  newspaper: {
    title: 'Blackwood Gazette, 15 March 1914',
    text: '“ECLIPSE BRINGS DARKNESS AT NOON. At 11:47 yesterday the sun went black over Blackwood. In the confusion Miss Elena Marsh, 24, was reported missing from the Marsh house. The council urges calm. A search continues.”',
  },
  gazette1914: {
    title: 'Blackwood Gazette, 14 March 1914 — the pulped edition',
    text: '“COUNCIL SEALS MARSH HOUSE. By order of Councillor Harrow, the house on Marsh Hill is to be sealed at first light tomorrow, 15 March. The family is advised that Miss Elena Marsh is to be declared deceased, her estate settled, and no enquiries entertained. The order is signed today — before any report of her disappearance exists.”',
  },
  hiddenLetter: {
    title: 'A letter folded inside the Gazette',
    text: '“The observatory on the hill, Adrian — where the sky is closest. The eclipse returns in seven days, and Harrow will be watching the sky, not the road. Come then, and bring the Gazette. They burned every other copy. This one is the proof. — E.”',
  },
  starLog: {
    title: 'Elena\u2019s star log — the last pages',
    text: '“11 March 1914. The Swan rides high tonight; its third star burns steady. 13 March. The air tastes of iron. Tomorrow the sun dies at 11:47. 14 March, after the dark. The Swan hid its third star. I set the drawer to the year the sky went dark, so only someone who watched the sky could open it. The house was built in 1803 — let Harrow chase his own numbers.”',
  },
  harrowNote: {
    title: 'A faded note, pinned to the telescope',
    text: '“The drawer opens with the year the house was built — 1803. Do not waste your time on the stars. — H.” The ink is fresh for a note that claims to be old. Harrow has been here. Recently.',
  },
  harrowConfession: {
    title: 'Harrow\u2019s letter to the council',
    text: '“Declare her dead. The Marsh house and the hill are worth more than one girl\u2019s life, and the eclipse gives us the excuse. Seal it before anyone asks — before the girl can speak. The observatory will be built on her land, and the town will call it progress. — Councillor Harrow, 14 March 1914.”',
  },
  ledgerPage: {
    title: 'The admission ledger — eclipse night',
    text: '“Admissions, 14 March 1914. BECK, Thomas — groundskeeper, bed 7, brought in at the height of the eclipse. MARSH, Elena — bed 9, eclipse shock, discharged the same night to the care of Dr. Anselm Hart. Last admission before the east wing was sealed: 22 March 1914.” One entry is torn out — the page for bed 7 stops mid-line.',
  },
  wardChart: {
    title: 'The night rounds chart',
    text: '“Night rounds, east wing: MOON — CROSS — [torn away] — KEY. Check each in turn, and the cabinet answers.” The third symbol is gone, torn out with the paper. Whatever it was, it is not on this chart any more.',
  },
  harrowNote2: {
    title: 'A note in Harrow\u2019s hand, pinned to the filing cabinet',
    text: '“The cabinet opens with the family\u2019s date — 1403. Do not waste your time on ledgers. — H.” The ink is fresh. Harrow has been in this hospital too. Recently.',
  },
  hartFile: {
    title: 'Elena\u2019s medical file',
    text: '“MARSH, Elena, 24. Admitted 14 March 1914 — eclipse shock, no injury. Discharged the same night, 23:40, to the care of Dr. Anselm Hart. Destination: below. Signed: Sister Agnes Wren, night nurse. Note in the margin, in another hand: ‘The east wing stairs are behind the filing cabinet. — H.’”',
  },
  hartLog: {
    title: 'Dr. Hart\u2019s experiment log — the last pages',
    text: '“The engine wakes only in the order the eclipse itself kept: first the sun, then the moon, then the dark. The vault opens for the month, then the day — never the year. I set it so, because the town remembers dates and forgets people, and I wanted the one who opens it to be someone who remembers both.”',
  },
  forgedDeed: {
    title: 'The forged deed',
    text: '“Deed of transfer: the Marsh house and the hill, from Elena Marsh to the Blackwood Council, signed 15 March 1914 — the day after she was declared dead. The signature is Elena\u2019s, copied stroke for stroke from her library card. The witness is Councillor Harrow.”',
  },
  hartConfession: {
    title: 'Dr. Hart\u2019s confession',
    text: '“I built the engine to catch the eclipse, and Harrow used it to catch a girl. She found the forged deed in my desk and threatened to read it aloud — so he had her declared dead, and I said nothing. I write this so that someone, someday, reads it aloud. Forgive me, Elena. — Dr. Anselm Hart, 1915.”',
  },
  elenaFinalLetter: {
    title: 'Elena\u2019s final letter',
    text: '“Adrian — if you have come this far, you have already found me. I am not in the hospital, and I am not in the laboratory. I am waiting where the eclipse ends — at the old lighthouse, where the sun comes back. Come and take me home. — E.”',
  },
  wardenLog: {
    title: 'The warden’s log — the last pages',
    text: '“The forest keeps its own order. The trail: oak first, where the sun sets; ash where the stream bends; thorn where the church bell once rang. The willow wears a blue ribbon — that one is not hers, and it leads in circles. The fireflies dance in the order the eclipse kept: first the moon, then the star, then the dark. The gate remembers the year the light first burned — the lighthouse was first lit in 1831, and the gate was built the same year. Harrow’s men pinned a lie to the gate: the year the house was built, 1803. Do not listen to them. She passed through three nights ago, red ribbon on her sleeve, heading for the old church in the clearing.”',
  },
  elenaForestNote: {
    title: 'A note from Elena, left in the clearing',
    text: '“Adrian — if you have come this far, you have already found me. The gate remembers the year the light first burned. The church is where the eclipse ends — the east window catches the first sun. Come and take me home. — E.”',
  },
  harrowNote3: {
    title: 'A note in Harrow’s hand, pinned to the forest gate',
    text: '“The gate opens for the year the house was built — 1803. Do not waste your time on the forest. — H.” The ink is fresh. Harrow has been in this forest too. Recently.',
  },
  cryptNote: {
    title: 'A note from Elena, left on the altar',
    text: '“The crypt opens for the day the sun died and the hour it died: the fourteenth, and the eleventh hour. The true deed is below — my father’s own hand, never Harrow’s. Harrow pinned his own number to the door — the year, 1914. The year is never the answer here. — E.”',
  },
  hymnBoard: {
    title: 'The hymn board',
    text: '“The bell answers in threes: long, short, long — the rhythm of the eclipse: dark, light, dark. Ring it true, and the tower light will burn again, and the lantern will come down from the tower. — E.”',
  },
  harrowNote4: {
    title: 'A note in Harrow’s hand, pinned to the crypt',
    text: '“The crypt opens for the year — 1914. Do not waste your time on the dead. — H.” The ink is fresh. Harrow has been everywhere — and he has lied everywhere.',
  },
  trueDeedDoc: {
    title: 'The true deed',
    text: '“Deed of transfer: the Marsh house and the hill, from Thomas Marsh to his daughter Elena Marsh, signed 1909, witnessed by the Blackwood council of that year. This deed was never sold, never transferred, and never signed away. The deed in the vault is a copy, forged in 1914.”',
  },
  timetableDoc: {
    title: 'The departures board',
    text: '“BLACKWOOD — DEPARTURES. Morning train to the city, 07:10, platform 1. Last train, eclipse night, 23:40 — one crate, sealed, consigned to Councillor Harrow. The night the sun died, the last thing to leave Blackwood was Harrow’s crate.” A note is pinned beneath it, in Harrow’s hand: "The office opens at the hour the sun died — 1147."',
  },
  waybillDoc: {
    title: 'Harrow’s waybill',
    text: '“One crate, sealed, consigned to Councillor Harrow — contents: the Marsh papers, to be burned in the city. Loaded onto the last train of eclipse night, 23:40, by Harrow’s own men. Received: E. Bram, station master.” In the margin, in the station master’s hand: "I kept this. Someone would come for it. Fifteen years."',
  },
};

// Scenes. Hotspots are canvas rectangles in 1280x720 space.
// verb: look | take | use | talk | exit | puzzle
// Each hotspot carries look text, and optional take/use/puzzle behaviour by id.
export const SCENES = {
  exterior: {
    name: 'BLACKWOOD — MARSH HILL',
    floorY: 600,
    walkMin: 90,
    walkMax: 1190,
    spawnX: 180,
    ambient: 'rain',
    surface: 'gravel',
    hotspots: [
      { id: 'mailbox', x: 96, y: 470, w: 90, h: 130, label: 'Mailbox', verb: 'take',
        look: 'A rusted mailbox, its door hanging open. Something white is wedged inside.',
        takeText: 'Inside, protected from fifteen years of rain by a waxed envelope: a letter. My name, in Elena\u2019s hand.',
        gives: 'letter', once: true },
      { id: 'gate', x: 560, y: 380, w: 170, h: 220, label: 'Iron Gate', verb: 'use',
        look: 'The gate hangs crooked on one hinge. Beyond it, the house waits in the rain, every window dark except one.',
        useText: 'The gate swings open with a slow, rusted groan.' },
      { id: 'house', x: 700, y: 180, w: 420, h: 420, label: 'The Marsh House', verb: 'exit',
        look: 'Three storeys of dark stone and shuttered windows. One lamp burns in the front hall — someone is inside. Or was, very recently.',
        exitTo: 'foyer' },
      { id: 'garden', x: 900, y: 520, w: 300, h: 90, label: 'Overgrown Garden', verb: 'look',
        look: 'Roses gone wild, choking the path. Someone tended this garden once — and then, one March day, simply stopped.' },
      { id: 'window', x: 820, y: 250, w: 90, h: 120, label: 'Lit Window', verb: 'look',
        look: 'A single lamp burns behind the glass. A shadow moves past it — too tall, too slow — and is gone.' },
    ],
  },
  foyer: {
    name: 'THE MARSH HOUSE — FOYER',
    floorY: 600,
    walkMin: 120,
    walkMax: 1160,
    spawnX: 200,
    ambient: 'house',
    surface: 'wood',
    hotspots: [
      { id: 'portrait', x: 520, y: 130, w: 240, h: 300, label: 'Portrait of Elena', verb: 'look',
        look: 'Elena Marsh, painted the summer before she vanished. The painter caught her exactly: clever, stubborn, unafraid. The frame hangs a little crooked — as if someone moved it recently.',
        examine: 'portrait' },
      { id: 'photograph', x: 150, y: 470, w: 90, h: 80, label: 'Old Photograph', verb: 'take',
        look: 'A photograph in a silver frame, face down on the side table — as if someone could not bear to look at it.',
        takeText: 'Elena on the steps of this house, summer 1914. On the back: "March 1914 — the last spring before the dark."',
        gives: 'photograph', once: true },
      { id: 'flashlight', x: 980, y: 480, w: 80, h: 90, label: 'Coat Stand', verb: 'take',
        look: 'A coat stand, still holding a man\u2019s overcoat and a heavy brass torch. The coat is dry. Someone came in from the rain not long ago.',
        takeText: 'The torch is heavy and well kept. Whoever owns it comes here often.',
        gives: 'flashlight', once: true },
      { id: 'knife', x: 1080, y: 500, w: 70, h: 60, label: 'Kitchen Knife', verb: 'take',
        look: 'A kitchen knife left on the sideboard, its edge grey with rust. Someone used it as a tool, not a weapon.',
        takeText: 'It will pry a nailed lid, if it comes to that.',
        gives: 'knife', once: true },
      { id: 'staircase', x: 60, y: 180, w: 180, h: 420, label: 'Grand Staircase', verb: 'look',
        look: 'The stairs climb into darkness. The upper floors are boarded up — the council\u2019s doing, by the look of the fresh nails.' },
      { id: 'chandelier', x: 560, y: 40, w: 180, h: 110, label: 'Chandelier', verb: 'look',
        look: 'Candles burn in the chandelier, though the wax is barely melted. Someone lit them tonight. Someone is expecting a visitor.' },
      { id: 'studydoor', x: 1120, y: 300, w: 110, h: 300, label: 'Study Door', verb: 'exit',
        look: 'A heavy oak door, ajar. Warm lamplight spills through the gap, and the smell of old paper and pipe smoke.',
        exitTo: 'study' },
      { id: 'frontdoor', x: 280, y: 330, w: 110, h: 270, label: 'Front Door', verb: 'exit',
        look: 'The front door, rain hammering on the other side. Blackwood is out there, empty and waiting.',
        exitTo: 'exterior' },
      { id: 'silas', x: 850, y: 330, w: 90, h: 270, label: 'Silas Crowe', verb: 'talk',
        look: 'An old man in a caretaker\u2019s coat, standing too still in the half-light. He has been watching me since I came in.',
        talk: 'silas-intro', npc: true },
    ],
  },
  study: {
    name: 'THE MARSH HOUSE — STUDY',
    floorY: 600,
    walkMin: 120,
    walkMax: 1160,
    spawnX: 180,
    ambient: 'house',
    surface: 'wood',
    hotspots: [
      { id: 'desk', x: 380, y: 400, w: 300, h: 200, label: 'Writing Desk', verb: 'look',
        look: 'A mahogany desk, its surface kept clear except for an inkwell, a blotter, and one locked drawer. Whoever worked here valued order.' },
      { id: 'drawer', x: 470, y: 500, w: 120, h: 70, label: 'Locked Drawer', verb: 'use',
        look: 'The drawer is locked. The keyhole is small and brass — a key I have not found yet.',
        useText: 'Locked. I need the key.' },
      { id: 'safe', x: 950, y: 300, w: 170, h: 240, label: 'Wall Safe', verb: 'puzzle',
        look: 'A wall safe, set into the panelling behind the desk. Four brass dials. No maker\u2019s mark — only a small eclipse engraved above them.',
        puzzle: 'safe' },
      { id: 'bookshelf', x: 90, y: 180, w: 220, h: 420, label: 'Bookshelf', verb: 'look',
        look: 'Shelves of law books and atlases, all in order — except for one gap, dark as a missing tooth, where a book was taken recently.',
        examine: 'bookshelf' },
      { id: 'fireplace', x: 700, y: 380, w: 180, h: 220, label: 'Fireplace', verb: 'look',
        look: 'Cold ash, and the smell of a fire put out in a hurry. In the ash: the curled corner of a burned letter. Someone destroyed evidence here.' },
      { id: 'nailedbox', x: 330, y: 540, w: 110, h: 70, label: 'Nailed Box', verb: 'use',
        look: 'A small wooden box, its lid nailed shut. The nails are old, but the wood around them is freshly scarred.',
        useText: 'Nailed shut. I need something to pry it with.' },
      { id: 'foyerdoor', x: 1140, y: 300, w: 110, h: 300, label: 'Foyer Door', verb: 'exit',
        look: 'Back to the foyer. The chandelier light flickers through the gap.',
        exitTo: 'foyer' },
    ],
  },
  library: {
    name: 'BLACKWOOD — OLD LIBRARY',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'library',
    surface: 'wood',
    hotspots: [
      { id: 'catalogue', x: 90, y: 380, w: 170, h: 220, label: 'Card Catalogue', verb: 'use',
        look: 'A tall oak cabinet of small drawers, each labelled with a letter. The brass handles are worn smooth by a century of readers.',
        useText: 'The drawers are stiff. One of them — M — has a card that sticks out a little further than the rest.' },
      { id: 'archive', x: 480, y: 360, w: 200, h: 240, label: 'Newspaper Archive', verb: 'puzzle',
        look: 'Four tin boxes on a low shelf, labelled by year: 1911, 1912, 1913, 1914. The 1914 box has a four-dial lock, and a film of dust no one has disturbed in years.',
        puzzle: 'archive' },
      { id: 'desk', x: 760, y: 420, w: 220, h: 180, label: 'Reading Desk', verb: 'look',
        look: 'A long oak desk, green glass lamp burning low. Someone left a pencil, a pair of spectacles, and a book open face-down — as if they meant to come back in a moment, fifteen years ago.' },
      { id: 'shelves', x: 1000, y: 180, w: 200, h: 420, label: 'The Stacks', verb: 'look',
        look: 'Floor-to-ceiling shelves, every spine in its place. Law, history, almanacs — the memory of Blackwood, kept in order by hands that are gone now.' },
      { id: 'windows', x: 560, y: 140, w: 130, h: 160, label: 'Tall Windows', verb: 'look',
        look: 'Rain on tall glass, and beyond it the dark bulk of the hill — and the observatory, its dome pale against the clouds.' },
      { id: 'aldous', x: 300, y: 330, w: 90, h: 270, label: 'Mrs. Aldous', verb: 'talk',
        look: 'An old woman in a grey shawl, spectacles on a chain, stamping returns that no one brings back any more. She has been watching the door since I came in.',
        talk: 'aldous-intro', npc: true },
    ],
  },
  observatory: {
    name: 'BLACKWOOD — THE OBSERVATORY',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'house',
    surface: 'stone',
    hotspots: [
      { id: 'telescope', x: 520, y: 180, w: 240, h: 340, label: 'The Great Telescope', verb: 'puzzle',
        look: 'A great brass telescope on an iron mount, aimed at the slit in the dome. It has not moved in years — but its gears are oiled, and someone has been keeping it ready.',
        puzzle: 'telescope' },
      { id: 'chart', x: 980, y: 150, w: 180, h: 240, label: 'Star Chart', verb: 'look',
        look: 'A chart of the northern sky, pinned to the wall. The Swan is inked in careful lines — and its third star is ringed, in a hand I know, with four numbers beneath it.',
        examine: 'chart' },
      { id: 'logbook', x: 340, y: 430, w: 110, h: 70, label: 'Star Log', verb: 'take',
        look: 'A leather-bound log on the astronomer\u2019s desk, open to the last pages. The handwriting is Elena\u2019s — I would know it anywhere now.',
        takeText: 'Elena\u2019s star log. The last entries chart the eclipse — and the Swan, hiding its third star.',
        gives: 'starlog', once: true },
      { id: 'drawer3', x: 640, y: 500, w: 120, h: 70, label: 'Observatory Drawer', verb: 'puzzle',
        look: 'A locked drawer in the telescope\u2019s base, its front set with four brass dials. A faded note is pinned above it.',
        puzzle: 'drawer' },
      { id: 'orrery', x: 110, y: 300, w: 170, h: 260, label: 'Orrery', verb: 'look',
        look: 'A brass orrery — the sun, the moon, the earth, turning on their arms. A small paper swan hangs from the third arm, where the Swan\u2019s third star would be. Elena\u2019s work, without a doubt.' },
      { id: 'domewindow', x: 700, y: 110, w: 180, h: 110, label: 'Dome Slit', verb: 'look',
        look: 'The dome stands open to the night. The stars are out in force — and among them, high and steady, the Swan.' },
      { id: 'desk', x: 300, y: 420, w: 220, h: 140, label: 'Astronomer\u2019s Desk', verb: 'look',
        look: 'A desk of brass instruments, star atlases, and a green-shaded lamp burning low. Everything is in its place — an astronomer\u2019s order, kept by hands that are gone.' },
      { id: 'vane', x: 850, y: 330, w: 90, h: 270, label: 'Professor Vane', verb: 'talk',
        look: 'An old man with a white beard and spectacles, wrapped in a dark robe, watching the dome slit as if the sky owed him an answer.',
        talk: 'vane-intro', npc: true },
      { id: 'pathdown', x: 1140, y: 300, w: 110, h: 300, label: 'Path Down to Blackwood', verb: 'exit',
        look: 'A stone path winding down the hill, back to the lights of Blackwood. The town looks small and far away from up here.',
        exitTo: 'library' },
    ],
  },
  hospital: {
    name: 'BLACKWOOD — THE FORGOTTEN HOSPITAL',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'hospital',
    surface: 'stone',
    hotspots: [
      { id: 'bed7', x: 90, y: 380, w: 170, h: 220, label: 'Bed 7', verb: 'take',
        look: 'A narrow iron bed, its sheets grey with dust. The ward is dark — too dark to see what is on the mattress without a light.',
        takeText: 'Under the pillow, stiff with age: a patient\u2019s wristband. BECK, T. — 14 MARCH 1914. And stamped on it, in faded ink — a star.',
        gives: 'wristband', once: true },
      { id: 'ledger', x: 300, y: 430, w: 220, h: 130, label: 'Admission Ledger', verb: 'look',
        look: 'A heavy ledger on the nurse\u2019s station desk, open to the eclipse night. Its pages are the hospital\u2019s memory — and one of them is torn out.',
        examine: 'ledger' },
      { id: 'medicine', x: 520, y: 280, w: 170, h: 220, label: 'Medicine Cabinet', verb: 'puzzle',
        look: 'A locked medicine cabinet, its front set with four symbols in a row: moon, cross, star, key. A small plaque reads: "Night rounds, in order."',
        puzzle: 'medicine' },
      { id: 'filing', x: 720, y: 330, w: 180, h: 270, label: 'Filing Cabinet', verb: 'puzzle',
        look: 'A tall filing cabinet, its drawers labelled by year. The 1914 drawer wears a four-dial lock — and a note, in a hand I know, is pinned above it.',
        puzzle: 'filing' },
      { id: 'agnes', x: 900, y: 330, w: 90, h: 270, label: 'Sister Agnes', verb: 'talk',
        look: 'An old woman in a nurse\u2019s uniform, grey hair pinned tight, standing by the filing cabinet as if she has stood there for thirty years. She has been watching the door since I came in.',
        talk: 'agnes-intro', npc: true },
      { id: 'wardchart', x: 1000, y: 140, w: 170, h: 180, label: 'Night Rounds Chart', verb: 'look',
        look: 'A chart of the night rounds, pinned to the wall: MOON — CROSS — and then a tear, where the third symbol was ripped away — KEY.',
        examine: 'wardchart' },
      { id: 'warddoor', x: 1150, y: 380, w: 100, h: 220, label: 'Records Room Door', verb: 'use',
        look: 'A heavy door to the records room, locked. Sister Agnes holds the key — and she does not give it to strangers.',
        useText: 'Locked. Sister Agnes holds the key.' },
      { id: 'lamps', x: 560, y: 60, w: 200, h: 100, label: 'Flickering Lamps', verb: 'look',
        look: 'The ward lamps flicker and buzz, one of them almost dead. The light comes and goes like something breathing.' },
    ],
  },
  lab: {
    name: 'BENEATH THE HOSPITAL — THE LABORATORY',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'lab',
    surface: 'stone',
    hotspots: [
      { id: 'stairs', x: 30, y: 420, w: 90, h: 180, label: 'Stairs Up', verb: 'exit',
        look: 'Stone stairs climbing back to the hospital above. The air up there smells of dust and lamp oil — almost clean, after this.',
        exitTo: 'hospital' },
      { id: 'chalkboard', x: 110, y: 150, w: 180, h: 240, label: 'Chalkboard', verb: 'look',
        look: 'A chalkboard covered in eclipse diagrams — the sun, the moon, the dark between them — and in Hart\u2019s hand, underlined twice: "The vault opens for the month, then the day — never the year."',
        examine: 'chalkboard' },
      { id: 'desk', x: 300, y: 420, w: 220, h: 140, label: 'Hart\u2019s Desk', verb: 'take',
        look: 'Dr. Hart\u2019s desk: brass instruments, a microscope, and a leather-bound log, open to the last pages. The handwriting is careful — and afraid.',
        takeText: 'Hart\u2019s experiment log. The last pages tell me how the engine wakes — and how the vault opens.',
        gives: 'experimentLog', once: true },
      { id: 'engine', x: 540, y: 180, w: 240, h: 340, label: 'The Eclipse Engine', verb: 'puzzle',
        look: 'A machine of brass and iron, built to catch the eclipse: three great levers — sun, moon, eclipse — and a dial that has not moved in eleven years.',
        puzzle: 'engine' },
      { id: 'harrow', x: 850, y: 330, w: 90, h: 270, label: 'Councillor Harrow', verb: 'talk',
        look: 'A tall man in a dark suit, standing by the engine with his hands behind his back. He is not surprised to see me. He has been waiting — for fifteen years, or for me.',
        talk: 'harrow-intro', npc: true },
      { id: 'vault', x: 1010, y: 180, w: 170, h: 220, label: 'The Vault', verb: 'puzzle',
        look: 'A steel vault set into the wall, its front set with four brass dials. A small plaque reads: "HART — BELOW."',
        puzzle: 'vault' },
      { id: 'specimens', x: 980, y: 420, w: 180, h: 180, label: 'Specimen Shelves', verb: 'look',
        look: 'Shelves of glass jars, each labelled in Hart\u2019s hand: eclipse glass, darkened at noon. Eleven years of sunrises that never came.' },
    ],
  },
  forest: {
    name: 'BLACKWOOD — THE DARK FOREST',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'forest',
    surface: 'gravel',
    hotspots: [
      { id: 'hut', x: 90, y: 440, w: 120, h: 140, label: 'The Warden’s Hut', verb: 'look',
        look: 'A small hut of rough timber, its door open. Inside: a desk, a lamp, and a logbook, open to the last pages.',
        examine: 'wardenlog' },
      { id: 'trail', x: 260, y: 380, w: 300, h: 80, label: 'The Ribbon Trail', verb: 'puzzle',
        look: 'Four trees, each marked with a ribbon: oak, ash, thorn — and a willow, wearing a ribbon of a different colour. The path forks here, and the fog hides where each one leads.',
        puzzle: 'trail' },
      { id: 'gate', x: 590, y: 260, w: 120, h: 160, label: 'The Forest Gate', verb: 'puzzle',
        look: 'An old iron gate at the forest’s edge, its front set with four brass dials. A note is pinned above them — and beyond the gate, through the trees, the roof of the old church.',
        puzzle: 'gate' },
      { id: 'warden', x: 820, y: 430, w: 70, h: 170, label: 'Rowan Hale', verb: 'talk',
        look: 'A tall man in a green hooded cloak, a lantern in his hand, standing where the path forks. He has been watching me since I came into the trees.',
        talk: 'warden-intro', npc: true },
      { id: 'lanterns', x: 1020, y: 470, w: 180, h: 110, label: 'Stone Lanterns', verb: 'puzzle',
        look: 'Three stone lanterns in a clearing, cold and dark. Fireflies drift above them, blinking in a slow order — as if they are spelling something.',
        puzzle: 'lanterns' },
      { id: 'canopy', x: 580, y: 60, w: 160, h: 80, label: 'The Canopy', verb: 'look',
        look: 'The canopy closes overhead, black against the sky — but the moon finds its way through, in shafts of pale light that fall on the path like open doors.' },
    ],
  },
  church: {
    name: 'BLACKWOOD — THE ABANDONED CHURCH',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'church',
    surface: 'stone',
    hotspots: [
      { id: 'pews', x: 60, y: 480, w: 220, h: 120, label: 'Empty Pews', verb: 'look',
        look: 'Empty pews, dust thick on the wood. No one has prayed here in fifteen years — and yet the candles are lit.' },
      { id: 'crypt', x: 310, y: 430, w: 160, h: 150, label: 'The Crypt', verb: 'puzzle',
        look: 'A stone slab set into the floor beneath the altar, its front set with four brass dials. A note is pinned above them.',
        puzzle: 'crypt' },
      { id: 'stainedglass', x: 560, y: 120, w: 160, h: 180, label: 'The East Window', verb: 'look',
        look: 'The east window — cracked stained glass, and through it the first light of the morning, falling in colours on the altar. This is where the eclipse ends.' },
      { id: 'altar', x: 570, y: 370, w: 140, h: 140, label: 'The Altar', verb: 'look',
        look: 'The altar, its cloth grey with dust — and on it, a note in Elena’s hand, weighted by a single candle.',
        examine: 'altar' },
      { id: 'elena', x: 730, y: 430, w: 80, h: 170, label: 'Elena Marsh', verb: 'talk',
        look: 'A woman in a pale dress, standing in the coloured light from the east window, her face half in shadow. Fifteen years — and she is standing right there.',
        talk: 'elena-intro', npc: true },
      { id: 'bell', x: 1025, y: 300, w: 50, h: 240, label: 'The Church Bell', verb: 'puzzle',
        look: 'A bell rope, hanging from the tower, worn smooth by hands that are gone. The hymn board beside it gives the rhythm.',
        puzzle: 'bell' },
      { id: 'hymnboard', x: 1110, y: 230, w: 130, h: 170, label: 'The Hymn Board', verb: 'look',
        look: 'The hymn board, its letters faded: a rhythm, written for the bell.',
        examine: 'hymnboard' },
      { id: 'tower', x: 1080, y: 60, w: 150, h: 140, label: 'The Tower Stair', verb: 'look',
        look: 'The tower stair, spiralling up into the dark. A lantern burns at its top — the light the lighthouse lost.' },
    ],
  },
  station: {
    name: 'BLACKWOOD — THE RAILWAY STATION',
    floorY: 600,
    walkMin: 100,
    walkMax: 1180,
    spawnX: 180,
    ambient: 'station',
    surface: 'stone',
    hotspots: [
      { id: 'timetable', x: 90, y: 150, w: 200, h: 180, label: 'Departures Board', verb: 'look',
        look: 'A board of painted times, yellowed with age. The last train of eclipse night is still chalked on it — and a note, in a hand I know, is pinned beneath.',
        examine: 'timetable' },
      { id: 'office', x: 320, y: 300, w: 140, h: 260, label: 'Station Office', verb: 'puzzle',
        look: 'The station office, its door set with four brass dials. A note is pinned above them — and through the glass, a desk, a lamp, and a waybill in a drawer.',
        puzzle: 'timetable' },
      { id: 'signalbox', x: 560, y: 280, w: 160, h: 240, label: 'The Signal Box', verb: 'puzzle',
        look: 'Three great levers in a glass box: green, amber, red. The station log, on the wall beside them, says the order the signals ran the night the last train left.',
        puzzle: 'signal' },
      { id: 'clock', x: 620, y: 90, w: 90, h: 90, label: 'Station Clock', verb: 'look',
        look: 'The station clock, its hands stopped at 23:40 — the hour the last train left, the night the sun died. Someone stopped it on purpose, so the hour would never be forgotten.' },
      { id: 'lamp', x: 700, y: 140, w: 60, h: 160, label: 'Platform Lamp', verb: 'look',
        look: 'A platform lamp, burning low and steady. Its light falls on the signal box, and on the station master’s log.' },
      { id: 'bram', x: 820, y: 330, w: 90, h: 270, label: 'Elias Bram', verb: 'talk',
        look: 'An old man in a station master’s uniform, cap in his hand, standing by the signal box as if he has stood there for thirty years. He has been watching the platform since I came in.',
        talk: 'bram-intro', npc: true },
      { id: 'bench', x: 420, y: 480, w: 180, h: 80, label: 'Waiting Bench', verb: 'look',
        look: 'A wooden bench, worn smooth by thirty years of waiting passengers. Someone left a newspaper on it — yesterday’s, folded to the railway page.' },
      { id: 'train', x: 980, y: 200, w: 250, h: 280, label: 'The Morning Train', verb: 'look',
        look: 'The morning train, standing at platform 1, steam curling from its engine in the cold air. It leaves at 07:10 — for the city, and for everything beyond Blackwood.' },
    ],
  },
};

// Silas Crowe dialogue. Nodes: lines + choices. Choices can set flags and jump.
// Conditions read flags, so Silas remembers what the player did.
export const DIALOG = {
  'silas-intro': {
    speaker: 'Silas Crowe',
    lines: [
      'You came. Fifteen years, and you came the same week the eclipse returns.',
      'I am Silas Crowe. I have kept this house since the day she vanished — fifteen years of dust, and candles, and waiting for someone to ask the right question.',
    ],
    choices: [
      { text: '“You knew Elena?”', next: 'silas-elena', set: { metSilas: true } },
      { text: '“Who lit the candles? Who is in this house?”', next: 'silas-candles', set: { metSilas: true } },
      { text: '“I only need the safe. Stay out of my way.”', next: 'silas-cold', set: { metSilas: true, silasCold: true } },
    ],
  },
  'silas-elena': {
    speaker: 'Silas Crowe',
    lines: [
      'Knew her? I watched her grow up in these rooms. She was the cleverest soul in Blackwood — and the most stubborn.',
      'The town says she died in the eclipse. The town says many things. The town was not in this house that day.',
    ],
    choices: [
      { text: '“What happened that day?”', next: 'silas-day' },
      { text: 'Show him the photograph.', next: 'silas-photo', need: 'photograph', set: { silasKnowsPhoto: true } },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-photo': {
    speaker: 'Silas Crowe',
    lines: [
      '...That photograph. I took it — summer 1914, on those very steps. She laughed and told me to hurry, the light was going.',
      'You carry it like evidence. Good. You are not like the others who came. They carried only questions.',
    ],
    choices: [
      { text: '“Others came? Who?”', next: 'silas-others' },
      { text: '“Tell me about the safe.”', next: 'silas-safe' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-others': {
    speaker: 'Silas Crowe',
    lines: [
      'Two men, five years ago. They wanted the safe too — and they left with nothing but scratches on the panelling.',
      'You are the first who brought her photograph back into this house. That means something. It means you knew her, or you listen.',
    ],
    choices: [
      { text: '“Tell me about the safe.”', next: 'silas-safe' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-candles': {
    speaker: 'Silas Crowe',
    lines: [
      'I lit them. Every year, on the week of the eclipse, I light them. Someone should remember this house.',
      'You may look where you like. But the safe — the safe answers only to the family\u2019s own dates.',
    ],
    choices: [
      { text: '“You knew Elena?”', next: 'silas-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-cold': {
    speaker: 'Silas Crowe',
    lines: [
      '...As you wish. The house has survived ruder guests than you.',
      'But know this: the safe does not open for force. It opens for someone who understands what happened here.',
    ],
    choices: [
      { text: '“Fine. Tell me about Elena.”', next: 'silas-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-day': {
    speaker: 'Silas Crowe',
    lines: [
      'At 11:47 the sun went black, and the whole town stood in the street staring up. When the light came back, her room was empty.',
      'The council sealed the house the next day. Sealed it — before anyone had even searched it properly. Ask yourself why.',
    ],
    choices: [
      { text: '“Tell me about the safe.”', next: 'silas-safe' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-safe': {
    speaker: 'Silas Crowe',
    lines: [
      'Four numbers. The day she vanished, and the month the sky went dark. Her father set it, and he told no one but her.',
      'The letters and the photograph will tell you the rest — if you read them like she would have.',
    ],
    choices: [
      { text: '“Thank you, Silas.”', next: null },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'silas-confront': {
    speaker: 'Silas Crowe',
    lines: [
      'So. You opened it. I heard the dials from the hall.',
      'Then you know. She is alive — or was, when she wrote those pages. Fifteen years of hiding, and now you hold the proof in your hands.',
    ],
    choices: [
      { text: '“You knew all along.”', next: 'silas-confront-2', set: { confrontedSilas: true } },
      { text: '“Why didn\u2019t you tell me?”', next: 'silas-confront-2', set: { confrontedSilas: true } },
    ],
  },
  'silas-confront-2': {
    speaker: 'Silas Crowe',
    lines: [
      'Because the people who sealed this house are still in Blackwood. And they are still watching.',
      'Whatever you do with that journal, do it knowing the whole town will know by morning. Choose, Mr. Vale — and live with it.',
    ],
    choices: [
      { text: 'Take the journal. The truth comes out. [Truth-seeker ending]', next: 'ending-truth', set: { endingChoice: 'truth' } },
      { text: 'Leave the journal. Burn the letter. Keep her safe. [Cautious ending]', next: 'ending-cautious', set: { endingChoice: 'cautious' } },
    ],
  },
  'aldous-intro': {
    speaker: 'Mrs. Aldous',
    lines: [
      'The library is closed, young man. It has been closed for fifteen years — I only keep the lamps lit for the books.',
      '...You are the Vale boy. The one the Gazette wrote about this morning. Or the one it did not write about — either way, I know why you are here.',
    ],
    choices: [
      { text: '“You know why I am here?”', next: 'aldous-elena', set: { metAldous: true } },
      { text: '“I only need the archive of March 1914.”', next: 'aldous-card', set: { metAldous: true } },
      { text: '“I should keep looking.”', next: null, set: { metAldous: true } },
    ],
  },
  'aldous-elena': {
    speaker: 'Mrs. Aldous',
    lines: [
      'Elena Marsh worked at that desk for two years. The cleverest assistant I ever had — she could find any book in the dark, and she knew every newspaper we ever kept.',
      'The week she vanished, she asked me for the archive key. I gave it to her. I have wondered for fifteen years what she hid in it.',
    ],
    choices: [
      { text: '“Where is the archive?”', next: 'aldous-card' },
      { text: '“What did she hide?”', next: 'aldous-archive' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'aldous-card': {
    speaker: 'Mrs. Aldous',
    lines: [
      'The card catalogue, drawer M. Her borrower card is still there — I never had the heart to file it away. It tells you which book she never returned.',
      'And the archive boxes are on the low shelf. Four years, four boxes. The one you want is 1914 — the year the town decided to forget.',
    ],
    choices: [
      { text: '“The 1914 box is locked. What opens it?”', next: 'aldous-archive' },
      { text: '“Thank you, Mrs. Aldous.”', next: null },
    ],
  },
  'aldous-archive': {
    speaker: 'Mrs. Aldous',
    lines: [
      'Elena set that lock herself, the morning she vanished. She told me: the box opens at the hour the sun died.',
      'I never understood what she meant. But you carry a broken watch, Mr. Vale — I saw it when you came in. Ask it what time it is.',
    ],
    choices: [
      { text: '“11:47. The hour the sun died.”', next: null, set: { aldousToldCode: true } },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'aldous-badge': {
    speaker: 'Mrs. Aldous',
    lines: [
      '...Her badge. I pinned that on her myself, her first day. So she did hide it in the archive, after all.',
      'Then read the Gazette, Mr. Vale — the morning edition, the one they pulped. Harrow signed the sealing order before she was even missing. The town did not lose Elena Marsh. The town took her.',
    ],
    choices: [
      { text: '“Then the town will hear it from me.” [Chapter 2 ending]', next: 'ending-archive', set: { aldousKnowsBadge: true } },
      { text: '“Keep this between us — for now.”', next: null, set: { aldousKnowsBadge: true } },
    ],
  },
  'vane-intro': {
    speaker: 'Professor Vane',
    lines: [
      'The observatory is closed, Mr. Vale. It has been closed since the night the sun died — I only keep the dome open for the stars, and the telescope aimed where she left it.',
      '...You carry the Gazette of 14 March. I can see it in your coat. Fifteen years I have waited for someone to carry that paper up this hill.',
    ],
    choices: [
      { text: 'Show him the Gazette.', next: 'vane-trust', need: 'gazette1914', set: { metVane: true, vaneTrusts: true } },
      { text: '“You knew Elena Marsh?”', next: 'vane-elena', set: { metVane: true } },
      { text: '“I only need the telescope.”', next: 'vane-refuse', set: { metVane: true } },
    ],
  },
  'vane-elena': {
    speaker: 'Professor Vane',
    lines: [
      'Elena Marsh charted the eclipse from this very dome. The cleverest student I ever had — she could read the sky like other people read a letter.',
      'The week she vanished, she asked me to keep the telescope aimed at the Swan. I have kept it aimed ever since. Fifteen years, and I never once asked it why.',
    ],
    choices: [
      { text: 'Show him the Gazette.', next: 'vane-trust', need: 'gazette1914', set: { vaneTrusts: true } },
      { text: '“What did she hide here?”', next: 'vane-drawer' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'vane-refuse': {
    speaker: 'Professor Vane',
    lines: [
      'The telescope is mine, young man — and it does not answer to strangers, or to haste.',
      'Elena trusted me with her sky. If you are truly her friend, prove it. Show me something the town burned — something only she would have kept.',
    ],
    choices: [
      { text: 'Show him the Gazette.', next: 'vane-trust', need: 'gazette1914', set: { vaneTrusts: true } },
      { text: '“You knew Elena?”', next: 'vane-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'vane-trust': {
    speaker: 'Professor Vane',
    lines: [
      '...The pulped edition. The one Harrow burned. Then you are not one of his men — you are hers.',
      'The telescope is yours, Mr. Vale. Elena left a drawer in its base, and a log on my desk. Read the sky the way she did, and the drawer will answer you.',
    ],
    choices: [
      { text: '“The drawer — what opens it?”', next: 'vane-drawer' },
      { text: '“Tell me about the Swan.”', next: 'vane-swan' },
      { text: '“Thank you, Professor.”', next: null },
    ],
  },
  'vane-drawer': {
    speaker: 'Professor Vane',
    lines: [
      'Elena set those dials herself, the morning she vanished. She told me: the drawer opens for the year the sky went dark.',
      'There is a note pinned to the telescope — Harrow\u2019s hand, I believe — claiming the year the house was built. Ask yourself which of them ever told the truth.',
    ],
    choices: [
      { text: '“The year the sky went dark — 1914.”', next: null, set: { vaneToldYear: true } },
      { text: '“Tell me about the Swan.”', next: 'vane-swan' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'vane-swan': {
    speaker: 'Professor Vane',
    lines: [
      'The Swan — Cygnus — rides high on eclipse nights. Elena watched it the night the sun died, and wrote that it hid its third star.',
      'Aim the telescope at the Swan, Mr. Vale. When its third star sits dead centre, the chart on the wall will show you what Elena ringed in her own hand.',
    ],
    choices: [
      { text: '“Then I will aim it.”', next: null },
      { text: '“The drawer — what opens it?”', next: 'vane-drawer' },
    ],
  },
  'vane-telescope': {
    speaker: 'Professor Vane',
    lines: [
      'The Swan\u2019s third star, dead centre. Just as she left it. Fifteen years, and the sky has not moved an inch.',
      'Now read the chart, Mr. Vale. What she ringed there is the number the drawer wants — and the year will tell you which of them lied.',
    ],
    choices: [
      { text: '“The chart, then.”', next: null },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'vane-final': {
    speaker: 'Professor Vane',
    lines: [
      'So. Harrow\u2019s own hand. "Declare her dead." Fifteen years I watched the sky for her, and all the while the proof was in a drawer at my own feet.',
      'The eclipse returns in seven days, Mr. Vale — and Harrow will be watching the sky, not the road. Whatever you do with that proof, do it knowing the whole town will know by morning. Choose.',
    ],
    choices: [
      { text: '“Take it to the Gazette. The town hears the truth.” [Chapter 3 ending]', next: 'ending-observatory', set: { vaneFinalDone: true, ch3Choice: 'truth' } },
      { text: '“Hide it until Elena is safe. Her life comes first.” [Chapter 3 ending]', next: 'ending-observatory', set: { vaneFinalDone: true, ch3Choice: 'hide' } },
    ],
  },
  'agnes-intro': {
    speaker: 'Sister Agnes',
    lines: [
      'This ward is closed, young man. It has been closed since the night of the eclipse — I only keep the lamps lit for the dead.',
      '...You are the Vale boy. The one the Gazette wrote about this morning. Or the one it did not write about — either way, I know why you are here, and I have been dreading it for fifteen years.',
    ],
    choices: [
      { text: 'Show her Harrow\u2019s letter.', next: 'agnes-trust', need: 'harrowLetter', set: { metAgnes: true, agnesTrusts: true } },
      { text: '“You knew Elena Marsh?”', next: 'agnes-elena', set: { metAgnes: true } },
      { text: '“I only need the records room.”', next: 'agnes-refuse', set: { metAgnes: true } },
    ],
  },
  'agnes-elena': {
    speaker: 'Sister Agnes',
    lines: [
      'Elena Marsh was brought here the night of the eclipse — eclipse shock, they called it, though she was the calmest soul in this ward. Calmer than the doctor. Calmer than me.',
      'She left this hospital the same night, in Dr. Hart\u2019s care. And the next morning the council said she was dead, and the east wing was sealed, and I was told to forget her name.',
    ],
    choices: [
      { text: 'Show her Harrow\u2019s letter.', next: 'agnes-trust', need: 'harrowLetter', set: { agnesTrusts: true } },
      { text: '“What did they hide in the records room?”', next: 'agnes-rounds' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'agnes-refuse': {
    speaker: 'Sister Agnes',
    lines: [
      'The records room is mine, young man — and it does not answer to strangers, or to haste.',
      'Elena trusted me with her life. If you are truly her friend, prove it. Show me something Harrow wrote with his own hand — something that proves you are not one of his men.',
    ],
    choices: [
      { text: 'Show her Harrow\u2019s letter.', next: 'agnes-trust', need: 'harrowLetter', set: { agnesTrusts: true } },
      { text: '“You knew Elena?”', next: 'agnes-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'agnes-trust': {
    speaker: 'Sister Agnes',
    lines: [
      '..."Declare her dead." In his own hand. Then you are not one of his men — you are hers.',
      'The records room is open to you, Mr. Vale. The admission ledger is on my desk — read it. The medicine cabinet answers to the night rounds, in order. And the filing cabinet opens for the day the east wing was sealed.',
    ],
    choices: [
      { text: '“The night rounds — what order?”', next: 'agnes-rounds' },
      { text: '“The day the wing was sealed?”', next: 'agnes-rounds' },
      { text: '“Thank you, Sister.”', next: null },
    ],
  },
  'agnes-rounds': {
    speaker: 'Sister Agnes',
    lines: [
      'The chart on the wall: moon, cross, star, key — the order of the night rounds, fifteen years ago. But the chart is torn now. The third symbol is gone.',
      'Bed 7 will tell you what it was. Thomas Beck, the groundskeeper — he was brought in the night of the eclipse, and he wore his wristband to the end. It is dark in the ward, Mr. Vale. You will need your light.',
    ],
    choices: [
      { text: '“Bed 7. The wristband.”', next: null, set: { agnesToldRounds: true } },
      { text: '“The filing cabinet — what opens it?”', next: 'agnes-filing' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'agnes-filing': {
    speaker: 'Sister Agnes',
    lines: [
      'The filing cabinet opens for the day the east wing was sealed. Read the admission ledger, Mr. Vale — the last entry will tell you the date.',
      'There is a note pinned to the cabinet — Harrow\u2019s hand, I believe — claiming the family\u2019s date. Ask yourself which of them ever told the truth.',
    ],
    choices: [
      { text: '“The ledger, then.”', next: null, set: { agnesToldFiling: true } },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'agnes-lab': {
    speaker: 'Sister Agnes',
    lines: [
      'The east wing stairs are behind the filing cabinet, Mr. Vale — and at the bottom of them, a steel door. Dr. Hart\u2019s key will open it. It has been waiting eleven years.',
      'Go — and finish it. Whatever is down there, it has waited long enough. And when it is done, come back and tell me she is alive. I have waited fifteen years to hear it.',
    ],
    choices: [
      { text: '“I will finish it.”', next: null },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'agnes-final': {
    speaker: 'Sister Agnes',
    lines: [
      'So. Harrow paid this hospital to call her dead, and to seal the wing where she was taken. Fifteen years I kept these lamps lit, and all the while the proof was in a cabinet at my own feet.',
      'The stairs are behind the filing cabinet, Mr. Vale — and at the bottom of them, a steel door. Dr. Hart\u2019s key will open it. Whatever is down there, it has waited long enough. Choose what you do with it.',
    ],
    choices: [
      { text: '“Take the ledger and the key. Down to the laboratory.” [Chapter 4 ending]', next: 'ending-hospital', set: { agnesFinalDone: true, ch4Choice: 'truth' } },
      { text: '“Hide the ledger until Elena is safe. Her life comes first.” [Chapter 4 ending]', next: 'ending-hospital', set: { agnesFinalDone: true, ch4Choice: 'hide' } },
    ],
  },
  'harrow-intro': {
    speaker: 'Councillor Harrow',
    lines: [
      'Mr. Vale. I wondered when you would find your way down here. Fifteen years, and no one ever did — until a letter from a dead woman, and a man who cannot let a question go.',
      'You have done well. The house, the library, the observatory, the hospital — you have read them all like chapters of a book. But this chapter, Mr. Vale — this one is mine.',
    ],
    choices: [
      { text: '“You declared her dead while she was still alive.”', next: 'harrow-evidence', set: { metHarrow: true } },
      { text: '“The forged deed. The engine. The laboratory.”', next: 'harrow-evidence', set: { metHarrow: true } },
      { text: '“I only need the vault.”', next: 'harrow-refuse', set: { metHarrow: true } },
    ],
  },
  'harrow-refuse': {
    speaker: 'Councillor Harrow',
    lines: [
      'The vault is mine, young man — and it does not answer to strangers, or to haste.',
      'Elena found the deed in Hart\u2019s desk, and she threatened to read it aloud. I did what the town needed. If you are truly her friend, prove it — show me the proof you carry, and let us see how much of the truth you really hold.',
    ],
    choices: [
      { text: '“The Gazette. Your letter. The hospital ledger.”', next: 'harrow-evidence' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'harrow-evidence': {
    speaker: 'Councillor Harrow',
    lines: [
      'The Gazette they pulped. My letter to the council. The hospital\u2019s ledger. You carry them all — and still you do not understand.',
      'The Marsh house and the hill were worth more than one girl\u2019s life — the observatory, the laboratory, the whole future of this town, built on her land. I did what Blackwood needed. The question is what you will do with it.',
    ],
    choices: [
      { text: '“The vault, Harrow. Open it — or I will.”', next: 'harrow-vault' },
      { text: '“Elena is alive. You know it.”', next: 'harrow-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'harrow-elena': {
    speaker: 'Councillor Harrow',
    lines: [
      'Alive? She was alive the morning after the eclipse — Hart took her below, and I let him, because a living girl in a laboratory is a problem I could manage, and a dead girl in a newspaper is a story I could bury.',
      'Fifteen years she has waited, Mr. Vale. Fifteen years I have waited too — for someone to come down these stairs and finish it. The vault will tell you the rest.',
    ],
    choices: [
      { text: '“The vault, then.”', next: 'harrow-vault' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'harrow-vault': {
    speaker: 'Councillor Harrow',
    lines: [
      'Hart set that vault himself, the year he died. He told me: the vault opens for the month, then the day — never the year. The opposite of the family safe, because Hart loved a riddle more than he loved the truth.',
      'The engine must wake first — sun, moon, eclipse, in the order the eclipse itself kept. Read his log, Mr. Vale. Then open the vault, and read what is inside aloud.',
    ],
    choices: [
      { text: '“The log, then the engine, then the vault.”', next: null, set: { harrowToldVault: true } },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'harrow-final': {
    speaker: 'Councillor Harrow',
    lines: [
      'So. The forged deed. Hart\u2019s confession. And her final letter — the lighthouse, where the sun comes back. You hold all of it now.',
      'Fifteen years I have carried this town on my shoulders, Mr. Vale — and now you will decide what it becomes. Take it to the Gazette, and Blackwood burns. Hide it, and she stays a ghost. Choose — and live with it, as I have.',
    ],
    choices: [
      { text: '“Take everything to the Gazette. The town hears the truth.” [TRUE ENDING]', next: 'ending-labTruth', needFlag: 'fullEvidence', set: { harrowFinalDone: true, ch5Choice: 'truth' } },
      { text: '“Confront him alone — and let him live with what he did.” [Ending]', next: 'ending-labAlt', set: { harrowFinalDone: true, ch5Choice: 'alt' } },
    ],
  },
  'warden-intro': {
    speaker: 'Rowan Hale',
    lines: [
      'Stop. The forest is mine to keep, and it does not answer to strangers — not tonight, not in this fog.',
      '...You carry the eclipse medallion. I know that medallion. It belonged to a girl who passed through here three nights ago, with a red ribbon on her sleeve.',
    ],
    choices: [
      { text: 'Show him the medallion.', next: 'warden-trust', need: 'medallion', set: { metWarden: true, wardenTrusts: true } },
      { text: '“You knew Elena Marsh?”', next: 'warden-elena', set: { metWarden: true } },
      { text: '“I only need the path to the lighthouse.”', next: 'warden-refuse', set: { metWarden: true } },
    ],
  },
  'warden-elena': {
    speaker: 'Rowan Hale',
    lines: [
      'Elena Marsh. She came through the forest three nights ago, in the rain, asking for the old church in the clearing. She left red ribbons on the trees, so that someone who knew her would know the way.',
      'She said the lighthouse road is cut — the bridge is gone, washed out in the storm. The church is where she waits now. Where the eclipse ends, she said.',
    ],
    choices: [
      { text: 'Show him the medallion.', next: 'warden-trust', need: 'medallion', set: { wardenTrusts: true } },
      { text: '“The trail — how do I follow it?”', next: 'warden-rhyme' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'warden-refuse': {
    speaker: 'Rowan Hale',
    lines: [
      'The lighthouse road is cut, and the forest does not give up its paths to strangers.',
      'Elena trusted me with her trail. If you are truly her friend, prove it. Show me something of hers — something only she would have carried.',
    ],
    choices: [
      { text: 'Show him the medallion.', next: 'warden-trust', need: 'medallion', set: { wardenTrusts: true } },
      { text: '“You knew Elena?”', next: 'warden-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'warden-trust': {
    speaker: 'Rowan Hale',
    lines: [
      '...The eclipse medallion. Then you are not one of Harrow’s men — you are hers.',
      'The forest has three trials, Mr. Vale, and I set none of them — she did. The ribbons, the lanterns, the gate. My logbook tells you all three. Read it in my hut, and follow the trail.',
    ],
    choices: [
      { text: '“The ribbons — what order?”', next: 'warden-rhyme' },
      { text: '“The lanterns — what order?”', next: 'warden-lanterns' },
      { text: '“Thank you, Warden.”', next: null },
    ],
  },
  'warden-rhyme': {
    speaker: 'Rowan Hale',
    lines: [
      'The rhyme she left me: "Oak first, where the sun sets; ash where the stream bends; thorn where the church bell once rang."',
      'The willow wears a blue ribbon — that one is not hers, and it leads in circles. Follow the red ribbons, in the order she left them.',
    ],
    choices: [
      { text: '“The lanterns?”', next: 'warden-lanterns', set: { wardenToldRhyme: true } },
      { text: '“I will follow the trail.”', next: null, set: { wardenToldRhyme: true } },
    ],
  },
  'warden-lanterns': {
    speaker: 'Rowan Hale',
    lines: [
      'In the clearing stand three stone lanterns, cold and dark. The fireflies dance above them in the order the eclipse kept: first the moon, then the star, then the dark.',
      'Light them in that order, and the clearing will give you what she left there. And the gate beyond remembers the year the light first burned — my logbook tells you the year.',
    ],
    choices: [
      { text: '“The gate — what year?”', next: null, set: { wardenToldLanterns: true } },
      { text: '“I should keep looking.”', next: null, set: { wardenToldLanterns: true } },
    ],
  },
  'warden-trail': {
    speaker: 'Rowan Hale',
    lines: [
      'You read the forest like she did. Oak, ash, thorn — the red ribbons, in the order she left them.',
      'The lanterns are next, in the clearing. The fireflies will show you the order — moon, star, eclipse.',
    ],
    choices: [
      { text: '“The lanterns, then.”', next: null },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'warden-final': {
    speaker: 'Rowan Hale',
    lines: [
      'So. The gate remembers the year the light first burned — and you remembered it.',
      'The church is beyond the gate, Mr. Vale. She is in there. Fifteen years she has waited — and now you are the one who walks through that door. Go — and finish it.',
    ],
    choices: [
      { text: '“Thank you, Warden.” [Chapter 6 ending]', next: 'ending-forest', set: { wardenFinalDone: true } },
    ],
  },
  'elena-intro': {
    speaker: 'Elena Marsh',
    lines: [
      '...Who is there? Do not come closer. I have been hiding for fifteen years, and I do not open my door to strangers.',
      'You carry a light — and you walked the forest road. Only one person in this world would walk that road for me. Prove it. Show me something of mine.',
    ],
    choices: [
      { text: 'Show her the medallion.', next: 'elena-trust', need: 'medallion', set: { metElena: true, elenaTrusts: true } },
      { text: 'Show her the lantern.', next: 'elena-trust', need: 'elenaLantern', set: { metElena: true, elenaTrusts: true } },
      { text: '“Elena — it is Adrian Vale.”', next: 'elena-remember', set: { metElena: true } },
    ],
  },
  'elena-remember': {
    speaker: 'Elena Marsh',
    lines: [
      'Adrian? Adrian Vale? I wrote to you — fifteen years ago, and again, and again. I never knew if the letters found you.',
      'If you are truly him, then you carry something of mine. The medallion I hid in the study — or the lantern I left burning in the clearing. Show me one of them, and I will believe you.',
    ],
    choices: [
      { text: 'Show her the medallion.', next: 'elena-trust', need: 'medallion', set: { elenaTrusts: true } },
      { text: 'Show her the lantern.', next: 'elena-trust', need: 'elenaLantern', set: { elenaTrusts: true } },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'elena-trust': {
    speaker: 'Elena Marsh',
    lines: [
      '...It is you. It is really you. Adrian — fifteen years, and you came. You read every letter, every clue, every room I hid in.',
      'The lighthouse road is cut — the bridge washed out in the storm, and the lighthouse has stood dark for years. So I waited here, in the church, where the east window catches the first sun after an eclipse. This is where the eclipse ends.',
    ],
    choices: [
      { text: '“The lighthouse — you meant the light, not the building.”', next: 'elena-lighthouse' },
      { text: '“The crypt — what is below the altar?”', next: 'elena-crypt' },
      { text: '“The bell — what must I do?”', next: 'elena-bell' },
    ],
  },
  'elena-lighthouse': {
    speaker: 'Elena Marsh',
    lines: [
      'The light, yes. The old lighthouse keeper moved its lantern to this tower, the year the lighthouse fell dark — so the light never truly went out. It burns in the tower still, waiting for someone to ring it awake.',
      'The east window catches the first sun after an eclipse — that is where the eclipse ends, Adrian. Not a building. A morning.',
    ],
    choices: [
      { text: '“The crypt?”', next: 'elena-crypt', set: { elenaToldLighthouse: true } },
      { text: '“The bell?”', next: 'elena-bell', set: { elenaToldLighthouse: true } },
      { text: '“I should keep looking.”', next: null, set: { elenaToldLighthouse: true } },
    ],
  },
  'elena-crypt': {
    speaker: 'Elena Marsh',
    lines: [
      'Below the altar is the crypt — and in it, the true deed. My father’s own hand, signed in 1909. The deed in Harrow’s vault is a copy, forged the day after I "died".',
      'The crypt opens for the day the sun died and the hour it died: the fourteenth, and the eleventh hour. I left a note on the altar, in case I forgot — and Harrow pinned his own number to the door. The year is never the answer here.',
    ],
    choices: [
      { text: '“The bell?”', next: 'elena-bell', set: { elenaToldCrypt: true } },
      { text: '“I will open the crypt.”', next: null, set: { elenaToldCrypt: true } },
    ],
  },
  'elena-bell': {
    speaker: 'Elena Marsh',
    lines: [
      'The bell in the tower — it has not rung in fifteen years. The hymn board beside it gives the rhythm: long, short, long — the rhythm of the eclipse: dark, light, dark.',
      'Ring it true, and the tower light will burn again — and I will come down from the tower, into the light, and we will decide what happens next. Together.',
    ],
    choices: [
      { text: '“The crypt first.”', next: 'elena-crypt', set: { elenaToldBell: true } },
      { text: '“Then I will ring it.”', next: null, set: { elenaToldBell: true } },
    ],
  },
  'elena-elena': {
    speaker: 'Elena Marsh',
    lines: [
      'You are here, Adrian. You walked the forest road, and you read every clue I left. Fifteen years, and the first person to find me is the one I wrote to.',
      'The crypt is below the altar — the true deed is in it. And the bell, when it is rung true, will light the tower. Do both, and then come back to me.',
    ],
    choices: [
      { text: '“The crypt.”', next: 'elena-crypt' },
      { text: '“The bell.”', next: 'elena-bell' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'elena-final': {
    speaker: 'Elena Marsh',
    lines: [
      'The bell rings — long, short, long — and the tower light burns, gold and steady, for the first time in fifteen years. And here I am, Adrian. In the light. Alive.',
      'Harrow is arrested, the Gazette has printed the truth, and the town knows my name again. The house is mine again — the hill is mine again. The only question left is what we do now. Together.',
    ],
    choices: [
      { text: '“Take her hand. Walk her home into the morning.” [REUNION ending]', next: 'ending-reunion', set: { elenaFinalDone: true, ch7Choice: 'reunion' } },
      { text: '“Let her go — she stays hidden a little longer, until the town is ready.” [LETTING GO ending]', next: 'ending-lettinggo', set: { elenaFinalDone: true, ch7Choice: 'lettinggo' } },
    ],
  },
  'elena-final-alt': {
    speaker: 'Elena Marsh',
    lines: [
      'The bell rings — long, short, long — and the tower light burns, gold and steady, for the first time in fifteen years. And here I am, Adrian. In the light. Alive.',
      'Harrow signed the confession and walked away from Blackwood, and the truth is out — quietly, so the town does not burn. The house is mine again. The only question left is what we do now. Together.',
    ],
    choices: [
      { text: '“Take her hand. Walk her home into the morning.” [REUNION ending]', next: 'ending-reunion', set: { elenaFinalDone: true, ch7Choice: 'reunion' } },
      { text: '“Let her go — she stays hidden a little longer, until the town is ready.” [LETTING GO ending]', next: 'ending-lettinggo', set: { elenaFinalDone: true, ch7Choice: 'lettinggo' } },
    ],
  },
  'harrow-final-weak': {
    speaker: 'Councillor Harrow',
    lines: [
      'You carry proof, Mr. Vale — but not all of it. The Gazette would laugh at half a story, and the town would call you a liar.',
      'Go back. Read everything — the Gazette, my letter, the hospital\u2019s ledger. When you hold all of it, come back, and we will finish this properly.',
    ],
    choices: [
      { text: '“Then I will find the rest.”', next: null },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'bram-intro': {
    speaker: 'Elias Bram',
    lines: [
      'The station is closed, Mr. Vale. It has been closed since the night of the eclipse — I only keep the lamps lit for the morning train.',
      '...You are the Vale boy. The one the Gazette wrote about this morning. Or the one it did not write about — either way, I know why you are here, and I have been waiting for you for fifteen years.',
    ],
    choices: [
      { text: 'Show him the true deed.', next: 'bram-trust', need: 'trueDeed', set: { metBram: true, bramTrusts: true } },
      { text: '“You knew Elena Marsh?”', next: 'bram-elena', set: { metBram: true } },
      { text: '“I only need the last train.”', next: 'bram-refuse', set: { metBram: true } },
    ],
  },
  'bram-elena': {
    speaker: 'Elias Bram',
    lines: [
      'Elena Marsh. She never rode my trains — but her name rode them, in a sealed crate, the night of the eclipse. Harrow’s men loaded it onto the last train, 23:40, and I wrote the waybill with my own hand.',
      'I have kept that waybill for fifteen years, Mr. Vale. The office door is locked, and the signals are mine to work — but I do not open either of them for strangers.',
    ],
    choices: [
      { text: 'Show him the true deed.', next: 'bram-trust', need: 'trueDeed', set: { bramTrusts: true } },
      { text: '“The office — what opens it?”', next: 'bram-office' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'bram-refuse': {
    speaker: 'Elias Bram',
    lines: [
      'The last train is mine, young man — and it does not answer to strangers, or to haste.',
      'Elena trusted me with her name, in a way. If you are truly her friend, prove it. Show me something of hers — something only the house would have kept.',
    ],
    choices: [
      { text: 'Show him the true deed.', next: 'bram-trust', need: 'trueDeed', set: { bramTrusts: true } },
      { text: '“You knew Elena?”', next: 'bram-elena' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'bram-trust': {
    speaker: 'Elias Bram',
    lines: [
      '...The true deed. Her father’s own hand, 1909. Then you are not one of Harrow’s men — you are hers.',
      'The office is yours, Mr. Vale. The departures board gives the number — but read it like a station master, not like a councillor. And the signal box answers to the order the signals ran the night the last train left.',
    ],
    choices: [
      { text: '“The office — what opens it?”', next: 'bram-office' },
      { text: '“The signals — what order?”', next: 'bram-signals' },
      { text: '“Thank you, Mr. Bram.”', next: null },
    ],
  },
  'bram-office': {
    speaker: 'Elias Bram',
    lines: [
      'The office door opens for the hour the last train left, on eclipse night. The departures board says it — and the clock above the platform stopped at the same hour, so the town would never forget it.',
      'There is a note pinned to the board — Harrow’s hand, I believe — claiming the hour the sun died. Ask yourself which of them ever told the truth.',
    ],
    choices: [
      { text: '“23:40. The last train.”', next: null, set: { bramToldOffice: true } },
      { text: '“The signals?”', next: 'bram-signals' },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'bram-signals': {
    speaker: 'Elias Bram',
    lines: [
      'In the signal box stand three levers: green, amber, red. The night the last train left, they ran in the order the train left by — first green, then amber, then red.',
      'My log, on the wall beside the box, says the same. Work them in that order, and the platform gate will open — and the morning train will be yours.',
    ],
    choices: [
      { text: '“Green, amber, red.”', next: null, set: { bramToldSignals: true } },
      { text: '“I should keep looking.”', next: null },
    ],
  },
  'bram-station': {
    speaker: 'Elias Bram',
    lines: [
      'You read this station like she did, Mr. Vale. The board, the clock, the signals — all of it.',
      'The office holds the waybill, and the signal box holds the train. Finish it — and when you do, come back and tell me what you chose. I have waited fifteen years to hear it.',
    ],
    choices: [
      { text: '“The office, then.”', next: null },
      { text: '“The signals, then.”', next: null },
    ],
  },
  'bram-final': {
    speaker: 'Elias Bram',
    lines: [
      'So. The waybill — Harrow’s own crate, the Marsh papers, to be burned in the city. And a ticket for the morning train.',
      'Fifteen years I kept this station, Mr. Vale — and now you will decide what leaves Blackwood on it. Take the waybill to the city, and the whole country reads the truth. Leave it with me, and Blackwood tells it slowly, in its own time. Choose — and live with it, as I have.',
    ],
    choices: [
      { text: '“Take the waybill. Board the train. The truth rides out.” [THE LAST TRAIN ending]', next: 'ending-departure', set: { bramFinalDone: true, ch8Choice: 'departure' } },
      { text: '“Leave the waybill with Bram. Stay in Blackwood.” [THE STATION KEEPER ending]', next: 'ending-stay', set: { bramFinalDone: true, ch8Choice: 'stay' } },
    ],
  },
  'bram-final-alone': {
    speaker: 'Elias Bram',
    lines: [
      'So. The waybill — Harrow’s own crate, the Marsh papers, to be burned in the city. And a ticket for the morning train.',
      'Elena stays hidden a little longer, Mr. Vale — and that is your choice to carry, not mine. But this waybill is yours now. Take it to the city, and the whole country reads the truth. Leave it with me, and Blackwood tells it slowly, in its own time. Choose.',
    ],
    choices: [
      { text: '“Take the waybill. Board the train. The truth rides out.” [THE LAST TRAIN ending]', next: 'ending-departure', set: { bramFinalDone: true, ch8Choice: 'departure' } },
      { text: '“Leave the waybill with Bram. Stay in Blackwood.” [THE STATION KEEPER ending]', next: 'ending-stay', set: { bramFinalDone: true, ch8Choice: 'stay' } },
    ],
  },
};

export const ENDINGS = {
  truth: {
    title: 'THE TRUTH-SEEKER',
    text: 'Adrian takes the journal. By morning the Gazette prints what the council buried for fifteen years — and Elena Marsh, alive, sends one last letter: "Thank you for believing me."',
    hook: 'But the journal ends with a warning: the truth is in the old library now. Chapter 2 — The Old Library.',
  },
  cautious: {
    title: 'THE CAUTIOUS',
    text: 'Adrian leaves the journal and burns the letter in the cold fireplace. Some truths are safer buried — and Elena Marsh stays alive because no one knows where to look.',
    hook: 'Yet the ashes keep one line, unburned: the old library, March 1914. Chapter 2 — The Old Library.',
  },
  archive: {
    title: 'THE LIBRARIAN\u2019S SECRET',
    text: 'Adrian reads the pulped Gazette aloud, and Mrs. Aldous weeps — fifteen years of keeping the lamps lit, and at last someone came to read. Harrow signed the sealing order before Elena was even missing. The town did not lose her. The town took her.',
    hook: 'Inside the Gazette, folded small: a letter. The observatory on the hill — the eclipse returns in seven days. Chapter 3 — The Observatory.',
  },
  observatory: {
    title: 'THE OBSERVATORY\u2019S SECRET',
    text: 'Adrian lays Harrow\u2019s letter beside the pulped Gazette, and the old astronomer reads them both by lamplight. "Declare her dead." The council sealed the house, burned the newspapers, and built their observatory on her land — and Elena Marsh, alive, watched the sky for fifteen years while they called her a ghost.',
    hook: 'But Elena\u2019s last letter names one more place: the forgotten hospital, where the town kept its other secrets. Chapter 4 — The Forgotten Hospital.',
  },
  hospital: {
    title: 'THE HOSPITAL\u2019S SECRET',
    text: 'Adrian reads the ledger aloud, and Sister Agnes weeps — fifteen years of keeping the lamps lit, and at last someone came to read. Harrow paid this hospital to call Elena dead, and to seal the wing where she was taken below. The town did not lose her. The town bought her.',
    hook: 'But the medical file names one more place: the east wing stairs, and the laboratory below. Chapter 5 — The Underground Laboratory.',
  },
  labTruth: {
    title: 'THE TRUTH, AT LAST',
    text: 'Adrian takes everything to the Gazette — the pulped edition, Harrow\u2019s letter, the hospital ledger, the forged deed, Hart\u2019s confession — and by morning Blackwood reads what it buried for fifteen years. Harrow is arrested on his own doorstep. And at the old lighthouse, where the sun comes back, Elena Marsh is waiting — alive, laughing, and free.',
    hook: 'But Elena’s final letter names one more road — the lighthouse road, through the Dark Forest. Chapter 6 — The Dark Forest.',
  },
  labAlt: {
    title: 'THE PRICE OF TRUTH',
    text: 'Adrian confronts Harrow alone, in the dark beneath the hospital — and lets him live with what he did. No Gazette, no arrest, no burning town. But Harrow signs the confession, returns the house and the hill, and walks away from Blackwood forever. Elena stays hidden a little longer — safe, and waiting for a safer morning.',
    hook: 'But Elena left one more letter — and the lighthouse road runs through the Dark Forest. Chapter 6 — The Dark Forest.',
  },
  forest: {
    title: 'THE FOREST’S SECRET',
    text: 'Adrian follows the red ribbons through the gate, and the old church stands in the clearing beyond — its east window catching the first light of the morning. The warden’s lantern burns behind him, in the fog, like a star that stayed behind.',
    hook: 'The church door stands open. Chapter 7 — The Abandoned Church.',
  },
  reunion: {
    title: 'REUNION',
    text: 'Adrian takes Elena’s hand, and they walk out of the church into the morning — into a town that knows her name again, into a house that is hers again, into a life that waited fifteen years to begin. The eclipse is over. The sun is back.',
    hook: 'But the morning train waits beyond the forest — and the station master has kept one last secret since eclipse night. Chapter 8 — The Railway Station.',
  },
  lettinggo: {
    title: 'LETTING GO',
    text: 'Adrian lets her go — she stays hidden a little longer, safe, until the town is ready. He keeps her secret, and walks back through the forest alone, carrying the true deed. Some truths are worth waiting for. Hers is one of them.',
    hook: 'But the morning train waits beyond the forest — and the station master has kept one last secret since eclipse night. Chapter 8 — The Railway Station.',
  },
  departure: {
    title: 'THE LAST TRAIN',
    text: 'Adrian takes the waybill and the ticket, and boards the morning train as it pulls out of Blackwood — the Marsh papers riding with him, out of the town that tried to burn them. By evening, the city papers print what Blackwood buried for fifteen years. Harrow’s crate never reaches its fire. And somewhere beyond the forest, Elena Marsh is free — because the truth finally left town.',
    hook: 'The story of Blackwood is complete. Eight chapters, one truth — and a train that carried it out into the morning.',
  },
  stay: {
    title: 'THE STATION KEEPER',
    text: 'Adrian leaves the waybill with Elias Bram, and stays in Blackwood. The truth stays in the town — told slowly, in the station master’s own time, to whoever is ready to hear it. The morning train leaves without him, and the platform is quiet again. Some truths are worth waiting for. Blackwood’s is one of them.',
    hook: 'The story of Blackwood is complete. Eight chapters, one truth — and a station master who kept it for fifteen years, and will keep it still.',
  },
};

export const CLUES = {
  letter: { title: 'The letter', text: 'From Elena Marsh — dead fifteen years. It gives coordinates to the Marsh house, and a warning: the town lied.' },
  photo: { title: 'The photograph', text: 'Elena, summer 1914. Back: "March 1914 — the last spring before the dark." The month is March.' },
  solicitor: { title: 'The solicitor\u2019s letter', text: 'The safe was never opened. Its combination is a date the family kept private. The journal is believed to be inside.' },
  journalPage: { title: 'The desk journal page', text: '"Four numbers guard the truth: the day she vanished, and the month the sky went dark." Day + month.' },
  newspaper: { title: 'Gazette, 15 March 1914', text: 'The eclipse darkened the sun at 11:47. Elena, 24, was reported missing the same day. She vanished on the 14th.' },
  watch: { title: 'The broken watch', text: 'Stopped at 11:47 — the hour of the eclipse. Its case bears the eclipse medallion.' },
  medallion: { title: 'The eclipse medallion', text: 'Bronze, dark as a new moon, ringed in gold. The same symbol as the portrait and the watch case.' },
  card: { title: 'The borrower card', text: 'MARSH, Elena — The Eclipse Almanac (1898) — due 14 March 1914. She never returned it. The archive box to open is 1914.' },
  gazette1914: { title: 'Gazette, 14 March 1914', text: 'The pulped morning edition. Councillor Harrow signed the order sealing the Marsh house BEFORE Elena was reported missing.' },
  badge: { title: 'The library badge', text: 'E. MARSH — ASSISTANT LIBRARIAN. Elena worked in this library, and hid the evidence where only a librarian would look.' },
  starlog: { title: 'Elena\u2019s star log', text: '"The Swan hid its third star. I set the drawer to the year the sky went dark." The house was built in 1803 — Harrow\u2019s number is a lie.' },
  chart: { title: 'The star chart', text: 'The Swan\u2019s third star, ringed in Elena\u2019s hand — and beneath it, four numbers: 1914. The year the sky went dark.' },
  harrow: { title: 'Harrow\u2019s letter', text: '"Declare her dead. The Marsh house and the hill are worth more than one girl\u2019s life." Signed by Councillor Harrow, 14 March 1914 — the proof.' },
  finalLetter: { title: 'Elena\u2019s last letter', text: '"Harrow took my name; the town took my house. But the stars keep better records than men. I am alive, and I am waiting where the eclipse ends." The forgotten hospital is named next.' },
  wristband: { title: 'The patient\u2019s wristband', text: 'BECK, T. — bed 7, 14 March 1914. Stamped on it, a star — the third symbol of the night rounds, torn from the chart.' },
  ledger: { title: 'The admission ledger', text: 'The last admission before the east wing was sealed: 22 March 1914. Elena was discharged the same night to the care of Dr. Anselm Hart — below.' },
  medicalFile: { title: 'Elena\u2019s medical file', text: 'Admitted 14 March 1914, eclipse shock, no injury. Discharged the same night to Dr. Hart, below. The east wing stairs are behind the filing cabinet.' },
  labKey: { title: 'Hart\u2019s steel key', text: 'Stamped with a small eclipse: "HART — BELOW." It opens the steel door at the bottom of the east wing stairs.' },
  experimentLog: { title: 'Hart\u2019s experiment log', text: '"First the sun. Then the moon. Then the dark. The vault opens for the month, then the day — never the year." The engine wakes only in the order the eclipse kept.' },
  deed: { title: 'The forged deed', text: 'The Marsh house and the hill, signed in Elena\u2019s name on 15 March 1914 — the day after she was declared dead. The signature is a copy. The witness is Harrow.' },
  confession: { title: 'Hart\u2019s confession', text: '"I built the engine to catch the eclipse, and Harrow used it to catch a girl." Written in 1915, so that someone, someday, reads it aloud.' },
  elenaFinal: { title: 'Elena\u2019s final letter', text: '"I am waiting where the eclipse ends — at the old lighthouse, where the sun comes back. Come and take me home." She is alive, and she is waiting.' },
  wardenLog: { title: 'The warden’s log', text: 'The trail: oak, ash, thorn — the willow’s blue ribbon is a trap. The fireflies dance moon, star, eclipse. The gate remembers the year the light first burned: 1831. Harrow’s 1803 is a lie.' },
  ribbon: { title: 'Elena’s red ribbon', text: 'Tied to an oak branch in the forest — her mark. She left red ribbons along the path, one for each tree she passed.' },
  elenaLantern: { title: 'Elena’s lantern', text: 'Left burning in the clearing, still warm. Inside it, a note in her hand: the gate remembers the year the light first burned.' },
  elenaNote: { title: 'Elena’s note in the clearing', text: '"The gate remembers the year the light first burned. The church is where the eclipse ends — the east window catches the first sun. Come and take me home." The lighthouse road is cut; the church is where she waits.' },
  cryptNote: { title: 'Elena’s note on the altar', text: 'The crypt opens for the day the sun died and the hour it died: the fourteenth, and the eleventh hour. Harrow’s 1914 is a lie — the year is never the answer here.' },
  hymnBoard: { title: 'The hymn board', text: 'The bell answers in threes: long, short, long — the rhythm of the eclipse: dark, light, dark. Ring it true, and the tower light will burn again.' },
  trueDeed: { title: 'The true deed', text: 'The original deed to the Marsh house and the hill, signed by Elena’s father in 1909. The deed in the vault was a copy, forged the day after she "died". The house was never Harrow’s to sell.' },
  timetable: { title: 'The departures board', text: 'The last train of eclipse night left at 23:40 — one crate, sealed, consigned to Harrow. The station clock stopped at the same hour, so the town would never forget it.' },
  waybill: { title: 'Harrow’s waybill', text: 'One crate, sealed — contents: the Marsh papers, to be burned in the city. Loaded onto the last train of eclipse night, 23:40. The station master kept it for fifteen years.' },
};

export const BOARD_LINKS = [
  { a: 'letter', b: 'photo', text: 'Elena wrote the letter — and the photograph proves she was here in March 1914. The date matters.' },
  { a: 'photo', b: 'newspaper', text: 'She vanished on the 14th of March. Day 14, month 03 — the safe\u2019s four numbers: 1403.' },
  { a: 'solicitor', b: 'journalPage', text: 'The combination is a private family date. Day she vanished + month the sky went dark.' },
  { a: 'watch', b: 'medallion', text: 'Both carry the eclipse. The medallion is the key to what the dials guard.' },
  { a: 'card', b: 'watch', text: 'The card says the book was due the morning she vanished. The watch stopped at 11:47 — the hour the sun died. Four numbers: 1147.' },
  { a: 'gazette1914', b: 'newspaper', text: 'The 15 March Gazette says she went missing during the eclipse. The 14 March edition proves the sealing order was signed before that. Harrow arranged it.' },
  { a: 'starlog', b: 'chart', text: 'The log says the Swan hid its third star; the chart rings that star and gives the number beneath it: 1914. The drawer\u2019s four numbers.' },
  { a: 'gazette1914', b: 'harrow', text: 'The Gazette proves Harrow sealed the house before Elena was missing. His own letter says why: the house and the hill were worth more than her life.' },
  { a: 'watch', b: 'starlog', text: 'The watch stopped at 11:47, the hour the sun died. The star log was written in that same hour — the eclipse ties the watch, the log, and the drawer together.' },
  { a: 'ledger', b: 'harrow', text: 'The ledger is Harrow\u2019s own hand: he paid the hospital for the care and the silence of one patient. His letter to the council says why — the house and the hill.' },
  { a: 'medicalFile', b: 'ledger', text: 'The medical file says Elena was discharged to Dr. Hart, below. The ledger says Harrow paid for the sealing of the east wing — the stairs to the laboratory.' },
  { a: 'wristband', b: 'ledger', text: 'The wristband is bed 7 — Thomas Beck, the groundskeeper, brought in the night of the eclipse. The ledger\u2019s torn page is his. He saw what Harrow\u2019s men did.' },
  { a: 'experimentLog', b: 'deed', text: 'Hart\u2019s log says the engine wakes in the order of the eclipse — and the deed proves why it mattered: the Marsh house and the hill, forged the day after she "died."' },
  { a: 'deed', b: 'confession', text: 'The deed is forged in Elena\u2019s name, witnessed by Harrow. Hart\u2019s confession says why: she found the deed, and he let Harrow take her name.' },
  { a: 'harrow', b: 'deed', text: 'Harrow\u2019s letter says "declare her dead" — and the deed, signed the day after, is the reason: the house and the hill were worth more than her life.' },
  { a: 'wardenLog', b: 'ribbon', text: 'The warden’s log says the trail is oak, ash, thorn — and the red ribbon on the oak proves Elena passed this way. The willow’s blue ribbon is a trap.' },
  { a: 'elenaNote', b: 'wardenLog', text: 'The note in the clearing says the gate remembers the year the light first burned — and the warden’s log says the lighthouse was first lit in 1831. Four numbers: 1831.' },
  { a: 'cryptNote', b: 'watch', text: 'The note on the altar says the crypt opens for the day the sun died and the hour it died. The watch stopped at 11:47, on the 14th of March. Four numbers: 1411.' },
  { a: 'trueDeed', b: 'deed', text: 'The true deed is signed by Elena’s father in 1909. The deed in the vault is a copy, forged the day after she "died" — the proof that the house was never Harrow’s.' },
  { a: 'elenaLantern', b: 'elenaFinal', text: 'Her final letter said she waits where the eclipse ends — at the old lighthouse, where the sun comes back. Her lantern, left burning in the clearing, points to the church instead: the east window catches the first sun.' },
  { a: 'timetable', b: 'medicalFile', text: 'The departures board says the last train left at 23:40 on eclipse night. The medical file says Elena was discharged at 23:40 that same night — the hour the last train left, and the hour she was taken below.' },
  { a: 'waybill', b: 'gazette1914', text: 'The waybill says Harrow’s crate held the Marsh papers, to be burned in the city. The Gazette proves he sealed the house before Elena was even missing — the crate was the rest of the proof, leaving town on the last train.' },
];
