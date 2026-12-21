import test from "node:test";
import assert from "node:assert/strict";
import {
  cubeFrame,
  validRoll,
  advance,
  fresh,
  names,
  pump,
  strike,
} from "./rules.mjs";
test("two cycles in age order", () => {
  const g = fresh();
  for (let round = 0; round < 2; round++) {
    for (const name of "Harvey Goldie Char Penny Berkeley Roman Matix Banks".split(
      " ",
    )) {
      assert.equal(names[g.turn], name);
      advance(g);
    }
  }
});
test("one tap marks a full X, a duplicate cannot stack, and the next skip clears it", () => {
  const g = fresh();
  assert.equal(strike(g, 1), true);
  assert.equal(strike(g, 1), false);
  assert.equal(g.strikes[1], 1);
  assert.deepEqual(advance(g), ["Goldie"]);
  assert.equal(g.turn, 2);
  assert.equal(g.strikes[1], 0);
  for (let i = 0; i < 7; i++) advance(g);
  assert.equal(g.turn, 1);
});
test("consecutive skips wrap and leave other pending marks alone", () => {
  const g = fresh();
  g.turn = 6;
  for (const i of [7, 0, 3]) strike(g, i);
  assert.deepEqual(advance(g), ["Banks", "Harvey"]);
  assert.equal(g.turn, 1);
  assert.deepEqual(g.strikes, [0, 0, 0, 1, 0, 0, 0, 0]);
});
test("a pop never marks the player or removes a manual X", () => {
  const g = fresh();
  for (const marked of [0, 1]) {
    if (marked) strike(g, 0);
    g.air = g.target - 1;
    assert.equal(pump(g), true);
    assert.equal(g.strikes[0], marked);
  }
  assert.deepEqual(advance(g), []);
  assert.equal(g.turn, 1);
  for (let i = 0; i < 6; i++) advance(g);
  assert.deepEqual(advance(g), ["Harvey"]);
  assert.equal(g.strikes[0], 0);
});
test("each balloon gets a fresh 10–15 limit and pops exactly on it", (t) => {
  const random = t.mock.method(Math, "random", () => 0);
  const game = fresh();
  const limits = [10, 15, 11, 12, 13, 14, 10];
  for (const [i, next] of limits.slice(1).entries()) {
    const expected = limits[i];
    assert.equal(game.target, expected);
    for (let i = 1; i < expected; i++) assert.equal(pump(game), false);
    random.mock.mockImplementation(() =>
      next === 15 ? 0.999999 : (next - 10) / 6,
    );
    assert.equal(pump(game), true);
    assert.equal(game.air, 0);
    assert.equal(game.target, next);
    advance(game);
  }
});

for (const [player, name] of names.entries()) {
  const cycle = ["Harvey", "Goldie", "Char", "Penny"].includes(name)
    ? 1300
    : 750;
  test(
    name + " cycles in " + cycle + " ms with the wider face winning each tap",
    () => {
      for (const start of [0, cycle, cycle * 10]) {
        assert.deepEqual(
          [0, 1, 2, 3].map(
            (step) => cubeFrame(start + (step * cycle) / 3, player).value,
          ),
          [1, 2, 3, 1],
        );
        for (let front = 0; front < 3; front++) {
          const midpoint = start + ((front + 0.5) * cycle) / 3;
          const before = cubeFrame(midpoint - 1, player);
          const after = cubeFrame(midpoint + 1, player);
          assert.ok(before.a > before.b && after.b > after.a);
          assert.equal(before.value, front + 1);
          assert.equal(after.value, ((front + 1) % 3) + 1);
        }
      }
      assert.equal(cubeFrame(cycle / 2, player).value, 2);
      assert.equal(cubeFrame(1000, player, true).value, 2);
    },
  );
}
test("stage accepts only numeric pump counts 1, 2, 3", () => {
  for (const value of [1, 2, 3]) assert.equal(validRoll(value), true);
  for (const value of [
    0,
    -1,
    4,
    1.5,
    NaN,
    Infinity,
    "2",
    true,
    null,
    undefined,
    [3],
    {},
  ])
    assert.equal(validRoll(value), false);
});
