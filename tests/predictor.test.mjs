import test from "node:test";
import assert from "node:assert/strict";
import {
  groupOptions,
  optionKey,
  matchingOptions,
  readFavourites,
} from "../lib/predictor.mjs";

const cse = {
  Institute: "National Institute of Technology, Patna",
  "Institute Type": "NIT",
  "Academic Program Name":
    "Computer Science and Engineering (4 Years, Bachelor of Technology)",
  State: "Bihar",
  Quota: "HS",
  "Seat Type": "OPEN",
  Gender: "Gender-Neutral",
  "Opening Rank": 123,
  "Closing Rank": 456,
};
const other = { ...cse, Quota: "OS" };
const mech = { ...cse, "Academic Program Name": "Mechanical Engineering" };

test("matches institute, state and branch keywords together", () => {
  assert.deepEqual(matchingOptions([cse, mech], "  nit BIHAR  cse ", ""), [
    cse,
  ]);
  assert.deepEqual(
    matchingOptions([cse, mech], "patna", mech["Academic Program Name"]),
    [mech],
  );
  assert.deepEqual(matchingOptions([cse], "unknown", ""), []);
  assert.deepEqual(
    matchingOptions([cse], "cse", mech["Academic Program Name"]),
    [],
  );
});

test("favourites keep quotas and branches separate and survive serialization", () => {
  const rows = [cse, other, mech];
  assert.equal(new Set(rows.map(optionKey)).size, 3);
  assert.deepEqual(readFavourites(JSON.stringify([...rows, null, {}])), rows);
  assert.deepEqual(readFavourites(null), []);
});

test("state-specific results only include matching home state and non-HS seats", () => {
  assert.deepEqual(
    groupOptions([cse, other], "Bihar").map((g) => g.rows),
    [[cse], [other]],
  );
  assert.deepEqual(groupOptions([cse], "Punjab"), []);
  assert.deepEqual(groupOptions([cse, other], "all")[0].rows, [cse, other]);
});
