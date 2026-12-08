// Aurora Fjord Cup main loop: match state, player actions, AI turns and shot scenes.
import { PITCH, TEAMS, DIFFICULTIES, MATCH_LENGTHS, PLAYER_SPEED, SPRINT_MULTIPLIER, clampValue } from './config.js';
import { createInput, readMoveVector, wasTapped, isHeld, clearTaps } from './input.js';
import { createSquads, resetKickoffPositions, goalkeeperOf, nearestPlayer } from './players.js';
import { createBall, kickBall, stepBallFlight, ballSpeed } from './ball-physics.js';
import { assignAiTargets, bestPassTarget, throughBallSpace, rivalDecision } from './ai-teams.js';
import { updateKeeperPositioning, keeperTrySave, keeperParryBall } from './keeper.js';
import { drainStamina, recoverStamina, staminaSpeedFactor } from './stamina.js';
import { createCommentary, sayCommentary, tickCommentary, ambientCommentary, goalCommentary, saveCommentary } from './commentary.js';
import { createCrowd, exciteCrowd, launchGoalConfetti, stepCrowd, drawConfetti } from './crowd.js';
import { createMatchAudio, unlockAudio, setCrowdVolume, playKick, playWhistle, playGoalHorn, playPostClang, toggleMute } from './audio.js';
import { createMatchStats, displayedMinute } from './match-clock.js';
import { drawAuroraSky, drawFjordMountains, drawStandsAndCrowd, drawMarkedPitch } from './render-pitch.js';
import { drawBall, drawBallTrail, drawPlayerSprite } from './render-players.js';
import { drawScoreboard, drawPlayerBars, drawCommentaryTicker, drawGoalBanner, drawMenu, drawTacticsPanel, drawFullTime, drawPaused } from './hud-scoreboard.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createMatchAudio();

const state = {
  phase: 'menu',
  paused: false,
  tacticsOpen: false,
  frozenShot: false,
  time: 0,
  elapsed: 0,
  matchSeconds: MATCH_LENGTHS[1] * 60,
  difficultyIndex: 1,
  lengthIndex: 1,
  players: createSquads(),
  ball: createBall(),
  stats: createMatchStats(),
  commentary: createCommentary(),
  crowd: createCrowd(),
  controlledId: 5,
  passReceiver: null,
  passTargetX: 0,
  passTargetY: 0,
  passTargetIndicator: null,
  pressingTeam: -1,
  pressTimer: 0,
  shotCharge: 0,
  chargingShot: false,
  kickCooldown: 0,
  tackleCooldown: 0,
  aiDecisionTimer: 0,
  goalTimer: 0,
  goalText: '',
  lastShooter: null,
  ambientTimer: 5,
};
resetKickoffPositions(state.players, 0);
state.ball.owner = state.players[5];

function difficulty() { return DIFFICULTIES[state.difficultyIndex]; }
function controlledPlayer() { return state.players[state.controlledId]; }

function startMatch() {
  state.players = createSquads();
  state.ball = createBall();
  state.stats = createMatchStats();
  state.elapsed = 0;
  state.matchSeconds = MATCH_LENGTHS[state.lengthIndex] * 60;
  state.phase = 'play';
  state.paused = false;
  state.tacticsOpen = false;
  state.pressingTeam = -1;
  state.shotCharge = 0;
  const taker = resetKickoffPositions(state.players, 0);
  state.ball.owner = taker;
  state.controlledId = taker.id;
  sayCommentary(state.commentary, 'Kickoff! Fjordvik Coral in orange, Aurora Teal in cyan.', 5);
  unlockAudio(audio);
  playWhistle(audio, false);
}
function kickoffAfterGoal(concedingTeam) {
  const taker = resetKickoffPositions(state.players, concedingTeam);
  state.ball = createBall();
  state.ball.owner = taker;
  state.ball.lastTouchTeam = concedingTeam;
  state.passReceiver = null;
  state.pressingTeam = -1;
  if (concedingTeam === 0) state.controlledId = taker.id;
  state.phase = 'play';
  playWhistle(audio, false);
}
function giveBallTo(player) {
  state.ball.owner = player;
  state.ball.lastTouchTeam = player.team;
  state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0; state.ball.z = 0;
  state.passReceiver = null;
  state.passTargetIndicator = null;
  if (player.team === 0 && player.role !== 'GK') state.controlledId = player.id;
}
function doPass(passer, through) {
  let targetX;
  let targetY;
  let receiver;
  if (through) {
    const space = throughBallSpace(passer, state.players);
    receiver = space.runner;
    targetX = space.x;
    targetY = space.y;
  } else {
    const move = passer.team === 0 ? readMoveVector(input) : null;
    receiver = bestPassTarget(passer, state.players, move);
    targetX = receiver.x + receiver.vx * 0.45 + TEAMS[passer.team].attackDir * 2.2;
    targetY = receiver.y + receiver.vy * 0.45;
  }
  const dist = Math.hypot(targetX - state.ball.x, targetY - state.ball.y);
  kickBall(state.ball, passer, targetX, targetY, clampValue(15 + dist * 0.55, 17, 34), 0, 0, passer.team);
  state.passReceiver = receiver;
  state.passTargetX = targetX;
  state.passTargetY = targetY;
  state.passTargetIndicator = receiver;
  state.kickCooldown = 0.22;
  state.stats.passes[passer.team]++;
  playKick(audio, 0.35);
  if (through) sayCommentary(state.commentary, passer.name + ' slides a through ball into space for ' + receiver.name + '!', 3.5);
}
function doShoot(shooter, power) {
  const dir = TEAMS[shooter.team].attackDir;
  const goalX = dir * (PITCH.halfLength + 1.5);
  let aimY = clampValue(state.ball.y * 0.28, -4.4, 4.4);
  let curl = 0;
  if (shooter.team === 0) {
    const move = readMoveVector(input);
    aimY = clampValue(aimY + move.y * 4.6, -5.4, 5.4);
    curl = move.x * dir * power * 2.4;
  } else {
    aimY += (Math.random() * 2 - 1) * difficulty().shotError;
    curl = (Math.random() * 2 - 1) * 1.4;
  }
  if (power > 0.88) aimY += (Math.random() * 2 - 1) * 1.8;
  const speed = 25 + power * 27;
  const rise = 1.2 + power * 6.4;
  kickBall(state.ball, shooter, goalX, aimY, speed, rise, curl, shooter.team);
  state.lastShooter = shooter;
  state.passReceiver = null;
  state.passTargetIndicator = null;
  state.kickCooldown = 0.3;
  state.stats.shots[shooter.team]++;
  exciteCrowd(state.crowd, 0.35);
  playKick(audio, power);
  sayCommentary(state.commentary, shooter.name + ' shoots — it rises toward the corner!', 3.5);
}
function doTackleOrPress() {
  const p = controlledPlayer();
  state.pressingTeam = 0;
  state.pressTimer = 2.6;
  drainStamina(p, 7, 1);
  const owner = state.ball.owner;
  if (owner && owner.team === 1) {
    const dist = Math.hypot(owner.x - p.x, owner.y - p.y);
    p.lunge = 1;
    if (dist < 4.2 && state.tackleCooldown <= 0) {
      state.tackleCooldown = 0.8;
      const chance = clampValue(0.86 - dist * 0.13 + (p.stamina - owner.stamina) * 0.002, 0.25, 0.9);
      if (Math.random() < chance) {
        giveBallTo(p);
        state.stats.tackles[0]++;
        sayCommentary(state.commentary, p.name + ' wins it cleanly — the press pays off!', 3.5);
        exciteCrowd(state.crowd, 0.25);
        return;
      }
      sayCommentary(state.commentary, owner.name + ' rides the tackle and keeps going.', 3);
    }
  }
  sayCommentary(state.commentary, 'Team press triggered — Coral hunt in pairs!', 3);
}
function switchControlledPlayer() {
  const nearest = nearestPlayer(state.players, state.ball,
    (p) => p.team === 0 && p.role !== 'GK' && p.id !== state.controlledId);
  if (nearest) state.controlledId = nearest.id;
}
function movePlayerToward(player, tx, ty, speed, dt) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.35) { player.vx = 0; player.vy = 0; return; }
  const step = Math.min(dist, speed * dt);
  player.vx = dx / dist * speed;
  player.vy = dy / dist * speed;
  player.x += dx / dist * step;
  player.y += dy / dist * step;
  player.faceX = dx / dist;
  player.faceY = dy / dist;
  player.runPhase += dt * speed * 0.85;
}
function separatePlayers() {
  for (let i = 0; i < state.players.length; i++) {
    for (let j = i + 1; j < state.players.length; j++) {
      const a = state.players[i];
      const b = state.players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01 && dist < 1.7) {
        const push = (1.7 - dist) / 2;
        a.x -= dx / dist * push; a.y -= dy / dist * push;
        b.x += dx / dist * push; b.y += dy / dist * push;
      }
    }
  }
}
function handleGoal() {
  const scoringTeam = state.ball.x > 0 ? 0 : 1;
  state.stats.score[scoringTeam]++;
  state.stats.onTarget[scoringTeam]++;
  const scorer = state.lastShooter && state.lastShooter.team === scoringTeam
    ? state.lastShooter : nearestPlayer(state.players, state.ball, (p) => p.team === scoringTeam);
  const minute = Math.max(1, displayedMinute(state.elapsed, state.matchSeconds));
  state.stats.scorers.push(scorer.name + ' ' + minute + "'");
  state.goalText = scorer.name.toUpperCase() + ' #' + scorer.number + ' scores for ' + TEAMS[scoringTeam].name + '!';
  sayCommentary(state.commentary, goalCommentary(scorer.name, TEAMS[scoringTeam].name), 6);
  state.phase = 'goal';
  state.goalTimer = 3.6;
  launchGoalConfetti(state.crowd);
  playGoalHorn(audio);
  playWhistle(audio, false);
  state.ball.owner = null;
  state.ball.vx *= 0.25; state.ball.vy *= 0.25;
}
function handleOutOfBounds(kind) {
  const lastTeam = state.ball.lastTouchTeam;
  if (kind === 'out-side') {
    const throwTeam = 1 - lastTeam;
    const taker = nearestPlayer(state.players, state.ball, (p) => p.team === throwTeam && p.role !== 'GK');
    taker.x = clampValue(state.ball.x, -48, 48);
    taker.y = Math.sign(state.ball.y) * (PITCH.halfWidth - 1.5);
    state.ball.x = taker.x; state.ball.y = taker.y;
    giveBallTo(taker);
    sayCommentary(state.commentary, 'Throw-in to ' + TEAMS[throwTeam].name + '.', 3);
    return;
  }
  const attackingTeam = state.ball.x > 0 ? 0 : 1;
  if (lastTeam === attackingTeam) {
    const keeper = goalkeeperOf(state.players, 1 - attackingTeam);
    state.ball.x = keeper.x; state.ball.y = keeper.y;
    giveBallTo(keeper);
    sayCommentary(state.commentary, 'Goal kick — ' + keeper.name + ' restarts play.', 3);
    setTimeout(() => { if (state.ball.owner === keeper) doPass(keeper, false); }, 650);
  } else {
    const taker = nearestPlayer(state.players, state.ball, (p) => p.team === attackingTeam && p.role === 'MF');
    taker.x = Math.sign(state.ball.x) * (PITCH.halfLength - 2);
    taker.y = Math.sign(state.ball.y || 1) * (PITCH.halfWidth - 2);
    state.ball.x = taker.x; state.ball.y = taker.y;
    giveBallTo(taker);
    sayCommentary(state.commentary, 'Corner to ' + TEAMS[attackingTeam].name + ' — crowd on its feet!', 3.5);
    exciteCrowd(state.crowd, 0.3);
  }
}
function tryCaptureFreeBall(dt) {
  if (state.ball.owner || state.kickCooldown > 0) return;
  const speed = ballSpeed(state.ball);
  for (const teamIndex of [0, 1]) {
    const keeper = goalkeeperOf(state.players, teamIndex);
    if (keeperTrySave(keeper, state.ball, difficulty(), Math.random)) {
      keeperParryBall(keeper, state.ball);
      state.stats.onTarget[1 - teamIndex]++;
      state.kickCooldown = 0.35;
      sayCommentary(state.commentary, saveCommentary(keeper.name), 4);
      exciteCrowd(state.crowd, 0.45);
      return;
    }
  }
  if (state.ball.z > 1.7) return;
  const nearest = nearestPlayer(state.players, state.ball, () => true);
  if (!nearest) return;
  const dist = Math.hypot(nearest.x - state.ball.x, nearest.y - state.ball.y);
  const isReceiver = state.passReceiver === nearest;
  const reach = isReceiver ? 2.3 : 1.75;
  if (dist < reach) {
    if (speed > 19 && nearest.role !== 'GK') {
      state.ball.vx = -state.ball.vx * 0.35 + (Math.random() - 0.5) * 8;
      state.ball.vy = -state.ball.vy * 0.35 + (Math.random() - 0.5) * 8;
      state.ball.lastTouchTeam = nearest.team;
      state.kickCooldown = 0.3;
      sayCommentary(state.commentary, 'Blocked by ' + nearest.name + '!', 3);
      return;
    }
    if (speed < 30 || isReceiver) {
      giveBallTo(nearest);
      if (nearest.role === 'GK') {
        sayCommentary(state.commentary, nearest.name + ' gathers it safely.', 3);
        setTimeout(() => { if (state.ball.owner === nearest && state.phase === 'play') doPass(nearest, false); }, 700);
      }
    }
  }
}
function updatePlay(dt) {
  state.elapsed += dt;
  state.kickCooldown = Math.max(0, state.kickCooldown - dt);
  state.tackleCooldown = Math.max(0, state.tackleCooldown - dt);
  if (state.pressTimer > 0) {
    state.pressTimer -= dt;
    if (state.pressTimer <= 0) state.pressingTeam = -1;
  }
  if (state.ball.owner) state.stats.possessionSeconds[state.ball.owner.team] += dt;

  // User actions.
  const me = controlledPlayer();
  const move = readMoveVector(input);
  const sprinting = isHeld(input, 'shift') && me.stamina > 4;
  if (state.ball.owner === me) {
    if (wasTapped(input, 'z', 'j')) doPass(me, false);
    else if (wasTapped(input, 'x', 'k')) doPass(me, true);
    else if (input.clicked) {
      const world = screenToWorld(input.mouseX, input.mouseY);
      const receiver = nearestPlayer(state.players, world, (p) => p.team === 0 && p !== me && p.role !== 'GK');
      if (receiver) {
        kickBall(state.ball, me, world.x, world.y, 27, 0, 0, 0);
        state.passReceiver = receiver;
        state.passTargetX = world.x; state.passTargetY = world.y;
        state.passTargetIndicator = receiver;
        state.kickCooldown = 0.22;
        state.stats.passes[0]++;
        playKick(audio, 0.4);
      }
    }
    if (isHeld(input, ' ', 'l')) {
      state.chargingShot = true;
      state.shotCharge = clampValue(state.shotCharge + dt / 0.9, 0, 1);
    } else if (state.chargingShot) {
      doShoot(me, Math.max(0.22, state.shotCharge));
      state.chargingShot = false;
      state.shotCharge = 0;
    }
  } else {
    state.chargingShot = false;
    state.shotCharge = 0;
    if (wasTapped(input, 'c', 'i')) doTackleOrPress();
    if (wasTapped(input, 'q', 'tab')) switchControlledPlayer();
  }

  // Rival decisions.
  state.aiDecisionTimer -= dt;
  if (state.ball.owner && state.ball.owner.team === 1 && state.aiDecisionTimer <= 0) {
    state.aiDecisionTimer = 0.5;
    const decision = rivalDecision(state, difficulty(), Math.random);
    if (decision && decision.action === 'shoot') doShoot(state.ball.owner, 0.55 + Math.random() * 0.35);
    else if (decision && decision.action === 'pass') doPass(state.ball.owner, false);
    else if (decision && decision.action === 'through') doPass(state.ball.owner, true);
    else if (decision) {
      state.ball.owner.targetX = decision.x;
      state.ball.owner.targetY = decision.y;
    }
  }
  // Rival tackle when close to the user's carrier.
  if (state.ball.owner && state.ball.owner.team === 0 && Math.random() < dt * difficulty().aiPress * 1.6) {
    const hunter = nearestPlayer(state.players, state.ball.owner, (p) => p.team === 1 && p.role !== 'GK');
    if (hunter && Math.hypot(hunter.x - state.ball.owner.x, hunter.y - state.ball.owner.y) < 3.4) {
      hunter.lunge = 1;
      if (Math.random() < 0.5) {
        giveBallTo(hunter);
        state.stats.tackles[1]++;
        sayCommentary(state.commentary, hunter.name + ' steals it — Aurora Teal counter!', 3.5);
      }
    }
  }

  assignAiTargets(state, difficulty());
  for (const p of state.players) {
    p.lunge = Math.max(0, p.lunge - dt * 3);
    if (p.role === 'GK') {
      updateKeeperPositioning(p, state.ball, dt, difficulty());
      recoverStamina(p, dt, false);
      continue;
    }
    if (p.id === state.controlledId) {
      const speed = PLAYER_SPEED * (sprinting ? SPRINT_MULTIPLIER : 1) * staminaSpeedFactor(p)
        * (state.ball.owner === p ? 0.92 : 1);
      if (move.x || move.y) {
        p.vx = move.x * speed; p.vy = move.y * speed;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.faceX = move.x; p.faceY = move.y;
        p.runPhase += dt * speed * 0.9;
        if (sprinting) drainStamina(p, 13, dt); else recoverStamina(p, dt, true);
      } else {
        p.vx = 0; p.vy = 0;
        recoverStamina(p, dt, false);
      }
    } else if (state.ball.owner === p && p.team === 1) {
      const speed = PLAYER_SPEED * 0.9 * difficulty().aiSpeed * staminaSpeedFactor(p);
      movePlayerToward(p, p.targetX, p.targetY, speed, dt);
      drainStamina(p, 4, dt);
    } else {
      const pressing = state.pressingTeam === p.team
        || (!state.ball.owner || state.ball.owner.team !== p.team);
      const base = PLAYER_SPEED * (p.team === 1 ? difficulty().aiSpeed : 0.94);
      const speed = base * staminaSpeedFactor(p) * (pressing && Math.hypot(p.targetX - p.x, p.targetY - p.y) > 12 ? 1.12 : 0.88);
      const beforeX = p.x; const beforeY = p.y;
      movePlayerToward(p, p.targetX, p.targetY, speed, dt);
      const moved = Math.hypot(p.x - beforeX, p.y - beforeY) > 0.01;
      if (state.pressingTeam === p.team && moved) drainStamina(p, 9, dt);
      else recoverStamina(p, dt, moved);
    }
    p.x = clampValue(p.x, -PITCH.halfLength - 1, PITCH.halfLength + 1);
    p.y = clampValue(p.y, -PITCH.halfWidth - 1, PITCH.halfWidth + 1);
  }
  separatePlayers();

  const flight = stepBallFlight(state.ball, dt);
  if (flight === 'goal') { handleGoal(); return; }
  if (flight === 'post') { playPostClang(audio); sayCommentary(state.commentary, 'Off the post! So close!', 3.5); exciteCrowd(state.crowd, 0.4); }
  if (flight === 'out-side' || flight === 'out-end') handleOutOfBounds(flight);
  tryCaptureFreeBall(dt);

  state.ambientTimer -= dt;
  if (state.ambientTimer <= 0) {
    state.ambientTimer = 6;
    ambientCommentary(state.commentary, TEAMS[state.ball.owner ? state.ball.owner.team : state.ball.lastTouchTeam].name);
  }
  if (state.elapsed >= state.matchSeconds) {
    state.phase = 'fulltime';
    playWhistle(audio, true);
    if (state.stats.score[0] >= state.stats.score[1]) launchGoalConfetti(state.crowd);
    sayCommentary(state.commentary, 'Full time at the fjord!', 8);
  }
}
function screenToWorld(sx, sy) {
  return {
    x: (sx - PITCH.screenLeft) / (PITCH.screenRight - PITCH.screenLeft) * PITCH.halfLength * 2 - PITCH.halfLength,
    y: (sy - PITCH.screenTop) / (PITCH.screenBottom - PITCH.screenTop) * PITCH.halfWidth * 2 - PITCH.halfWidth,
  };
}
function updateMenu() {
  if (wasTapped(input, 'arrowleft', 'a')) state.difficultyIndex = (state.difficultyIndex + 2) % 3;
  if (wasTapped(input, 'arrowright', 'd')) state.difficultyIndex = (state.difficultyIndex + 1) % 3;
  if (wasTapped(input, 'arrowup', 'w')) state.lengthIndex = (state.lengthIndex + 2) % 3;
  if (wasTapped(input, 'arrowdown', 's')) state.lengthIndex = (state.lengthIndex + 1) % 3;
  if (input.clicked) {
    for (let i = 0; i < 3; i++) {
      const x = 360 + i * 200;
      if (input.mouseX > x && input.mouseX < x + 176 && input.mouseY > 308 && input.mouseY < 362) state.difficultyIndex = i;
      if (input.mouseX > x && input.mouseX < x + 176 && input.mouseY > 420 && input.mouseY < 474) state.lengthIndex = i;
    }
    if (input.mouseX > 470 && input.mouseX < 810 && input.mouseY > 562 && input.mouseY < 630) startMatch();
  }
  if (wasTapped(input, 'enter', ' ')) startMatch();
}
function update(dt) {
  if (state.frozenShot) return;
  state.time += dt;
  tickCommentary(state.commentary, dt);
  const attackingThird = Math.abs(state.ball.x) > 30;
  stepCrowd(state.crowd, dt, attackingThird);
  setCrowdVolume(audio, state.crowd.energy);
  if (wasTapped(input, 'm')) sayCommentary(state.commentary, toggleMute(audio) ? 'Sound muted.' : 'Sound on.', 2);
  if (state.phase === 'menu') { updateMenu(); return; }
  if (wasTapped(input, 'p')) state.paused = !state.paused;
  if (wasTapped(input, 't')) state.tacticsOpen = !state.tacticsOpen;
  if (state.paused) return;
  if (state.phase === 'play') {
    if (wasTapped(input, 'r')) { startMatch(); return; }
    updatePlay(dt);
  } else if (state.phase === 'goal') {
    state.elapsed += dt;
    state.goalTimer -= dt;
    stepBallFlight(state.ball, dt);
    if (state.goalTimer <= 0) {
      if (state.elapsed >= state.matchSeconds) state.phase = 'fulltime';
      else kickoffAfterGoal(state.ball.x > 0 ? 1 : 0);
    }
  } else if (state.phase === 'fulltime') {
    if (wasTapped(input, 'r', 'enter') || (input.clicked && input.mouseX > 470 && input.mouseX < 810 && input.mouseY > 616 && input.mouseY < 674)) startMatch();
  }
}
function render() {
  drawAuroraSky(ctx, state.time);
  drawFjordMountains(ctx);
  drawStandsAndCrowd(ctx, state.time, state.crowd.energy);
  drawMarkedPitch(ctx);
  drawBallTrail(ctx, state.ball);
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    let label = null;
    if (state.ball.owner === p) label = p.name + ' #' + p.number;
    else if (p.id === state.controlledId && state.phase === 'play') label = p.name;
    drawPlayerSprite(ctx, p, {
      controlled: p.id === state.controlledId && state.phase !== 'menu',
      passTarget: state.passTargetIndicator === p,
      label,
    });
  }
  drawBall(ctx, state.ball);
  drawConfetti(ctx, state.crowd);
  drawScoreboard(ctx, state);
  if (state.phase === 'play' || state.phase === 'goal') drawPlayerBars(ctx, state);
  drawCommentaryTicker(ctx, state);
  if (state.phase === 'goal') drawGoalBanner(ctx, state);
  if (state.tacticsOpen && state.phase === 'play') drawTacticsPanel(ctx, state);
  if (state.phase === 'menu') drawMenu(ctx, state);
  if (state.phase === 'fulltime') drawFullTime(ctx, state);
  if (state.paused) drawPaused(ctx);
}

// ---- Deterministic screenshot scenes: the game renders its own live state. ----
function placePlayer(id, x, y, faceX = 1, faceY = 0, stamina = 88) {
  const p = state.players[id];
  p.x = x; p.y = y; p.faceX = faceX; p.faceY = faceY;
  p.vx = faceX * 7; p.vy = faceY * 7;
  p.stamina = stamina;
  p.runPhase = id * 1.31 + 0.7;
  return p;
}
function setupShotScene(kind) {
  state.frozenShot = true;
  state.time = 12.3;
  state.matchSeconds = 240;
  state.crowd.energy = 1.05;
  state.players = createSquads();
  state.ball = createBall();
  state.stats = createMatchStats();
  if (kind === 'cover') {
    state.phase = 'play';
    state.elapsed = 240 * (67 * 60 + 24) / 5400;
    state.stats.score = [2, 1];
    state.stats.shots = [9, 6]; state.stats.passes = [84, 71];
    placePlayer(0, -49, -2); placePlayer(1, -30, -14); placePlayer(2, -28, 15);
    placePlayer(3, 8, -19); placePlayer(4, 24, 11, 1, -0.2, 76);
    const rune = placePlayer(5, 35, -5, 1, 0.25, 82);
    const nila = placePlayer(6, 43, 9, 1, -0.3, 91);
    placePlayer(7, 49.4, 1.5, -1, 0.2, 95);
    state.players[7].dive = 0.55; state.players[7].diveDir = -1;
    placePlayer(8, 38, -13, -1, 0.4, 70); placePlayer(9, 41, 15, -1, -0.4, 74);
    placePlayer(10, 27, -8, -1, 0.2, 68); placePlayer(11, 18, 17, -1, 0, 80);
    placePlayer(12, 31, 2, -1, -0.5, 64); placePlayer(13, 14, -24, -1, 0.3, 77);
    state.ball.owner = rune;
    state.ball.x = rune.x + 1.3; state.ball.y = rune.y + 0.3;
    state.controlledId = rune.id;
    state.passTargetIndicator = nila;
    sayCommentary(state.commentary, 'Rune drives at the box — Nila is free at the far post!', 99);
  } else if (kind === 'goal') {
    state.phase = 'goal';
    state.elapsed = 240 * (78 * 60 + 10) / 5400;
    state.stats.score = [3, 1];
    state.goalText = 'RUNE #9 scores for Fjordvik Coral!';
    placePlayer(0, -49, 0); placePlayer(1, -24, -15); placePlayer(2, -22, 14);
    placePlayer(3, 16, -18); placePlayer(4, 30, 12, 1, -0.4, 72);
    placePlayer(5, 45, -3, 1, 0.4, 78); placePlayer(6, 42, 8, 1, -0.5, 88);
    placePlayer(7, 49.6, 4.5, -1, 0.6, 90);
    state.players[7].dive = 1; state.players[7].diveDir = 1;
    placePlayer(8, 39, -12, -1, 0, 66); placePlayer(9, 40, 16, -1, 0, 70);
    placePlayer(10, 28, -6, -1, 0, 63); placePlayer(11, 20, 18, -1, 0, 75);
    placePlayer(12, 34, 3, -1, 0, 60); placePlayer(13, 10, -22, -1, 0, 72);
    state.ball.x = 53.6; state.ball.y = 2.4; state.ball.z = 1.6;
    state.controlledId = 5;
    launchGoalConfetti(state.crowd);
    state.crowd.confetti.forEach((piece, i) => {
      piece.x = (i * 173) % 1280;
      piece.y = (i * 97) % 560;
    });
    sayCommentary(state.commentary, 'GOAL! Rune finishes for Fjordvik Coral — the fjord crowd erupts!', 99);
  } else if (kind === 'tactics') {
    state.phase = 'play';
    state.tacticsOpen = true;
    state.elapsed = 240 * (54 * 60 + 30) / 5400;
    state.stats.score = [1, 1];
    const stamina = [96, 71, 76, 58, 66, 49, 83];
    placePlayer(0, -49, -1, 1, 0, stamina[0]); placePlayer(1, -32, -14, 1, 0, stamina[1]);
    placePlayer(2, -32, 14, 1, 0, stamina[2]); placePlayer(3, -14, -18, 1, 0.2, stamina[3]);
    const asta = placePlayer(4, -6, 6, 1, -0.2, stamina[4]);
    placePlayer(5, 8, -10, 1, 0, stamina[5]); placePlayer(6, 10, 14, 1, 0, stamina[6]);
    placePlayer(7, 49, 1, -1, 0, 94); placePlayer(8, 30, -13, -1, 0, 69);
    placePlayer(9, 30, 14, -1, 0, 73); placePlayer(10, 12, -6, -1, 0, 61);
    placePlayer(11, 4, 18, -1, 0, 79); placePlayer(12, 18, 4, -1, 0, 57);
    placePlayer(13, -2, -24, -1, 0, 82);
    state.ball.owner = asta;
    state.ball.x = asta.x + 1.3; state.ball.y = asta.y;
    state.controlledId = asta.id;
    sayCommentary(state.commentary, 'Tactics board open: press high, protect Rune\'s tired legs.', 99);
  } else if (kind === 'fulltime') {
    state.phase = 'fulltime';
    state.elapsed = 240;
    state.stats.score = [3, 2];
    state.stats.shots = [14, 11];
    state.stats.passes = [132, 118];
    state.stats.tackles = [9, 7];
    state.stats.possessionSeconds = [128, 112];
    state.stats.scorers = ['Rune 23\'', 'Mira 41\'', 'Nila 67\'', 'Elio 74\'', 'Rune 88\''];
    placePlayer(0, -49, 0); placePlayer(1, -28, -13); placePlayer(2, -28, 13);
    placePlayer(3, -8, -17); placePlayer(4, -2, 8); placePlayer(5, 12, -6);
    placePlayer(6, 14, 12); placePlayer(7, 49, 0, -1); placePlayer(8, 30, -12, -1);
    placePlayer(9, 30, 13, -1); placePlayer(10, 16, -5, -1); placePlayer(11, 8, 17, -1);
    placePlayer(12, 22, 3, -1); placePlayer(13, 2, -23, -1);
    state.ball.x = 0; state.ball.y = 0;
    launchGoalConfetti(state.crowd);
    state.crowd.confetti.forEach((piece, i) => {
      piece.x = (i * 211) % 1280;
      piece.y = (i * 83) % 500;
    });
    sayCommentary(state.commentary, 'Full time: Fjordvik Coral 3 - 2 Aurora Teal!', 99);
  }
}
const shotKind = new URLSearchParams(window.location.search).get('shot');
if (shotKind) setupShotScene(shotKind);

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  update(dt);
  render();
  clearTaps(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
