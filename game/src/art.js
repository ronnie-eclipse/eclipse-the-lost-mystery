// ECLIPSE — painted art. Every background is drawn in code, in a realistic painted
// style: true one-point perspective per room, lifelike proportions, warm lamp light
// with soft shadows, moonlight, wet reflections and thin fog. No borrowed images.
import { SCENES } from './story.js';

export const W = 1280;
export const H = 720;

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// Deterministic pseudo-random from an integer seed (stable frames for screenshots).
export function srand(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function softShadow(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function vignette(ctx, strength) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function fogLayer(ctx, t, seed, alpha, yBase) {
  const r = srand(seed);
  for (let i = 0; i < 7; i++) {
    const bx = r() * W;
    const bw = 260 + r() * 320;
    const bh = 26 + r() * 30;
    const drift = Math.sin(t * 0.11 + i * 1.7) * 40;
    const g = ctx.createRadialGradient(bx + drift, yBase + r() * 120, 10, bx + drift, yBase + r() * 120, bw / 2);
    g.addColorStop(0, `rgba(200,205,220,${alpha})`);
    g.addColorStop(1, 'rgba(200,205,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(bx + drift, yBase + 40 + (i % 3) * 46, bw / 2, bh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Rain: streaks + ground splashes, seeded so a staged frame is stable.
const RAIN = [];
{
  const r = srand(1914);
  for (let i = 0; i < 260; i++) RAIN.push({ x: r() * W, y: r() * H, l: 14 + r() * 22, s: 620 + r() * 420, o: 0.12 + r() * 0.25 });
}
function drawRain(ctx, t, dt) {
  ctx.save();
  ctx.lineWidth = 1.2;
  for (const d of RAIN) {
    const y = (d.y + t * d.s) % (H + 40) - 20;
    ctx.strokeStyle = `rgba(190,205,230,${d.o})`;
    ctx.beginPath();
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 4, y + d.l);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- exterior ----
export function drawExterior(ctx, t, state) {
  // Night sky: cold blue, an eclipsed moon low over the roof — the game's emblem.
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, '#0a0e1c');
  sky.addColorStop(0.55, '#141b30');
  sky.addColorStop(1, '#232c44');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.62);
  // Stars, faint through cloud.
  const r = srand(77);
  ctx.fillStyle = 'rgba(220,228,245,0.7)';
  for (let i = 0; i < 90; i++) {
    const a = 0.15 + r() * 0.5;
    ctx.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 0.7 + i));
    ctx.fillRect(r() * W, r() * H * 0.4, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
  // Eclipsed moon: black disc ringed in pale gold, with a thin corona.
  const mx = 980, my = 110;
  const corona = ctx.createRadialGradient(mx, my, 20, mx, my, 110);
  corona.addColorStop(0, 'rgba(232,211,150,0.5)');
  corona.addColorStop(0.4, 'rgba(232,211,150,0.14)');
  corona.addColorStop(1, 'rgba(232,211,150,0)');
  ctx.fillStyle = corona;
  ctx.fillRect(mx - 120, my - 120, 240, 240);
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0e1c';
  ctx.beginPath(); ctx.arc(mx + 6, my - 3, 31, 0, Math.PI * 2); ctx.fill();
  // Distant tree line, black against the sky.
  ctx.fillStyle = '#0b0f1a';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 400 - Math.sin(x * 0.021) * 26 - ((x * 37) % 29));
  ctx.lineTo(W, 470); ctx.lineTo(0, 470); ctx.closePath(); ctx.fill();

  // The house: dark stone mass, one-point perspective toward the door.
  const house = ctx.createLinearGradient(620, 150, 1080, 620);
  house.addColorStop(0, '#232733');
  house.addColorStop(1, '#12151f');
  ctx.fillStyle = house;
  ctx.beginPath();
  ctx.moveTo(640, 600); ctx.lineTo(640, 210); ctx.lineTo(700, 150);
  ctx.lineTo(1040, 150); ctx.lineTo(1100, 210); ctx.lineTo(1100, 600);
  ctx.closePath(); ctx.fill();
  // Roof.
  ctx.fillStyle = '#0d0f16';
  ctx.beginPath();
  ctx.moveTo(620, 215); ctx.lineTo(700, 145); ctx.lineTo(1040, 145);
  ctx.lineTo(1120, 215); ctx.closePath(); ctx.fill();
  // Chimney with thin smoke.
  ctx.fillStyle = '#171a24';
  ctx.fillRect(1010, 90, 34, 70);
  ctx.save();
  ctx.globalAlpha = 0.16 + 0.05 * Math.sin(t * 0.5);
  ctx.fillStyle = '#c8ccd8';
  ctx.beginPath();
  ctx.ellipse(1035 + Math.sin(t * 0.4) * 12, 60, 16, 26, 0.2, 0, Math.PI * 2);
  ctx.ellipse(1048 + Math.sin(t * 0.4 + 1) * 16, 30, 22, 30, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Windows: dark, except one warm lit window (the focal point).
  const win = (x, y, lit) => {
    ctx.fillStyle = lit ? '#ffbf5e' : '#0a0c12';
    ctx.fillRect(x, y, 64, 92);
    ctx.strokeStyle = lit ? '#3a2c14' : '#1c2029';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 64, 92);
    ctx.beginPath();
    ctx.moveTo(x + 32, y); ctx.lineTo(x + 32, y + 92);
    ctx.moveTo(x, y + 46); ctx.lineTo(x + 64, y + 46);
    ctx.stroke();
    if (lit) {
      const g = ctx.createRadialGradient(x + 32, y + 46, 8, x + 32, y + 46, 130);
      g.addColorStop(0, 'rgba(255,191,94,0.4)');
      g.addColorStop(1, 'rgba(255,191,94,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 100, y - 90, 270, 280);
      // A figure passes the lit window, once every few seconds.
      const ph = (t % 9) / 9;
      if (ph > 0.25 && ph < 0.55) {
        ctx.fillStyle = 'rgba(8,6,10,0.9)';
        const fx = x + 8 + (ph - 0.25) / 0.3 * 52;
        ctx.fillRect(fx, y + 30, 12, 62);
        ctx.beginPath(); ctx.arc(fx + 6, y + 22, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  };
  win(690, 230, false); win(990, 230, false);
  win(820, 230, true);
  win(690, 380, false); win(990, 380, false);
  // Door, ajar, spilling warm light onto the steps.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(838, 430, 84, 170);
  ctx.fillStyle = '#ffbf5e';
  ctx.fillRect(878, 430, 12, 170);
  const spill = ctx.createLinearGradient(880, 500, 880, 640);
  spill.addColorStop(0, 'rgba(255,191,94,0.35)');
  spill.addColorStop(1, 'rgba(255,191,94,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(880, 500); ctx.lineTo(940, 640); ctx.lineTo(820, 640); ctx.closePath(); ctx.fill();

  // Wet ground: dark, with reflections of the moon and the lit window.
  const ground = ctx.createLinearGradient(0, 470, 0, H);
  ground.addColorStop(0, '#1a2027');
  ground.addColorStop(1, '#0a0d13');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 470, W, H - 470);
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#e8d396';
  ctx.fillRect(mx - 8, 480, 16, 120);
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#ffbf5e';
  ctx.fillRect(820, 500, 64, 100);
  ctx.restore();
  // Path stones, converging toward the door (perspective).
  ctx.fillStyle = '#2c3138';
  for (let i = 0; i < 7; i++) {
    const y = 520 + i * 26;
    const w = lerp(150, 60, i / 7);
    const x = 880 - w / 2 + (i % 2 ? 8 : -8);
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Iron gate, left of the path.
  ctx.strokeStyle = '#0c0e13';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(560, 600); ctx.lineTo(560, 380);
  ctx.moveTo(730, 600); ctx.lineTo(730, 380);
  ctx.moveTo(560, 400); ctx.lineTo(730, 400);
  ctx.moveTo(560, 490); ctx.lineTo(730, 490);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let x = 580; x < 730; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x, 380); ctx.stroke();
  }
  // Mailbox on its post, right of the gate.
  ctx.fillStyle = '#1c1a16';
  ctx.fillRect(108, 500, 12, 100);
  ctx.fillStyle = '#2e2a22';
  ctx.beginPath();
  ctx.moveTo(70, 500); ctx.lineTo(70, 460); ctx.quadraticCurveTo(115, 440, 160, 460);
  ctx.lineTo(160, 500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(140, 470, 14, 22);
  // Overgrown roses, right side.
  const rr = srand(41);
  for (let i = 0; i < 26; i++) {
    const x = 1080 + rr() * 190, y = 520 + rr() * 90;
    ctx.strokeStyle = '#14201a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.quadraticCurveTo(x + 8, y, x + 4, y - 14); ctx.stroke();
    ctx.fillStyle = '#5a1f24';
    ctx.beginPath(); ctx.arc(x + 4, y - 16, 5, 0, Math.PI * 2); ctx.fill();
  }
  drawRain(ctx, t);
  fogLayer(ctx, t, 9, 0.05, 480);
  vignette(ctx, 0.5);
}

// ------------------------------------------------------------------- foyer ----
export function drawFoyer(ctx, t, state) {
  // Walls: warm dark wood, one-point perspective to the portrait (the focal point).
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#33241a');
  wall.addColorStop(0.55, '#3d2c1c');
  wall.addColorStop(1, '#241a10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Side walls converge to the portrait.
  ctx.fillStyle = '#2a1d11';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, 90); ctx.lineTo(300, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(980, 90); ctx.lineTo(980, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Framed paintings on the side walls, catching the lamplight.
  const sidePainting = (x, y, w, h) => {
    ctx.fillStyle = '#4a3418';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    // A small moonlit landscape inside: pale moon, dark hills, a still lake.
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#2a3a55');
    g.addColorStop(0.55, '#5a4a35');
    g.addColorStop(1, '#1c1410');
    ctx.fillStyle = g;
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    ctx.fillStyle = '#e8ddc8';
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + 26, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14100a';
    ctx.beginPath(); ctx.moveTo(x + 8, y + h - 30);
    ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.45, x + w - 8, y + h - 26);
    ctx.lineTo(x + w - 8, y + h - 8); ctx.lineTo(x + 8, y + h - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(232,221,200,0.5)';
    ctx.fillRect(x + w * 0.6, y + h - 22, 14, 2);
  };
  sidePainting(60, 150, 110, 140);
  sidePainting(1110, 150, 110, 140);
  // Wainscoting lines converging to the vanishing point (640, 300).
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 560 + i * 26;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Floor: wooden boards in perspective, reflecting the chandelier.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#4a3620');
  floor.addColorStop(1, '#2e2012');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const x0 = lerp(0, 620, i / 14);
    ctx.beginPath(); ctx.moveTo(x0, 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  // A deep-red runner rug, converging toward the portrait — the floor's focal line.
  ctx.fillStyle = '#5a1f1e';
  ctx.beginPath();
  ctx.moveTo(560, 560); ctx.lineTo(720, 560); ctx.lineTo(820, H); ctx.lineTo(460, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(575, 565); ctx.lineTo(705, 565); ctx.lineTo(790, H); ctx.lineTo(490, H); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(600, 600, 80, 8);
  // Floor lamp, left corner — warm light for the side table and the player.
  const lampGlow = ctx.createRadialGradient(95, 480, 8, 95, 480, 220);
  lampGlow.addColorStop(0, 'rgba(255,190,100,0.4)');
  lampGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(-40, 260, 280, 440);
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(95, 600); ctx.lineTo(95, 440); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.moveTo(72, 440); ctx.lineTo(118, 440); ctx.lineTo(106, 408); ctx.lineTo(84, 408); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,210,120,0.95)';
  ctx.beginPath(); ctx.ellipse(95, 444, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#ffbf5e';
  ctx.beginPath();
  ctx.ellipse(640, 640, 130, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Chandelier: the warm heart of the room, candles flickering.
  const flick = 0.85 + 0.15 * Math.sin(t * 9.3) * Math.sin(t * 5.1);
  const glow = ctx.createRadialGradient(640, 120, 10, 640, 120, 420);
  glow.addColorStop(0, `rgba(255,190,100,${0.5 * flick})`);
  glow.addColorStop(0.5, `rgba(255,170,80,${0.16 * flick})`);
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(180, -40, 920, 560);
  ctx.strokeStyle = '#14100a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 60); ctx.stroke();
  // Brass ring and arms, catching the candlelight.
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(640, 78, 90, 14, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath(); ctx.ellipse(640, 78, 90, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(640, 78); ctx.quadraticCurveTo(640 + i * 22, 60, 640 + i * 34, 52 - Math.abs(i) * 4); ctx.stroke();
  }
  for (let i = -2; i <= 2; i++) {
    const cx = 640 + i * 34;
    ctx.fillStyle = '#e8ddc8';
    ctx.fillRect(cx - 3, 46 - Math.abs(i) * 4, 6, 26);
    ctx.fillStyle = `rgba(255,200,90,${0.9 * flick})`;
    ctx.beginPath(); ctx.ellipse(cx, 40 - Math.abs(i) * 4, 4, 8 + 2 * Math.sin(t * 11 + i), 0, 0, Math.PI * 2); ctx.fill();
  }
  // Grand staircase, left, rising into darkness — treads lit by the floor lamp.
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.moveTo(60, 600); ctx.lineTo(60, 200); ctx.lineTo(240, 120); ctx.lineTo(240, 600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3620';
  for (let i = 0; i < 9; i++) {
    const y = 560 - i * 44;
    const x0 = 70 + i * 4;
    ctx.fillRect(x0, y, 150 - i * 8, 16);
    ctx.fillStyle = 'rgba(255,190,100,0.10)';
    ctx.fillRect(x0, y, 150 - i * 8, 4);
    ctx.fillStyle = '#4a3620';
  }
  ctx.strokeStyle = '#0e0a06';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(240, 130); ctx.lineTo(240, 600); ctx.stroke();
  // Boarded upper landing, fresh nails — a quieter mark than before.
  ctx.fillStyle = '#2e2115';
  ctx.fillRect(60, 120, 180, 90);
  ctx.strokeStyle = '#4a3620';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(80, 140); ctx.lineTo(220, 190); ctx.moveTo(220, 140); ctx.lineTo(80, 190); ctx.stroke();
  // Portrait of Elena — the focal point, lit by the chandelier.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#4a3418';
  ctx.fillRect(520, 130, 240, 300);
  ctx.restore();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 6;
  ctx.strokeRect(520, 130, 240, 300);
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 2;
  ctx.strokeRect(532, 142, 216, 276);
  drawPortraitFace(ctx, 640, 280, 1, 'elena');
  // Portrait plaque.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(585, 442, 110, 26);
  ctx.fillStyle = '#c9a86a';
  ctx.font = '13px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ELENA MARSH', 640, 460);
  // Side table with the photograph, left.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(140, 520, 110, 12);
  ctx.fillRect(188, 532, 10, 70);
  ctx.save();
  ctx.translate(195, 500);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(-22, -26, 44, 52);
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(-18, -22, 36, 44);
  ctx.fillStyle = '#3a4a5a';
  ctx.fillRect(-18, -22, 36, 20);
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(-6, -4, 12, 26);
  ctx.restore();
  // Coat stand with torch, right.
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(1020, 600); ctx.lineTo(1020, 430); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(980, 450); ctx.lineTo(1060, 450); ctx.stroke();
  ctx.fillStyle = '#3a2e20';
  ctx.beginPath(); ctx.ellipse(1020, 452, 26, 40, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(1042, 440, 14, 34);
  ctx.beginPath(); ctx.arc(1049, 474, 9, 0, Math.PI * 2); ctx.fill();
  // Study door, right, ajar with lamplight.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(1120, 300, 110, 300);
  ctx.fillStyle = '#ffbf5e';
  ctx.fillRect(1216, 300, 8, 300);
  ctx.strokeStyle = '#120d08';
  ctx.lineWidth = 3;
  ctx.strokeRect(1120, 300, 110, 300);
  // Front door, left-centre.
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(280, 330, 110, 270);
  ctx.strokeStyle = '#0e0a06';
  ctx.strokeRect(280, 330, 110, 270);
  // Silas, standing by the door, if he is in the room.
  if (state.flags.metSilas || state.scene === 'foyer') drawSilas(ctx, 850, 600, t, state.flags.silasCold ? 'cold' : 'neutral');
  // Moonlight shaft from the high window, cold against the warm chandelier —
  // and a wider pool of chandelier light on the floor, so the room reads warm
  // at the centre and cold at the edges.
  const moonShaft = ctx.createLinearGradient(1180, 0, 900, 620);
  moonShaft.addColorStop(0, 'rgba(180,200,235,0.10)');
  moonShaft.addColorStop(1, 'rgba(180,200,235,0)');
  ctx.fillStyle = moonShaft;
  ctx.beginPath(); ctx.moveTo(1120, 0); ctx.lineTo(1240, 0); ctx.lineTo(1020, 620); ctx.lineTo(880, 620); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#b8c8eb';
  ctx.beginPath(); ctx.ellipse(960, 640, 110, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#ffbf5e';
  ctx.beginPath(); ctx.ellipse(640, 645, 190, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Thin fog at floor level.
  fogLayer(ctx, t, 21, 0.045, 560);
  vignette(ctx, 0.42);
}

// ------------------------------------------------------------------- study ----
export function drawStudy(ctx, t, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#1e150e');
  wall.addColorStop(0.6, '#2a1d12');
  wall.addColorStop(1, '#160f08');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#181008';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, 90); ctx.lineTo(260, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1020, 90); ctx.lineTo(1020, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Floor with perspective boards.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#33241a');
  floor.addColorStop(1, '#201409');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  // Window, right, with moonlight shaft — cold blue against the warm room.
  ctx.fillStyle = '#0a0e1c';
  ctx.fillRect(1080, 120, 130, 220);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 5;
  ctx.strokeRect(1080, 120, 130, 220);
  ctx.beginPath(); ctx.moveTo(1145, 120); ctx.lineTo(1145, 340); ctx.moveTo(1080, 230); ctx.lineTo(1210, 230); ctx.stroke();
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(1145, 175, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0e1c';
  ctx.beginPath(); ctx.arc(1150, 172, 24, 0, Math.PI * 2); ctx.fill();
  const shaft = ctx.createLinearGradient(1080, 230, 900, 620);
  shaft.addColorStop(0, 'rgba(180,200,235,0.14)');
  shaft.addColorStop(1, 'rgba(180,200,235,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath(); ctx.moveTo(1090, 240); ctx.lineTo(1200, 240); ctx.lineTo(980, 620); ctx.lineTo(820, 620); ctx.closePath(); ctx.fill();
  // Bookshelf, left — the focal mass, with one dark gap.
  ctx.fillStyle = '#1e130a';
  ctx.fillRect(90, 180, 220, 420);
  for (let s = 0; s < 5; s++) {
    const y = 210 + s * 78;
    ctx.fillStyle = '#2a1c0e';
    ctx.fillRect(100, y, 200, 8);
    const r = srand(100 + s);
    for (let b = 0; b < 9; b++) {
      if (s === 2 && b === 5) continue; // the gap
      const h = 52 + r() * 14;
      const cols = ['#38220f', '#28301c', '#1e2a3c', '#413415', '#2e1e28', '#452410'];
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      ctx.fillRect(106 + b * 21, y - h + 6, 16, h);
    }
  }
  // Warm lamplight washes over the shelf, so the spines read as lit wood, not flat colour.
  const shelfWash = ctx.createRadialGradient(200, 380, 20, 200, 380, 320);
  shelfWash.addColorStop(0, 'rgba(255,190,100,0.10)');
  shelfWash.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = shelfWash;
  ctx.fillRect(90, 180, 220, 420);
  // Fireplace, centre-right, cold ash.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(700, 380, 180, 220);
  ctx.fillStyle = '#120d08';
  ctx.fillRect(730, 440, 120, 160);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.ellipse(790, 580, 44, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(820, 560);
  ctx.rotate(0.4);
  ctx.fillRect(-12, -8, 24, 16);
  ctx.restore();
  // The desk — the room's focal point, lamplit.
  const lampGlow = ctx.createRadialGradient(530, 380, 10, 530, 380, 380);
  lampGlow.addColorStop(0, 'rgba(255,190,100,0.42)');
  lampGlow.addColorStop(0.55, 'rgba(255,170,80,0.12)');
  lampGlow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(150, 60, 760, 620);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(380, 480, 300, 18);
  ctx.fillStyle = '#2a1808';
  ctx.fillRect(395, 498, 22, 102);
  ctx.fillRect(643, 498, 22, 102);
  ctx.fillStyle = '#4a2e16';
  ctx.fillRect(470, 498, 120, 60); // drawer front
  ctx.strokeStyle = '#1c1006';
  ctx.lineWidth = 2;
  ctx.strokeRect(470, 498, 120, 60);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(530, 528, 6, 0, Math.PI * 2); ctx.fill();
  // Inkwell, blotter, papers on the desk.
  ctx.fillStyle = '#0e0a06';
  ctx.beginPath(); ctx.ellipse(420, 472, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(600, 470);
  ctx.rotate(-0.06);
  ctx.fillRect(-34, -20, 68, 40);
  ctx.strokeStyle = '#8a7c5e';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-28, -12 + i * 8); ctx.lineTo(28, -12 + i * 8); ctx.stroke(); }
  ctx.restore();
  // Brass desk lamp.
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(480, 480); ctx.lineTo(480, 420); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.moveTo(458, 420); ctx.lineTo(502, 420); ctx.lineTo(490, 396); ctx.lineTo(470, 396); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,200,90,0.9)';
  ctx.beginPath(); ctx.ellipse(480, 424, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Wall safe, set into the panelling.
  ctx.fillStyle = '#1a1a1c';
  ctx.fillRect(950, 300, 170, 240);
  ctx.strokeStyle = '#6a5a2a';
  ctx.lineWidth = 5;
  ctx.strokeRect(950, 300, 170, 240);
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(968, 318, 134, 120);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(1035, 378, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1c';
  ctx.beginPath(); ctx.arc(1035, 378, 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1035, 378); ctx.lineTo(1035 + 14, 378 - 10); ctx.stroke();
  // Eclipse engraved above the safe.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1035, 282, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0e0a06';
  ctx.beginPath(); ctx.arc(1038, 280, 10, 0, Math.PI * 2); ctx.fill();
  // Nailed box under the desk.
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(330, 540, 110, 70);
  ctx.strokeStyle = '#1c1006';
  ctx.strokeRect(330, 540, 110, 70);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(356, 566, 6, 6);
  ctx.fillRect(408, 566, 6, 6);
  // Dust motes in the lamplight.
  const dr = srand(55);
  ctx.fillStyle = 'rgba(255,220,150,0.5)';
  for (let i = 0; i < 26; i++) {
    const x = 380 + dr() * 320;
    const y = 300 + dr() * 260;
    ctx.globalAlpha = 0.15 + 0.3 * Math.abs(Math.sin(t * 0.4 + i));
    ctx.fillRect(x, y + Math.sin(t * 0.3 + i * 2) * 6, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Dying embers in the fireplace — the fire was put out in a hurry, but the
  // coals still breathe, and their glow warms the floor in front of the hearth.
  const emberFlick = 0.7 + 0.3 * Math.sin(t * 3.1) * Math.sin(t * 1.7);
  const emberGlow = ctx.createRadialGradient(790, 520, 6, 790, 520, 90);
  emberGlow.addColorStop(0, `rgba(255,120,40,${0.35 * emberFlick})`);
  emberGlow.addColorStop(0.6, `rgba(255,90,30,${0.12 * emberFlick})`);
  emberGlow.addColorStop(1, 'rgba(255,90,30,0)');
  ctx.fillStyle = emberGlow;
  ctx.fillRect(690, 420, 200, 180);
  const er = srand(31);
  ctx.fillStyle = `rgba(255,150,60,${0.8 * emberFlick})`;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(760 + er() * 60, 560 + er() * 24, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.globalAlpha = 0.08 * emberFlick;
  ctx.fillStyle = '#ff7a28';
  ctx.beginPath(); ctx.ellipse(790, 625, 120, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  fogLayer(ctx, t, 31, 0.04, 560);
  vignette(ctx, 0.52);
}

export function drawLibrary(ctx, t, state) {
  // The Blackwood Old Library: deep green wainscoting, tall rain-streaked
  // windows, the card catalogue, the newspaper archive, and the reading desk
  // where Elena Marsh worked. The focal light is the moon through the windows.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#1c2418');
  wall.addColorStop(0.55, '#26301f');
  wall.addColorStop(1, '#141a10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#182012';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(240, 90); ctx.lineTo(240, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1040, 90); ctx.lineTo(1040, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Floor boards.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#2e2418');
  floor.addColorStop(1, '#1c130a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  // Tall windows, centre — rain outside, moonlight shaft falling on the floor.
  ctx.fillStyle = '#0a0e1c';
  ctx.fillRect(560, 120, 130, 220);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 5;
  ctx.strokeRect(560, 120, 130, 220);
  ctx.beginPath(); ctx.moveTo(625, 120); ctx.lineTo(625, 340); ctx.moveTo(560, 230); ctx.lineTo(690, 230); ctx.stroke();
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(625, 175, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0e1c';
  ctx.beginPath(); ctx.arc(630, 172, 22, 0, Math.PI * 2); ctx.fill();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(180,200,235,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const x = 575 + i * 14;
    ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x - 4, 200 + (i % 3) * 20); ctx.stroke();
  }
  const shaft = ctx.createLinearGradient(560, 240, 420, 620);
  shaft.addColorStop(0, 'rgba(180,200,235,0.16)');
  shaft.addColorStop(1, 'rgba(180,200,235,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath(); ctx.moveTo(570, 250); ctx.lineTo(680, 250); ctx.lineTo(560, 620); ctx.lineTo(420, 620); ctx.closePath(); ctx.fill();
  // The Stacks, right — floor-to-ceiling shelves, every spine in its place.
  ctx.fillStyle = '#1e130a';
  ctx.fillRect(1000, 180, 200, 420);
  for (let s = 0; s < 5; s++) {
    const y = 210 + s * 78;
    ctx.fillStyle = '#2a1c0e';
    ctx.fillRect(1010, y, 180, 8);
    const r = srand(200 + s);
    for (let b = 0; b < 8; b++) {
      const h = 50 + r() * 16;
      const cols = ['#38220f', '#28301c', '#1e2a3c', '#413415', '#2e1e28', '#452410'];
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      ctx.fillRect(1016 + b * 22, y - h + 6, 17, h);
    }
  }
  // Card catalogue, left — an oak cabinet of small drawers, brass pulls.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(90, 380, 170, 220);
  ctx.strokeStyle = '#1c1006';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, 380, 170, 220);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      const x = 100 + c * 40, y = 392 + r * 40;
      ctx.fillStyle = '#4a2e16';
      ctx.fillRect(x, y, 34, 30);
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(x + 12, y + 12, 10, 4);
      ctx.fillStyle = '#e8ddc8';
      ctx.font = '11px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText('ABCDEFGHIJKLMNOPQRSTUV'[r * 4 + c] || '', x + 17, y + 10);
    }
  }
  // Drawer M stands a little proud, a yellowed card sticking out.
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(117, 512);
  ctx.rotate(-0.08);
  ctx.fillRect(-4, -22, 8, 26);
  ctx.restore();
  // Newspaper archive — four tin boxes on a low shelf, 1911 to 1914.
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(470, 560, 220, 14);
  ctx.fillRect(480, 574, 12, 26);
  ctx.fillRect(668, 574, 12, 26);
  const years = ['1911', '1912', '1913', '1914'];
  for (let i = 0; i < 4; i++) {
    const x = 480 + i * 52;
    ctx.fillStyle = i === 3 ? '#3a3230' : '#4a4438';
    ctx.fillRect(x, 480, 46, 80);
    ctx.strokeStyle = '#1c1006';
    ctx.strokeRect(x, 480, 46, 80);
    ctx.fillStyle = '#e8ddc8';
    ctx.fillRect(x + 8, 500, 30, 18);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '11px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillText(years[i], x + 23, 513);
  }
  // The 1914 box wears a four-dial brass lock.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(659, 545, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1c';
  ctx.beginPath(); ctx.arc(659, 545, 6, 0, Math.PI * 2); ctx.fill();
  // Reading desk, centre-right — green banker's lamp burning low.
  const lampGlow = ctx.createRadialGradient(870, 400, 10, 870, 400, 300);
  lampGlow.addColorStop(0, 'rgba(140,220,140,0.20)');
  lampGlow.addColorStop(0.6, 'rgba(255,190,100,0.10)');
  lampGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(620, 140, 500, 480);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(760, 480, 220, 18);
  ctx.fillStyle = '#2a1808';
  ctx.fillRect(775, 498, 20, 102);
  ctx.fillRect(945, 498, 20, 102);
  // Green glass lamp, spectacles, open book face-down.
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(820, 480); ctx.lineTo(820, 430); ctx.stroke();
  ctx.fillStyle = '#2e6b34';
  ctx.beginPath(); ctx.moveTo(800, 430); ctx.lineTo(840, 430); ctx.lineTo(832, 408); ctx.lineTo(808, 408); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,255,180,0.85)';
  ctx.beginPath(); ctx.ellipse(820, 432, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(900, 472, 8, 0, Math.PI * 2); ctx.arc(918, 472, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(880, 468);
  ctx.rotate(-0.1);
  ctx.fillRect(-30, -6, 60, 12);
  ctx.restore();
  // Mrs. Aldous, by the catalogue — grey shawl, bun, spectacles on a chain.
  drawAldous(ctx, 345, 600, t);
  // Dust motes in the moonlight.
  const dr = srand(77);
  ctx.fillStyle = 'rgba(200,215,240,0.5)';
  for (let i = 0; i < 22; i++) {
    const x = 480 + dr() * 300;
    const y = 220 + dr() * 300;
    ctx.globalAlpha = 0.12 + 0.28 * Math.abs(Math.sin(t * 0.4 + i));
    ctx.fillRect(x, y + Math.sin(t * 0.3 + i * 2) * 6, 2, 2);
  }
  ctx.globalAlpha = 1;
  // A pool of moonlight where the shaft lands, and a deeper green glow around
  // the banker's lamp — the two lights of the room, cold and warm.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#b8c8eb';
  ctx.beginPath(); ctx.ellipse(500, 625, 130, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const bankGlow = ctx.createRadialGradient(820, 425, 4, 820, 425, 90);
  bankGlow.addColorStop(0, 'rgba(180,255,180,0.22)');
  bankGlow.addColorStop(1, 'rgba(180,255,180,0)');
  ctx.fillStyle = bankGlow;
  ctx.fillRect(730, 335, 180, 180);
  fogLayer(ctx, t, 41, 0.04, 560);
  vignette(ctx, 0.52);
}

export function drawObservatory(ctx, t, state) {
  // The Blackwood Observatory: a domed room of deep indigo stone, the dome slit
  // open to the night, the great brass telescope aimed at the Swan — the room's
  // focal point — the star chart on the right wall, the orrery, and the desk
  // where Elena kept her log.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#12141f');
  wall.addColorStop(0.55, '#181c2a');
  wall.addColorStop(1, '#0c0e18');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Side walls converge to the dome slit.
  ctx.fillStyle = '#0e101a';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, 90); ctx.lineTo(300, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(980, 90); ctx.lineTo(980, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // The dome: a great arc overhead, its ribs catching the starlight.
  ctx.strokeStyle = '#232839';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const x0 = 200 + i * 280;
    ctx.beginPath(); ctx.moveTo(x0, 0); ctx.quadraticCurveTo(640, 260, 1280 - x0, 0); ctx.stroke();
  }
  // The dome slit, open to the night — the focal point. Stars, and the eclipsed moon.
  ctx.fillStyle = '#070a16';
  ctx.beginPath();
  ctx.moveTo(700, 0); ctx.lineTo(880, 0); ctx.lineTo(900, 230); ctx.lineTo(680, 230);
  ctx.closePath(); ctx.fill();
  const sr = srand(1914);
  ctx.fillStyle = 'rgba(220,228,245,0.85)';
  for (let i = 0; i < 40; i++) {
    const x = 700 + sr() * 180, y = 10 + sr() * 200;
    ctx.globalAlpha = 0.3 + sr() * 0.6;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  // The eclipsed moon in the slit: black disc ringed in pale gold, with a corona.
  const mx = 790, my = 130;
  const corona = ctx.createRadialGradient(mx, my, 14, mx, my, 90);
  corona.addColorStop(0, 'rgba(232,211,150,0.5)');
  corona.addColorStop(0.4, 'rgba(232,211,150,0.14)');
  corona.addColorStop(1, 'rgba(232,211,150,0)');
  ctx.fillStyle = corona;
  ctx.fillRect(mx - 100, my - 100, 200, 200);
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(mx, my, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#070a16';
  ctx.beginPath(); ctx.arc(mx + 5, my - 2, 25, 0, Math.PI * 2); ctx.fill();
  // Moonlight shaft falling from the slit to the floor.
  const shaft = ctx.createLinearGradient(700, 230, 780, 620);
  shaft.addColorStop(0, 'rgba(180,200,235,0.16)');
  shaft.addColorStop(1, 'rgba(180,200,235,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath(); ctx.moveTo(700, 230); ctx.lineTo(880, 230); ctx.lineTo(960, 620); ctx.lineTo(620, 620); ctx.closePath(); ctx.fill();
  // Floor: stone slabs in perspective, converging to the slit.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#232838');
  floor.addColorStop(1, '#14161f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(W, 580); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();
  // Star chart, right wall — the Swan, inked in careful lines, its third star ringed.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(980, 150, 180, 240);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.strokeRect(980, 150, 180, 240);
  ctx.fillStyle = '#101830';
  ctx.fillRect(990, 160, 160, 220);
  const swan = [[1070, 190], [1070, 220], [1070, 250], [1070, 280], [1040, 250], [1100, 250], [1070, 310]];
  ctx.strokeStyle = 'rgba(200,215,240,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(swan[0][0], swan[0][1]);
  for (let i = 1; i < swan.length; i++) ctx.lineTo(swan[i][0], swan[i][1]);
  ctx.moveTo(swan[4][0], swan[4][1]); ctx.lineTo(swan[5][0], swan[5][1]);
  ctx.stroke();
  for (let i = 0; i < swan.length; i++) {
    ctx.fillStyle = '#e8ddc8';
    ctx.beginPath(); ctx.arc(swan[i][0], swan[i][1], i === 2 ? 6 : 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // The third star, ringed in Elena's hand, with four numbers beneath.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(1070, 250, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.font = '14px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText('1 9 1 4', 1070, 350);
  // Orrery, left — brass arms, small planets, and a paper swan on the third arm.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(160, 540, 70, 60);
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(195, 540); ctx.lineTo(195, 370); ctx.stroke();
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(195, 360, 14, 0, Math.PI * 2); ctx.fill();
  const planets = [[150, 420, 6, '#c9a86a'], [240, 400, 5, '#8a8f96'], [170, 470, 7, '#5a7a8a']];
  for (const [px, py, pr, pc] of planets) {
    ctx.strokeStyle = '#8a6f3e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(195, 360); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = pc;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
  }
  // The paper swan, hung from the third arm.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(195, 360); ctx.lineTo(150, 330); ctx.stroke();
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath(); ctx.moveTo(150, 330); ctx.lineTo(162, 322); ctx.lineTo(158, 334); ctx.closePath(); ctx.fill();
  // Astronomer's desk, centre-left — green lamp, instruments, the open logbook.
  const deskGlow = ctx.createRadialGradient(410, 440, 8, 410, 440, 260);
  deskGlow.addColorStop(0, 'rgba(140,220,140,0.16)');
  deskGlow.addColorStop(0.6, 'rgba(255,190,100,0.08)');
  deskGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = deskGlow;
  ctx.fillRect(180, 200, 460, 400);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(300, 480, 220, 16);
  ctx.fillStyle = '#2a1808';
  ctx.fillRect(315, 496, 18, 104);
  ctx.fillRect(487, 496, 18, 104);
  // Green-shaded lamp.
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(360, 480); ctx.lineTo(360, 436); ctx.stroke();
  ctx.fillStyle = '#2e6b34';
  ctx.beginPath(); ctx.moveTo(342, 436); ctx.lineTo(378, 436); ctx.lineTo(370, 416); ctx.lineTo(350, 416); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,255,180,0.85)';
  ctx.beginPath(); ctx.ellipse(360, 438, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  // The open star log, cream pages, Elena's hand.
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(395, 462);
  ctx.rotate(-0.05);
  ctx.fillRect(-55, -18, 110, 36);
  ctx.strokeStyle = '#8a7c5e';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-48, -10 + i * 8); ctx.lineTo(-4, -10 + i * 8); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(6, -10 + i * 8); ctx.lineTo(48, -10 + i * 8); ctx.stroke(); }
  ctx.restore();
  // Brass spyglass and compass on the desk.
  ctx.fillStyle = '#8a6f3e';
  ctx.fillRect(470, 470, 40, 8);
  ctx.beginPath(); ctx.arc(512, 474, 6, 0, Math.PI * 2); ctx.fill();
  // The great telescope: brass tube aimed at the dome slit, on an iron mount.
  // Mount: tripod legs and pedestal.
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(700, 600); ctx.lineTo(640, 500); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700, 600); ctx.lineTo(760, 500); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700, 600); ctx.lineTo(700, 470); ctx.stroke();
  ctx.fillStyle = '#1c1a16';
  ctx.fillRect(640, 460, 120, 140);
  ctx.strokeStyle = '#6a5a2a';
  ctx.lineWidth = 3;
  ctx.strokeRect(640, 460, 120, 140);
  // The drawer in the pedestal, four brass dials.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(640, 500, 120, 70);
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 2;
  ctx.strokeRect(640, 500, 120, 70);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(662 + i * 26, 535, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1c';
    ctx.beginPath(); ctx.arc(662 + i * 26, 535, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // The tube, brass, aimed up at the slit.
  ctx.save();
  ctx.translate(672, 492);
  ctx.rotate(-0.72);
  const tube = ctx.createLinearGradient(0, -22, 0, 22);
  tube.addColorStop(0, '#8a6f3e');
  tube.addColorStop(0.45, '#c9a86a');
  tube.addColorStop(0.55, '#6a5a2a');
  tube.addColorStop(1, '#3a2c14');
  ctx.fillStyle = tube;
  ctx.fillRect(0, -22, 300, 44);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, -22, 300, 44);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(296, -28, 22, 56);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(20, -24, 10, 48);
  ctx.fillRect(140, -24, 8, 48);
  ctx.restore();
  // Eyepiece, low on the mount.
  ctx.fillStyle = '#1c1a16';
  ctx.fillRect(648, 492, 26, 14);
  // Path down, far right — a stone arch, town lights far below.
  ctx.fillStyle = '#0e101a';
  ctx.fillRect(1140, 300, 110, 300);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(1140, 300, 110, 300);
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(1195, 420, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,211,150,0.5)';
  ctx.fillRect(1180, 470, 30, 2);
  // Professor Vane, by the chart.
  drawVane(ctx, 895, 600, t);
  // Dust motes in the moonlight.
  const dr = srand(1914);
  ctx.fillStyle = 'rgba(200,215,240,0.5)';
  for (let i = 0; i < 22; i++) {
    const x = 560 + dr() * 360;
    const y = 220 + dr() * 320;
    ctx.globalAlpha = 0.12 + 0.28 * Math.abs(Math.sin(t * 0.4 + i));
    ctx.fillRect(x, y + Math.sin(t * 0.3 + i * 2) * 6, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The god-ray's bright core — a narrower, brighter beam inside the shaft —
  // a pool of moonlight on the floor, and the beam catching the brass of the
  // telescope.
  const core = ctx.createLinearGradient(740, 230, 790, 620);
  core.addColorStop(0, 'rgba(200,215,245,0.12)');
  core.addColorStop(1, 'rgba(200,215,245,0)');
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.moveTo(740, 230); ctx.lineTo(840, 230); ctx.lineTo(900, 620); ctx.lineTo(680, 620); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#c8d8f5';
  ctx.beginPath(); ctx.ellipse(790, 625, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const tubeGlow = ctx.createRadialGradient(760, 420, 4, 760, 420, 110);
  tubeGlow.addColorStop(0, 'rgba(200,215,245,0.14)');
  tubeGlow.addColorStop(1, 'rgba(200,215,245,0)');
  ctx.fillStyle = tubeGlow;
  ctx.fillRect(650, 310, 220, 220);
  fogLayer(ctx, t, 51, 0.04, 560);
  vignette(ctx, 0.52);
}

export function drawHospital(ctx, t, state) {
  // The Forgotten Hospital: a long ward of cold green tile, iron beds in a row,
  // the nurse's station under a flickering lamp — the room's focal light —
  // the medicine cabinet, the filing cabinet, the torn night chart, and the
  // records room door, locked. Sister Agnes stands by the filing cabinet.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#1a221c');
  wall.addColorStop(0.55, '#222c22');
  wall.addColorStop(1, '#12160f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Tile wainscoting, pale green, cracked.
  ctx.fillStyle = '#2e3a2c';
  ctx.fillRect(0, 380, W, 140);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x, 520); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 450); ctx.lineTo(W, 450); ctx.stroke();
  // Side walls converge.
  ctx.fillStyle = '#141a12';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(240, 90); ctx.lineTo(240, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1040, 90); ctx.lineTo(1040, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // High windows, rain outside, at the back wall.
  for (const wx of [420, 760]) {
    ctx.fillStyle = '#0a0e1c';
    ctx.fillRect(wx, 110, 110, 170);
    ctx.strokeStyle = '#3a2c14';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, 110, 110, 170);
    ctx.beginPath(); ctx.moveTo(wx + 55, 110); ctx.lineTo(wx + 55, 280); ctx.moveTo(wx, 195); ctx.lineTo(wx + 110, 195); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,200,235,0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(wx + 14 + i * 18, 130); ctx.lineTo(wx + 10 + i * 18, 180 + (i % 2) * 30); ctx.stroke();
    }
  }
  // Floor: stone tiles in perspective.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#2a2e26');
  floor.addColorStop(1, '#161a14');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(W, 580); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();
  // The flickering lamps overhead — one of them almost dead, buzzing.
  const flick = (Math.sin(t * 7.3) > 0.55 || Math.sin(t * 13.7) > 0.85) ? 0.35 : 1;
  for (const [lx, lOn] of [[660, flick], [980, 1]]) {
    const glow = ctx.createRadialGradient(lx, 110, 4, lx, 110, 200);
    glow.addColorStop(0, `rgba(220,235,200,${0.22 * lOn})`);
    glow.addColorStop(1, 'rgba(220,235,200,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 200, -20, 400, 300);
    ctx.strokeStyle = '#3a3a30';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 60); ctx.lineTo(lx, 96); ctx.stroke();
    ctx.fillStyle = `rgba(230,240,210,${0.9 * lOn})`;
    ctx.beginPath(); ctx.ellipse(lx, 104, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3a30';
    ctx.fillRect(lx - 26, 96, 52, 6);
  }
  // Bed 7, near — iron frame, grey sheets, a pillow, and the wristband.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(96, 560, 158, 10);
  ctx.fillRect(96, 470, 8, 100);
  ctx.fillRect(246, 470, 8, 100);
  ctx.beginPath(); ctx.arc(100, 470, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(250, 470, 6, 0, Math.PI * 2); ctx.fill();
  // Mattress and a folded blanket, hospital green.
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(100, 500, 150, 60);
  ctx.fillStyle = '#4a5a4a';
  ctx.fillRect(100, 528, 150, 32);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(100, 528, 150, 4);
  // Pillow, rounded, with the gold wristband across it.
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath(); ctx.ellipse(135, 514, 28, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(122, 510, 26, 7);
  // A second bed, further down the ward, half in shadow.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(300, 540, 120, 8);
  ctx.fillStyle = '#6a6e72';
  ctx.fillRect(304, 500, 112, 40);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(304, 500, 112, 8);
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath(); ctx.ellipse(330, 508, 20, 9, 0, 0, Math.PI * 2); ctx.fill();
  // The nurse's station desk, centre-left — the admission ledger open on it.
  const deskGlow = ctx.createRadialGradient(410, 470, 8, 410, 470, 240);
  deskGlow.addColorStop(0, `rgba(220,235,200,${0.10 * flick})`);
  deskGlow.addColorStop(1, 'rgba(220,235,200,0)');
  ctx.fillStyle = deskGlow;
  ctx.fillRect(200, 300, 420, 300);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(300, 500, 220, 16);
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(315, 516, 18, 84);
  ctx.fillRect(487, 516, 18, 84);
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(410, 492);
  ctx.rotate(-0.04);
  ctx.fillRect(-55, -16, 110, 32);
  ctx.strokeStyle = '#8a7c5e';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-48, -8 + i * 8); ctx.lineTo(-4, -8 + i * 8); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(6, -8 + i * 8); ctx.lineTo(48, -8 + i * 8); ctx.stroke(); }
  ctx.restore();
  // A bell and a bottle on the desk.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(500, 488, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a7a5a';
  ctx.fillRect(330, 470, 12, 26);
  // The medicine cabinet, on the wall — four symbols in a row.
  ctx.fillStyle = '#2a2a22';
  ctx.fillRect(520, 280, 170, 220);
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 3;
  ctx.strokeRect(520, 280, 170, 220);
  ctx.fillStyle = '#3a3a30';
  ctx.fillRect(530, 290, 150, 90);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = '22px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText('☾  ✚  ✦  ⚿', 605, 345);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(668, 420, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1c';
  ctx.beginPath(); ctx.arc(668, 420, 4.5, 0, Math.PI * 2); ctx.fill();
  // The filing cabinet, tall, drawers labelled by year.
  ctx.fillStyle = '#2a2a26';
  ctx.fillRect(720, 330, 180, 270);
  ctx.strokeStyle = '#1c1006';
  ctx.lineWidth = 2;
  ctx.strokeRect(720, 330, 180, 270);
  const fyears = ['1911', '1912', '1913', '1914'];
  for (let i = 0; i < 4; i++) {
    const y = 344 + i * 62;
    ctx.fillStyle = '#3a3830';
    ctx.fillRect(730, y, 160, 52);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(800, y + 22, 20, 5);
    ctx.fillStyle = '#e8ddc8';
    ctx.fillRect(742, y + 12, 34, 20);
    ctx.fillStyle = '#1a1a1a';
    ctx.font = '11px Cinzel, serif';
    ctx.fillText(fyears[i], 759, y + 26);
  }
  // A note pinned above the 1914 drawer.
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(810, 520);
  ctx.rotate(-0.06);
  ctx.fillRect(-12, -16, 24, 32);
  ctx.restore();
  // The night rounds chart, upper right — moon, cross, a tear, key.
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(1000, 140, 170, 180);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.strokeRect(1000, 140, 170, 180);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = '20px Cinzel, serif';
  ctx.fillText('☾  ✚  —  ⚿', 1085, 220);
  ctx.fillStyle = '#8a7c5e';
  ctx.font = '12px Cinzel, serif';
  ctx.fillText('NIGHT ROUNDS', 1085, 260);
  ctx.fillText('EAST WING', 1085, 280);
  // The records room door, far right — heavy, locked, a keyhole.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(1150, 380, 100, 220);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(1150, 380, 100, 220);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(1232, 490, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1c';
  ctx.beginPath(); ctx.arc(1232, 490, 3, 0, Math.PI * 2); ctx.fill();
  // Sister Agnes, by the filing cabinet.
  drawAgnes(ctx, 945, 600, t);
  // Dust motes in the lamplight.
  const dr = srand(1915);
  ctx.fillStyle = 'rgba(220,235,200,0.5)';
  for (let i = 0; i < 18; i++) {
    const x = 380 + dr() * 500;
    const y = 220 + dr() * 300;
    ctx.globalAlpha = 0.10 + 0.24 * Math.abs(Math.sin(t * 0.4 + i));
    ctx.fillRect(x, y + Math.sin(t * 0.3 + i * 2) * 6, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Long shadows from the beds and the desk, slanting away from the lamps —
  // and cold, greenish pools of fluorescent light on the floor beneath each lamp.
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.beginPath(); ctx.moveTo(100, 560); ctx.lineTo(250, 560); ctx.lineTo(330, 720); ctx.lineTo(180, 720); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(300, 540); ctx.lineTo(420, 540); ctx.lineTo(500, 720); ctx.lineTo(380, 720); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(320, 600); ctx.lineTo(520, 600); ctx.lineTo(620, 720); ctx.lineTo(420, 720); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#b8d8b8';
  ctx.beginPath(); ctx.ellipse(660, 625, 130, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(980, 625, 130, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  fogLayer(ctx, t, 61, 0.05, 560);
  vignette(ctx, 0.52);
}

export function drawLab(ctx, t, state) {
  // The Underground Laboratory: a room of dark iron and stone beneath the
  // hospital, the Eclipse Engine at its centre — the room's focal point —
  // Hart's desk with the log, the chalkboard, the specimen shelves, the steel
  // vault, and Councillor Harrow, waiting by the engine.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#14121a');
  wall.addColorStop(0.55, '#1a1622');
  wall.addColorStop(1, '#0c0a12');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Iron ribs across the ceiling, rivets catching the light.
  ctx.fillStyle = '#0e0c14';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(180 + i * 240, 0, 26, 90);
    ctx.fillStyle = '#3a3248';
    ctx.fillRect(186 + i * 240, 12, 4, 4);
    ctx.fillRect(186 + i * 240, 40, 4, 4);
    ctx.fillRect(186 + i * 240, 68, 4, 4);
    ctx.fillStyle = '#0e0c14';
  }
  // Side walls converge.
  ctx.fillStyle = '#100e16';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(240, 90); ctx.lineTo(240, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1040, 90); ctx.lineTo(1040, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Floor: stone slabs.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#232030');
  floor.addColorStop(1, '#12101a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(W, 580); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();
  // The stairs up, bottom-left — a stone arch, lamplight from above.
  ctx.fillStyle = '#0e0c14';
  ctx.fillRect(30, 420, 90, 180);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 420, 90, 180);
  ctx.fillStyle = 'rgba(232,211,150,0.6)';
  ctx.fillRect(40, 440, 70, 4);
  ctx.fillRect(40, 470, 70, 4);
  ctx.fillRect(40, 500, 70, 4);
  // The chalkboard, left — eclipse diagrams, Hart's hand.
  ctx.fillStyle = '#1e2418';
  ctx.fillRect(110, 150, 180, 240);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(110, 150, 180, 240);
  ctx.strokeStyle = 'rgba(232,221,200,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(160, 220, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(168, 218, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(240, 220, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(232,221,200,0.75)';
  ctx.font = '13px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUN · MOON · DARK', 200, 290);
  ctx.fillText('MONTH, THEN DAY', 200, 320);
  ctx.fillText('NEVER THE YEAR', 200, 342);
  // Hart's desk, centre-left — green lamp, brass instruments, the open log.
  const deskGlow = ctx.createRadialGradient(410, 440, 8, 410, 440, 260);
  deskGlow.addColorStop(0, 'rgba(140,220,140,0.16)');
  deskGlow.addColorStop(0.6, 'rgba(255,190,100,0.08)');
  deskGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = deskGlow;
  ctx.fillRect(180, 200, 460, 400);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(300, 480, 220, 16);
  ctx.fillStyle = '#2a1808';
  ctx.fillRect(315, 496, 18, 104);
  ctx.fillRect(487, 496, 18, 104);
  ctx.strokeStyle = '#8a6f3e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(360, 480); ctx.lineTo(360, 436); ctx.stroke();
  ctx.fillStyle = '#2e6b34';
  ctx.beginPath(); ctx.moveTo(342, 436); ctx.lineTo(378, 436); ctx.lineTo(370, 416); ctx.lineTo(350, 416); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(180,255,180,0.85)';
  ctx.beginPath(); ctx.ellipse(360, 438, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  // The open experiment log, cream pages.
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(430, 462);
  ctx.rotate(0.04);
  ctx.fillRect(-55, -18, 110, 36);
  ctx.strokeStyle = '#8a7c5e';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-48, -10 + i * 8); ctx.lineTo(-4, -10 + i * 8); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(6, -10 + i * 8); ctx.lineTo(48, -10 + i * 8); ctx.stroke(); }
  ctx.restore();
  // A microscope and a brass gauge on the desk.
  ctx.fillStyle = '#8a6f3e';
  ctx.fillRect(480, 462, 26, 10);
  ctx.beginPath(); ctx.arc(506, 467, 6, 0, Math.PI * 2); ctx.fill();
  // The Eclipse Engine, centre — brass and iron, three levers, a great dial.
  // When it wakes (state.flags.engineOn), its heart glows and the dial turns.
  const on = state && state.flags && state.flags.engineOn;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
  const engineGlow = ctx.createRadialGradient(660, 340, 10, 660, 340, 320);
  engineGlow.addColorStop(0, `rgba(255,190,100,${on ? 0.22 + 0.10 * pulse : 0.10})`);
  engineGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = engineGlow;
  ctx.fillRect(340, 60, 640, 560);
  // Iron base and pedestal.
  ctx.fillStyle = '#1c1a16';
  ctx.fillRect(580, 470, 160, 130);
  ctx.strokeStyle = '#6a5a2a';
  ctx.lineWidth = 3;
  ctx.strokeRect(580, 470, 160, 130);
  // The great brass body.
  const body = ctx.createLinearGradient(560, 200, 760, 200);
  body.addColorStop(0, '#6a5a2a');
  body.addColorStop(0.5, '#c9a86a');
  body.addColorStop(1, '#3a2c14');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(660, 330, 110, 130, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(660, 330, 110, 130, 0, 0, Math.PI * 2); ctx.stroke();
  // Rivets around the rim, a seam across the middle, and a neck and pipes
  // down to the pedestal — the machine is bolted together, not floating.
  ctx.fillStyle = '#3a2c14';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(660 + Math.cos(a) * 104, 330 + Math.sin(a) * 124, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(58,44,20,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(560, 330); ctx.lineTo(760, 330); ctx.stroke();
  ctx.fillStyle = '#4a3a20';
  ctx.beginPath(); ctx.moveTo(630, 438); ctx.lineTo(690, 438); ctx.lineTo(700, 470); ctx.lineTo(620, 470); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6a5a2a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(580, 380); ctx.lineTo(560, 470); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(740, 380); ctx.lineTo(760, 470); ctx.stroke();
  // The heart: an eclipsed disc, ringed in gold — it glows when the engine wakes.
  ctx.fillStyle = on ? '#ffd97a' : '#3a2c14';
  ctx.beginPath(); ctx.arc(660, 330, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e0a06';
  ctx.beginPath(); ctx.arc(664, 328, 29, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(660, 330, 34, 0, Math.PI * 2); ctx.stroke();
  // The dial, turning slowly once the engine wakes.
  const needle = on ? t * 0.5 : -0.6;
  ctx.strokeStyle = '#e8ddc8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(660, 240); ctx.lineTo(660 + Math.sin(needle) * 26, 240 - Math.cos(needle) * 26); ctx.stroke();
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath(); ctx.arc(660, 240, 5, 0, Math.PI * 2); ctx.fill();
  // Three levers: sun, moon, eclipse.
  const levers = [
    { x: 590, glyph: '☀', label: 'SUN' },
    { x: 660, glyph: '☾', label: 'MOON' },
    { x: 730, glyph: '◉', label: 'ECLIPSE' },
  ];
  for (const lv of levers) {
    ctx.strokeStyle = '#8a6f3e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lv.x, 470); ctx.lineTo(lv.x, 420); ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(lv.x, 414, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8ddc8';
    ctx.font = '15px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillText(lv.glyph, lv.x, 450);
    ctx.fillStyle = '#9a8a68';
    ctx.font = '10px Cinzel, serif';
    ctx.fillText(lv.label, lv.x, 492);
  }
  // The steel vault, right wall — four brass dials, a plaque.
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(1010, 180, 170, 220);
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 4;
  ctx.strokeRect(1010, 180, 170, 220);
  ctx.fillStyle = '#1a1a1c';
  ctx.fillRect(1024, 196, 142, 120);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(1050 + i * 34, 256, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1c';
    ctx.beginPath(); ctx.arc(1050 + i * 34, 256, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c9a86a';
  ctx.font = '11px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HART — BELOW', 1095, 350);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(1095, 380, 7, 0, Math.PI * 2); ctx.fill();
  // Specimen shelves below the vault — jars of eclipse glass.
  ctx.fillStyle = '#1e130a';
  ctx.fillRect(980, 420, 180, 180);
  for (let s = 0; s < 2; s++) {
    const y = 450 + s * 70;
    ctx.fillStyle = '#2a1c0e';
    ctx.fillRect(990, y, 160, 8);
    const jr = srand(300 + s);
    for (let b = 0; b < 4; b++) {
      const jx = 1000 + b * 40;
      ctx.fillStyle = 'rgba(120,140,170,0.35)';
      ctx.fillRect(jx, y - 34, 26, 34);
      ctx.strokeStyle = '#8a8f96';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(jx, y - 34, 26, 34);
      ctx.fillStyle = '#0e0a06';
      ctx.fillRect(jx + 4, y - 14, 18, 14);
    }
  }
  // Councillor Harrow, by the engine.
  drawHarrow(ctx, 895, 600, t);
  // Dust motes in the engine light.
  const dr = srand(1916);
  ctx.fillStyle = 'rgba(220,200,150,0.5)';
  for (let i = 0; i < 20; i++) {
    const x = 520 + dr() * 320;
    const y = 220 + dr() * 320;
    ctx.globalAlpha = 0.10 + 0.26 * Math.abs(Math.sin(t * 0.4 + i));
    ctx.fillRect(x, y + Math.sin(t * 0.3 + i * 2) * 6, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Blinking indicator lights on the engine — green when it breathes, red on
  // the vault — and steel reflections, light streaks across the vault door.
  const blink = Math.sin(t * 2.4) > 0 ? 0.9 : 0.25;
  ctx.fillStyle = `rgba(120,255,140,${blink})`;
  ctx.beginPath(); ctx.arc(640, 300, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(700, 300, 4, 0, Math.PI * 2); ctx.fill();
  const redBlink = Math.sin(t * 2.4 + 2) > 0 ? 0.9 : 0.25;
  ctx.fillStyle = `rgba(255,80,60,${redBlink})`;
  ctx.beginPath(); ctx.arc(1095, 300, 4, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#d8e0f0';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1040, 200); ctx.lineTo(1120, 400); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1080, 200); ctx.lineTo(1160, 400); ctx.stroke();
  ctx.restore();
  const vaultWarn = ctx.createRadialGradient(1095, 300, 4, 1095, 300, 90);
  vaultWarn.addColorStop(0, `rgba(255,60,40,${0.12 * redBlink})`);
  vaultWarn.addColorStop(1, 'rgba(255,60,40,0)');
  ctx.fillStyle = vaultWarn;
  ctx.fillRect(1005, 210, 180, 180);
  fogLayer(ctx, t, 71, 0.05, 560);
  vignette(ctx, 0.52);
}

export function drawAldous(ctx, x, y, t) {
  // Mrs. Hester Aldous: short, grey shawl over a dark dress, hair in a bun,
  // spectacles on a chain, a book held against her chest.
  const s = 1;
  const breathe = Math.sin(t * 1.1) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 2, 26, 7, 0.45);
  // Dress and shawl.
  ctx.fillStyle = '#2a2226';
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-26, -70, -14, -96); ctx.lineTo(14, -96); ctx.quadraticCurveTo(26, -70, 20, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a5a58';
  ctx.beginPath(); ctx.moveTo(-18, -58); ctx.quadraticCurveTo(0, -100, 18, -58); ctx.lineTo(12, -52); ctx.quadraticCurveTo(0, -84, -12, -52); ctx.closePath(); ctx.fill();
  // Head, bun, spectacles.
  ctx.fillStyle = '#c4a88e';
  ctx.beginPath(); ctx.ellipse(0, -112, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.arc(0, -122, 13, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -128, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(-6, -112, 4.5, 0, Math.PI * 2); ctx.arc(6, -112, 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-6, -112, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -112, 1.5, 0, Math.PI * 2); ctx.fill();
  // Book held against her chest.
  ctx.fillStyle = '#5a2e1e';
  ctx.save();
  ctx.translate(-2, -72 + breathe * 0.3);
  ctx.rotate(-0.08);
  ctx.fillRect(-14, -10, 28, 20);
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(-11, -7, 22, 14);
  ctx.restore();
  ctx.restore();
}

// ------------------------------------------------------------- characters ----
export function drawAdrian(ctx, x, y, facing, phase, walking, scale) {
  // Adrian Vale: tall, long dark coat, fedora — a silhouette that reads at a glance.
  // Realistic proportions: head ~1/7.5 of height. Height ~172px at scale 1.
  const s = scale || 1;
  const h = 172 * s;
  const headR = 11 * s;
  const bob = walking ? Math.abs(Math.sin(phase)) * 3 * s : Math.sin(phase * 0.2) * 0.8 * s;
  const legSwing = walking ? Math.sin(phase) * 16 * s : 0;
  const armSwing = walking ? Math.sin(phase + Math.PI) * 8 * s : Math.sin(phase * 0.2) * 2 * s;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  softShadow(ctx, 0, 4, 26 * s, 6 * s, 0.45);
  // Legs (dark trousers), walking with a real stride, not a slide.
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -78 * s); ctx.lineTo(-6 * s + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -78 * s); ctx.lineTo(6 * s - legSwing, 0); ctx.stroke();
  // Shoes.
  ctx.fillStyle = '#0c0a10';
  ctx.beginPath(); ctx.ellipse(-6 * s + legSwing, -1, 8 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6 * s - legSwing, -1, 8 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Long coat, swaying slightly with the stride.
  const sway = walking ? Math.sin(phase) * 2 * s : 0;
  ctx.fillStyle = '#232030';
  ctx.beginPath();
  ctx.moveTo(-13 * s, -h + 46 * s);
  ctx.quadraticCurveTo(-16 * s + sway, -h + 90 * s, -12 * s + sway, -76 * s);
  ctx.lineTo(12 * s + sway, -76 * s);
  ctx.quadraticCurveTo(16 * s + sway, -h + 90 * s, 13 * s, -h + 46 * s);
  ctx.closePath(); ctx.fill();
  // Cool rim light from the moon, on the side facing it.
  ctx.strokeStyle = 'rgba(190,210,240,0.45)';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(13 * s, -h + 46 * s);
  ctx.quadraticCurveTo(16 * s + sway, -h + 90 * s, 12 * s + sway, -76 * s);
  ctx.stroke();
  // Coat collar + lapels.
  ctx.fillStyle = '#2e2a3e';
  ctx.beginPath(); ctx.moveTo(-8 * s, -h + 46 * s); ctx.lineTo(0, -h + 58 * s); ctx.lineTo(8 * s, -h + 46 * s); ctx.lineTo(0, -h + 40 * s); ctx.closePath(); ctx.fill();
  // Arms.
  ctx.strokeStyle = '#232030';
  ctx.lineWidth = 8 * s;
  ctx.beginPath(); ctx.moveTo(-11 * s, -h + 52 * s); ctx.lineTo(-13 * s + armSwing, -h + 92 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11 * s, -h + 52 * s); ctx.lineTo(13 * s - armSwing, -h + 92 * s); ctx.stroke();
  // Head: pale skin, shadowed by the hat.
  ctx.fillStyle = '#d8b89a';
  ctx.beginPath(); ctx.arc(0, -h + 30 * s, headR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(0, -h + 30 * s, headR, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  // Fedora: wide brim, dented crown.
  ctx.fillStyle = '#1a1622';
  ctx.beginPath(); ctx.ellipse(0, -h + 20 * s, 19 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-11 * s, -h + 20 * s);
  ctx.quadraticCurveTo(-10 * s, -h + 4 * s, 0, -h + 5 * s);
  ctx.quadraticCurveTo(10 * s, -h + 4 * s, 11 * s, -h + 20 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2f1e';
  ctx.fillRect(-11 * s, -h + 14 * s, 22 * s, 3 * s);
  ctx.restore();
}

export function drawSilas(ctx, x, y, t, mood) {
  // Silas Crowe: older, gaunt, stooped, grey — a man who has waited fifteen years.
  const h = 168;
  const breathe = Math.sin(t * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 4, 24, 6, 0.5);
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-5, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(5, 0); ctx.stroke();
  // Stooped coat.
  ctx.fillStyle = '#241f18';
  ctx.beginPath();
  ctx.moveTo(-14, -126);
  ctx.quadraticCurveTo(-18, -90, -12, -74);
  ctx.lineTo(12, -74);
  ctx.quadraticCurveTo(18, -90, 14, -126);
  ctx.closePath(); ctx.fill();
  // Warm rim light from the chandelier, on the side facing it.
  ctx.strokeStyle = 'rgba(255,200,120,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -126);
  ctx.quadraticCurveTo(-18, -90, -12, -74);
  ctx.stroke();
  // Arms, hands clasped.
  ctx.strokeStyle = '#241f18';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-12, -120); ctx.lineTo(-4, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -120); ctx.lineTo(4, -88); ctx.stroke();
  // Head: gaunt, pale, grey hair, bowed slightly.
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(0, -138 + breathe * 0.4, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath(); ctx.arc(0, -146, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(-9, -140, 4, 2);
  ctx.fillRect(5, -140, 4, 2);
  if (mood === 'cold') {
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-8, -146); ctx.lineTo(-2, -144); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -146); ctx.lineTo(2, -144); ctx.stroke();
  }
  ctx.restore();
}

export function drawVane(ctx, x, y, t) {
  // Professor Elias Vane: tall, thin, white beard, spectacles, dark robe —
  // an astronomer who has watched one patch of sky for fifteen years.
  const h = 172;
  const breathe = Math.sin(t * 0.9) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 4, 24, 6, 0.5);
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-5, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(5, 0); ctx.stroke();
  // Dark robe, floor-length, with a star-stitched hem — cut a little lighter
  // than the wall behind him, with a warm rim of moonlight, so he reads
  // through the hotspot glow and the shaft of light.
  ctx.fillStyle = '#37304a';
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-19, -90, -13, -74);
  ctx.lineTo(13, -74);
  ctx.quadraticCurveTo(19, -90, 15, -128);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-19, -90, -13, -74);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(-6, -80, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -86, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -78, 1.5, 0, Math.PI * 2); ctx.fill();
  // Arms, one hand holding a star atlas.
  ctx.strokeStyle = '#37304a';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-12, -122); ctx.lineTo(-6, -90); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -122); ctx.lineTo(6, -92); ctx.stroke();
  ctx.fillStyle = '#2a2118';
  ctx.save();
  ctx.translate(2, -88 + breathe * 0.3);
  ctx.rotate(0.06);
  ctx.fillRect(-12, -8, 24, 16);
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(-9, -5, 18, 10);
  ctx.restore();
  // Head: pale, bald, white beard to the chest, spectacles.
  ctx.fillStyle = '#d8c0a8';
  ctx.beginPath(); ctx.ellipse(0, -140 + breathe * 0.4, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath(); ctx.ellipse(0, -124, 10, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(-5, -142, 4.5, 0, Math.PI * 2); ctx.arc(5, -142, 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-5, -142, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -142, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawAgnes(ctx, x, y, t) {
  // Sister Agnes Wren: tall, grey hair pinned tight, a nurse's dark uniform
  // with a white apron, spectacles on a chain, a ledger under one arm —
  // a woman who has kept a ward for thirty years and a secret for fifteen.
  const breathe = Math.sin(t * 0.9) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 4, 24, 6, 0.5);
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-5, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(5, 0); ctx.stroke();
  // Dark uniform with a white apron — cut a little lighter than the wall
  // behind her, with a warm rim of lamplight, so she reads through the glow.
  ctx.fillStyle = '#2c2836';
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-19, -90, -13, -74);
  ctx.lineTo(13, -74);
  ctx.quadraticCurveTo(19, -90, 15, -128);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-19, -90, -13, -74);
  ctx.stroke();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(-10, -126);
  ctx.quadraticCurveTo(-12, -96, -8, -78);
  ctx.lineTo(8, -78);
  ctx.quadraticCurveTo(12, -96, 10, -126);
  ctx.closePath(); ctx.fill();
  // Arms, one holding a ledger against her chest.
  ctx.strokeStyle = '#2c2836';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-12, -122); ctx.lineTo(-6, -90); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -122); ctx.lineTo(6, -92); ctx.stroke();
  ctx.fillStyle = '#3a2e1e';
  ctx.save();
  ctx.translate(2, -90 + breathe * 0.3);
  ctx.rotate(0.06);
  ctx.fillRect(-12, -8, 24, 16);
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(-9, -5, 18, 10);
  ctx.restore();
  // Head: pale, grey hair pinned tight, spectacles on a chain.
  ctx.fillStyle = '#c4a88e';
  ctx.beginPath(); ctx.ellipse(0, -140 + breathe * 0.4, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.arc(0, -146, 10, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -152, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(-5, -142, 4.5, 0, Math.PI * 2); ctx.arc(5, -142, 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-5, -142, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -142, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawHarrow(ctx, x, y, t) {
  // Councillor Harrow: tall, broad, silver hair, a dark suit with a gold
  // watch chain — a man who has carried a town on his shoulders for fifteen
  // years, and is not surprised to see you.
  const breathe = Math.sin(t * 0.7) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 4, 26, 6, 0.5);
  ctx.strokeStyle = '#0e0c12';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(-6, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(6, 0); ctx.stroke();
  // Dark suit, broad shoulders, hands behind his back — cut a little lighter
  // than the wall behind him, with a warm rim of lamplight, so he reads.
  ctx.fillStyle = '#2a2438';
  ctx.beginPath();
  ctx.moveTo(-17, -130);
  ctx.quadraticCurveTo(-21, -92, -14, -76);
  ctx.lineTo(14, -76);
  ctx.quadraticCurveTo(21, -92, 17, -130);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-17, -130);
  ctx.quadraticCurveTo(-21, -92, -14, -76);
  ctx.stroke();
  // White shirt front and a dark red tie.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath(); ctx.moveTo(-6, -128); ctx.lineTo(0, -112); ctx.lineTo(6, -128); ctx.lineTo(4, -100); ctx.lineTo(-4, -100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a1e1e';
  ctx.beginPath(); ctx.moveTo(-3, -112); ctx.lineTo(3, -112); ctx.lineTo(2, -96); ctx.lineTo(-2, -96); ctx.closePath(); ctx.fill();
  // Gold watch chain across the waistcoat.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-12, -92); ctx.quadraticCurveTo(0, -82, 12, -92); ctx.stroke();
  // Arms, clasped behind his back.
  ctx.strokeStyle = '#2a2438';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-14, -124); ctx.lineTo(-8, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -124); ctx.lineTo(8, -92); ctx.stroke();
  // Head: pale, silver hair, heavy brows, a mouth that has waited fifteen years.
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(0, -142 + breathe * 0.4, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(0, -150, 11, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-9, -148); ctx.lineTo(-2, -146); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -148); ctx.lineTo(2, -146); ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-5, -142, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -142, 1.6, 0, Math.PI * 2); ctx.fill();
  // Catch-light: a living eye catches the lamplight, even his.
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.arc(-5.6, -142.8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4.4, -142.8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawWarden(ctx, x, y, t) {
  // Rowan Hale, the forest warden: tall, green hooded cloak, a grey beard,
  // a lantern in his hand — the warm light in a cold forest. The lantern's
  // glow rims his cloak, so he reads through the fog.
  const breathe = Math.sin(t * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 4, 26, 6, 0.5);
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-5, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(5, 0); ctx.stroke();
  // Green cloak, floor-length, hooded — a shade lighter than the forest,
  // so he reads through the fog.
  ctx.fillStyle = '#3a4a2e';
  ctx.beginPath();
  ctx.moveTo(-16, -128);
  ctx.quadraticCurveTo(-20, -90, -13, -74);
  ctx.lineTo(13, -74);
  ctx.quadraticCurveTo(20, -90, 16, -128);
  ctx.closePath(); ctx.fill();
  // Warm rim light from his lantern, on the side facing it.
  ctx.strokeStyle = 'rgba(255,200,110,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, -128);
  ctx.quadraticCurveTo(20, -90, 13, -74);
  ctx.stroke();
  // Arms: one holding the lantern out, one at his side.
  ctx.strokeStyle = '#2a3a22';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(12, -122); ctx.lineTo(26, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -122); ctx.lineTo(-6, -90); ctx.stroke();
  // The lantern, burning warm.
  const flick = 0.85 + 0.15 * Math.sin(t * 7.1) * Math.sin(t * 4.7);
  const lg = ctx.createRadialGradient(30, -96, 4, 30, -96, 70);
  lg.addColorStop(0, `rgba(255,190,100,${0.3 * flick})`);
  lg.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-40, -166, 140, 140);
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(26, -100); ctx.lineTo(26, -116); ctx.stroke();
  ctx.fillStyle = '#3a2e1e';
  ctx.fillRect(20, -120, 14, 26);
  ctx.fillStyle = `rgba(255,210,120,${0.95 * flick})`;
  ctx.beginPath(); ctx.ellipse(27, -107, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Head: hooded, pale, grey beard to the chest.
  ctx.fillStyle = '#2a3a22';
  ctx.beginPath(); ctx.arc(0, -142, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(0, -138 + breathe * 0.4, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.ellipse(0, -124, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-5, -140, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -140, 1.5, 0, Math.PI * 2); ctx.fill();
  // Catch-light: a living eye catches the lantern light, even his.
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.arc(-5.6, -140.8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4.4, -140.8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawElena(ctx, x, y, t) {
  // Elena Marsh, alive, in the church: tall, pale dress, dark hair falling
  // past her shoulders, standing in the coloured light of the east window.
  // The window light rims her dress, so she reads through the candle glow.
  const breathe = Math.sin(t * 0.9) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 4, 24, 6, 0.5);
  ctx.strokeStyle = '#14101a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(-5, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(5, 0); ctx.stroke();
  // Pale dress, floor-length, with a lace collar.
  ctx.fillStyle = '#c9bfae';
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-19, -90, -13, -74);
  ctx.lineTo(13, -74);
  ctx.quadraticCurveTo(19, -90, 15, -128);
  ctx.closePath(); ctx.fill();
  // Rim light from the east window, in gold and red, on the side facing it.
  ctx.strokeStyle = 'rgba(255,200,120,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -128);
  ctx.quadraticCurveTo(-19, -90, -13, -74);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(180,80,80,0.35)';
  ctx.beginPath();
  ctx.moveTo(15, -128);
  ctx.quadraticCurveTo(19, -90, 13, -74);
  ctx.stroke();
  // Lace collar.
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath(); ctx.moveTo(-8, -126); ctx.lineTo(0, -116); ctx.lineTo(8, -126); ctx.lineTo(4, -130); ctx.lineTo(0, -124); ctx.lineTo(-4, -130); ctx.closePath(); ctx.fill();
  // Arms, hands clasped in front of her.
  ctx.strokeStyle = '#c9bfae';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-12, -122); ctx.lineTo(-4, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -122); ctx.lineTo(4, -92); ctx.stroke();
  // The eclipse medallion at her throat.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -104, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0e0a06';
  ctx.beginPath(); ctx.arc(1, -104, 3.5, 0, Math.PI * 2); ctx.fill();
  // Head: warm skin, dark hair framing the face, calm and clever eyes.
  ctx.fillStyle = '#e0c0a0';
  ctx.beginPath(); ctx.ellipse(0, -140 + breathe * 0.4, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c130c';
  ctx.beginPath(); ctx.ellipse(0, -146, 11, 12, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-10, -134, 4, 14, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -134, 4, 14, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(-5, -142, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -142, 1.5, 0, Math.PI * 2); ctx.fill();
  // Catch-light: a living eye catches the window light.
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.arc(-5.6, -142.8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4.4, -142.8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Portrait faces, drawn on a small canvas for the dialogue panel.
export function drawPortraitFace(ctx, cx, cy, scale, who) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (who === 'elena') {
    // Elena Marsh, 1914: painted portrait, warm skin, dark hair framing the face,
    // calm and clever eyes, a dark dress with a lace collar and the eclipse medallion.
    const g = ctx.createRadialGradient(0, -10, 10, 0, 0, 110);
    g.addColorStop(0, '#4a3626');
    g.addColorStop(1, '#2a1c10');
    ctx.fillStyle = g;
    ctx.fillRect(-108, -138, 216, 276);
    // Hair: dark mass behind and framing the face, with a bun.
    ctx.fillStyle = '#1c130c';
    ctx.beginPath(); ctx.ellipse(0, -52, 48, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -62, 15, 0, Math.PI * 2); ctx.fill();
    // Neck and shoulders, dark dress.
    ctx.fillStyle = '#c9a37e';
    ctx.fillRect(-9, 18, 18, 22);
    ctx.fillStyle = '#2a1a14';
    ctx.beginPath(); ctx.moveTo(-36, 36); ctx.quadraticCurveTo(0, 22, 36, 36); ctx.lineTo(54, 138); ctx.lineTo(-54, 138); ctx.closePath(); ctx.fill();
    // Lace collar.
    ctx.fillStyle = '#e8ddc8';
    ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(0, 48); ctx.lineTo(14, 34); ctx.lineTo(8, 30); ctx.lineTo(0, 38); ctx.lineTo(-8, 30); ctx.closePath(); ctx.fill();
    // Face: warm skin with soft cheek shading.
    const skin = ctx.createRadialGradient(-8, -14, 4, 0, -6, 46);
    skin.addColorStop(0, '#e0c0a0');
    skin.addColorStop(1, '#c9a37e');
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(0, -8, 33, 43, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(190,120,90,0.25)';
    ctx.beginPath(); ctx.ellipse(-20, 2, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, 2, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Hair locks falling on both sides of the face.
    ctx.fillStyle = '#1c130c';
    ctx.beginPath(); ctx.ellipse(-32, -6, 9, 34, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(32, -6, 9, 34, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -36, 35, 16, 0, Math.PI, 0); ctx.fill();
    // Eyebrows, eyes with whites and irises, looking straight at the viewer.
    ctx.strokeStyle = '#2a1a10';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, -20); ctx.quadraticCurveTo(-13, -24, -6, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -20); ctx.quadraticCurveTo(13, -24, 6, -20); ctx.stroke();
    for (const ex of [-13, 13]) {
      ctx.fillStyle = '#f0e8d8';
      ctx.beginPath(); ctx.ellipse(ex, -12, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath(); ctx.arc(ex, -12, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0e0a06';
      ctx.beginPath(); ctx.arc(ex, -12, 1.5, 0, Math.PI * 2); ctx.fill();
      // Catch-light: a living eye catches the lamplight.
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath(); ctx.arc(ex - 1, -13.5, 1.1, 0, Math.PI * 2); ctx.fill();
    }
    // A strand of lamplight in her hair.
    ctx.strokeStyle = 'rgba(216,180,120,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-6, -44, 34, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
    // Nose: a soft line and shadow, not a cartoon triangle.
    ctx.strokeStyle = 'rgba(120,80,50,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(2, 0, -1, 4); ctx.stroke();
    // Lips, full and still.
    ctx.fillStyle = '#9a5a44';
    ctx.beginPath(); ctx.ellipse(0, 12, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 12, 9, 1.2, 0, 0, Math.PI * 2); ctx.fill();
    // The eclipse medallion at her throat.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 56, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0e0a06';
    ctx.beginPath(); ctx.arc(2, 55, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    // Adrian, for his own lines: hat brim shadow, pale skin.
    const g = ctx.createRadialGradient(0, -10, 10, 0, 0, 110);
    g.addColorStop(0, '#1c1a26');
    g.addColorStop(1, '#0e0c14');
    ctx.fillStyle = g;
    ctx.fillRect(-108, -138, 216, 276);
    ctx.fillStyle = '#d8b89a';
    ctx.beginPath(); ctx.ellipse(0, -8, 34, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, -22, 34, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1a1622';
    ctx.beginPath(); ctx.ellipse(0, -34, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, -34); ctx.quadraticCurveTo(-28, -72, 0, -70);
    ctx.quadraticCurveTo(28, -72, 30, -34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.ellipse(-13, -12, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, -12, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath(); ctx.ellipse(0, 8, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#232030';
    ctx.beginPath(); ctx.moveTo(-34, 34); ctx.quadraticCurveTo(0, 22, 34, 34); ctx.lineTo(52, 138); ctx.lineTo(-52, 138); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawSilasPortrait(canvas, mood) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#2a2118');
  g.addColorStop(1, '#0e0c10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.46, s = w / 120;
  // Gaunt face, grey hair at the temples, deep lines — a man who waited fifteen years.
  ctx.fillStyle = '#c4a88e';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,100,70,0.25)';
  ctx.beginPath(); ctx.ellipse(cx - 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Grey hair, receding, with side locks.
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.arc(cx, cy - 15 * s, 15 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 14 * s, cy - 8 * s, 3 * s, 9 * s, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 14 * s, cy - 8 * s, 3 * s, 9 * s, -0.15, 0, Math.PI * 2); ctx.fill();
  // Eyes: whites, dark irises, heavy brows.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.moveTo(cx - 11 * s, cy - 8 * s); ctx.lineTo(cx - 2 * s, cy - 7 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 11 * s, cy - 8 * s); ctx.lineTo(cx + 2 * s, cy - 7 * s); ctx.stroke();
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath(); ctx.ellipse(cx + ex * s, cy - 2 * s, 3.2 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    // Catch-light: a living eye catches the lamplight.
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Nose and mouth lines.
  ctx.strokeStyle = 'rgba(90,60,40,0.6)';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx, cy - 1 * s); ctx.quadraticCurveTo(cx + 1 * s, cy + 5 * s, cx - 0.5 * s, cy + 7 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.beginPath(); ctx.moveTo(cx - 5 * s, cy + 11 * s); ctx.lineTo(cx + 5 * s, cy + 11 * s); ctx.stroke();
  if (mood === 'sad' || mood === 'knowing') {
    ctx.strokeStyle = '#1a1a1a';
    ctx.beginPath(); ctx.moveTo(cx - 10 * s, cy - 10 * s); ctx.lineTo(cx - 2 * s, cy - 8 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 10 * s, cy - 10 * s); ctx.lineTo(cx + 2 * s, cy - 8 * s); ctx.stroke();
  }
  if (mood === 'knowing') {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(cx, cy + 14 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#241f18';
  ctx.beginPath(); ctx.moveTo(cx - 22 * s, h); ctx.quadraticCurveTo(cx, cy + 14 * s, cx + 22 * s, h); ctx.lineTo(cx + 30 * s, h); ctx.lineTo(cx - 30 * s, h); ctx.closePath(); ctx.fill();
}

export function drawVanePortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#1c2030');
  g.addColorStop(1, '#0a0c14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // A star or two behind him — he is never far from the sky.
  ctx.fillStyle = 'rgba(220,228,245,0.8)';
  ctx.fillRect(w * 0.2, h * 0.18, 1.6, 1.6);
  ctx.fillRect(w * 0.78, h * 0.24, 1.6, 1.6);
  ctx.fillRect(w * 0.85, h * 0.12, 1.2, 1.2);
  const cx = w / 2, cy = h * 0.44, s = w / 120;
  // Pale face, bald head, white beard to the chest.
  ctx.fillStyle = '#d8c0a8';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath(); ctx.ellipse(cx, cy + 16 * s, 12 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Spectacles, round and gold.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(cx - 6 * s, cy - 2 * s, 4.5 * s, 0, Math.PI * 2); ctx.arc(cx + 6 * s, cy - 2 * s, 4.5 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 1.5 * s, cy - 2 * s); ctx.lineTo(cx + 1.5 * s, cy - 2 * s); ctx.stroke();
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Heavy white brows, and a mouth that has waited fifteen years.
  ctx.strokeStyle = '#e8e8e8';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(cx - 11 * s, cy - 9 * s); ctx.lineTo(cx - 2 * s, cy - 8 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 11 * s, cy - 9 * s); ctx.lineTo(cx + 2 * s, cy - 8 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx - 4 * s, cy + 9 * s); ctx.lineTo(cx + 4 * s, cy + 9 * s); ctx.stroke();
  // Dark robe with a star-stitched collar.
  ctx.fillStyle = '#1e1a28';
  ctx.beginPath(); ctx.moveTo(cx - 24 * s, h); ctx.quadraticCurveTo(cx, cy + 26 * s, cx + 24 * s, h); ctx.lineTo(cx + 32 * s, h); ctx.lineTo(cx - 32 * s, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(cx - 8 * s, cy + 26 * s, 1.2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 6 * s, cy + 30 * s, 1.2 * s, 0, Math.PI * 2); ctx.fill();
}

export function drawAldousPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#242a1c');
  g.addColorStop(1, '#0e100a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.44, s = w / 120;
  // Warm face, grey hair in a bun, spectacles on a chain.
  ctx.fillStyle = '#c4a88e';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,100,70,0.22)';
  ctx.beginPath(); ctx.ellipse(cx - 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.arc(cx, cy - 15 * s, 15 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy - 22 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(cx - 6 * s, cy - 2 * s, 4.5 * s, 0, Math.PI * 2); ctx.arc(cx + 6 * s, cy - 2 * s, 4.5 * s, 0, Math.PI * 2); ctx.stroke();
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,60,40,0.6)';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx, cy - 1 * s); ctx.quadraticCurveTo(cx + 1 * s, cy + 5 * s, cx - 0.5 * s, cy + 7 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.beginPath(); ctx.moveTo(cx - 5 * s, cy + 11 * s); ctx.lineTo(cx + 5 * s, cy + 11 * s); ctx.stroke();
  // Grey shawl over a dark dress.
  ctx.fillStyle = '#5a5a58';
  ctx.beginPath(); ctx.moveTo(cx - 24 * s, h); ctx.quadraticCurveTo(cx, cy + 18 * s, cx + 24 * s, h); ctx.lineTo(cx + 32 * s, h); ctx.lineTo(cx - 32 * s, h); ctx.closePath(); ctx.fill();
}

export function drawAgnesPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#232a20');
  g.addColorStop(1, '#0e120c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.44, s = w / 120;
  // Pale face, grey hair pinned tight, spectacles on a chain.
  ctx.fillStyle = '#c4a88e';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,100,70,0.22)';
  ctx.beginPath(); ctx.ellipse(cx - 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.arc(cx, cy - 15 * s, 15 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy - 22 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(cx - 6 * s, cy - 2 * s, 4.5 * s, 0, Math.PI * 2); ctx.arc(cx + 6 * s, cy - 2 * s, 4.5 * s, 0, Math.PI * 2); ctx.stroke();
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,60,40,0.6)';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx, cy - 1 * s); ctx.quadraticCurveTo(cx + 1 * s, cy + 5 * s, cx - 0.5 * s, cy + 7 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.beginPath(); ctx.moveTo(cx - 5 * s, cy + 11 * s); ctx.lineTo(cx + 5 * s, cy + 11 * s); ctx.stroke();
  // Dark uniform with a white apron.
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath(); ctx.moveTo(cx - 14 * s, h); ctx.quadraticCurveTo(cx, cy + 20 * s, cx + 14 * s, h); ctx.lineTo(cx + 22 * s, h); ctx.lineTo(cx - 22 * s, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1e1c24';
  ctx.beginPath(); ctx.moveTo(cx - 24 * s, h); ctx.quadraticCurveTo(cx - 14 * s, cy + 22 * s, cx - 12 * s, h); ctx.lineTo(cx - 32 * s, h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 24 * s, h); ctx.quadraticCurveTo(cx + 14 * s, cy + 22 * s, cx + 12 * s, h); ctx.lineTo(cx + 32 * s, h); ctx.closePath(); ctx.fill();
}

export function drawHarrowPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#241e26');
  g.addColorStop(1, '#0c0a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.44, s = w / 120;
  // Pale face, silver hair, heavy brows — a man who has carried a town.
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,100,70,0.22)';
  ctx.beginPath(); ctx.ellipse(cx - 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 9 * s, cy + 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(cx, cy - 15 * s, 15 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  // Heavy brows, dark eyes with catch-light.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(cx - 11 * s, cy - 9 * s); ctx.lineTo(cx - 2 * s, cy - 8 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 11 * s, cy - 9 * s); ctx.lineTo(cx + 2 * s, cy - 8 * s); ctx.stroke();
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath(); ctx.ellipse(cx + ex * s, cy - 2 * s, 3.2 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,60,40,0.6)';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx, cy - 1 * s); ctx.quadraticCurveTo(cx + 1 * s, cy + 5 * s, cx - 0.5 * s, cy + 7 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.beginPath(); ctx.moveTo(cx - 5 * s, cy + 11 * s); ctx.lineTo(cx + 5 * s, cy + 11 * s); ctx.stroke();
  // Dark suit, white shirt, dark red tie.
  ctx.fillStyle = '#16121c';
  ctx.beginPath(); ctx.moveTo(cx - 24 * s, h); ctx.quadraticCurveTo(cx, cy + 18 * s, cx + 24 * s, h); ctx.lineTo(cx + 32 * s, h); ctx.lineTo(cx - 32 * s, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath(); ctx.moveTo(cx - 5 * s, cy + 18 * s); ctx.lineTo(cx, cy + 26 * s); ctx.lineTo(cx + 5 * s, cy + 18 * s); ctx.lineTo(cx + 3 * s, cy + 30 * s); ctx.lineTo(cx - 3 * s, cy + 30 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a1e1e';
  ctx.beginPath(); ctx.moveTo(cx - 2.5 * s, cy + 22 * s); ctx.lineTo(cx + 2.5 * s, cy + 22 * s); ctx.lineTo(cx + 2 * s, cy + 30 * s); ctx.lineTo(cx - 2 * s, cy + 30 * s); ctx.closePath(); ctx.fill();
}

export function drawWardenPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#222e1c');
  g.addColorStop(1, '#0c100a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Fireflies behind him — he is never far from the forest.
  ctx.fillStyle = 'rgba(190,255,170,0.8)';
  ctx.fillRect(w * 0.18, h * 0.2, 1.6, 1.6);
  ctx.fillRect(w * 0.8, h * 0.16, 1.6, 1.6);
  ctx.fillRect(w * 0.86, h * 0.3, 1.2, 1.2);
  const cx = w / 2, cy = h * 0.44, s = w / 120;
  // Hooded face, grey beard to the chest.
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a9da2';
  ctx.beginPath(); ctx.ellipse(cx, cy + 16 * s, 12 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
  // The hood, dark green, framing the face.
  ctx.fillStyle = '#2a3a22';
  ctx.beginPath(); ctx.arc(cx, cy - 8 * s, 19 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 17 * s, cy - 2 * s, 4 * s, 12 * s, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 17 * s, cy - 2 * s, 4 * s, 12 * s, -0.15, 0, Math.PI * 2); ctx.fill();
  // Eyes, dark, with catch-light from his lantern.
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Heavy brows, and a mouth that has kept a forest.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(cx - 11 * s, cy - 9 * s); ctx.lineTo(cx - 2 * s, cy - 8 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 11 * s, cy - 9 * s); ctx.lineTo(cx + 2 * s, cy - 8 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx - 4 * s, cy + 9 * s); ctx.lineTo(cx + 4 * s, cy + 9 * s); ctx.stroke();
  // Green hooded cloak.
  ctx.fillStyle = '#2a3a22';
  ctx.beginPath(); ctx.moveTo(cx - 24 * s, h); ctx.quadraticCurveTo(cx, cy + 26 * s, cx + 24 * s, h); ctx.lineTo(cx + 32 * s, h); ctx.lineTo(cx - 32 * s, h); ctx.closePath(); ctx.fill();
  // A lantern's glow at his shoulder.
  ctx.fillStyle = 'rgba(255,210,120,0.9)';
  ctx.beginPath(); ctx.arc(cx + 20 * s, cy + 24 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
}

export function drawElenaPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(46, 46);
  drawPortraitFace(ctx, 0, 0, 0.42, 'elena');
  ctx.restore();
}

// Inventory icons, drawn procedurally on small canvases.
export function drawItemIcon(canvas, icon) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.strokeStyle = '#c9a86a';
  ctx.fillStyle = '#e8ddc8';
  ctx.lineWidth = 2;
  switch (icon) {
    case 'letter':
      ctx.fillStyle = '#e8ddc8';
      ctx.fillRect(-16, -12, 32, 24);
      ctx.strokeStyle = '#8a7c5e';
      ctx.beginPath(); ctx.moveTo(-16, -12); ctx.lineTo(0, 2); ctx.lineTo(16, -12); ctx.stroke();
      ctx.fillStyle = '#8a2a2a';
      ctx.beginPath(); ctx.arc(0, 4, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'photo':
      ctx.fillStyle = '#8a8f96';
      ctx.fillRect(-16, -13, 32, 26);
      ctx.fillStyle = '#c8ccd4';
      ctx.fillRect(-13, -10, 26, 20);
      ctx.fillStyle = '#3a4a5a';
      ctx.fillRect(-13, -10, 26, 9);
      ctx.fillStyle = '#7a5a3a';
      ctx.fillRect(-3, -1, 6, 11);
      break;
    case 'key':
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-8, -4, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -4); ctx.lineTo(14, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, -4); ctx.lineTo(9, 3); ctx.moveTo(14, -4); ctx.lineTo(14, 3); ctx.stroke();
      break;
    case 'watch':
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8ddc8';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -7); ctx.moveTo(0, 0); ctx.lineTo(6, 2); ctx.stroke();
      break;
    case 'knife':
      ctx.fillStyle = '#8a8f96';
      ctx.beginPath(); ctx.moveTo(-16, -3); ctx.lineTo(8, -5); ctx.lineTo(16, 0); ctx.lineTo(8, 5); ctx.lineTo(-16, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#4a2e16';
      ctx.fillRect(-20, -4, 8, 8);
      break;
    case 'flashlight':
      ctx.fillStyle = '#8a6f3e';
      ctx.fillRect(-14, -6, 20, 12);
      ctx.fillStyle = '#e8ddc8';
      ctx.beginPath(); ctx.arc(10, 0, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,130,0.5)';
      ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(26, -12); ctx.lineTo(26, 12); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill();
      break;
    case 'medallion':
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#0e0a06';
      ctx.beginPath(); ctx.arc(1, -1, 10, 0, Math.PI * 2); ctx.fill();
      break;
    case 'journal':
      ctx.fillStyle = '#5a2e1e';
      ctx.fillRect(-14, -16, 28, 32);
      ctx.fillStyle = '#e8ddc8';
      ctx.fillRect(-11, -13, 22, 26);
      ctx.strokeStyle = '#8a7c5e';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-8, -8 + i * 6); ctx.lineTo(8, -8 + i * 6); ctx.stroke(); }
      break;
    case 'wristband':
      ctx.fillStyle = '#d8d2c2';
      ctx.fillRect(-16, -6, 32, 12);
      ctx.fillStyle = '#5a1e1e';
      ctx.fillRect(-14, -4, 28, 3);
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8ddc8';
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(2.5, -1); ctx.lineTo(7, -1); ctx.lineTo(3.5, 2); ctx.lineTo(5, 6); ctx.lineTo(0, 3.5); ctx.lineTo(-5, 6); ctx.lineTo(-3.5, 2); ctx.lineTo(-7, -1); ctx.lineTo(-2.5, -1); ctx.closePath(); ctx.fill();
      break;
    case 'ribbon':
      ctx.fillStyle = '#a01e1e';
      ctx.save();
      ctx.translate(0, 0);
      ctx.rotate(0.5);
      ctx.fillRect(-16, -5, 32, 10);
      ctx.beginPath(); ctx.moveTo(16, -5); ctx.lineTo(26, 0); ctx.lineTo(16, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'lantern':
      ctx.fillStyle = '#3a2e1e';
      ctx.fillRect(-8, -16, 16, 30);
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 2;
      ctx.strokeRect(-8, -16, 16, 30);
      ctx.fillStyle = 'rgba(255,210,120,0.95)';
      ctx.beginPath(); ctx.ellipse(0, -1, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a86a';
      ctx.beginPath(); ctx.arc(0, -18, 5, Math.PI, 0); ctx.stroke();
      break;
    case 'deed':
      ctx.fillStyle = '#e8ddc8';
      ctx.fillRect(-14, -18, 28, 36);
      ctx.strokeStyle = '#8a7c5e';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-10, -11 + i * 7); ctx.lineTo(10, -11 + i * 7); ctx.stroke(); }
      ctx.fillStyle = '#8a2a2a';
      ctx.beginPath(); ctx.arc(0, 12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath(); ctx.arc(0, 12, 3, 0, Math.PI * 2); ctx.fill();
      break;
    case 'waybill':
      ctx.fillStyle = '#e8ddc8';
      ctx.fillRect(-14, -18, 28, 36);
      ctx.strokeStyle = '#8a7c5e';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10, -11 + i * 6); ctx.lineTo(10, -11 + i * 6); ctx.stroke(); }
      ctx.strokeStyle = '#2a3a22';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-10, 6, 20, 8);
      ctx.fillStyle = '#8a2a2a';
      ctx.beginPath(); ctx.arc(0, 12, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'ticket':
      ctx.fillStyle = '#e8ddc8';
      ctx.fillRect(-16, -10, 32, 20);
      ctx.strokeStyle = '#8a7c5e';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-4, 0); ctx.moveTo(4, 0); ctx.lineTo(16, 0); ctx.stroke();
      ctx.fillStyle = '#2a4a8a';
      ctx.fillRect(-13, -7, 8, 4);
      ctx.fillStyle = '#8a2a2a';
      ctx.beginPath(); ctx.arc(11, -5, 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// A clear pulsing glow marking a hotspot that can be used — a wide gold halo,
// a bright ring and a bright core, so the player can see at a glance what
// answers back, even when the frame is shrunk to 640px.
export function drawHotspotGlow(ctx, hs, t, active) {
  const cx = hs.x + hs.w / 2;
  const cy = hs.y + hs.h / 2;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + hs.x);
  const alpha = active ? 0.68 + 0.25 * pulse : 0.34 + 0.16 * pulse;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(hs.w, hs.h) * 1.0);
  g.addColorStop(0, `rgba(255,217,122,${alpha})`);
  g.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, hs.w * 1.0, hs.h * 1.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,217,122,${0.5 + 0.35 * pulse})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 14 + 3 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255,217,122,${0.18 + 0.12 * pulse})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 24 + 3 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255,238,194,${0.8 + 0.2 * pulse})`;
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawForest(ctx, t, state) {
  // The Dark Forest: a foggy path through Blackwood's woods, moonlight
  // breaking through the canopy in shafts, fireflies drifting, the warden's
  // hut warm on the left, the ribbon trees on the path, the old iron gate
  // at the forest's edge — and beyond it, the roof of the church.
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  sky.addColorStop(0, '#0a1018');
  sky.addColorStop(0.6, '#131c22');
  sky.addColorStop(1, '#1c2620');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.5);
  // The moon, high in a gap of the canopy, ringed in pale gold.
  const mx = 640, my = 80;
  const corona = ctx.createRadialGradient(mx, my, 16, mx, my, 100);
  corona.addColorStop(0, 'rgba(232,211,150,0.45)');
  corona.addColorStop(0.4, 'rgba(232,211,150,0.12)');
  corona.addColorStop(1, 'rgba(232,211,150,0)');
  ctx.fillStyle = corona;
  ctx.fillRect(mx - 110, my - 110, 220, 220);
  ctx.fillStyle = '#e8d396';
  ctx.beginPath(); ctx.arc(mx, my, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a1018';
  ctx.beginPath(); ctx.arc(mx + 4, my - 2, 23, 0, Math.PI * 2); ctx.fill();
  // The canopy: dark masses overhead, broken where the moonlight falls through.
  ctx.fillStyle = '#0b0f14';
  for (let i = 0; i < 9; i++) {
    const cx = i * 150 - 40;
    ctx.beginPath();
    ctx.ellipse(cx, 40 - (i % 3) * 18, 120, 70, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moonlight shafts through the canopy, falling on the path.
  const shaft = (x0, x1, y1, alpha) => {
    const g = ctx.createLinearGradient(x0, 100, x1, y1);
    g.addColorStop(0, `rgba(190,205,235,${alpha})`);
    g.addColorStop(1, 'rgba(190,205,235,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0 - 15, 100); ctx.lineTo(x0 + 15, 100);
    ctx.lineTo(x1 + 30, y1); ctx.lineTo(x1 - 30, y1);
    ctx.closePath(); ctx.fill();
  };
  shaft(600, 640, 620, 0.06);
  shaft(760, 900, 620, 0.04);
  shaft(420, 380, 620, 0.03);
  // The forest floor: dark, damp earth, a dirt path converging to the gate.
  const floor = ctx.createLinearGradient(0, 480, 0, H);
  floor.addColorStop(0, '#232a20');
  floor.addColorStop(1, '#10140e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 480, W, H - 480);
  ctx.fillStyle = '#26221a';
  ctx.beginPath();
  ctx.moveTo(400, 720); ctx.lineTo(580, 300); ctx.lineTo(720, 300); ctx.lineTo(880, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 8; i++) {
    const y = 340 + i * 44;
    const w = lerp(90, 240, i / 8);
    ctx.beginPath(); ctx.ellipse(650 + (i % 2 ? 14 : -14), y, w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Tall trees, left and right, black against the fog — the forest's walls.
  const tree = (x, top, w) => {
    ctx.fillStyle = '#0d0f0c';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, 620); ctx.lineTo(x - w / 6, top); ctx.lineTo(x + w / 6, top); ctx.lineTo(x + w / 2, 620);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#12160f';
    ctx.beginPath();
    ctx.ellipse(x, top - 10, w * 0.9, 60, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  tree(120, 120, 90);
  tree(220, 180, 70);
  tree(1080, 140, 90);
  tree(1180, 200, 70);
  tree(60, 220, 60);
  tree(1240, 240, 60);
  // The warden's hut, left — rough timber, a warm lamp in the window.
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(70, 600); ctx.lineTo(70, 440); ctx.lineTo(150, 380); ctx.lineTo(230, 440); ctx.lineTo(230, 600);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#171008';
  ctx.beginPath();
  ctx.moveTo(60, 445); ctx.lineTo(150, 380); ctx.lineTo(240, 445); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffbf5e';
  ctx.fillRect(130, 470, 40, 50);
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 3;
  ctx.strokeRect(130, 470, 40, 50);
  ctx.beginPath(); ctx.moveTo(150, 470); ctx.lineTo(150, 520); ctx.moveTo(130, 495); ctx.lineTo(170, 495); ctx.stroke();
  const hutGlow = ctx.createRadialGradient(150, 495, 6, 150, 495, 90);
  hutGlow.addColorStop(0, 'rgba(255,190,100,0.22)');
  hutGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = hutGlow;
  ctx.fillRect(60, 405, 180, 180);
  // The ribbon trees — oak, ash, thorn, willow — each with its ribbon.
  const ribbonTree = (x, ribbon) => {
    ctx.fillStyle = '#141812';
    ctx.beginPath();
    ctx.moveTo(x - 22, 600); ctx.lineTo(x - 8, 250); ctx.lineTo(x + 8, 250); ctx.lineTo(x + 22, 600);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a2416';
    ctx.beginPath(); ctx.ellipse(x, 240, 60, 46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ribbon;
    ctx.save();
    ctx.translate(x + 12, 420);
    ctx.rotate(0.5);
    ctx.fillRect(-16, -5, 32, 10);
    ctx.beginPath(); ctx.moveTo(16, -5); ctx.lineTo(26, 0); ctx.lineTo(16, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  ribbonTree(280, '#a01e1e');
  ribbonTree(360, '#a01e1e');
  ribbonTree(440, '#a01e1e');
  ribbonTree(520, '#2a4a8a');
  // The old iron gate across the path — closed until the dials answer.
  const gateOpen = state.puzzles && state.puzzles.gate;
  ctx.fillStyle = '#14161c';
  ctx.fillRect(560, 260, 20, 340);
  ctx.fillRect(720, 260, 20, 340);
  ctx.fillStyle = '#1c1e24';
  ctx.fillRect(560, 260, 180, 18);
  if (gateOpen) {
    // Swung open: the bars lean to the sides, the path beyond is clear.
    ctx.strokeStyle = '#14161c';
    ctx.lineWidth = 6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(560 - i * 8, 280 + i * 60); ctx.lineTo(520 - i * 8, 600); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(740 + i * 8, 280 + i * 60); ctx.lineTo(780 + i * 8, 600); ctx.stroke();
    }
  } else {
    ctx.strokeStyle = '#14161c';
    ctx.lineWidth = 6;
    for (let x = 580; x <= 720; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 280); ctx.lineTo(x, 600); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(560, 320); ctx.lineTo(740, 320); ctx.moveTo(560, 420); ctx.lineTo(740, 420); ctx.stroke();
    // Four brass dials on the gate, and a note pinned above them.
    ctx.fillStyle = '#c9a86a';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(610 + i * 26, 290, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e8ddc8';
    ctx.save();
    ctx.translate(650, 240);
    ctx.rotate(-0.06);
    ctx.fillRect(-18, -12, 36, 24);
    ctx.restore();
  }
  // Beyond the gate, through the trees: the roof of the old church, and a
  // pale window — the light the lighthouse lost.
  ctx.fillStyle = '#0e0f14';
  ctx.beginPath();
  ctx.moveTo(600, 300); ctx.lineTo(650, 250); ctx.lineTo(700, 300);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(232,211,150,0.5)';
  ctx.fillRect(642, 272, 16, 22);
  // The stone lanterns in the clearing, right — dark until they are lit.
  const lanternsLit = state.puzzles && state.puzzles.lanterns;
  for (let i = 0; i < 3; i++) {
    const lx = 1040 + i * 70;
    ctx.fillStyle = '#2a2a26';
    ctx.fillRect(lx - 18, 540, 36, 60);
    ctx.fillRect(lx - 24, 500, 48, 40);
    ctx.fillStyle = '#1c1c1a';
    ctx.fillRect(lx - 14, 470, 28, 30);
    if (lanternsLit) {
      const lg = ctx.createRadialGradient(lx, 485, 4, lx, 485, 55);
      lg.addColorStop(0, 'rgba(255,190,100,0.35)');
      lg.addColorStop(1, 'rgba(255,190,100,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 55, 430, 110, 110);
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(lx, 485, 7, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#0e0e0c';
      ctx.beginPath(); ctx.arc(lx, 485, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Fireflies, drifting above the lanterns and along the path — the forest's
  // own order, blinking in the rhythm of the eclipse.
  const fr = srand(1914);
  for (let i = 0; i < 26; i++) {
    const fx = 980 + fr() * 260;
    const fy = 380 + fr() * 180 + Math.sin(t * 0.6 + i * 1.3) * 14;
    const glow = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.1 + i * 2.1));
    ctx.fillStyle = `rgba(190,255,170,${glow})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(190,255,170,${glow * 0.25})`;
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
  }
  // The warden, by the path, his lantern burning.
  drawWarden(ctx, 850, 600, t);
  // Foreground depth: dark trunks at the very edges, out of focus, framing
  // the scene — the forest closes in behind the player.
  ctx.fillStyle = 'rgba(6,8,7,0.85)';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 120); ctx.lineTo(46, 180); ctx.lineTo(52, 720); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 720); ctx.lineTo(1280, 140); ctx.lineTo(1234, 200); ctx.lineTo(1228, 720); ctx.closePath(); ctx.fill();
  fogLayer(ctx, t, 81, 0.07, 480);
  vignette(ctx, 0.52);
}

export function drawChurch(ctx, t, state) {
  // The Abandoned Church: cold stone, empty pews, the cracked east window
  // catching the first light of the morning — and the candles, lit by a hand
  // that has been waiting fifteen years. The focal point is the altar, in
  // the coloured light of the window.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#1a1a20');
  wall.addColorStop(0.55, '#232029');
  wall.addColorStop(1, '#121016');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Side walls converge to the altar.
  ctx.fillStyle = '#141118';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(280, 90); ctx.lineTo(280, 560); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(1000, 90); ctx.lineTo(1000, 560); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  // Stone courses on the walls.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const y = 140 + i * 70;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Floor: stone slabs in perspective, converging to the altar.
  const floor = ctx.createLinearGradient(0, 520, 0, H);
  floor.addColorStop(0, '#26222a');
  floor.addColorStop(1, '#141118');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 520, W, H - 520);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 520); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 580); ctx.lineTo(W, 580); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 650); ctx.lineTo(W, 650); ctx.stroke();
  // The east window — cracked stained glass, and the first light of the
  // morning behind it. Red, blue and gold, in leaded panes. It is the
  // room's focal point, so it is large and bright.
  ctx.fillStyle = '#0a0e1c';
  ctx.fillRect(520, 100, 240, 200);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 5;
  ctx.strokeRect(520, 100, 240, 200);
  const panes = ['#8a2a2a', '#2a4a8a', '#c9a86a', '#2a4a8a', '#8a2a2a', '#c9a86a', '#8a2a2a', '#2a4a8a'];
  for (let i = 0; i < 8; i++) {
    const px = 527 + (i % 4) * 58, py = 107 + Math.floor(i / 4) * 92;
    ctx.fillStyle = panes[i];
    ctx.fillRect(px, py, 52, 86);
  }
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(640, 100); ctx.lineTo(640, 300); ctx.moveTo(520, 200); ctx.lineTo(760, 200); ctx.stroke();
  // A crack across the glass, from the storm.
  ctx.strokeStyle = 'rgba(232,221,200,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(580, 110); ctx.lineTo(610, 160); ctx.lineTo(590, 210); ctx.lineTo(625, 260); ctx.stroke();
  // Stained-glass light shafts — red, blue and gold — falling on the altar.
  // Narrow, so they colour the room without washing the people out.
  const beam = (x0, x1, color, alpha) => {
    const g = ctx.createLinearGradient(x0, 300, x1, 620);
    g.addColorStop(0, `rgba(${color},${alpha})`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0 - 14, 300); ctx.lineTo(x0 + 14, 300);
    ctx.lineTo(x1 + 35, 620); ctx.lineTo(x1 - 35, 620);
    ctx.closePath(); ctx.fill();
  };
  beam(600, 560, '138,42,42', 0.12);
  beam(640, 640, '201,168,106', 0.12);
  beam(680, 700, '42,74,138', 0.12);
  // The altar, centre — stone, a grey cloth, and the candles.
  ctx.fillStyle = '#38323a';
  ctx.fillRect(560, 420, 160, 180);
  ctx.fillStyle = '#453e48';
  ctx.fillRect(548, 404, 184, 22);
  ctx.fillStyle = '#a89f8e';
  ctx.fillRect(560, 404, 160, 10);
  // A note on the altar, weighted by a single candle.
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(620, 414);
  ctx.rotate(-0.05);
  ctx.fillRect(-16, -8, 32, 16);
  ctx.restore();
  // Candles on the altar, flickering — the warm heart of the room.
  const flick = 0.85 + 0.15 * Math.sin(t * 8.7) * Math.sin(t * 4.3);
  const candleGlow = ctx.createRadialGradient(640, 380, 8, 640, 380, 180);
  candleGlow.addColorStop(0, `rgba(255,190,100,${0.28 * flick})`);
  candleGlow.addColorStop(0.5, `rgba(255,170,80,${0.1 * flick})`);
  candleGlow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = candleGlow;
  ctx.fillRect(460, 200, 360, 360);
  for (const cx of [590, 640, 690]) {
    ctx.fillStyle = '#e8ddc8';
    ctx.fillRect(cx - 4, 372, 8, 34);
    ctx.fillStyle = `rgba(255,200,90,${0.9 * flick})`;
    ctx.beginPath(); ctx.ellipse(cx, 366, 4, 8 + 2 * Math.sin(t * 11 + cx), 0, 0, Math.PI * 2); ctx.fill();
  }
  // The crypt — a stone slab in the floor beneath the altar, four brass dials.
  ctx.fillStyle = '#2a242c';
  ctx.fillRect(300, 460, 180, 140);
  ctx.strokeStyle = '#6a5c4a';
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 460, 180, 140);
  ctx.fillStyle = '#c9a86a';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(340 + i * 34, 500, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1c';
    ctx.beginPath(); ctx.arc(340 + i * 34, 500, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9a86a';
  }
  // A note pinned above the crypt.
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(390, 440);
  ctx.rotate(0.05);
  ctx.fillRect(-16, -11, 32, 22);
  ctx.restore();
  // The bell rope, hanging from the tower, worn smooth — thin and dark,
  // so it reads as rope and not as a beam of light.
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const sway = Math.sin(t * 0.7) * 4;
  ctx.beginPath(); ctx.moveTo(1050 + sway, 200); ctx.lineTo(1050 + sway * 0.5, 600); ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(1050 + sway * 0.5, 600, 8, 0, Math.PI * 2); ctx.fill();
  // The hymn board, right wall — its letters faded.
  ctx.fillStyle = '#3a2e1a';
  ctx.fillRect(1100, 220, 150, 200);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.strokeRect(1100, 220, 150, 200);
  ctx.fillStyle = '#e8d9a0';
  ctx.font = '17px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LONG', 1175, 275);
  ctx.fillText('SHORT', 1175, 315);
  ctx.fillText('LONG', 1175, 355);
  // The tower stair, top right — a dark arch, and the lantern at its top.
  ctx.fillStyle = '#0e0c12';
  ctx.beginPath();
  ctx.moveTo(1080, 200); ctx.lineTo(1080, 60); ctx.quadraticCurveTo(1155, 20, 1230, 60); ctx.lineTo(1230, 200);
  ctx.closePath(); ctx.fill();
  const towerLit = state.puzzles && state.puzzles.bell;
  const towerGlow = ctx.createRadialGradient(1155, 90, 4, 1155, 90, towerLit ? 80 : 40);
  towerGlow.addColorStop(0, towerLit ? 'rgba(255,200,110,0.45)' : 'rgba(255,190,100,0.2)');
  towerGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = towerGlow;
  ctx.fillRect(1075, 10, 160, 160);
  ctx.fillStyle = towerLit ? '#ffd97a' : '#c9a86a';
  ctx.beginPath(); ctx.arc(1155, 90, towerLit ? 9 : 6, 0, Math.PI * 2); ctx.fill();
  // Empty pews in the foreground — dark silhouettes on the sides, leaving
  // the central aisle clear, so the player walks between them and they
  // frame the scene instead of hiding the floor.
  ctx.fillStyle = 'rgba(10,8,12,0.92)';
  for (let i = 0; i < 2; i++) {
    const y = 545 + i * 50;
    ctx.fillRect(20, y, 260, 28);
    ctx.fillRect(1000, y, 260, 28);
    // A pale edge on the pew tops, so they read as pews and not black bars.
    ctx.fillStyle = 'rgba(120,100,70,0.5)';
    ctx.fillRect(20, y, 260, 2);
    ctx.fillRect(1000, y, 260, 2);
    ctx.fillStyle = 'rgba(10,8,12,0.92)';
  }
  // Elena, standing in the coloured light from the east window. A pool of
  // red and gold light on the floor anchors her, so she reads as a person
  // standing in the window's light, not a pale shape in the dark.
  const elenaPool = ctx.createRadialGradient(760, 605, 6, 760, 605, 90);
  elenaPool.addColorStop(0, 'rgba(201,168,106,0.28)');
  elenaPool.addColorStop(0.5, 'rgba(138,42,42,0.14)');
  elenaPool.addColorStop(1, 'rgba(138,42,42,0)');
  ctx.fillStyle = elenaPool;
  ctx.beginPath(); ctx.ellipse(760, 605, 90, 16, 0, 0, Math.PI * 2); ctx.fill();
  drawElena(ctx, 760, 600, t);
  // Dust motes in the light shafts.
  const dr = srand(1914);
  ctx.fillStyle = 'rgba(220,205,170,0.5)';
  for (let i = 0; i < 22; i++) {
    const x = 540 + dr() * 240;
    const y = 300 + dr() * 280;
    ctx.globalAlpha = 0.12 + 0.28 * Math.abs(Math.sin(t * 0.4 + i));
    ctx.fillRect(x, y + Math.sin(t * 0.3 + i * 2) * 6, 2, 2);
  }
  ctx.globalAlpha = 1;
  fogLayer(ctx, t, 91, 0.04, 560);
  vignette(ctx, 0.52);
}

export function drawStationmaster(ctx, x, y, t) {
  // Elias Bram, station master: dark navy uniform, brass buttons, cap,
  // grey moustache, watch chain — a man who has stood on this platform
  // for thirty years. He sways almost imperceptibly, like a man used to
  // waiting for trains.
  const sway = Math.sin(t * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Long coat.
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-20, -130); ctx.quadraticCurveTo(0, -140, 20, -130); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
  // Coat skirts and collar.
  ctx.fillStyle = '#16203a';
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-22, -46); ctx.lineTo(22, -46); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill();
  // Brass buttons down the chest.
  ctx.fillStyle = '#c9a86a';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, -120 + i * 22, 2.5, 0, Math.PI * 2); ctx.fill(); }
  // Watch chain across the chest.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-14, -118); ctx.quadraticCurveTo(0, -100, 14, -118); ctx.stroke();
  // Arms, hands at his sides, cap in the left hand.
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.ellipse(-24, -88, 7, 30, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, -88, 7, 30, -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.ellipse(-26, -56, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Face: weathered, grey moustache, kind eyes under a cap brim.
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(0, -152, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
  // Moustache.
  ctx.fillStyle = '#b8b8b0';
  ctx.beginPath(); ctx.ellipse(-6, -144, 7, 3.5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, -144, 7, 3.5, 0.2, 0, Math.PI * 2); ctx.fill();
  // Eyes, with a catch-light from the platform lamp.
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(ex, -156, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(ex - 0.7, -157, 0.8, 0, Math.PI * 2); ctx.fill();
  }
  // Station master's cap, navy with a brass band.
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.arc(0, -164, 17, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#16203a';
  ctx.fillRect(-17, -166, 34, 5);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(-17, -163, 34, 2.5);
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.ellipse(0, -164, 20, 5, 0, 0, Math.PI); ctx.fill();
  ctx.restore();
}

export function drawStationmasterPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 8, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, '#2a2a30');
  g.addColorStop(1, '#0e0e16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Dawn light through the station windows behind him.
  ctx.fillStyle = 'rgba(255,205,130,0.25)';
  ctx.fillRect(w * 0.12, h * 0.12, 2, h * 0.4);
  ctx.fillRect(w * 0.85, h * 0.1, 2, h * 0.4);
  const cx = w / 2, cy = h * 0.44, s = w / 120;
  // Weathered face, grey moustache.
  ctx.fillStyle = '#cbb49a';
  ctx.beginPath(); ctx.ellipse(cx, cy, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8b8b0';
  ctx.beginPath(); ctx.ellipse(cx - 6 * s, cy + 8 * s, 7 * s, 3.5 * s, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 6 * s, cy + 8 * s, 7 * s, 3.5 * s, 0.2, 0, Math.PI * 2); ctx.fill();
  // Eyes, dark, with catch-light from the platform lamp.
  for (const ex of [-6, 6]) {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(cx + ex * s, cy - 2 * s, 1.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath(); ctx.arc(cx + (ex - 0.6) * s, cy - 2.8 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Heavy grey brows, and a mouth that has kept a secret for fifteen years.
  ctx.strokeStyle = '#8a8a82';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(cx - 11 * s, cy - 9 * s); ctx.lineTo(cx - 2 * s, cy - 8 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 11 * s, cy - 9 * s); ctx.lineTo(cx + 2 * s, cy - 8 * s); ctx.stroke();
  ctx.strokeStyle = '#5a3a28';
  ctx.lineWidth = 1 * s;
  ctx.beginPath(); ctx.moveTo(cx - 4 * s, cy + 11 * s); ctx.lineTo(cx + 4 * s, cy + 11 * s); ctx.stroke();
  // Navy cap with brass band.
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.arc(cx, cy - 8 * s, 19 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(cx - 19 * s, cy - 9 * s, 38 * s, 2.5 * s);
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.ellipse(cx, cy - 8 * s, 22 * s, 5 * s, 0, 0, Math.PI); ctx.fill();
  // Navy uniform shoulders, brass buttons.
  ctx.fillStyle = '#1e2a44';
  ctx.beginPath(); ctx.moveTo(cx - 24 * s, h); ctx.quadraticCurveTo(cx, cy + 26 * s, cx + 24 * s, h); ctx.lineTo(cx + 32 * s, h); ctx.lineTo(cx - 32 * s, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(cx, cy + 30 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy + 38 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
  // A lamp's glow at his shoulder.
  ctx.fillStyle = 'rgba(255,210,120,0.9)';
  ctx.beginPath(); ctx.arc(cx + 20 * s, cy + 24 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill();
}

export function drawStation(ctx, t, state) {
  // Blackwood Railway Station: cold dawn light through high windows, a
  // platform that has kept one secret for fifteen years. The focal point
  // is the morning train at platform 1, steam curling in the cold air —
  // and the station master standing by the signal box, waiting.
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#191922');
  wall.addColorStop(0.55, '#212028');
  wall.addColorStop(1, '#121016');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // High windows, dawn gold behind them.
  for (const wx of [120, 480, 840]) {
    const sky = ctx.createLinearGradient(0, 60, 0, 190);
    sky.addColorStop(0, '#2a3a55');
    sky.addColorStop(0.6, '#c9a86a');
    sky.addColorStop(1, '#e8c88a');
    ctx.fillStyle = sky;
    ctx.fillRect(wx, 60, 150, 130);
    ctx.strokeStyle = '#3a2c14';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, 60, 150, 130);
    ctx.beginPath(); ctx.moveTo(wx + 75, 60); ctx.lineTo(wx + 75, 190); ctx.moveTo(wx, 125); ctx.lineTo(wx + 150, 125); ctx.stroke();
  }
  // Roof beams.
  ctx.fillStyle = '#141118';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(i * 280 - 20, 0, 26, 46);
  }
  // Platform floor: stone slabs in perspective.
  const floor = ctx.createLinearGradient(0, 600, 0, H);
  floor.addColorStop(0, '#26222a');
  floor.addColorStop(1, '#141118');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 600, W, H - 600);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath(); ctx.moveTo(lerp(0, 620, i / 14), 600); ctx.lineTo(lerp(0, 620, i / 14) + (i - 7) * 2, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 660); ctx.lineTo(W, 660); ctx.stroke();
  // The rails, running along the platform edge.
  ctx.fillStyle = '#0e0c10';
  ctx.fillRect(0, 596, W, 6);
  ctx.strokeStyle = '#5a5a62';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 598); ctx.lineTo(W, 598); ctx.stroke();
  // The departures board, left — dark chalkboard, chalked times, and a
  // note pinned beneath in a hand the player knows.
  ctx.fillStyle = '#1c1a14';
  ctx.fillRect(90, 150, 200, 180);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(90, 150, 200, 180);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 15px Cinzel, serif';
  ctx.fillText('DEPARTURES', 104, 178);
  ctx.font = '13px Cinzel, serif';
  ctx.fillStyle = 'rgba(232,221,200,0.75)';
  ctx.fillText('07:10  CITY', 104, 206);
  ctx.fillText('23:40  LAST TRAIN', 104, 230);
  ctx.fillText('ECLIPSE NIGHT', 104, 252);
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(120, 272, 60, 34);
  ctx.fillStyle = '#3a2a1a';
  ctx.font = '11px Cinzel, serif';
  ctx.fillText('1147', 136, 294);
  // The station office door, centre-left — four brass dials on its face.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(320, 300, 140, 260);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 4;
  ctx.strokeRect(320, 300, 140, 260);
  ctx.fillStyle = '#2a1e12';
  ctx.fillRect(336, 320, 108, 220);
  ctx.fillStyle = '#e8ddc8';
  ctx.font = 'bold 13px Cinzel, serif';
  ctx.fillText('OFFICE', 360, 344);
  for (let i = 0; i < 4; i++) {
    const dx = 352 + i * 26;
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(dx, 380, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c130c';
    ctx.beginPath(); ctx.arc(dx, 380, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(436, 470, 5, 0, Math.PI * 2); ctx.fill();
  // The signal box, centre — a glass case with three great levers.
  ctx.fillStyle = 'rgba(120,140,160,0.18)';
  ctx.fillRect(560, 280, 160, 240);
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.strokeRect(560, 280, 160, 240);
  const leverColors = ['#3a9a4a', '#c9a86a', '#a01e1e'];
  for (let i = 0; i < 3; i++) {
    const lx = 596 + i * 44;
    ctx.strokeStyle = '#5a5a62';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx, 480); ctx.lineTo(lx + (i === 1 ? 14 : -10), 360); ctx.stroke();
    ctx.fillStyle = leverColors[i];
    ctx.beginPath(); ctx.arc(lx + (i === 1 ? 14 : -10), 356, 11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#e8ddc8';
  ctx.font = '11px Cinzel, serif';
  ctx.fillText('SIGNAL BOX', 596, 302);
  // The station clock, stopped at 23:40 — the hour the last train left.
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath(); ctx.arc(665, 135, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c14';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(665, 135, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(665, 135); ctx.lineTo(665, 104); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(665, 135); ctx.lineTo(632, 152); ctx.stroke();
  ctx.fillStyle = '#1c130c';
  ctx.beginPath(); ctx.arc(665, 135, 3, 0, Math.PI * 2); ctx.fill();
  // The platform lamp, burning low and steady.
  ctx.fillStyle = '#1c1a14';
  ctx.fillRect(724, 300, 12, 260);
  ctx.fillStyle = 'rgba(255,210,120,0.9)';
  ctx.beginPath(); ctx.arc(730, 150, 14, 0, Math.PI * 2); ctx.fill();
  const lampGlow = ctx.createRadialGradient(730, 150, 4, 730, 150, 120);
  lampGlow.addColorStop(0, 'rgba(255,210,120,0.22)');
  lampGlow.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(730, 150, 120, 0, Math.PI * 2); ctx.fill();
  // The morning train at platform 1 — engine and two carriages, dark
  // green with brass trim. After the signals are worked, its windows
  // burn warm and the steam thickens: the train is ready.
  const lit = state && state.puzzles && state.puzzles.signal;
  ctx.fillStyle = '#1e2a24';
  ctx.fillRect(980, 240, 250, 240);
  ctx.fillStyle = '#16201a';
  ctx.fillRect(980, 240, 90, 240);
  ctx.fillStyle = '#2a3a30';
  ctx.fillRect(980, 240, 250, 18);
  // Brass trim and the engine's chimney.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(980, 300, 250, 4);
  ctx.fillRect(1010, 196, 26, 48);
  ctx.fillStyle = '#16201a';
  ctx.fillRect(1006, 188, 34, 10);
  // Carriage windows.
  for (let i = 0; i < 4; i++) {
    const wx = 1080 + i * 38;
    ctx.fillStyle = lit ? 'rgba(255,205,130,0.95)' : 'rgba(120,140,160,0.35)';
    ctx.fillRect(wx, 280, 26, 44);
    ctx.strokeStyle = '#3a2c14';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, 280, 26, 44);
  }
  // Engine window and number plate.
  ctx.fillStyle = lit ? 'rgba(255,205,130,0.95)' : 'rgba(120,140,160,0.35)';
  ctx.fillRect(996, 280, 40, 44);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 13px Cinzel, serif';
  ctx.fillText('No. 7', 1020, 360);
  // Wheels.
  ctx.fillStyle = '#0e0c10';
  for (const wx of [1010, 1080, 1160, 1210]) {
    ctx.beginPath(); ctx.arc(wx, 480, 16, 0, Math.PI * 2); ctx.fill();
  }
  // Steam from the chimney, curling in the cold air — thicker once the
  // signals have been worked.
  for (let i = 0; i < (lit ? 5 : 3); i++) {
    const sy = 180 - ((t * 22 + i * 34) % 120);
    const sx = 1023 + Math.sin(t * 1.2 + i * 2) * 10 + (180 - sy) * 0.25;
    const sa = lit ? 0.22 : 0.13;
    ctx.fillStyle = `rgba(230,230,230,${sa})`;
    ctx.beginPath(); ctx.arc(sx, sy, 12 + i * 3, 0, Math.PI * 2); ctx.fill();
  }
  // The waiting bench, and yesterday's newspaper on it.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(420, 500, 180, 12);
  ctx.fillRect(420, 530, 180, 10);
  ctx.fillStyle = '#2a1e12';
  ctx.fillRect(432, 512, 10, 70);
  ctx.fillRect(578, 512, 10, 70);
  ctx.fillStyle = '#e8ddc8';
  ctx.save();
  ctx.translate(500, 494);
  ctx.rotate(-0.06);
  ctx.fillRect(-30, -8, 60, 16);
  ctx.restore();
  // Elias Bram, by the signal box.
  drawStationmaster(ctx, 865, 600, t);
  // Cold fog at the platform's edge, drifting.
  for (let i = 0; i < 3; i++) {
    const fx = ((t * 12 + i * 420) % 1400) - 60;
    const fog = ctx.createLinearGradient(fx, 0, fx + 220, 0);
    fog.addColorStop(0, 'rgba(200,210,230,0)');
    fog.addColorStop(0.5, 'rgba(200,210,230,0.05)');
    fog.addColorStop(1, 'rgba(200,210,230,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(fx, 560, 220, 120);
  }
}

export function drawScene(ctx, sceneId, t, state) {
  if (sceneId === 'exterior') drawExterior(ctx, t, state);
  else if (sceneId === 'study') drawStudy(ctx, t, state);
  else if (sceneId === 'library') drawLibrary(ctx, t, state);
  else if (sceneId === 'observatory') drawObservatory(ctx, t, state);
  else if (sceneId === 'hospital') drawHospital(ctx, t, state);
  else if (sceneId === 'lab') drawLab(ctx, t, state);
  else if (sceneId === 'forest') drawForest(ctx, t, state);
  else if (sceneId === 'church') drawChurch(ctx, t, state);
  else if (sceneId === 'station') drawStation(ctx, t, state);
  else drawFoyer(ctx, t, state);
  // Cinematic grade, over every scene: a whisper of warm light at the centre
  // and a cool shadow at the edges, so the frame reads like a film still.
  const grade = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H / 2, 720);
  grade.addColorStop(0, 'rgba(255,205,130,0.035)');
  grade.addColorStop(0.7, 'rgba(0,0,0,0)');
  grade.addColorStop(1, 'rgba(10,12,26,0.10)');
  ctx.fillStyle = grade;
  ctx.fillRect(0, 0, W, H);
}
