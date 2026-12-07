// ECLIPSE — chapter info. Clicking a chapter card opens its story card:
// synopsis, location, main NPC, puzzle and ending counts, and your progress.
// Locked chapters still open — with a teaser and the unlock requirement, so
// no card ever feels dead when clicked. The portrait of Elena Marsh opens
// her own card the same way. Every number shown is read from the real
// chapter data and the real saved progress — nothing is invented.
import { CHAPTERS, ENDINGS } from './story.js';
import { chapterUnlocked } from './save.js';

const AUTO_KEY = 'eclipse-autosave-v1';

// Elena Marsh, as the game itself knows her: 24 (the newspaper), assistant
// librarian (her badge), she charted the eclipse (Vane), she hid the
// evidence where only a librarian would look (her journal), and she waits
// at the old lighthouse, where the sun comes back (her final letter).
const ELENA = {
  kicker: 'THE WOMAN IN THE PORTRAIT',
  title: 'ELENA MARSH',
  meta: 'Assistant Librarian · The Eclipse of 14 March 1914',
  text: 'Elena Marsh, 24 — assistant librarian, astronomer, and the cleverest soul in Blackwood. Declared dead in the eclipse of 14 March 1914 — but her letter reached Adrian Vale fifteen years later, in her own hand. She charted the eclipse, hid the evidence where only a librarian would look, and waits where the eclipse ends — at the old lighthouse, where the sun comes back.',
};

export class ChapterInfo {
  constructor(game) {
    this.game = game;
    this.panel = document.getElementById('chapter-info');
    this.backdrop = document.getElementById('chapter-info-backdrop');
    this.kicker = document.getElementById('chapter-info-kicker');
    this.titleEl = document.getElementById('chapter-info-title');
    this.metaEl = document.getElementById('chapter-info-meta');
    this.textEl = document.getElementById('chapter-info-text');
    this.progressEl = document.getElementById('chapter-info-progress');
    this.beginBtn = document.getElementById('chapter-info-begin');
    this.closeBtn = document.getElementById('chapter-info-close');
    this.current = null;
    this.beginBtn.addEventListener('click', () => {
      const id = this.current;
      if (!id) return;
      this.close();
      this.game.beginChapter(id);
    });
    this.closeBtn.addEventListener('click', () => this.close());
    this.backdrop.addEventListener('click', () => this.close());
  }

  isOpen() {
    return !this.panel.classList.contains('hidden');
  }

  openChapter(chapterId) {
    const ch = CHAPTERS.find((c) => c.id === chapterId);
    if (!ch) return;
    this.current = chapterId;
    const unlocked = chapterUnlocked(this.game.progress, ch.id);
    const req = ch.requires ? CHAPTERS.find((c) => c.id === ch.requires) : null;
    this.kicker.textContent = unlocked ? `CHAPTER ${ch.num}` : `CHAPTER ${ch.num} · LOCKED`;
    this.titleEl.textContent = ch.title;
    if (unlocked) {
      const p = ch.puzzles.length;
      const e = ch.endings;
      this.metaEl.textContent = `${ch.location} · ${ch.npc} · ${p} puzzle${p === 1 ? '' : 's'} · ${e} ending${e === 1 ? '' : 's'}`;
      this.textEl.textContent = ch.synopsis;
      this.progressEl.textContent = this.progressLine(ch);
      this.beginBtn.classList.remove('hidden');
      this.beginBtn.disabled = false;
      this.beginBtn.textContent = `BEGIN CHAPTER ${ch.num}`;
    } else {
      this.metaEl.textContent = ch.location;
      this.textEl.textContent = ch.desc;
      this.progressEl.textContent = `🔒 Locked — Complete Chapter ${req ? req.num : 1} (${req ? req.title : ''}) to unlock.`;
      this.beginBtn.classList.remove('hidden');
      this.beginBtn.disabled = true;
      this.beginBtn.textContent = '🔒 LOCKED';
    }
    this.panel.classList.remove('hidden');
    this.backdrop.classList.remove('hidden');
  }

  openElena() {
    this.current = null;
    this.kicker.textContent = ELENA.kicker;
    this.titleEl.textContent = ELENA.title;
    this.metaEl.textContent = ELENA.meta;
    this.textEl.textContent = ELENA.text;
    this.progressEl.textContent = '';
    this.beginBtn.classList.add('hidden');
    this.panel.classList.remove('hidden');
    this.backdrop.classList.remove('hidden');
  }

  close() {
    this.current = null;
    this.panel.classList.add('hidden');
    this.backdrop.classList.add('hidden');
  }

  // Progress is read, never guessed: completed chapters come from the saved
  // progress; a chapter in progress reads its solved puzzles from the
  // autosave snapshot — without restoring it.
  progressLine(ch) {
    const p = this.game.progress;
    if (p.completed.includes(ch.id)) {
      const endingId = p.endings[ch.id];
      const endingTitle = endingId && ENDINGS[endingId] ? ENDINGS[endingId].title : null;
      return `✓ COMPLETE — Puzzles solved ${ch.puzzles.length}/${ch.puzzles.length}${endingTitle ? ` · Ending: ${endingTitle}` : ''}`;
    }
    let snap = null;
    try {
      snap = JSON.parse(localStorage.getItem(AUTO_KEY) || 'null');
    } catch {
      snap = null;
    }
    if (snap && snap.chapter === ch.id && snap.puzzles) {
      const solved = ch.puzzles.filter((k) => snap.puzzles[k]).length;
      if (solved > 0) return `Puzzles solved ${solved}/${ch.puzzles.length}`;
    }
    return 'Not started — your progress autosaves.';
  }
}
