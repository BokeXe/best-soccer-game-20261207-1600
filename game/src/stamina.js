// Stamina: sprinting and pressing drain legs; jogging and standing restore them.
import { clampValue } from './config.js';

export function drainStamina(player, amount, dt) {
  player.stamina = clampValue(player.stamina - amount * dt, 0, 100);
}
export function recoverStamina(player, dt, moving) {
  const rate = moving ? 2.2 : 5.5;
  player.stamina = clampValue(player.stamina + rate * dt, 0, 100);
}
export function staminaSpeedFactor(player) {
  if (player.stamina > 45) return 1;
  if (player.stamina > 20) return 0.9;
  return 0.76;
}
export function staminaBarColour(value) {
  if (value > 55) return '#57e389';
  if (value > 28) return '#ffd23f';
  return '#ff5a3c';
}
export function teamAverageStamina(players, teamIndex) {
  const squad = players.filter((p) => p.team === teamIndex);
  return squad.reduce((sum, p) => sum + p.stamina, 0) / squad.length;
}
