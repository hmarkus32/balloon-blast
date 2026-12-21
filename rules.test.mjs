import test from "node:test";
import assert from "node:assert/strict";
import { advance, fresh, names, pump, strike } from "./rules.mjs";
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
  assert.ok(g.target >= 15 && g.target <= 25);
  assert.equal(g.strikes[0], 2);
  for (let i = 0; i < 8; i++) advance(g);
  assert.equal(g.turn, 1);
  assert.equal(g.strikes[0], 0);
});
