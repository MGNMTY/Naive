// 13.3.4.4 "Develop and document EQMS policies, procedures, standards, and measures", as ./writes.ts says.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { inUse, listOf, textOf } from "./parts.ts";

const KEEP = "keep-documents-current", FOLLOWED = "procedures-followed", RULES = "rules-for-good-work", ROLES = "quality-roles";
/** The policies that are in force or on their way there. One that was replaced or retired binds nobody. */
const policies = (f: Facts): readonly Rec[] => all(f, Policy).filter((r) => r.value["status"] !== "superseded" && r.value["status"] !== "retired");
const duties = (f: Facts): readonly Rec[] => all(f, Obligation).filter((r) => r.value["status"] !== "not-applicable");
/** The place of every policy that is approved, then of every duty that applies. */
const rules = (f: Facts): readonly string[] => [
  ...policies(f).filter((r) => r.value["status"] === "approved").map((r) => `${placeOf(Policy)}/${r.id}`),
  ...duties(f).map((r) => `${placeOf(Obligation)}/${r.id}`),
];
const hasSteps = (r: Rec): boolean => listOf(r, "steps").length > 0;
const unfinished = (r: Rec, f: Facts): boolean => inUse(f).some((p) => p.id === r.id) && !(hasSteps(r) && r.value["governed_by"] !== undefined);
const owners = (f: Facts): ReadonlySet<string> => new Set([...inUse(f), ...policies(f), ...duties(f)].flatMap((r) => textOf(r, "owner") ?? []));
const theWork = (f: Facts) => [...basisOf(Process, inUse(f)), ...basisOf(Policy, policies(f)), ...basisOf(Obligation, duties(f))];

export const writeTheProcedures = activity({
  title: "Develop and document EQMS policies, procedures, standards, and measures",
  entry: { says: `${placeOf(Process)} holds a process that is active`, reads: [placeOf(Process)], holds: (f) => inUse(f).length > 0 },
  exit: leftBehind("each area of work has a written procedure that names the rules it follows, and one process keeps documents current", [
    { record: Process, which: (r, f) => inUse(f).includes(r), fields: ["steps", "governed_by"] },
    { record: Process, which: (r, f) => r.id === KEEP && !inUse(f).includes(r), fields: ["id", "name", "purpose", "trigger", "owner", "steps", "outputs", "status"], unless: "a process keeps documents current already" },
    { record: Metric, which: (r) => r.id === FOLLOWED, fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "frequency", "owner"], unless: "this was not the first procedure" },
    { record: Request, which: requestsFor(Policy, RULES), fields: RAISED, unless: "no rule is missing" },
    { record: Request, which: requestsFor(OrgUnit, ROLES), fields: RAISED, unless: "one person owns everything" },
  ], [Policy, Obligation]),
  tasks: {
    // The measure comes first, because whether this is the first procedure can no longer be told once the steps are written.
    "13.3.4.4.N1": leaving(task.code.compute({
      title: "Define the measure of whether procedures are followed", act: create(Metric, "id", { ids: [FOLLOWED] }), reads: [Process],
      compute: (f) => (inUse(f).some(hasSteps) ? [] : [{ id: FOLLOWED, value: {
        id: FOLLOWED, name: "Procedures followed", information_need: "Is the work done the way we wrote it down?", kind: "derived", entity: "process", attribute: "done with every step that is a check", unit: "percent",
        measurement_function: "runs looked at where every check was done, over all runs looked at",
      } }]),
    }), ["frequency", "owner"]),
    "13.3.4.4.N2": task.person({
      title: "Say who looks whether procedures are followed", act: create(Metric, "id", { ids: [FOLLOWED] }), reads: [Process], only: (r) => r.id === FOLLOWED,
      asks: { id: "followed", text: "How often will somebody look at a few pieces of work and see whether each check was done, and who will look?" }, fill: ["frequency", "owner"], confirm: {},
    }),
    "13.3.4.4.N3": task.person({
      title: "Say how the work is done", act: modify(Process, ["steps", "governed_by"]), reads: [Process], mayRead: [Policy, Obligation], only: unfinished,
      asks: { id: "steps", text: "Tell me how this is done, in order. Who does each step, and where does somebody check before going on? Your yes also puts the rules shown here on the process." },
      shows: (r, f) => `${textOf(r, "name") ?? r.id}. The rules it follows: ${rules(f).join(", ") || "none on record"}.`,
      fill: ["steps"], confirm: (_r, f) => ({ governed_by: rules(f) }),
    }),
    "13.3.4.4.N4": leaving(task.code.compute({
      title: "Prepare the process that keeps documents current", act: create(Process, "id", { ids: [KEEP] }), reads: [Process],
      compute: (f) => (all(f, Process).some((r) => r.id === KEEP) ? [] : [{ id: KEEP, value: {
        id: KEEP, name: "Keep documents current", purpose: "Everyone works from the wording that holds today, and an older one can still be found", trigger: "Someone wants to write, change or drop a procedure or a policy",
        outputs: ["The agreed wording, with its day", "The one it replaces"], status: "draft",
      } }]),
    }), ["owner", "steps"]),
    "13.3.4.4.N5": task.person({
      title: "Say how documents are kept current", act: create(Process, "id", { ids: [KEEP] }), reads: [Process], only: (r, f) => r.id === KEEP && !inUse(f).some((p) => p.id === KEEP),
      asks: { id: "documents", text: "Who looks after the documents? Who reads a change before it counts, how do the others hear of it, and where is the old one kept?" }, fill: ["owner", "steps"], confirm: {},
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for the rules that are missing", from: "13.3.4.4", wants: Policy, subject: RULES, reads: [Process], mayRead: [Policy, Obligation],
      question: { id: "rules", text: "Which rules must everyone keep to that no policy says yet? Whom do they bind, what do they leave out, and from what day? Say no when nothing is missing." },
      due: (f) => [{ basis: theWork(f) }],
    }).map((t, n) => [`13.3.4.4.N${6 + n}`, t])),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for who holds each quality role", from: "13.3.4.4", wants: OrgUnit, subject: ROLES, reads: [Process], mayRead: [Policy, Obligation],
      question: { id: "roles", text: "Who looks after the documents, who reads the figures and who checks the work? One person may do all three." },
      due: (f) => (owners(f).size > 1 ? [{ basis: theWork(f) }] : []),
    }).map((t, n) => [`13.3.4.4.N${8 + n}`, t])),
  },
});
