// Aurora Fjord Cup: shared pitch geometry, team colours and match tuning.
export const VIEW = { width: 1280, height: 720 };
export const PITCH = {
  halfLength: 52,          // world units, goal line to centre line
  halfWidth: 34,           // world units, touchline to centre line
  screenLeft: 78,
  screenRight: 1202,
  screenTop: 168,
  screenBottom: 646,
  goalHalfWidth: 5.2,
  boxDepth: 15,
  boxHalfWidth: 17,
  sixDepth: 6,
  sixHalfWidth: 9,
  centreRadius: 9.5,
  spotDistance: 11,
};
export const TEAMS = [
  {
    id: 'coral', short: 'FJO', name: 'Fjordvik Coral', attackDir: 1,
    kit: '#ff5a3c', kitDark: '#c9331b', trim: '#ffe9d6', shorts: '#17365d',
    socks: '#ff8a5c', keeperKit: '#ffd23f', keeperTrim: '#17365d',
  },
  {
    id: 'teal', short: 'AUR', name: 'Aurora Teal', attackDir: -1,
    kit: '#00c2c8', kitDark: '#007d8c', trim: '#e6fbff', shorts: '#10243e',
    socks: '#5ee7e2', keeperKit: '#b388ff', keeperTrim: '#241243',
  },
];
export const DIFFICULTIES = [
  { id: 'rookie', label: 'ROOKIE', aiSpeed: 0.82, aiPress: 0.55, keeperReach: 0.8, shotError: 2.6 },
  { id: 'pro', label: 'PRO', aiSpeed: 0.95, aiPress: 0.8, keeperReach: 1.0, shotError: 1.6 },
  { id: 'legend', label: 'LEGEND', aiSpeed: 1.06, aiPress: 1.0, keeperReach: 1.18, shotError: 0.9 },
];
export const MATCH_LENGTHS = [2, 4, 6];
export const PLAYER_SPEED = 13.5;
export const SPRINT_MULTIPLIER = 1.42;
export const BALL_FRICTION = 0.62;

export function clampValue(value, low, high) {
  return value < low ? low : value > high ? high : value;
}
export function distanceBetween(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}
export function worldToScreen(x, y) {
  const fx = (x + PITCH.halfLength) / (PITCH.halfLength * 2);
  const fy = (y + PITCH.halfWidth) / (PITCH.halfWidth * 2);
  return {
    x: PITCH.screenLeft + fx * (PITCH.screenRight - PITCH.screenLeft),
    y: PITCH.screenTop + fy * (PITCH.screenBottom - PITCH.screenTop),
  };
}
export function screenScaleX() {
  return (PITCH.screenRight - PITCH.screenLeft) / (PITCH.halfLength * 2);
}
