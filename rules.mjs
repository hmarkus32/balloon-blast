export const names = [
  "Harvey",
  "Goldie",
  "Char",
  "Penny",
  "Berkeley",
  "Roman",
  "Matix",
  "Banks",
];
export const limit = () => 10 + Math.floor(Math.random() * 6);
export const fresh = () => ({
  turn: 0,
  strikes: names.map(() => 0),
  air: 0,
  target: limit(),
  ended: false,
});
export function strike(game, i) {
  if (!Number.isInteger(i) || !names[i] || game.strikes[i] >= 2) return false;
  game.strikes[i]++;
  return true;
}
export function advance(game) {
  const skipped = [];
  while (true) {
    game.turn = (game.turn + 1) % names.length;
    if (game.strikes[game.turn] < 2) return skipped;
    skipped.push(names[game.turn]);
    game.strikes[game.turn] = 0;
  }
}
export function pump(game) {
  if (++game.air < game.target) return false;
  strike(game, game.turn);
  game.air = 0;
  game.target = limit();
  return true;
}

export function validRoll(value) {
  return value === 1 || value === 2 || value === 3;
}

// Both faces have the same height, so their projected widths decide the tap.
// At an exact tie the outgoing face keeps the turn.
export function cubeFrame(time, reducedMotion = false) {
  const cycle = reducedMotion ? 3000 : 850;
  const turn = ((time % cycle) * 3) / cycle;
  const front = Math.floor(turn);
  const angle = ((1 - Math.cos(Math.PI * (turn - front))) * Math.PI) / 4;
  const a = Math.cos(angle);
  const b = Math.sin(angle);
  return { front, a, b, value: 1 + ((front + (b > a ? 1 : 0)) % 3) };
}
