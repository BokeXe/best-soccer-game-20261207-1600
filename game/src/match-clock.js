// Match clock and statistics: ninety displayed minutes over the chosen length.
export function createMatchStats() {
  return {
    score: [0, 0],
    shots: [0, 0],
    onTarget: [0, 0],
    passes: [0, 0],
    tackles: [0, 0],
    possessionSeconds: [0, 0],
    scorers: [],
  };
}
export function displayedMinute(elapsedSeconds, matchSeconds) {
  return Math.min(90, Math.floor(elapsedSeconds / matchSeconds * 90));
}
export function formatMatchClock(elapsedSeconds, matchSeconds) {
  const total = Math.min(90 * 60, Math.floor(elapsedSeconds / matchSeconds * 90 * 60));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return mm + ':' + ss;
}
export function possessionPercent(stats, teamIndex) {
  const total = stats.possessionSeconds[0] + stats.possessionSeconds[1];
  if (total <= 0) return 50;
  return Math.round(stats.possessionSeconds[teamIndex] / total * 100);
}
export function resultHeadline(stats, teamNames) {
  if (stats.score[0] > stats.score[1]) return teamNames[0] + ' lift the Aurora Fjord Cup!';
  if (stats.score[1] > stats.score[0]) return teamNames[1] + ' take the cup under the aurora.';
  return 'Honours shared beneath the northern lights.';
}
