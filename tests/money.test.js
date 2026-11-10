import { test } from "node:test";
import assert from "node:assert/strict";
import { parseCents } from "../lib/money.js";

test("parses amounts exactly, without floating-point errors", () => {
  for (const [input, cents] of [["0.29", 29], ["1.15", 115], ["19.99", 1999], ["4.35", 435], ["250", 25000], ["1,250.5", 125050], [" 10 ", 1000], ["0.01", 1]]) {
    assert.equal(parseCents(input), cents, input);
  }
});

test("rejects malformed amounts", () => {
  for (const input of ["", "abc", "1.999", "1e3", "Infinity", "NaN", "12.", ".5", "--1", "1.2.3", null, undefined]) {
    assert.equal(parseCents(input), null, String(input));
  }
});

test("negatives only when allowed", () => {
  assert.equal(parseCents("-50"), null);
  assert.equal(parseCents("-50.25", { allowNegative: true }), -5025);
});

test("rejects amounts beyond safe integer cents", () => {
  assert.equal(parseCents("999999999999.99"), 99999999999999);
  assert.equal(parseCents("9999999999999"), null);
});
