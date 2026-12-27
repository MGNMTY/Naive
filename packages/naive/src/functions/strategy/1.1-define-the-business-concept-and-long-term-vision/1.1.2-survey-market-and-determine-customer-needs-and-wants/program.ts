// Strategy 1.1.2 "Survey market and determine customer needs and wants" (B15, EE-340). packages/naive/importers/generate-programs.ts
// wrote its skeleton from the element tree; its guards, checks, tasks and prompts are written here by pull request, as
// Strategy 1.1.1 does, from the process's contract (docs/master/C2-1-strategy-apqc-1-0/processes.md, drafted, a person confirms).
//
// Three things are left to a person outside the program, and each is a task hole that says why. A person registers a
// pre-registration (`naive prereg register`), because a confirm writes fixed fields and a registration names who and
// when. A person holds the interviews and collects the feedback, because no task kind lets a person write a new
// record. And the product-market-fit signal has no derived record type to be written into. The exit checks read the
// records, so an activity is met once those records are there, whoever wrote them.
//
// The customer is read from strategy/icp today: the contract names the stakeholder profile, which has no record type yet.

import { e1_1_2 } from "./element.ts";
import { create, misnamed, modify } from "../../../../engine/program/acts.ts";
import { activity, allOf, both, every, has, met, process, task, type Check, type Rec } from "../../../../engine/program/program.ts";
import { NONE_FOUND } from "../1.1.1-assess-the-external-environment/program.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../../records/types/validation-plan.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../../records/types/validation-solution.record.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  planResearch: {
    id: "planResearch",
    text: "Read the problem record, each customer profile and the product. List what must be true for this problem to be real and worth solving for this customer. Answer with the validation plan: one assumption for each, written so a test can show it false, with how it will be tested, the result that counts as passing, decided before the test runs, the date it is tested by and status open. Keep every assumption the plan already holds word for word.",
  },
  draftRegistration: {
    id: "draftRegistration",
    text: "Read the validation plan and the pre-registrations that exist. For each open assumption that no pre-registration covers, write one pre-registration whose id begins with needs- and whose status is draft: the claim written so it can fail and what would show it false, who is studied and how they are found, what is asked or observed, each measure with the line it must pass and the date it is judged by, what does not count as evidence, and what the business does on a pass and on a fail. Leave registered_at and registered_by out, because only a person registers one. Never answer with a pre-registration that exists. If every open assumption is covered, answer with an empty array.",
  },
  captureNeeds: {
    id: "captureNeeds",
    text: "Read each interview and each feedback entry. Write each distinct need or want people named into the problem record's forms, with the form it is a narrower case of or the problem that causes it, so the tree holds what people said and not what the business hopes. Keep every form already there. Leave status target alone, because only a person chooses the target.",
  },
  codeInterviews: {
    id: "codeInterviews",
    text: "Read each interview against the problem record's forms. For each form the interview bears on, write one entry in its problems: the form's id, whether the person raised it unprompted or prompted, whether they put it first, whether they already pay for a workaround, and what in the transcript the coding rests on. An interview that bears on none gets an empty list. Answer with each interview record, every other field kept.",
  },
  synthesize: {
    id: "synthesize",
    text: "Read the problem record, the pre-registrations, every interview and every feedback entry. Answer with one research synthesis whose id begins with needs- and whose status is in-review, since a person reviews it next: the question the research set out to answer, who was studied and how they were reached, the interviews read, each finding written so it could be wrong with the interview or feedback ids it rests on in supported_by, the conclusion, and what this research cannot say. Never write a finding that no interview or feedback entry supports.",
  },
  approveSynthesis: {
    id: "approveSynthesis",
    text: "Read the research synthesis against the interviews and feedback it cites. Confirm it if it says what they say, or reject it.",
  },
} as const;

const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const list = (v: unknown): readonly unknown[] => Array.isArray(v) ? v : [];
const field = (v: unknown, k: string): unknown => typeof v === "object" && v !== null ? (v as Readonly<Record<string, unknown>>)[k] : undefined;

/** What keeps a pre-registration from predating its first result, or null. One a person withdrew or replaced is past. */
const registeredFirst = (r: Rec): string | null => {
  if (r.value.status === "withdrawn" || r.value.status === "superseded") return null;
  if (r.value.status === "draft" || !text(r.value.registered_at) || !text(r.value.registered_by)) return "not registered by a person";
  const at = Date.parse(r.value.registered_at);
  const early = list(r.value.results).filter((x) => { const read = Date.parse(String(field(x, "at"))); return !(read > at); });
  return early.length ? `${early.length} result${early.length === 1 ? "" : "s"} not dated after it was registered` : null;
};

/** Every need the interviews were coded to is a form of the problem record, and the record holds one at least. */
const needsCaptured: Check = {
  says: "the problem record holds at least one need, every interview is coded, and each problem it is coded to is a form there",
  reads: ["strategy/problem", "validation/interviews"],
  check: (f) => {
    const forms = new Set((f.records.get("strategy/problem") ?? []).flatMap((r) => list(r.value.forms).map((x) => field(x, "id"))));
    if (!forms.size) return { ok: false, why: "the problem record holds no need or want" };
    const wrong = (f.records.get("validation/interviews") ?? []).flatMap((r) => {
      const coded = list(r.value.problems).map((x) => field(x, "problem"));
      const lost = coded.filter((c) => !forms.has(c));
      return !Array.isArray(r.value.problems) ? [`${r.id} is not coded`] : lost.length ? [`${r.id} is coded to ${lost.join(", ")}, which the problem record does not hold`] : [];
    });
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: `${forms.size} need${forms.size === 1 ? "" : "s"} captured` };
  },
};

/** What the model writes of a pre-registration it drafts. Who registered it and when are a person's, so neither is here. */
const REGISTRATION_FIELDS = ["id", "title", "status", "thesis", "assumptions", "method", "measures", "exclusions", "on_pass", "on_fail"] as const;
/** What the model writes of the synthesis it drafts. */
const SYNTHESIS_FIELDS = ["id", "status", "question", "population", "interviews", "findings", "conclusion", "limitations"] as const;
/** How this process names the pre-registrations and the research syntheses it writes, so it never changes one another process wrote. */
const OURS = { ids: ["needs-"] } as const;
const DRAFT_REGISTRATION = create(PreRegistration, "id", OURS);
const DRAFT_SYNTHESIS = create(ResearchSynthesis, "id", OURS), APPROVE_SYNTHESIS = modify(ResearchSynthesis, ["status"], OURS);

/** A synthesis of the customer's needs, whoever wrote it: every one but the record of a search that found no competitor, which is 1.1.1.1's. */
const isOurs = (r: Rec): boolean => r.id !== NONE_FOUND;

/** A synthesis is approved by a person, and every finding cites an interview or a feedback entry that exists. */
const synthesisCited: Check = {
  says: "at least one research synthesis, approved by a person, each finding citing an interview or a feedback entry that exists",
  reads: ["validation/research-syntheses", "validation/interviews", "validation/feedback"],
  check: (f) => {
    const ours = (f.records.get("validation/research-syntheses") ?? []).filter((r) => isOurs(r) && r.value.status !== "superseded" && r.value.status !== "retired");
    if (!ours.length) return { ok: false, why: "no research synthesis exists" };
    const heard = new Set(["validation/interviews", "validation/feedback"].flatMap((t) => (f.records.get(t) ?? []).flatMap((r) => [r.id, `${t}/${r.id}`])));
    const wrong = ours.flatMap((r) => [
      ...(r.value.status === "approved" ? [] : [`${r.id} is not approved by a person`]),
      ...list(r.value.findings).filter((x) => !list(field(x, "supported_by")).some((s) => typeof s === "string" && heard.has(s))).map((x) => `${r.id}: finding ${String(field(x, "id"))} cites no interview or feedback entry that exists`),
    ]);
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: `${ours.length} research synthes${ours.length === 1 ? "is" : "es"}, approved, every finding cited` };
  },
};

export const program = process(e1_1_2, {
  title: "Survey market and determine customer needs and wants",
  // One try, because what is missing after a pass is a person's: a registration, an interview, or the founder's yes to
  // a draft of the problem. Asking the model again before they answer would only draft the same thing twice.
  maxTries: 1,
  inputs: [
    { type: "strategy/problem", required: true },
    { type: "strategy/icp", required: true },
    { type: "product", required: false },
  ],
  activities: {
    "1.1.2.1": activity({
      title: "Conduct qualitative/quantitative research and assessments",
      entry: has("strategy/problem", "strategy/icp"),
      exit: allOf(
        every("validation/plan", "holds at least one assumption to test", (r) => list(r.value.assumptions).length ? null : "holds no assumption"),
        every("strategy/pre-registration", "is registered by a person before its first result", registeredFirst),
        every("validation/interviews", "was held with consent given", (r) => field(r.value.consent, "given") === true ? null : "no consent was given"),
      ),
      tasks: {
        "1.1.2.1.N1": task.worker.generate({ title: "Draft the validation plan", reads: ["strategy/problem", "strategy/icp", "product"], writes: "validation/plan", schema: "validation-plan.schema.json", prompt: prompts.planResearch }),
        "1.1.2.1.N2": task.worker.generate({ title: "Draft a pre-registration for each assumption without one", reads: [ValidationPlan, Icp], mayRead: [PreRegistration], act: DRAFT_REGISTRATION, fills: REGISTRATION_FIELDS, prompt: prompts.draftRegistration, refuse: (d) => misnamed(DRAFT_REGISTRATION, d.id) }),
        "1.1.2.1.N3": task.hole("Register each pre-registration", "a person task writes fixed fields, so it cannot write who registered it and when; a person registers it with naive prereg register"),
        "1.1.2.1.N4": task.hole("Hold the interviews and collect the feedback", "no task kind lets a person write a new record; a person writes each interview and feedback entry through the door"),
        "1.1.2.1.N5": task.hole("Write the pricing and the solution that were tested", "the view gives 1.1.2.1 both records for now and does not say what it writes in them (item P5)"),
      },
    }),
    "1.1.2.2": activity({
      title: "Capture customer needs and wants",
      entry: met("1.1.2.1"),
      exit: needsCaptured,
      tasks: {
        "1.1.2.2.N1": task.worker.generate({ title: "Draft each need into the problem record", reads: ["strategy/problem", "validation/interviews", "validation/feedback"], writes: "strategy/problem", schema: "validation-problem.schema.json", owns: ["forms"], prompt: prompts.captureNeeds }),
        "1.1.2.2.N2": task.worker.generate({ title: "Code each interview to the needs it raised", reads: ["strategy/problem", "validation/interviews"], writes: "validation/interviews", schema: "validation-interview.schema.json", owns: ["problems"], prompt: prompts.codeInterviews }),
      },
    }),
    "1.1.2.3": activity({
      title: "Assess customer needs and wants",
      entry: both(has("validation/interviews"), met("1.1.2.2")),
      exit: synthesisCited,
      tasks: {
        "1.1.2.3.N1": task.worker.generate({ title: "Draft the research synthesis", reads: [ValidationProblem, ValidationInterview], mayRead: [PreRegistration, ValidationFeedback], act: DRAFT_SYNTHESIS, fills: SYNTHESIS_FIELDS, prompt: prompts.synthesize, refuse: (d) => misnamed(DRAFT_SYNTHESIS, d.id) }),
        "1.1.2.3.N2": task.person({ title: "Approve the research synthesis", reads: [ResearchSynthesis], act: APPROVE_SYNTHESIS, asks: prompts.approveSynthesis, confirm: { status: "approved" }, only: (r) => misnamed(APPROVE_SYNTHESIS, r.id) === null && r.value.status === "in-review" }),
        "1.1.2.3.N3": task.hole("Compute the product-market-fit signal", "no derived record type holds it; validation/product-market-fit is a record kept as written, and code writes no such record"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  writes: [ValidationProblem, Competitor, ValidationFeedback, ValidationInterview, ValidationPricing, ValidationSolution],
});
