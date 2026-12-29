// What 10.1.1.2 does: it asks Marketing and Sales, who own market studies, for one of rents, supply and planning rules.
// Each requirement that binds this function gets one request of its own. Every place the business pays for today is in
// it, so the study has a rent to compare with.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";

/** The name of the request about one requirement, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(MarketStudy, { type: Requirement, id });

type Rent = { readonly amount: number; readonly currency: string; readonly cadence: string };
type Space = { readonly name: string; readonly area?: number; readonly unit?: string; readonly permitted_use?: string };

const needs = (f: Facts): readonly Value[] => live(f, Requirement, "deleted").filter((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets"));
const lacks = (f: Facts): string | null => needs(f).length ? null : "a requirement that binds the assets function is on record";
/** The places the business is in. A lease of a machine or a vehicle is no place, and nobody pays one that is only proposed. */
const places = (f: Facts): readonly Value[] => live(f, Lease, "ended").filter((l) => l["status"] !== "proposed" && (l["kind"] === "premises" || l["kind"] === "coworking"));

const spacesOf = (l: Value): readonly Space[] => Array.isArray(l["premises"]) ? l["premises"] as unknown as readonly Space[] : [];
const sizeOf = (s: Space): string => {
  if (s.area === undefined) return `${s.name}, whose size is not on record`;
  return s.unit === undefined ? `${s.name}, whose size is ${s.area} with no unit on record` : `${s.area} ${s.unit}`;
};
const paysFor = (l: Value): string => {
  const rent = l["rent"] as unknown as Rent, spaces = spacesOf(l), pays = `the business pays ${rent.amount} ${rent.currency} ${rent.cadence}`;
  return spaces.length ? `${pays} for ${spaces.map(sizeOf).join(" and ")}.` : `${pays}, and the space is not described.`;
};

const wants: Wants = (f) => needs(f).map((need) => {
  const today = places(f);
  return {
    id: named(String(need["id"])),
    settled: settledRequest("10.1.1.2", "market-study", f.today, [refOf(Requirement, need), ...today.map((l) => refOf(Lease, l))]),
    shows: {
      requirement: need["statement"],
      places_today: today.length ? today.map((l) => ({
        kind: l["kind"], rent: l["rent"],
        spaces: spacesOf(l).length ? spacesOf(l).map((s) => ({ name: s.name, size: sizeOf(s), ...(s.permitted_use ? { used_for: s.permitted_use } : {}) })) : "the space is not described",
      })) : "there is no present rent to compare with",
    },
    // Whole phrases, so that words which hold a longer number or an older rent never pass for today's.
    mustSay: [`"${String(need["statement"])}"`, ...(today.length ? today.map(paysFor) : ["no present rent to compare with"])],
    onlyWhile: ["no present rent to compare with", "the space is not described"],
  };
});
const ask = asking({
  title: "Ask for a study of the market for places", reads: [Requirement], mayRead: [Lease], wants, ids: named(""),
  words: "Say in `about` what the study must answer, in plain sentences: what rents, supply and planning rules look like for the space the requirement calls for, and what the business pays today to compare with. Use each line of `must_say` word for word. No record says which area to look in, so say that none is on record. Add nothing that is not shown.",
});

export const askForAMarketStudy = activity({
  title: "Appraise the external environment",
  entry: entryOf("a requirement that says what a place must do is on record", [Requirement], lacks),
  exit: exitOf("the study is asked for, for each requirement, in words that hold today", [Requirement, Lease], ask),
  tasks: tasksOf("10.1.1.2", ask),
});
