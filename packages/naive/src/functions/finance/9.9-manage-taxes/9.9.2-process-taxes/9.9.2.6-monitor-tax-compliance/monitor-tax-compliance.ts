import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { now } from "../../../../../platform/clock.ts";
import type { Obligation } from "../../../../../records/types/records.d.ts";
import { recordsIn } from "../../../what-the-rules-read.ts";

/** The obligation kinds this step watches: what the venture must file or pay, as APQC 9.9.2.6 asks. */
const WATCHED = new Set(["tax", "filing"]);

/** What a missed obligation costs the venture, from the record's own fields. Pure. */
const exposure = (o: Obligation): string => {
  const fee = o.fee && typeof o.fee.amount === "number" ? `${o.fee.amount}${o.fee.currency ? ` ${o.fee.currency}` : ""}` : null;
  const cure = o.cure === "not-curable" ? "a miss that cannot be cured" : o.cure === "late-fee" ? "a late fee" : o.cure === "curable" ? "curable once it is met" : "no cure recorded";
  return `${cure}${fee ? `, fee ${fee}` : ""}, owed to ${o.authority}`;
};

/** The date that many days before `iso`, as YYYY-MM-DD. Pure. */
const daysBefore = (iso: string, days: number): string => new Date(new Date(`${iso}T00:00:00Z`).getTime() - days * 86400000).toISOString().slice(0, 10);

/**
 * Each tax and filing obligation checked against its own deadline: one that is late (its date has passed and it is
 * not met), one whose preparation is already due (today is inside its prep_days), and one recorded as met that names
 * no evidence. Registration is not checked, because no record says which authorities the venture is registered with.
 */
export const monitorTaxCompliance = Effect.fn("monitorTaxCompliance")(function* (ctx: StepContext) {
  const today = now().toISOString().slice(0, 10);
  const watched = (yield* recordsIn<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record).filter((o) => WATCHED.has(o.kind) && o.status !== "not-applicable");
  const unregistered = "registration is not checked, because no record says which authorities the venture is registered with";
  if (!watched.length) return { ok: true, why: `the obligations record holds no tax or filing obligation, so there is no deadline to check; ${unregistered}` };
  const flags: string[] = [];
  for (const o of watched) {
    const due = typeof o.due_date === "string" ? o.due_date.slice(0, 10) : null;
    if (o.status === "missed") flags.push(`${o.id} is recorded as missed (due ${due ?? "no date"}): ${exposure(o)}`);
    else if (due && due < today && o.status !== "met") flags.push(`${o.id} was due ${due} and is still ${o.status}: ${exposure(o)}`);
    else if (due && o.status === "upcoming" && daysBefore(due, o.prep_days) <= today) flags.push(`${o.id} is due ${due} and takes ${o.prep_days} days to prepare, so its preparation is already due: ${exposure(o)}`);
    if (o.status === "met" && !o.evidence) flags.push(`${o.id} is recorded as met and names no evidence that it was`);
  }
  const counted = `${watched.length} tax and filing obligation${watched.length === 1 ? "" : "s"} checked against ${today}`;
  if (!flags.length) return { ok: true, why: `${counted}: none is late and none has a deadline inside its preparation time; ${unregistered}` };
  return { ok: true, why: `${counted}, ${flags.length} flagged: ${flags.join("; ")}; ${unregistered}` };
});

/** The rule element 9.9.2.6 runs. */
export const monitorTaxComplianceRule: CodeStep = { element: "9.9.2.6", from: "finance/9-9-2-process-taxes", step: "monitor-tax-compliance", kind: "body", run: monitorTaxCompliance };
