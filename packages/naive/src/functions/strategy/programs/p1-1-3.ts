// Strategy 1.1.3 "Assess the internal environment" (B15, EE-340). packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree; its guards, checks, tasks and prompts are written here by pull request, as Strategy
// 1.1.1 does, from the process's contract (docs/master/C2-1-strategy-apqc-1-0/processes.md, drafted, a person confirms).
//
// Four activities run. Two cannot open yet, and each says why: 1.1.3.3 has no record type that holds a process
// baseline, and for 1.1.3.5 the contract names a record it reads and none it writes. The constraints record is gated,
// so what an agent writes there is a draft the founder accepts, and the exit checks read only what they accepted. A
// program does not see a draft held at the gate, so limits accepted earlier meet 1.1.3.1 and 1.1.3.2 while a new draft
// still waits on the founder.
//
// The contract also asks who may lift each constraint. The constraints schema has no field for it, so no check reads it.

import { e1_1_3 } from "../pcf/p1-1-3.ts";
import { E1_1_1 } from "../pcf/handles.ts";
import { activity, both, every, has, judged, met, process, task, unchecked, unwritten, type Check } from "../../../engine/program/program.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  organizationLimits: {
    id: "organizationLimits",
    text: "Read the team plan and the goals: who the business is made of, which work is a person's and which an agent's, and what each goal asks of them. Answer with the constraints record. Add to must_not each thing the business must not take on because of how it is organized today, with its id, the statement, why, and the record it rests on in source. Keep every entry already there word for word. Add nothing the records do not show.",
  },
  operationsLimits: {
    id: "operationsLimits",
    text: "Read the products, the budgets and the goals: what the business runs today, what it may spend and what it has promised. Answer with the constraints record. Add to must_not each thing the business must not do because of how it runs today, with its id, the statement, why, and the record it rests on in source. Keep every entry already there word for word. Add nothing the records do not show.",
  },
  systemReplaceable: {
    id: "systemReplaceable",
    text: "Does this connection record say both what happens when the system fails and how the business gets its data out?",
  },
  strengthsAndWeaknesses: {
    id: "strengthsAndWeaknesses",
    text: "Read the products, the team plan, the connections, the money summary, the budgets, the goals and the constraints. Answer with the swot record: in strengths the few things this business does well enough to build on, and in weaknesses the ones that hold it back. Each is one point in one sentence, with the route of every record that shows it in evidence, such as people/team-plan or product/<id>. Leave out any point no record shows. Do not write opportunities or threats.",
  },
} as const;

const text = (v: unknown): boolean => typeof v === "string" && v.trim().length > 0;
const list = (v: unknown): readonly unknown[] => Array.isArray(v) ? v : [];
const field = (v: unknown, k: string): unknown => typeof v === "object" && v !== null ? (v as Readonly<Record<string, unknown>>)[k] : undefined;

/** The limits the founder accepted: at least one, each with the reason for it. */
const limitsReasoned = every("strategy/constraints", "holds at least one limit, each with its reason", (r) => {
  const limits = list(r.value.must_not);
  const bare = limits.filter((x) => !text(field(x, "why")));
  return !limits.length ? "holds no limit" : bare.length ? `${bare.map((x) => String(field(x, "id"))).join(", ")} give${bare.length === 1 ? "s" : ""} no reason` : null;
});

/** What a strength or a weakness may rest on: the records 1.1.3 reads and the constraints it writes, those kept one file each and those the business has one of. */
const MANY = ["product", "it/connections", "strategy/goals", "finance/budget"] as const;
const ONE = ["people/team-plan", "purpose/money/summary", "strategy/constraints"] as const;

/** A strength and a weakness at least, and every one cites a record that exists, by its route. */
const pointsCited: Check = {
  says: "the swot record holds at least one strength and one weakness, each citing a record that exists",
  reads: ["strategy/swot", ...MANY, ...ONE],
  check: (f) => {
    const swot = (f.records.get("strategy/swot") ?? [])[0];
    if (!swot) return { ok: false, why: "no swot record exists" };
    const known = new Set([...MANY.flatMap((t) => (f.records.get(t) ?? []).map((r) => `${t}/${r.id}`)), ...ONE.filter((t) => (f.records.get(t) ?? []).length > 0)]);
    const wrong = ["strengths", "weaknesses"].flatMap((side) => {
      const points = list(swot.value[side]);
      const loose = points.filter((x) => !list(field(x, "evidence")).some((e) => typeof e === "string" && known.has(e)));
      return !points.length ? [`it names no ${side}`] : loose.map((x) => `${side}: "${String(field(x, "item"))}" cites no record that exists`);
    });
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: "every strength and weakness cites a record" };
  },
};

export const program = process(e1_1_3, {
  title: "Assess the internal environment",
  // One try, because a draft of the constraints waits on the founder: asking the model again before they answer would
  // only draft the same limits twice.
  maxTries: 1,
  inputs: [
    { type: "strategy/goals", required: true },
    { type: "people/team-plan", required: true },
    { type: "product", required: true },
    { type: "finance/budget", required: false },
    { type: "purpose/money/summary", required: false },
    { type: "it/connections", required: false },
  ],
  activities: {
    "1.1.3.1": activity({
      title: "Analyze organizational characteristics",
      entry: has("people/team-plan", "strategy/goals"),
      exit: limitsReasoned,
      tasks: {
        "1.1.3.1.N1": task.worker.generate({ title: "Draft the limits of how the business is organized", reads: ["people/team-plan", "strategy/goals", "strategy/constraints"], writes: "strategy/constraints", schema: "constraints.schema.json", owns: ["must_not"], prompt: prompts.organizationLimits }),
      },
    }),
    "1.1.3.2": activity({
      title: "Analyze internal operations",
      entry: both(has("product"), met("1.1.3.1")),
      exit: limitsReasoned,
      tasks: {
        "1.1.3.2.N1": task.worker.generate({ title: "Draft the limits of how the business runs", reads: ["product", "finance/budget", "strategy/goals", "strategy/constraints"], writes: "strategy/constraints", schema: "constraints.schema.json", owns: ["must_not"], prompt: prompts.operationsLimits }),
      },
    }),
    "1.1.3.3": activity({
      title: "Create baselines for current processes",
      entry: unwritten,
      exit: unchecked,
      tasks: { "1.1.3.3.N1": task.hole("Draft a baseline for each process the business runs", "no record type holds a process baseline: the view puts it in constraints, which holds only what the business must not do") },
    }),
    "1.1.3.4": activity({
      title: "Analyze systems and technology",
      entry: has("it/connections"),
      exit: judged("1.1.3.4.N1", "yes", "no"),
      tasks: {
        "1.1.3.4.N1": task.worker.judge({ title: "Can the business lose this system and keep its data?", judges: "it/connections", question: prompts.systemReplaceable, answers: ["yes", "no"] }),
      },
    }),
    "1.1.3.5": activity({
      title: "Analyze financial health",
      entry: unwritten,
      exit: unchecked,
      tasks: { "1.1.3.5.N1": task.hole("Work out how healthy the money is", "the view reads the money summary here and names no record 1.1.3.5 writes") },
    }),
    "1.1.3.6": activity({
      title: "Identify core competencies",
      entry: met("1.1.3.1", "1.1.3.2"),
      exit: pointsCited,
      tasks: {
        "1.1.3.6.N1": task.worker.generate({ title: "Draft the strengths and weaknesses", reads: ["product", "people/team-plan", "it/connections", "purpose/money/summary", "finance/budget", "strategy/goals", "strategy/constraints", "strategy/swot"], writes: "strategy/swot", schema: "swot.schema.json", owns: ["strengths", "weaknesses"], prompt: prompts.strengthsAndWeaknesses }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E1_1_1], records: [PreRegistration] },
  writes: [DecisionRecord, Constraints, Handoff],
});
