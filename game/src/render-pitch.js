// Stadium rendering: aurora sky, snowy fjord peaks, packed stands and marked pitch.
import { PITCH, VIEW, worldToScreen, screenScaleX } from './config.js';

function seededDots(count, seed) {
  const dots = [];
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const a = s / 2147483648;
    s = (s * 1103515245 + 12345) % 2147483648;
    dots.push([a, s / 2147483648]);
  }
  return dots;
}
const STARS = seededDots(150, 1234567);
const CROWD_DOTS = seededDots(1500, 987654);
const CROWD_COLOURS = ['#ffd9c2', '#ff8a5c', '#5ee7e2', '#ffffff', '#ffd23f', '#b388ff', '#7dffb2'];

export function drawAuroraSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, '#04122e');
  sky.addColorStop(0.55, '#0a2a55');
  sky.addColorStop(1, '#14506b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffffff';
  for (const [fx, fy] of STARS) {
    ctx.globalAlpha = 0.35 + fy * 0.6;
    ctx.fillRect(fx * VIEW.width, fy * 105, 2, 2);
  }
  ctx.globalAlpha = 1;
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const y = 26 + band * 17 + Math.sin(x * 0.006 + time * 0.35 + band * 1.8) * 15 + Math.sin(x * 0.017 + band) * 6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = VIEW.width; x >= 0; x -= 16) {
      const y = 72 + band * 18 + Math.sin(x * 0.006 + time * 0.35 + band * 1.8) * 15;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 10, 0, 125);
    grad.addColorStop(0, band === 1 ? 'rgba(196,140,255,0.5)' : 'rgba(60,255,170,0.62)');
    grad.addColorStop(1, 'rgba(60,255,170,0)');
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.fillStyle = '#f4f8ff';
  ctx.beginPath(); ctx.arc(1175, 52, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#dce9f7';
  ctx.beginPath(); ctx.arc(1166, 46, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1184, 60, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawFjordMountains(ctx) {
  const peaks = [[0, 150], [130, 74], [250, 138], [390, 62], [540, 132], [690, 70], [845, 140], [985, 66], [1120, 132], [1280, 82], [1280, 168], [0, 168]];
  ctx.beginPath();
  peaks.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, 55, 0, 170);
  grad.addColorStop(0, '#33597e');
  grad.addColorStop(1, '#102a44');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [x, y] of [[130, 74], [390, 62], [690, 70], [985, 66]]) {
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 30); ctx.lineTo(x, y); ctx.lineTo(x + 36, y + 32);
    ctx.lineTo(x + 14, y + 22); ctx.lineTo(x, y + 30); ctx.lineTo(x - 15, y + 20);
    ctx.closePath(); ctx.fill();
  }
}

export function drawStandsAndCrowd(ctx, time, energy) {
  ctx.fillStyle = '#132f4d';
  ctx.fillRect(0, 118, VIEW.width, 54);
  ctx.fillStyle = '#0d2440';
  ctx.fillRect(0, 646, VIEW.width, 44);
  CROWD_DOTS.forEach(([fx, fy], i) => {
    const top = i < 1050;
    const bounce = Math.sin(time * (4 + energy * 6) + i * 1.37) * (1 + energy * 3.2);
    const x = fx * VIEW.width;
    const y = top ? 122 + fy * 44 + bounce : 650 + fy * 34 + bounce * 0.7;
    ctx.fillStyle = CROWD_COLOURS[i % CROWD_COLOURS.length];
    ctx.fillRect(x, y, 4, 5);
  });
  // Flags along the top stand.
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 142;
    const wave = Math.sin(time * 5 + i * 1.4) * 4;
    ctx.strokeStyle = '#dfefff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 122); ctx.lineTo(x, 92); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#00c2c8' : '#ff5a3c';
    ctx.beginPath();
    ctx.moveTo(x, 92); ctx.lineTo(x + 34, 97 + wave); ctx.lineTo(x, 108);
    ctx.closePath(); ctx.fill();
  }
  drawFloodlight(ctx, 42, 128);
  drawFloodlight(ctx, 1238, 128);
}
function drawFloodlight(ctx, x, y) {
  ctx.strokeStyle = '#9fc4e8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + 54); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = '#17365d';
  ctx.fillRect(x - 24, y - 18, 48, 22);
  ctx.fillStyle = '#fff8cf';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) ctx.fillRect(x - 19 + c * 11, y - 14 + r * 9, 7, 6);
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 95);
  glow.addColorStop(0, 'rgba(255,248,190,0.30)');
  glow.addColorStop(1, 'rgba(255,248,190,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 95, 0, Math.PI * 2); ctx.fill();
}

export function drawMarkedPitch(ctx) {
  const { screenLeft: L, screenRight: R, screenTop: T, screenBottom: B } = PITCH;
  ctx.fillStyle = '#0d5c33';
  ctx.fillRect(0, T - 8, VIEW.width, B - T + 18);
  const stripes = 13;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#1d9e52' : '#25b85e';
    const x = L + (R - L) * i / stripes;
    ctx.fillRect(x, T, (R - L) / stripes + 1, B - T);
  }
  // Soft floodlit sheen down the middle.
  const sheen = ctx.createRadialGradient(640, 405, 80, 640, 405, 620);
  sheen.addColorStop(0, 'rgba(255,255,220,0.16)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(L, T, R - L, B - T);

  ctx.strokeStyle = 'rgba(255,255,255,0.96)';
  ctx.lineWidth = 4;
  ctx.strokeRect(L, T, R - L, B - T);
  ctx.lineWidth = 3.4;
  line(ctx, 640, T, 640, B);
  const centre = worldToScreen(0, 0);
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y, PITCH.centreRadius * screenScaleX(), PITCH.centreRadius * 7.03, 0, 0, Math.PI * 2);
  ctx.stroke();
  spot(ctx, centre.x, centre.y);
  for (const side of [-1, 1]) {
    const goalLineX = side < 0 ? L : R;
    const inward = side < 0 ? 1 : -1;
    box(ctx, goalLineX, inward, PITCH.boxDepth, PITCH.boxHalfWidth);
    box(ctx, goalLineX, inward, PITCH.sixDepth, PITCH.sixHalfWidth);
    const spotPos = worldToScreen(side * (PITCH.halfLength - PITCH.spotDistance), 0);
    spot(ctx, spotPos.x, spotPos.y);
    ctx.beginPath();
    ctx.ellipse(spotPos.x, spotPos.y, 9.5 * screenScaleX(), 9.5 * 7.03, 0,
      side < 0 ? -1.14 : Math.PI - 1.14, side < 0 ? 1.14 : Math.PI + 1.14);
    ctx.stroke();
    for (const cornerY of [T, B]) {
      const startAngle = cornerY === T
        ? (side < 0 ? 0 : Math.PI / 2)
        : (side < 0 ? -Math.PI / 2 : Math.PI);
      ctx.beginPath();
      ctx.arc(goalLineX, cornerY, 15, startAngle, startAngle + Math.PI / 2);
      ctx.stroke();
    }
    drawGoalWithNet(ctx, side);
  }
  drawAdBoards(ctx);
}
function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function spot(ctx, x, y) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
}
function box(ctx, goalLineX, inward, depth, halfWidth) {
  const top = worldToScreen(0, -halfWidth).y;
  const bottom = worldToScreen(0, halfWidth).y;
  const farX = goalLineX + inward * depth * screenScaleX();
  ctx.strokeRect(Math.min(goalLineX, farX), top, Math.abs(farX - goalLineX), bottom - top);
}
function drawGoalWithNet(ctx, side) {
  const goalLineX = side < 0 ? PITCH.screenLeft : PITCH.screenRight;
  const top = worldToScreen(0, -PITCH.goalHalfWidth).y;
  const bottom = worldToScreen(0, PITCH.goalHalfWidth).y;
  const depth = 30;
  const backX = goalLineX + side * depth;
  ctx.fillStyle = 'rgba(230,245,255,0.28)';
  ctx.fillRect(Math.min(goalLineX, backX), top - 8, depth, bottom - top + 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 5; i++) line(ctx, goalLineX + side * i * 6, top - 8, goalLineX + side * i * 6, bottom + 8);
  for (let i = 0; i <= 6; i++) {
    const y = top - 8 + (bottom - top + 16) * i / 6;
    line(ctx, Math.min(goalLineX, backX), y, Math.max(goalLineX, backX), y);
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  line(ctx, goalLineX, top, goalLineX, bottom);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(goalLineX, top, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(goalLineX, bottom, 5, 0, Math.PI * 2); ctx.fill();
}
function drawAdBoards(ctx) {
  const boards = [
    ['AURORA FJORD CUP', '#17365d', '#ffffff'],
    ['FJORDVIK CORAL', '#ff5a3c', '#ffffff'],
    ['AURORA TEAL', '#007d8c', '#ffffff'],
    ['NORTHERN LIGHTS 7v7', '#ffd23f', '#17365d'],
  ];
  boards.forEach(([text, bg, fg], i) => {
    const x = 92 + i * 278;
    ctx.fillStyle = bg;
    ctx.fillRect(x, 650, 262, 30);
    ctx.fillStyle = fg;
    ctx.font = '900 19px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(text, x + 131, 672);
  });
}
