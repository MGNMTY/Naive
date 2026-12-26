// The one decision on the pricing strategy, `pricing-strategy`, and where it stands. 3.2.3.2 draws up its sets of rules and
// leaves it put off, 3.2.3.3 adds the target prices, and 3.2.3.4 adds the case for and against and opens it.
//
// Naive and a person can each put it off, and the record tells the two apart. Every set of rules holds when it was drawn up,
// and the first reason names the time of the rules it was written for. Put off with the same time on both, a person did it,
// and nothing on it is touched until they take it up. Any other one that is put off is still being drawn up.
import { own } from "../../../../engine/program/acts.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { liveCandidates } from "../../../../engine/decision-candidates.ts";
import { ours, type Candidate, type Reason } from "../../reasons-and-choices.ts";
import { all } from "../../what-a-run-reads.ts";
import { says } from "../../what-a-text-says.ts";

export const STRATEGY = "pricing-strategy";
export const names = { ids: [STRATEGY] } as const;
/** The one decision this process reads. Another process that writes a decision gives it nothing to do. */
export const mine = own(DecisionRecord, names.ids);

export const strategyOf = (f: Facts): DecisionRecord | undefined => all(f, DecisionRecord).find((d) => d.id === STRATEGY);
export const setsOf = (d: DecisionRecord | undefined): readonly Candidate[] => liveCandidates(d ?? {});

/** When the rules on offer were drawn up. A set a person added says nothing of that. */
export const drawnAt = (d: DecisionRecord): string | undefined => ours(d).flatMap((c) => c.created === undefined ? [] : [c.created]).toSorted().at(-1);
const NOTE = "Written for the rules drawn up at ";
/** What the first reason carries: the rules it was written for. */
export const writtenFor = (created: string) => ({ ref: STRATEGY, locator: "candidates", note: `${NOTE}${created}` });
export const isWrittenFor = (c: NonNullable<Reason["citations"]>[number]): boolean => c.ref === STRATEGY && c.note !== undefined && c.note.startsWith(NOTE);
/** Whether its reasons were written for the rules on offer now. */
export const isWritten = (d: DecisionRecord): boolean => { const at = drawnAt(d); return at !== undefined && (d.reasons?.[0]?.citations ?? []).some((c) => isWrittenFor(c) && c.note === `${NOTE}${at}`); };
/** Whether Naive may still draw it up: nobody answered it, withdrew it or put it off. */
export const isBeingDrawnUp = (d: DecisionRecord): boolean => d.status === "open" || (d.status === "deferred" && !isWritten(d));

export type Point = NonNullable<ValidationPricing["points"]>[number] & { readonly cost: number };
/** The tested prices that a cost stands behind. A price with none is as good as missing: nobody could hold it to a rule. */
export const costedPoints = (f: Facts, item?: string): readonly Point[] => { const v = all(f, ValidationPricing)[0]; return v && (item === undefined || v.product === item) ? (v.points ?? []).filter((p): p is Point => p.cost !== undefined) : []; };

const percent = (label: string, before: RegExp): number | undefined => { const m = before.exec(label.toLowerCase()); return m ? Number(m[1]) / 100 : undefined; };
/** The lowest margin a set of rules asks for, as a part of the price. */
export const marginOf = (c: Pick<Candidate, "label">): number | undefined => percent(c.label, /margin of at least (\d+(?:\.\d+)?) ?(?:percent|%)/);
/** The deepest discount it allows: none when it says that none is given, and undefined when it says nothing of it. */
export const discountOf = (c: Pick<Candidate, "label">): number | undefined => percent(c.label, /discount goes over (\d+(?:\.\d+)?) ?(?:percent|%)/) ?? (says(c.label, "discount is given") ? 0 : undefined);
/** Whether a price covers its cost and leaves that margin. */
export const keeps = (price: number, cost: number, margin: number): boolean => cost <= price * (1 - margin) + 1e-9;
