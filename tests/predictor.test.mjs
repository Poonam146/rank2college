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
import { isIIIT, cutoffLabel, latestYear } from "../lib/predictor.mjs";
import { createReadStream } from "node:fs";
import csv from "csv-parser";

test("legacy favourites use 2024 and later rounds stay separate", () => {
  assert.equal(optionKey(cse), optionKey({ ...cse, year: "2024" }));
  assert.notEqual(optionKey(cse), optionKey({ ...cse, year: latestYear }));
  assert.equal(cutoffLabel(latestYear), "JoSAA 2026 · Round 5");
});

for (const [year, total] of [
  [2025, 8829],
  [2026, 9556],
]) {
  test(`JoSAA ${year} covers all IIIT entries and valid rank ranges`, async () => {
    const rows = [];
    for await (const row of createReadStream(
      `public/orcrdata-${year}.csv`,
    ).pipe(csv())) {
      rows.push(row);
      assert.ok(
        Number(row["Opening Rank"]) > 0 &&
          Number(row["Closing Rank"]) >= Number(row["Opening Rank"]),
      );
    }
    assert.equal(rows.length, total);
    assert.equal(new Set(rows.map(optionKey)).size, total);
    const institutes = (list) => new Set(list.map((row) => row.Institute)).size;
    assert.equal(
      institutes(rows.filter((row) => row["Institute Type"] === "IIIT")),
      26,
    );
    assert.equal(institutes(rows.filter(isIIIT)), 28);
    assert.equal(
      institutes(matchingOptions(rows.filter(isIIIT), "IIIT", "")),
      28,
    );
  });
}
