import assert from "node:assert/strict";
import test from "node:test";
import { childrenTaken, civilianDeaths } from "./casualty.ts";
import { beginGame, choose, doQuiet, doSleep } from "./sim.ts";

test("civilian toll hits the UN year-ends", () => {
  assert.equal(civilianDeaths("2014-04-13"), 0);
  assert.equal(civilianDeaths("2014-12-31"), 2084);
  assert.equal(civilianDeaths("2021-12-31"), 3404);
  assert.equal(civilianDeaths("2022-02-23"), 3404);
  assert.equal(civilianDeaths("2022-12-31"), 3404 + 8428);
  const jump = civilianDeaths("2014-07-17") - civilianDeaths("2014-07-16");
  assert.ok(jump >= 298, `MH17 day should include 298, got ${jump}`);
});

test("children register is dark until 24 February 2022", () => {
  assert.equal(childrenTaken("2022-02-23"), null);
  assert.equal(childrenTaken("2022-02-24"), 0);
  assert.ok((childrenTaken("2022-12-31") ?? 0) > 10000);
});

test("a morning choice returns you to the flat", () => {
  const s = beginGame(true);
  assert.equal(s.date, "2014-04-06");
  assert.ok(s.card);
  const next = choose(s, s.card!.choices[0].id);
  assert.equal(next.mode, "play");
  assert.equal(next.card, null);
});

test("sleep moves the calendar one day", () => {
  let s = beginGame(true);
  s = choose(s, s.card!.choices[0].id);
  s = { ...s, hour: 21 };
  s = doSleep(s);
  assert.equal(s.date, "2014-04-07");
  assert.ok(s.card);
});

test("quiet nights stop on the next authored morning", () => {
  let s = beginGame(true);
  s = choose(s, s.card!.choices[0].id);
  s = doQuiet(s);
  assert.equal(s.date, "2014-04-07");
  assert.ok(s.card);
  assert.ok(s.quietNote);
});
