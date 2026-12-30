// 6.5.2.2: how the customers who had complained scored, last month, what was done about it. Other contacts are measured
// by 6.5.1.2.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { meanScore, scoredCases, taken } from "../../monthly-measures.ts";

export const COMPLAINTS = "complaint-satisfaction";
export const complaintReadings = (f: Facts): readonly Rec[] =>
  taken(f, COMPLAINTS, meanScore(scoredCases(f).filter((x) => x.about.kind === "complaint"))).map((t) => t.reading);
