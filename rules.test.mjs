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
test("consecutive skips wrap, reset once, preserve single strike", () => {
  const g = fresh();
  g.turn = 6;
  for (const i of [7, 7, 0, 0, 1]) strike(g, i);
  assert.deepEqual(advance(g), ["Banks", "Harvey"]);
  assert.equal(g.turn, 1);
  assert.deepEqual(g.strikes, [0, 1, 0, 0, 0, 0, 0, 0]);
  for (let i = 0; i < 6; i++) advance(g);
  assert.equal(g.turn, 7);
});
test("pop completes X, skips on next lap", () => {
  const g = fresh();
  strike(g, 0);
  g.air = g.target - 2;
  assert.equal(pump(g), false);
  assert.equal(pump(g), true);
  assert.equal(g.air, 0);
  assert.ok(g.target >= 10 && g.target <= 15);
  assert.equal(g.strikes[0], 2);
  for (let i = 0; i < 8; i++) advance(g);
  assert.equal(g.turn, 1);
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

test("one 850 ms cycle displays 1, 2, 3 and wraps to 1", () => {
  for (const start of [0, 850, 8500]) {
    assert.deepEqual(
      [0, 283, 567, 850].map((ms) => cubeFrame(start + ms).value),
      [1, 2, 3, 1],
    );
  }
  assert.equal(cubeFrame(1000, true).value, 2);
});
test("select the wider projected side throughout all three transitions", () => {
  for (let front = 0; front < 3; front++) {
    const midpoint = ((front + 0.5) * 850) / 3;
    const before = cubeFrame(midpoint - 1);
    const after = cubeFrame(midpoint + 1);
    assert.ok(before.a > before.b && after.b > after.a);
    assert.equal(before.value, front + 1);
    assert.equal(after.value, ((front + 1) % 3) + 1);
  }
  assert.equal(cubeFrame(425).value, 2);
});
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
