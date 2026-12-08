// Keyboard and mouse input: movement keys, action taps, holds and menu clicks.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    tapped: new Set(),
    mouseX: 640,
    mouseY: 360,
    clicked: false,
  };
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(key)) event.preventDefault();
    if (!event.repeat) input.tapped.add(key);
    input.keys.add(key);
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) / rect.width * 1280;
    input.mouseY = (event.clientY - rect.top) / rect.height * 720;
  });
  canvas.addEventListener('mousedown', () => { input.clicked = true; input.tapped.add('mouse'); });
  return input;
}
export function readMoveVector(input) {
  let x = 0;
  let y = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y);
  return len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
}
export function wasTapped(input, ...keys) {
  return keys.some((k) => input.tapped.has(k));
}
export function isHeld(input, ...keys) {
  return keys.some((k) => input.keys.has(k));
}
export function clearTaps(input) {
  input.tapped.clear();
  input.clicked = false;
}
