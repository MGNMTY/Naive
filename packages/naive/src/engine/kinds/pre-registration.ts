// A pre-registration as a node kind (EE-220, EE-300): the plan for one test, fixed before the evidence. It is drafted,
// a person registers it, results are added beside it, and a person judges it. The standard it sets never changes: a
// departure is added to its deviations, and another plan takes its place.
//
// What a plan needs before it is registered, the fields that fixes and the arithmetic of a measure are
// ../pre-registration.ts, which the router and the check ask too, so each rule is written once. The model is
// docs/master/C2-1-strategy-apqc-1-0/models/test-plan/TestPlan.tla: no result is read while the standard can still be
// written, and the claim and the standard stay what they were for as long as the plan counts.

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { EventSpec, FieldPath, FieldRules, GuardCtx, KindId, NodeKind, NodeState, Parsed } from "../../../../kernel/src/machine/machine.ts";
import { parseNodeId } from "../../../../kernel/src/machine/machine.ts";
import { APPEND_ONLY, FROZEN, measureVerdict, NEXT, registrationGaps, type PreRegStatus } from "../pre-registration.ts";
import type { PreRegistration } from "../../records/types/records.d.ts";
import { STANDING as BETS_THAT_STAND } from "./bet.ts";
import { producerOf } from "./record-edges.ts";
import { replaced } from "./replaced.ts";

type Phase = "absent" | PreRegStatus;
type PlanData = Partial<Omit<PreRegistration, "status">>;
type Verb = "draft" | "register" | "judge" | "supersede" | "withdraw";

const act = (why: string): EventSpec<PlanData> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: (raw: unknown): Parsed<PlanData> => ({ ok: true, value: raw as PlanData }) });
const paths = (fields: readonly string[]): readonly FieldPath[] => fields as readonly FieldPath[];
/** What is written only after the plan was registered. */
const AFTER = ["deviations", "results", "verdict", "superseded_by"] as const satisfies readonly (keyof PlanData)[];
const FIXED: FieldRules = { frozen: paths(FROZEN), append_only: paths([...APPEND_ONLY, "verdict"]) };

const said = (gaps: readonly string[], before: string): string | null => (gaps.length ? `${before}: ${gaps.join("; ")}` : null);

/** Each registered measure's last result, as far as one is written. A wrong one is corrected by a later one, because no entry is taken back. */
const readings = ({ measures = [], results = [], registered_at: from = "" }: PlanData): { readonly read: number; readonly wrong: readonly string[] } => {
  const last = measures.flatMap((m) => { const r = results.filter((x) => x.measure === m.id).at(-1); return r ? [{ m, r }] : []; });
  return { read: last.length, wrong: last.flatMap(({ m, r }) => {
    const is = measureVerdict(m.threshold, r.observed);
    return Date.parse(r.at) < Date.parse(from) ? [`${m.id} was observed at ${r.at}, before the plan was registered at ${from}`]
      : is && is !== r.verdict ? [`${m.id} says ${r.verdict}, and ${String(r.observed)} against its line is a ${is}`] : [];
  }) };
};

export const preRegistration: NodeKind<Phase, PlanData, Record<Verb, PlanData>> = {
  id: "pre-registration" as KindId,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    absent: { stage: "absent" },
    draft: { stage: "proposed" },
    registered: { stage: "open" },
    judged: { stage: "done" },
    superseded: { stage: "gone", absorbing: true },
    withdrawn: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    draft: act("a person writes a test's plan down, and an agent's draft of one waits for a person"),
    register: act("only a person registers a plan, which fixes what passes before anything is read"),
    judge: act("the verdict over a whole test is a person's"),
    supersede: act("only a person puts another plan in this one's place"),
    withdraw: act("only a person takes a plan off the table"),
  },
  moves: [
    { from: "absent", on: "draft", to: "draft", when: ["nothing-read"] },
    { from: "draft", on: "register", to: "registered", when: ["complete", "claims-fixed"] },
    { from: "registered", on: "judge", to: "judged", when: ["observed"] },
    { from: ["registered", "judged"], on: "supersede", to: "superseded", when: ["replaced"] },
    { from: ["draft", "registered"], on: "withdraw", to: "withdrawn" },
  ],
  guards: {
    "nothing-read": guard({}, ({ payload }) => said(AFTER.filter((f) => { const v = (payload as PlanData | null)?.[f]; return Array.isArray(v) ? v.length > 0 : v !== undefined; }), "a plan is registered before anything is read, and this one already carries")),
    complete: guard({}, ({ state: { data } }) => said([...registrationGaps(data), ...(data.registered_by && data.registered_at ? [] : ["it does not say who registers it and when"]), ...(data.supersedes === data.id ? ["it supersedes itself"] : [])], "it is not ready to register")),
    // The claims it was written against are fixed first, so nobody rewords one once the evidence is in.
    "claims-fixed": guard({ kinds: ["bet"] }, ({ state, nodes }: GuardCtx<Phase, PlanData, never, "bet">) => {
      const bets = new Map(nodes("bet").map((n) => [parseNodeId(n.id)?.key, n.own.s]));
      return said((state.data.tests ?? []).filter((t) => !(BETS_THAT_STAND as readonly string[]).includes(bets.get(t) ?? "")).map((t) => `${t} is ${bets.get(t) ?? "not written"}`), "a plan is registered against claims a person registered");
    }),
    observed: guard({}, ({ state: { data } }) => {
      const { read, wrong } = readings(data);
      return said([...(data.verdict ? [] : ["nobody wrote its verdict"]), ...(read ? [] : ["none of its measures has a result"]), ...wrong], "it cannot be judged");
    }),
    replaced: replaced<Phase, PlanData>("pre-registration", ["registered", "judged"]),
  },
  reduce: (data, event) => ({ ...data, ...event.payload }),
  produces: producerOf([
    { field: "tests", kind: "bet", edge: "on" },
    { field: "supersedes", kind: "pre-registration", edge: "supersedes" },
    { field: "superseded_by", kind: "pre-registration", edge: "supersedes", dependent: "other" },
  ]),
  fields: { draft: { frozen: paths(AFTER) }, registered: FIXED, judged: FIXED },
  stored: {
    record: "pre-registration",
    read: (record: unknown): { s: Phase; data: PlanData } | null => {
      if (record === null || typeof record !== "object") return null;
      const { status = "draft", ...data } = record as Partial<PreRegistration>;
      return status in NEXT ? { s: status, data } : null;
    },
    write: (state: NodeState<Phase, PlanData>): Readonly<Record<string, unknown>> => ({ status: state.s }),
  },
};
