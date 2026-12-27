export const cutoffRounds = { 2024: 5, 2025: 6, 2026: 5 };
export const latestYear = "2026";

export function cutoffLabel(year) {
  return `JoSAA ${year} · Round ${cutoffRounds[year]}`;
}

export function isIIIT(row) {
  // JoSAA lists Naya Raipur and Bhubaneswar under Other-GFTIs.
  return (
    row["Institute Type"] === "IIIT" ||
    /^International Institute of Information Technology/i.test(row.Institute)
  );
}

export const storageKey = "rank2college:favourites:v1";

export function optionKey(row) {
  return JSON.stringify([
    row.year ?? "2024",
    row.Institute,
    row["Academic Program Name"],
    row.Quota,
    row["Seat Type"],
    row.Gender,
    row.State,
  ]);
}

export function readFavourites(value) {
  const rows = JSON.parse(value ?? "[]");
  if (!Array.isArray(rows)) return [];
  return rows.filter(
    (row) =>
      row &&
      (row.year === undefined || Object.hasOwn(cutoffRounds, row.year)) &&
      [
        "Institute",
        "Academic Program Name",
        "Quota",
        "Seat Type",
        "Gender",
        "State",
        "Institute Type",
      ].every((field) => typeof row[field] === "string") &&
      Number.isFinite(row["Opening Rank"]) &&
      Number.isFinite(row["Closing Rank"]),
  );
}

export function matchingOptions(rows, search, branch) {
  const terms = search.toLowerCase().trim().split(/\s+/);
  return rows.filter((row) => {
    const program = row["Academic Program Name"];
    if (branch && program !== branch) return false;
    const initials = program
      .split("(")[0]
      .replace(/\band\b/gi, "")
      .match(/\b[a-z]/gi)
      ?.join("");
    const text = [
      row.Institute,
      row["Institute Type"],
      isIIIT(row) ? "IIIT" : "",
      row.State,
      program,
      initials,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export function groupOptions(rows, domicile) {
  if (domicile === "all") return [{ title: "", rows }];
  return [
    {
      title: "Home State · " + domicile,
      rows: rows.filter((row) => row.Quota === "HS" && row.State === domicile),
    },
    { title: "Other States", rows: rows.filter((row) => row.Quota !== "HS") },
  ].filter((group) => group.rows.length);
}
