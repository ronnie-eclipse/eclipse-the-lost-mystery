// ECLIPSE — the player character. Click-to-move with a natural walk: the stride
// length and the footstep sounds follow the ground, and the figure never slides.
export class Player {
  constructor() {
    this.x = 180;
    this.targetX = null;
    this.facing = 1;
    this.phase = 0;
    this.walking = false;
    this.fast = false;
    this.lastStep = 0;
  }

  walkTo(x, fast) {
    this.targetX = x;
    this.fast = !!fast;
  }

  stop() {
    this.targetX = null;
    this.walking = false;
  }

  update(dt, scene, audio) {
    if (this.targetX === null) {
      this.walking = false;
      this.phase += dt * 0.6; // idle breathing
      return;
    }
    const speed = this.fast ? 380 : 140;
    const dx = this.targetX - this.x;
    if (Math.abs(dx) < 4) {
      this.x = this.targetX;
      this.targetX = null;
      this.walking = false;
      return;
    }
    this.facing = dx > 0 ? 1 : -1;
    const step = Math.sign(dx) * speed * dt;
    this.x += Math.abs(step) > Math.abs(dx) ? dx : step;
    this.walking = true;
    // One full stride cycle covers ~64px; the phase drives legs, arms and bob.
    this.phase += (Math.abs(step) / 32) * Math.PI;
    // A footstep sound each time a foot lands (every half cycle), timed to the surface.
    const half = Math.floor(this.phase / Math.PI);
    if (half !== this.lastStep) {
      this.lastStep = half;
      if (audio) audio.footstep(scene.surface || 'wood');
    }
  }
}
