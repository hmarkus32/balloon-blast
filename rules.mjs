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
export const limit = () => 15 + Math.floor(Math.random() * 11);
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
