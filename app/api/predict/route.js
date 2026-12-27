import path from "path";
import fs from "fs";
import csv from "csv-parser";

import { cutoffRounds, latestYear, isIIIT } from "@/lib/predictor.mjs";

const files = {
  2024: path.join(process.cwd(), "public", "orcrdata.csv"),
  2025: path.join(process.cwd(), "public", "orcrdata-2025.csv"),
  2026: path.join(process.cwd(), "public", "orcrdata-2026.csv"),
};

export async function POST(req) {
  try {
    const body = await req.json();
    const { rank, seatType, gender, collegeType, domicile } = body;
    const year = String(body.year ?? latestYear);
    const browse = body.browseIIIT === true;
    const rankInt = Number(rank);
    if (!Object.hasOwn(files, year)) {
      return Response.json({ error: "Unknown cutoff year" }, { status: 400 });
    }
    if (
      !seatType ||
      !gender ||
      !collegeType ||
      !domicile ||
      (!browse && (!Number.isSafeInteger(rankInt) || rankInt < 1))
    ) {
      return Response.json(
        { error: "Enter a valid rank and select all fields." },
        { status: 400 },
      );
    }
    const csvFilePath = files[year];
    const collegeData = [];

    const source = fs.createReadStream(csvFilePath);
    const stream = source.pipe(csv());

    await new Promise((resolve, reject) => {
      source.on("error", reject);
      stream.on("data", (row) => {
        const cleanedRow = {};
        for (const key in row) {
          const cleanedKey = key.trim().replace(/^"|"$/g, "");
          const cleanedValue = row[key].trim().replace(/^"|"$/g, "");
          cleanedRow[cleanedKey] = cleanedValue;
        }

        const openingRank = parseInt(cleanedRow["Opening Rank"]);
        const closingRank = parseInt(cleanedRow["Closing Rank"]);

        if (!isNaN(openingRank) && !isNaN(closingRank)) {
          collegeData.push({
            ...cleanedRow,
            year,
            "Opening Rank": openingRank,
            "Closing Rank": closingRank,
          });
        }
      });
      stream.on("end", resolve);
      stream.on("error", reject);
    });

    const eligibleColleges = collegeData.filter((college) => {
      const openingRank = college["Opening Rank"];
      const closingRank = college["Closing Rank"];
      const type = browse ? "IIIT" : collegeType;
      const matchesType =
        type === "IIIT"
          ? isIIIT(college)
          : type === "all" || college["Institute Type"] === type;
      return (
        matchesType &&
        (browse || (rankInt >= openingRank && rankInt <= closingRank)) &&
        college["Gender"] === gender &&
        college["Seat Type"] === seatType
      );
    });

    return new Response(
      JSON.stringify({ eligibleColleges, year, round: cutoffRounds[year] }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: "Error processing request" }), {
      status: 500,
    });
  }
}
