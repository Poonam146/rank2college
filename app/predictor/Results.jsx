import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Search } from "lucide-react";
import {
  cutoffLabel,
  groupOptions,
  matchingOptions,
  optionKey,
  readFavourites,
  storageKey,
} from "@/lib/predictor.mjs";

const calculateProbability = (opening, closing, rank) => {
  const range = closing - opening;
  const pos = rank - opening;

  if (pos < 0) return "Very High";
  if (pos < range * 0.25) return "High";
  if (pos < range * 0.75) return "Medium";
  return "Low";
};

const getProbabilityClass = (prob) => {
  switch (prob) {
    case "Very High":
      return "bg-green-600 text-white";
    case "High":
      return "bg-lime-500 text-black";
    case "Medium":
      return "bg-yellow-400 text-black";
    case "Low":
      return "bg-red-500 text-white";
    default:
      return "bg-gray-300 text-black";
  }
};

export default function Results({ prediction, isLoading }) {
  const [saved, setSaved] = useState([]);
  const [warning, setWarning] = useState(false);
  useEffect(() => {
    try {
      setSaved(readFavourites(localStorage.getItem(storageKey)));
    } catch {
      setWarning(true);
    }
  }, []);
  const ids = new Set(saved.map(optionKey));
  function toggle(row) {
    const id = optionKey(row);
    const next = ids.has(id)
      ? saved.filter((item) => optionKey(item) !== id)
      : [...saved, row];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setWarning(false);
    } catch {
      setWarning(true);
    }
  }
  return (
    <Options
      key={isLoading ? "loading" : "ready"}
      prediction={prediction}
      saved={saved}
      ids={ids}
      toggle={toggle}
      warning={warning}
    />
  );
}

function Options({ prediction, saved, ids, toggle, warning }) {
  const [savedOnly, setSavedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  function clearFilters() {
    setSearch("");
    setBranch("");
  }
  const groups = savedOnly
    ? [{ title: "", rows: saved }]
    : prediction
      ? groupOptions(prediction.rows, prediction.domicile)
      : [];
  const options = groups.flatMap((group) => group.rows);
  const branches = [
    ...new Set(options.map((row) => row["Academic Program Name"])),
  ].sort();
  const selected = branches.includes(branch) ? branch : "";
  const visible = groups
    .map((group) => ({
      ...group,
      rows: matchingOptions(group.rows, search, selected),
    }))
    .filter((group) => group.rows.length);
  const count = visible.reduce((sum, group) => sum + group.rows.length, 0);

  return (
    <section
      aria-label="College options"
      className="mx-auto max-w-3xl px-4 pb-10 text-gray-900 dark:text-gray-100"
    >
      <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
        {[false, true].map((mode) => (
          <button
            key={String(mode)}
            type="button"
            aria-pressed={mode === savedOnly}
            onClick={() => {
              setSavedOnly(mode);
              clearFilters();
            }}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium aria-pressed:bg-indigo-600 aria-pressed:text-white"
          >
            {mode ? (
              <>
                <Heart size={16} aria-hidden="true" /> Favourites (
                {saved.length})
              </>
            ) : (
              "Results"
            )}
          </button>
        ))}
      </div>
      {warning && (
        <p role="alert">
          Browser storage unavailable. Favourites may not persist after reload.
        </p>
      )}
      {savedOnly && (
        <p className="mt-4 text-sm">
          Saved in this browser across predictions. Check eligibility again for
          your current rank.
        </p>
      )}
      {options.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="relative min-w-0">
            <Search
              aria-hidden="true"
              size={18}
              className="absolute left-3 top-3.5 text-gray-500"
            />
            <input
              type="search"
              aria-label="Search colleges, branches or states"
              placeholder="College, branch or state"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-900 py-3 pl-10 pr-3 text-sm"
            />
          </label>
          <select
            aria-label="Filter by branch"
            value={selected}
            onChange={(e) => setBranch(e.target.value)}
            className="w-full min-w-0 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-900 p-3 text-sm"
          >
            <option value="">All branches</option>
            {branches.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="my-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p role="status">
          {options.length ? (
            <>
              {count
                ? `Showing ${count} of ${options.length} options`
                : "No matches for these filters"}
              {!savedOnly &&
                (prediction.rank
                  ? ` · Rank ${prediction.rank}`
                  : ` · ${new Set(visible.flatMap((group) => group.rows.map((row) => row.Institute))).size} IIITs`)}
              {!savedOnly && ` · ${cutoffLabel(prediction.year)}`}
            </>
          ) : savedOnly ? (
            "Tap the heart on a result to save it here."
          ) : prediction ? (
            <>
              {prediction.rank
                ? "No eligible colleges found. Try another rank or category,"
                : "No IIIT cutoffs found. Try a different category or year,"}{" "}
              or{" "}
              <Link href="/faqs" className="underline">
                read the FAQs
              </Link>
              .
            </>
          ) : null}
        </p>
        {(search || selected) && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-indigo-600 dark:text-indigo-300 font-semibold"
          >
            Clear filters
          </button>
        )}
      </div>
      {visible.map((group) => (
        <div key={group.title} className="space-y-4">
          {group.title && (
            <h2 className="mt-6 text-lg font-semibold text-indigo-600 dark:text-indigo-400">
              {group.title}
            </h2>
          )}
          {group.rows.map((college) => {
            const id = optionKey(college);
            const chance =
              !savedOnly &&
              prediction.rank &&
              calculateProbability(
                college["Opening Rank"],
                college["Closing Rank"],
                prediction.rank,
              );
            return (
              <article
                key={id}
                className="p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-md hover:shadow-lg transition w-full"
              >
                <button
                  type="button"
                  aria-pressed={ids.has(id)}
                  aria-label={`Favourite ${college.Institute}, ${college["Academic Program Name"]}, ${college.Quota}, ${college["Seat Type"]}, ${college.Gender}`}
                  onClick={() => toggle(college)}
                  className="float-right ml-2 grid size-11 place-items-center rounded-full text-gray-500 hover:bg-rose-50 aria-pressed:text-rose-600 dark:aria-pressed:text-rose-400 dark:hover:bg-gray-800"
                >
                  <Heart
                    size={21}
                    fill={ids.has(id) ? "currentColor" : "none"}
                  />
                </button>
                {/* Institute + Program */}
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-snug">
                  {college["Institute"]}
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                  {college["Academic Program Name"]}
                </p>

                {savedOnly && (
                  <p className="mb-2 text-sm text-indigo-600 dark:text-indigo-300">
                    {cutoffLabel(college.year ?? "2024")}
                  </p>
                )}
                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-100">
                    {college["Quota"]}
                  </span>
                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-100">
                    {college["Seat Type"]}
                  </span>
                  <span className="px-2 py-1 text-xs rounded-full bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-100">
                    {college["Gender"]}
                  </span>
                  <span className="px-2 py-1 text-xs rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                    {college["Institute Type"]}
                  </span>
                </div>

                {/* Ranks Grid */}
                <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                  <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded-lg">
                    <p className="text-gray-500 dark:text-gray-400">
                      Opening Rank
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {college["Opening Rank"]}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded-lg">
                    <p className="text-gray-500 dark:text-gray-400">
                      Closing Rank
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {college["Closing Rank"]}
                    </p>
                  </div>
                </div>

                {/* State */}
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  📍 {college["State"]}
                </p>

                {chance && (
                  <span
                    className={`inline-block mt-2 px-3 py-1 text-sm font-semibold rounded-full ${getProbabilityClass(chance)}`}
                  >
                    {chance} Chance
                  </span>
                )}
              </article>
            );
          })}
        </div>
      ))}
    </section>
  );
}
