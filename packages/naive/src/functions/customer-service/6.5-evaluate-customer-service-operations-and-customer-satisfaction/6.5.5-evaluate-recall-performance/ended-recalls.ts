// 6.5.5: how far each recall that is over came, and the review asked for it. A recall is looked back on once it is
// closed. While it runs, 6.4.5 follows it.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { held, request } from "../../activity-tasks.ts";
import { raisedFromOne, taken, twoDecimals } from "../monthly-measures.ts";

const ME = "6.5.5";
export const REMEDIED = "recall-remedied";
const over = (f: Facts) => held(f, Recall).filter((r) => r.status === "closed");

/** A recall is read once, and again only when its counts are corrected. With no count of units there is no share. */
export const recallReadings = (f: Facts): readonly Rec[] => taken(f, REMEDIED,
  over(f).flatMap(({ id, units, remedied }) => (units && remedied !== undefined ? [{ entity: id, value: twoDecimals(remedied / units), count: units }] : [])), { restsOn: () => 1, once: true }).map((t) => t.reading);
/** A recall that names its review has had it. */
export const recallReviews = (f: Facts): readonly Rec[] => over(f).filter((r) => r.review === undefined).map((r) => request(f, ME, Postmortem, { type: Recall, id: r.id }, [],
  `Look back on the recall ${r.id}. The hazard: ${r.hazard}. ${r.units === undefined || r.remedied === undefined ? "How many units were put right was not recorded." : `${r.remedied} of ${r.units} units were put right.`}`));
/** Whether the recall behind a request is gone, or is not over after all. */
export const recallGone = (r: Rec, f: Facts): boolean => r.value["from"] === ME && !raisedFromOne(r, new Set(over(f).map((x) => `recall/${x.id}`)));
