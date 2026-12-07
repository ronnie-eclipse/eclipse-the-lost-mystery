// ECLIPSE — save & progress. Autosave after every meaningful action, three manual
// slots, and chapter progress: unlocked chapters, completed endings, and flags and
// inventory that carry from one chapter to the next.
import { CHAPTERS } from './story.js';

const AUTO_KEY = 'eclipse-autosave-v1';
const SLOT_KEY = (n) => `eclipse-save-${n}-v1`;
const PROGRESS_KEY = 'eclipse-progress-v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { completed: [], endings: {}, chaptersUnlocked: ['ch1'] };
    const p = JSON.parse(raw);
    if (!Array.isArray(p.chaptersUnlocked)) p.chaptersUnlocked = ['ch1'];
    return p;
  } catch {
    return { completed: [], endings: {}, chaptersUnlocked: ['ch1'] };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch { /* storage unavailable: the game still plays */ }
}

export function unlockChapter(progress, id) {
  if (!progress.chaptersUnlocked.includes(id)) progress.chaptersUnlocked.push(id);
  saveProgress(progress);
}

export function chapterUnlocked(progress, id) {
  const ch = CHAPTERS.find((c) => c.id === id);
  if (!ch) return false;
  if (ch.unlocked) return true;
  return progress.chaptersUnlocked.includes(id);
}

export class SaveSystem {
  constructor(game) {
    this.game = game;
  }

  snapshot() {
    const s = this.game.state;
    return {
      version: 1,
      chapter: s.chapter,
      scene: s.scene,
      playerX: this.game.player.x,
      flags: { ...s.flags },
      inventory: [...s.inventory],
      clues: [...s.clues],
      boardLinks: [...(s.boardLinks || [])],
      puzzles: { ...s.puzzles },
      visited: [...s.visited],
      savedAt: new Date().toISOString(),
      playMinutes: Math.round((Date.now() - s.startedAt) / 60000),
    };
  }

  restore(data) {
    const s = this.game.state;
    s.chapter = data.chapter || 'ch1';
    s.scene = data.scene || 'exterior';
    this.game.player.x = data.playerX || 180;
    this.game.player.targetX = null;
    s.flags = { ...data.flags };
    s.inventory = [...(data.inventory || [])];
    s.clues = [...(data.clues || [])];
    s.boardLinks = [...(data.boardLinks || [])];
    s.puzzles = { ...data.puzzles };
    s.visited = [...(data.visited || [])];
    s.startedAt = Date.now() - (data.playMinutes || 0) * 60000;
  }

  autosave() {
    try {
      localStorage.setItem(AUTO_KEY, JSON.stringify(this.snapshot()));
    } catch { /* ignore */ }
  }

  hasAutosave() {
    try {
      return !!localStorage.getItem(AUTO_KEY);
    } catch {
      return false;
    }
  }

  loadAutosave() {
    try {
      const raw = localStorage.getItem(AUTO_KEY);
      if (!raw) return false;
      this.restore(JSON.parse(raw));
      return true;
    } catch {
      return false;
    }
  }

  saveSlot(n) {
    try {
      localStorage.setItem(SLOT_KEY(n), JSON.stringify(this.snapshot()));
      return true;
    } catch {
      return false;
    }
  }

  loadSlot(n) {
    try {
      const raw = localStorage.getItem(SLOT_KEY(n));
      if (!raw) return false;
      this.restore(JSON.parse(raw));
      return true;
    } catch {
      return false;
    }
  }

  slotInfo(n) {
    try {
      const raw = localStorage.getItem(SLOT_KEY(n));
      if (!raw) return null;
      const d = JSON.parse(raw);
      return {
        scene: d.scene,
        savedAt: d.savedAt,
        items: (d.inventory || []).length,
        clues: (d.clues || []).length,
      };
    } catch {
      return null;
    }
  }
}
