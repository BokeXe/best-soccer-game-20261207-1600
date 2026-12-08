// Commentary ticker: short lines that react to shots, saves, goals and tired legs.
export function createCommentary() {
  return { text: 'Aurora over the fjord, floodlights on — kickoff at Fjordvik!', timer: 6, flash: 0 };
}
export function sayCommentary(commentary, text, seconds = 4) {
  commentary.text = text;
  commentary.timer = seconds;
  commentary.flash = 1;
}
export function tickCommentary(commentary, dt) {
  commentary.timer -= dt;
  commentary.flash = Math.max(0, commentary.flash - dt * 2);
}
const FLOW_LINES = [
  'Patient passing — shaping the move instead of chasing it.',
  'The press is on! Two shirts hunt the ball together.',
  'Space opens on the far side under the aurora.',
  'Stamina matters now; sprint too often and legs go heavy.',
  'A lead pass into stride — lovely weight on it.',
  'The crowd rises as the attack builds toward the fjord end.',
];
export function ambientCommentary(commentary, possessionTeamName) {
  if (commentary.timer > 0) return;
  const line = FLOW_LINES[Math.floor(Math.random() * FLOW_LINES.length)];
  sayCommentary(commentary, possessionTeamName + ' in possession. ' + line, 5);
}
export function goalCommentary(scorerName, teamName) {
  return 'GOAL! ' + scorerName + ' finishes for ' + teamName + ' — the fjord crowd erupts!';
}
export function saveCommentary(keeperName) {
  return 'What a save by ' + keeperName + '! Fingertips turn it away!';
}
