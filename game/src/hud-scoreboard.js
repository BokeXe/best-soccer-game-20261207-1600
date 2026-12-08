// HUD: big scoreboard and clock, stamina and shot power, menu, tactics and full-time.
import { TEAMS, DIFFICULTIES, MATCH_LENGTHS } from './config.js';
import { roundRect } from './render-players.js';
import { staminaBarColour, teamAverageStamina } from './stamina.js';
import { formatMatchClock, possessionPercent, resultHeadline } from './match-clock.js';

export function drawScoreboard(ctx, state) {
  ctx.fillStyle = 'rgba(5,18,36,0.92)';
  roundRect(ctx, 18, 14, 606, 76, 14); ctx.fill();
  ctx.strokeStyle = '#57e389'; ctx.lineWidth = 3;
  roundRect(ctx, 18, 14, 606, 76, 14); ctx.stroke();
  ctx.fillStyle = TEAMS[0].kit; ctx.fillRect(34, 28, 34, 34);
  ctx.fillStyle = TEAMS[1].kit; ctx.fillRect(316, 28, 34, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('FJO', 76, 56);
  ctx.fillText('AUR', 358, 56);
  ctx.textAlign = 'center';
  ctx.font = '900 42px Arial';
  ctx.fillText(state.stats.score[0] + ' - ' + state.stats.score[1], 248, 58);
  ctx.fillStyle = '#ffe600';
  ctx.font = '900 36px Arial';
  ctx.textAlign = 'right';
  ctx.fillText(formatMatchClock(state.elapsed, state.matchSeconds), 606, 58);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = '700 15px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('FJORDVIK CORAL', 34, 82);
  ctx.fillText('AURORA TEAL', 316, 82);
  ctx.fillStyle = '#ffe600';
  ctx.font = '800 14px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('MATCH CLOCK', 606, 82);
  // Title badge top-right.
  ctx.fillStyle = 'rgba(5,18,36,0.88)';
  roundRect(ctx, 902, 14, 360, 58, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 27px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('AURORA FJORD CUP', 1082, 42);
  ctx.fillStyle = '#7dffb2';
  ctx.font = '800 16px Arial';
  ctx.fillText('7v7  •  PASS  •  PRESS  •  SHOOT', 1082, 64);
}

export function drawPlayerBars(ctx, state) {
  const p = state.players[state.controlledId];
  ctx.fillStyle = 'rgba(5,18,36,0.88)';
  roundRect(ctx, 18, 576, 300, 62, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('#' + p.number + ' ' + p.name.toUpperCase() + '  STAMINA', 34, 602);
  ctx.fillStyle = '#24344d';
  roundRect(ctx, 34, 610, 268, 15, 7); ctx.fill();
  ctx.fillStyle = staminaBarColour(p.stamina);
  roundRect(ctx, 34, 610, 268 * p.stamina / 100, 15, 7); ctx.fill();
  if (state.shotCharge > 0) {
    ctx.fillStyle = 'rgba(5,18,36,0.9)';
    roundRect(ctx, 490, 596, 300, 52, 12); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SHOT POWER', 640, 618);
    ctx.fillStyle = '#24344d';
    roundRect(ctx, 510, 626, 260, 14, 7); ctx.fill();
    ctx.fillStyle = state.shotCharge > 0.82 ? '#ff5a3c' : '#ffd23f';
    roundRect(ctx, 510, 626, 260 * state.shotCharge, 14, 7); ctx.fill();
  }
  if (state.pressingTeam === 0) {
    ctx.fillStyle = '#ffe600';
    ctx.font = '900 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PRESSING!', 640, 150);
  }
}

export function drawCommentaryTicker(ctx, state) {
  ctx.fillStyle = 'rgba(5,18,36,0.94)';
  ctx.fillRect(0, 686, 1280, 34);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 17px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('LIVE', 18, 709);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px Arial';
  ctx.fillText(state.commentary.text, 82, 709);
  ctx.fillStyle = '#9fc4e8';
  ctx.font = '700 14px Arial';
  ctx.textAlign = 'right';
  ctx.fillText('WASD move • Z pass • X through • SPACE shoot • C press • SHIFT sprint', 1264, 709);
}

export function drawGoalBanner(ctx, state) {
  ctx.fillStyle = 'rgba(5,18,36,0.45)';
  ctx.fillRect(0, 210, 1280, 230);
  ctx.textAlign = 'center';
  ctx.font = '900 118px Arial';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#071426';
  ctx.strokeText('GOAL!', 640, 330);
  const grad = ctx.createLinearGradient(350, 0, 930, 0);
  grad.addColorStop(0, '#ffd23f');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, '#57e389');
  ctx.fillStyle = grad;
  ctx.fillText('GOAL!', 640, 330);
  ctx.font = '900 36px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(state.goalText, 640, 392);
  ctx.font = '900 30px Arial';
  ctx.fillStyle = '#ffe600';
  ctx.fillText('FJO ' + state.stats.score[0] + ' - ' + state.stats.score[1] + ' AUR', 640, 430);
}

export function drawMenu(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,30,0.62)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.font = '900 82px Arial';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#071426';
  ctx.strokeText('AURORA FJORD CUP', 640, 168);
  const grad = ctx.createLinearGradient(220, 0, 1060, 0);
  grad.addColorStop(0, '#ff8a5c');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, '#5ee7e2');
  ctx.fillStyle = grad;
  ctx.fillText('AURORA FJORD CUP', 640, 168);
  ctx.font = '900 30px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('FJORDVIK CORAL  vs  AURORA TEAL  •  7v7 under the northern lights', 640, 212);
  ctx.fillStyle = 'rgba(5,18,36,0.92)';
  roundRect(ctx, 300, 248, 680, 292, 22); ctx.fill();
  ctx.strokeStyle = '#57e389'; ctx.lineWidth = 3;
  roundRect(ctx, 300, 248, 680, 292, 22); ctx.stroke();
  ctx.font = '900 24px Arial';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText('DIFFICULTY   (click or ← →)', 640, 292);
  DIFFICULTIES.forEach((d, i) => {
    const x = 360 + i * 200;
    ctx.fillStyle = i === state.difficultyIndex ? '#ff5a3c' : '#1d3a5f';
    roundRect(ctx, x, 308, 176, 54, 14); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px Arial';
    ctx.fillText(d.label, x + 88, 344);
  });
  ctx.font = '900 24px Arial';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText('MATCH LENGTH   (click or ↑ ↓)', 640, 404);
  MATCH_LENGTHS.forEach((mins, i) => {
    const x = 360 + i * 200;
    ctx.fillStyle = i === state.lengthIndex ? '#00a8b5' : '#1d3a5f';
    roundRect(ctx, x, 420, 176, 54, 14); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px Arial';
    ctx.fillText(mins + ' MIN', x + 88, 456);
  });
  ctx.fillStyle = '#57e389';
  roundRect(ctx, 470, 562, 340, 68, 18); ctx.fill();
  ctx.fillStyle = '#071426';
  ctx.font = '900 34px Arial';
  ctx.fillText('▶  KICK OFF', 640, 607);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 20px Arial';
  ctx.fillText('WASD move • SHIFT sprint • Z lead pass • X through ball • hold SPACE to shoot', 640, 668);
  ctx.fillText('C tackle / team press • Q switch • T tactics • P pause • M mute', 640, 696);
}

export function drawTacticsPanel(ctx, state) {
  ctx.fillStyle = 'rgba(5,18,36,0.94)';
  roundRect(ctx, 742, 100, 512, 522, 20); ctx.fill();
  ctx.strokeStyle = '#5ee7e2'; ctx.lineWidth = 3;
  roundRect(ctx, 742, 100, 512, 522, 20); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('TACTICS & STAMINA', 772, 150);
  ctx.font = '800 18px Arial';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText('Press high, pass into space, protect tired legs.', 772, 178);
  // Mini formation pitch.
  ctx.fillStyle = '#178a47';
  roundRect(ctx, 772, 196, 452, 190, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5;
  ctx.strokeRect(786, 208, 424, 166);
  ctx.beginPath(); ctx.moveTo(998, 208); ctx.lineTo(998, 374); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(998, 291, 42, 34, 0, 0, Math.PI * 2); ctx.stroke();
  for (const p of state.players) {
    const x = 998 + p.x / 52 * 205;
    const y = 291 + p.y / 34 * 76;
    ctx.fillStyle = p.role === 'GK' ? '#ffd23f' : TEAMS[p.team].kit;
    ctx.strokeStyle = '#071426'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(String(p.number), x, y + 4);
  }
  ctx.textAlign = 'left';
  ctx.font = '900 21px Arial';
  ctx.fillStyle = '#ff8a5c';
  ctx.fillText('FJO stamina ' + Math.round(teamAverageStamina(state.players, 0)) + '%', 772, 424);
  ctx.fillStyle = '#5ee7e2';
  ctx.fillText('AUR stamina ' + Math.round(teamAverageStamina(state.players, 1)) + '%', 1000, 424);
  const coral = state.players.filter((p) => p.team === 0);
  coral.forEach((p, i) => {
    const y = 448 + i * 21;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 16px Arial';
    ctx.fillText('#' + p.number + ' ' + p.name + ' ' + p.role, 772, y + 5);
    ctx.fillStyle = '#24344d';
    roundRect(ctx, 940, y - 8, 250, 13, 6); ctx.fill();
    ctx.fillStyle = staminaBarColour(p.stamina);
    roundRect(ctx, 940, y - 8, 250 * p.stamina / 100, 13, 6); ctx.fill();
  });
  ctx.fillStyle = '#ffe600';
  ctx.font = '900 19px Arial';
  ctx.fillText('Press T to close • C triggers the team press', 772, 610);
}

export function drawFullTime(ctx, state) {
  ctx.fillStyle = 'rgba(4,14,30,0.58)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(5,18,36,0.95)';
  roundRect(ctx, 270, 108, 740, 500, 24); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4;
  roundRect(ctx, 270, 108, 740, 500, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '900 62px Arial';
  ctx.fillText('FULL TIME', 640, 182);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px Arial';
  ctx.fillText('FJORDVIK CORAL', 470, 238);
  ctx.fillText('AURORA TEAL', 810, 238);
  ctx.font = '900 96px Arial';
  ctx.fillText(state.stats.score[0] + ' - ' + state.stats.score[1], 640, 338);
  ctx.font = '800 24px Arial';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText(resultHeadline(state.stats, [TEAMS[0].name, TEAMS[1].name]), 640, 382);
  const rows = [
    ['Possession', possessionPercent(state.stats, 0) + '%', possessionPercent(state.stats, 1) + '%'],
    ['Shots', state.stats.shots[0], state.stats.shots[1]],
    ['Passes', state.stats.passes[0], state.stats.passes[1]],
    ['Tackles won', state.stats.tackles[0], state.stats.tackles[1]],
  ];
  rows.forEach(([label, a, b], i) => {
    const y = 432 + i * 38;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px Arial';
    ctx.fillText(String(a), 470, y);
    ctx.fillText(String(b), 810, y);
    ctx.fillStyle = '#9fc4e8';
    ctx.font = '800 22px Arial';
    ctx.fillText(label, 640, y);
  });
  if (state.stats.scorers.length) {
    ctx.fillStyle = '#7dffb2';
    ctx.font = '800 20px Arial';
    ctx.fillText('Scorers: ' + state.stats.scorers.join('  •  '), 640, 592);
  }
  ctx.fillStyle = '#57e389';
  roundRect(ctx, 470, 616, 340, 58, 16); ctx.fill();
  ctx.fillStyle = '#071426';
  ctx.font = '900 28px Arial';
  ctx.fillText('REMATCH  (R)', 640, 654);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4,14,30,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 350);
  ctx.font = '800 24px Arial';
  ctx.fillText('Press P to resume', 640, 394);
}
