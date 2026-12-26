// Strategy 1.1.5 "Conduct organization restructuring opportunities" (B15, EE-340). packages/naive/importers/generate-programs.ts
// wrote its skeleton from the element tree; its guards, checks, tasks and prompts are written here by pull request, as
// Strategy 1.1.1 does, from the process's contract (docs/master/C2-1-strategy-apqc-1-0/processes-1-1.md, drafted, a person confirms).
//
// Each way to restructure the business is one corporate transaction record. 1.1.5.1 drafts it, 1.1.5.2 adds what
// diligence found, and in 1.1.5.3 four judges evaluate it before a person puts one deal in force or cancels it. No model
// settles a deal: the lifecycle of the record lets only a person activate one, and the judges only pick which one the
// person is asked about. A judge reads the deal record alone, so 1.1.5.2 holds each deal against the goals, the
// constraints and the money, and writes what it found on the deal.
//
// Three things are left to a person outside the program. A finding no record shows is written by the person who found it
// out. When several deals stand, the person cancels all but the one to pursue, because one answer settles every deal a
// person task asks about. And the program writes no decision record: the person's act on the deal is the decision, and
// the restructuring decision the contract names has no module yet.
//
// An investment and a wind down are corporate transactions too, and neither is one of the ways 1.1.5 evaluates, so the
// program leaves those records alone.

import { e1_1_5 } from "./element.ts";
import { E1_1_1, E1_1_4 } from "../../handles.ts";
import { activity, every, has, met, process, task, type Check, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { create } from "../../../../engine/program/acts.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { CorporateTransaction } from "../../../../records/types/corporate-transaction.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  identifyDeals: {
    id: "identifyDeals",
    text: "Read the goals, the constraints, who owns the business and on what terms, the exit paths, the money summary, the competitors and the deals already there. Find the ways the shape of the business could change that would bring a goal closer: buying another business or a line of it (kind acquisition), merging with one (merger), sharing a company with a partner (joint-venture), splitting off a part or undoing an earlier merger (restructuring), or selling a part (divestiture). Write each new one as a corporate transaction of status proposed, with its name, kind, the side the business is on, its structure, and in target what changes hands. Leave out diligence, conditions, decision, signed and closed. Leave out any deal a constraint forbids or an exit path ruled out would bring. For a deal already there that lacks its side or its structure, answer with that record and fill them. Answer with no other deal that is already there. If nothing is new and nothing is missing, answer with an empty array.",
  },
  investigateDeals: {
    id: "investigateDeals",
    text: "Read each deal of status proposed against the goals, the constraints, the ownership record, the exit paths, the money summary and the competitors. Answer with those deals only, by the ids they have. In diligence write one line for each question that decides whether the deal holds up, with its area. Ask of every deal which goal it serves, whether it breaks a constraint, what it costs or brings in against the cash the business has, whose consent the ownership record says it needs, and whether the business can carry it. Ask of the other side, or of the part that leaves, what it owns, what it owes and what it is bound to. Write in finding what the records show and name the record. When no record answers a question, leave finding out, because a person or a professional has to find it out. Set cleared to true only when the finding settles the question. Keep every line that already has a finding word for word. Write in conditions what must be true before the deal closes, and keep every condition already there.",
  },
  acquisitionFits: {
    id: "acquisitionFits",
    text: "If the kind of this deal is not acquisition, answer other-kind. Otherwise read its diligence and its conditions. Answer fits when the findings show that buying this serves a goal, breaks no constraint and is within what the business can pay for and run, and every question not cleared is covered by a condition. Answer unfit when they do not.",
  },
  mergerFits: {
    id: "mergerFits",
    text: "If the kind of this deal is neither merger nor joint-venture, answer other-kind. Otherwise read its diligence and its conditions. Answer fits when the findings show that joining with this other business serves a goal, breaks no constraint and suits what both can do, and every question not cleared is covered by a condition. Answer unfit when they do not.",
  },
  demergerFits: {
    id: "demergerFits",
    text: "If the kind of this deal is not restructuring, answer other-kind. Otherwise read its diligence and its conditions. Answer fits when the findings show that the parts serve the goals better apart than together, that each can stand without the other and that no constraint is broken, and every question not cleared is covered by a condition. Answer unfit when they do not.",
  },
  divestitureFits: {
    id: "divestitureFits",
    text: "If the kind of this deal is not divestiture, answer other-kind. Otherwise read its diligence and its conditions. Answer fits when the findings show that selling this part serves a goal, breaks no constraint and leaves a business that can still run, and every question not cleared is covered by a condition. Answer unfit when they do not.",
  },
  pursueDeal: {
    id: "pursueDeal",
    text: "Read this deal, what diligence found and what must be true before it closes. Selling or giving up control of the business is a founder decision made with counsel. Confirm to go ahead with it, or reject to leave it undecided.",
  },
  dropDeals: {
    id: "dropDeals",
    text: "These deals are still undecided. Confirm to cancel every one of them, which cannot be undone. Reject if you mean to pursue one, then cancel the others yourself and run this activity again.",
  },
} as const;

const DEALS = "strategy/corporate-transactions", REQUESTS = "operations/requests";
/** What 1.1.5.1 and 1.1.5.2 read to hold a deal against the business. */
const BASIS = ["strategy/goals", "strategy/constraints", "governance/ownership", "governance/exit", "purpose/money/summary", "purpose/competitor"] as const;
/** The task that evaluates each kind of deal. A kind that is not here is not one of this process's. */
const JUDGE: ReadonlyMap<unknown, string> = new Map([
  ["acquisition", "1.1.5.3.1"], ["merger", "1.1.5.3.2"], ["joint-venture", "1.1.5.3.2"], ["restructuring", "1.1.5.3.3"], ["divestiture", "1.1.5.3.4"],
]);
const FITS = "fits", ANSWERS = [FITS, "unfit", "other-kind"] as const;

const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const list = (v: unknown): readonly unknown[] => Array.isArray(v) ? v : [];
const field = (v: unknown, k: string): unknown => typeof v === "object" && v !== null ? (v as Readonly<Record<string, unknown>>)[k] : undefined;

const isOurs = (r: Rec): boolean => JUDGE.has(r.value.kind);
/** Nobody has settled the deal: a record with no status is proposed, as its lifecycle says. */
const isOpen = (r: Rec): boolean => isOurs(r) && (r.value.status ?? "proposed") === "proposed";
const openDeals = (f: Facts): readonly Rec[] => (f.records.get(DEALS) ?? []).filter(isOpen);

/**
 * The one open deal a person is asked to pursue, or none. A confirm settles every deal it is asked about, so a person is
 * asked about one: the only deal its judge says fits, or the only deal still open, whatever its judge said.
 */
const toPursue = (f: Facts): Rec | undefined => {
  const open = openDeals(f), fit = open.filter((r) => f.verdicts.get(JUDGE.get(r.value.kind) ?? "")?.get(r.id) === FITS);
  return fit.length === 1 ? fit[0] : open.length === 1 ? open[0] : undefined;
};

/** A check on the open deals: at least one stands, and `problem` finds nothing wrong with any of them. */
const everyOpen = (says: string, problem: (_r: Rec) => string | null): Check => {
  const each = every(DEALS, says, problem);
  return { ...each, check: (f) => openDeals(f).length ? each.check({ ...f, records: new Map([[DEALS, openDeals(f)]]) }) : { ok: false, why: "no deal is open to consider; if none is worth looking at, a person ends the run" } };
};

/** What is missing from a drafted deal, or null. The schema already asks for its name, its kind and what changes hands. */
const shapeProblem = (r: Rec): string | null => {
  const missing = ["target", "side", "structure"].filter((k) => !text(r.value[k]));
  return missing.length ? `missing ${missing.join(", ")}` : null;
};

/** The diligence question with no finding, or that nothing was asked, or null. */
const diligenceProblem = (r: Rec): string | null => {
  const lines = list(r.value.diligence), bare = lines.filter((x) => !text(field(x, "finding")));
  return !lines.length ? "nobody asked anything of it" : bare.length ? `no finding for ${bare.map((x) => `"${String(field(x, "question"))}"`).join(", ")}` : null;
};

/** The request 1.1.5.3 raised to carry a deal out, found by the deal it was raised from. */
const askedFor = (f: Facts, deal: Rec): boolean =>
  (f.records.get(REQUESTS) ?? []).some((r) => r.value.from === "1.1.5.3" && r.value.wants === "ownership" && list(r.value.basis).includes(`${DEALS}/${deal.id}`));

/** No deal is left open, and each deal in force has asked Finance, which owns the ownership record, to record it. */
const settledAndAsked: Check = {
  says: "a person has settled every deal, and each deal in force has a request for ownership from 1.1.5.3",
  reads: [DEALS, REQUESTS],
  check: (f) => {
    const ours = (f.records.get(DEALS) ?? []).filter(isOurs), open = ours.filter(isOpen);
    const unasked = ours.filter((r) => r.value.status === "active" && !askedFor(f, r));
    if (!ours.length) return { ok: false, why: "no deal exists to settle" };
    if (open.length) return { ok: false, why: `nobody has decided on ${open.map((r) => r.id).join(", ")}; a person cancels each one the business will not pursue` };
    if (unasked.length) return { ok: false, why: `${unasked.map((r) => r.id).join(", ")} went ahead with no request for ownership from 1.1.5.3` };
    return { ok: true, why: `a person settled ${ours.length} deal${ours.length === 1 ? "" : "s"}, and every one in force is asked for` };
  },
};

/** One request to Finance for each deal in force that has none yet, so a request already answered is never written again. Pure. */
const carryOut = (f: Facts): readonly Rec[] =>
  (f.records.get(DEALS) ?? []).filter((r) => isOurs(r) && r.value.status === "active" && !askedFor(f, r)).map((r) => {
    const id = requestIdFor(Ownership, { type: CorporateTransaction, id: r.id });
    return { id, value: { id, wants: "ownership", about: `Carry out the deal ${String(r.value.name)}, and record what it changes in who owns what: ${String(r.value.target)}`, from: "1.1.5.3", basis: [`${DEALS}/${r.id}`], raised: f.today, status: "requested" } };
  });

export const program = process(e1_1_5, {
  title: "Conduct organization restructuring opportunities",
  // One try, because what is missing after it is a person's: a finding no record shows, or the decision itself.
  maxTries: 1,
  inputs: [
    { type: "strategy/goals", required: true },
    { type: "strategy/constraints", required: true },
    { type: "governance/ownership", required: true },
    { type: "governance/exit", required: false },
    { type: "purpose/money/summary", required: false },
    { type: "purpose/competitor", required: false },
  ],
  activities: {
    "1.1.5.1": activity({
      title: "Identify restructuring opportunities",
      entry: has("strategy/goals", "strategy/constraints", "governance/ownership"),
      exit: everyOpen("says what changes hands, which side the business is on and the form of the deal", shapeProblem),
      tasks: {
        // It owns only what a deal a person wrote may lack, so it never rewords one that exists; a new deal is written whole.
        "1.1.5.1.N1": task.worker.generate({ title: "Draft each way to restructure the business as a deal", reads: [...BASIS, DEALS], writes: DEALS, schema: "corporate-transaction.schema.json", owns: ["side", "structure"], prompt: prompts.identifyDeals }),
      },
    }),
    "1.1.5.2": activity({
      title: "Perform due-diligence",
      entry: met("1.1.5.1"),
      exit: everyOpen("has diligence, each question with what the answer showed", diligenceProblem),
      tasks: {
        "1.1.5.2.N1": task.worker.generate({ title: "Ask what decides each deal and write what the records show", reads: [DEALS, ...BASIS], writes: DEALS, schema: "corporate-transaction.schema.json", owns: ["diligence", "conditions"], prompt: prompts.investigateDeals }),
      },
    }),
    "1.1.5.3": activity({
      title: "Analyze deal options",
      entry: met("1.1.5.2"),
      exit: settledAndAsked,
      tasks: {
        "1.1.5.3.1": task.worker.judge({ title: "Evaluate acquisition options", judges: DEALS, question: prompts.acquisitionFits, answers: ANSWERS }),
        "1.1.5.3.2": task.worker.judge({ title: "Evaluate merger options", judges: DEALS, question: prompts.mergerFits, answers: ANSWERS }),
        "1.1.5.3.3": task.worker.judge({ title: "Evaluate de-merger options", judges: DEALS, question: prompts.demergerFits, answers: ANSWERS }),
        "1.1.5.3.4": task.worker.judge({ title: "Evaluate divesture options", judges: DEALS, question: prompts.divestitureFits, answers: ANSWERS }),
        "1.1.5.3.N1": task.person({ title: "Decide to pursue the deal", reads: [DEALS], writes: DEALS, asks: prompts.pursueDeal, confirm: { status: "active" }, only: (r, f) => toPursue(f)?.id === r.id }),
        "1.1.5.3.N2": task.person({ title: "Decide to cancel the deals still open", reads: [DEALS], writes: DEALS, asks: prompts.dropDeals, confirm: { status: "cancelled" }, only: isOpen }),
        "1.1.5.3.N3": task.code.compute({ title: "Ask Finance to carry the deal out", reads: [CorporateTransaction], mayRead: [Request], act: create(Request, "id", { ids: ["wants-ownership--corporate-transaction--"] }), compute: carryOut }),
        "1.1.5.3.N4": task.hole("Ask External Relationships to carry its side of the deal out", "a person owes the record type to ask for: the view sends a request to External Relationships when a deal goes ahead (RO2) and names no record type it wants"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1, E1_1_4], records: [PreRegistration] },
});
