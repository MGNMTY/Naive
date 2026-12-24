// A bet as a node kind (EE-221, EE-300): one strategic claim, written the way a requirement is. It is proposed, a
// person registers it, and from then on what it claims never changes. A verdict after the evidence is a person's, and
// a claim that turns out narrower is a new bet that takes this one's place.
//
// What makes a claim ready, and which fields a registration fixes, are ../bets.ts, which the router and the check ask
// too, so each rule is written once. The model is docs/master/C2-1-strategy-apqc-1-0/models/test-plan/TestPlan.tla:
// a claim stays what it was for as long as a plan registered against it counts. Two rules keep that. A plan is
// registered only against a registered bet (pre-registration.ts), and a withdrawn bet does not come back to be
// reworded while such a plan counts (`untested`).

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { EventSpec, FieldPath, FieldRules, GuardCtx, KindId, NodeKind, NodeState, Parsed } from "../../../../kernel/src/machine/machine.ts";
import { APPEND_ONLY, CLAIM_FROZEN, FROZEN, isStatus, PERSON_ONLY, registrationGaps, type BetStatus } from "../bets.ts";
import { isRegistered as planCounts } from "../pre-registration.ts";
import type { Bet, PreRegistration } from "../../records/types/records.d.ts";
import { producerOf } from "./record-edges.ts";
import { replaced } from "./replaced.ts";

type Phase = "absent" | BetStatus;
type BetData = Partial<Omit<Bet, "status">>;
type Verb = "propose" | "register" | "support" | "weaken" | "refute" | "reopen" | "supersede" | "withdraw" | "bring-back";
type Ctx = GuardCtx<Phase, BetData>;

/** The states of a bet a person registered that nothing has replaced: what a plan may test and what may replace another. */
export const STANDING = ["registered", "supported", "weakened", "refuted"] as const satisfies readonly BetStatus[];

const parse = (raw: unknown): Parsed<BetData> => ({ ok: true, value: raw as BetData });
const drafted = (why: string): EventSpec<BetData> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse });
/** An agent says what it would recommend, and never moves a bet on or puts odds on one. */
const persons = (why: string): EventSpec<BetData> => ({ class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why, parse });

const paths = (fields: readonly string[]): readonly FieldPath[] => fields as readonly FieldPath[];
/** The odds, the outcome and where a bet stands are a person's in every state, from its first writing on. */
const OWN: FieldRules = { person_only: { fields: paths(PERSON_ONLY.filter((f) => f !== "status")), agent: "refuse", refuse_rule: "person-originates" } };
/** A registration fixes the claim. What was thought of it and found about it is added to, and what happened is written once. */
const FIXED: FieldRules = { ...OWN, frozen: paths(FROZEN), append_only: paths([...APPEND_ONLY, "resolution"]) };

const resolved = guard({}, ({ state }: Pick<Ctx, "state">) => (state.data.kind === "selection-rule" ? "a selection rule is a value, so evidence never settles it: withdraw it or replace it"
  : state.data.resolution ? null : "nothing was observed yet: write what happened in resolution first"));

export const bet: NodeKind<Phase, BetData, Record<Verb, BetData>> = {
  id: "bet" as KindId,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    absent: { stage: "absent" },
    proposed: { stage: "proposed" },
    registered: { stage: "open" },
    supported: { stage: "done" },
    weakened: { stage: "open" },
    refuted: { stage: "gone" },
    superseded: { stage: "gone", absorbing: true },
    withdrawn: { stage: "gone" },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: drafted("a person writes a bet down, and an agent's wording waits for one"),
    register: persons("only a person registers a bet, which fixes its claim"),
    support: persons("only a person says the evidence supports a bet"),
    weaken: persons("only a person says the evidence weakens a bet"),
    refute: persons("only a person says the evidence refutes a bet"),
    reopen: persons("only a person takes a verdict back"),
    supersede: persons("only a person puts another bet in this one's place"),
    withdraw: persons("only a person withdraws a bet"),
    "bring-back": persons("only a person brings a withdrawn bet back"),
  },
  moves: [
    { from: "absent", on: "propose", to: "proposed", when: ["unresolved"] },
    { from: "proposed", on: "register", to: "registered", when: ["complete"] },
    { from: ["registered", "weakened", "refuted"], on: "support", to: "supported", when: ["resolved"] },
    { from: ["registered", "supported", "refuted"], on: "weaken", to: "weakened", when: ["resolved"] },
    { from: ["registered", "supported", "weakened"], on: "refute", to: "refuted", when: ["resolved"] },
    { from: ["supported", "weakened", "refuted"], on: "reopen", to: "registered" },
    { from: STANDING, on: "supersede", to: "superseded", when: ["replaced"] },
    { from: ["proposed", "registered"], on: "withdraw", to: "withdrawn" },
    { from: "withdrawn", on: "bring-back", to: "proposed", when: ["untested"] },
  ],
  guards: {
    unresolved: guard({}, ({ payload }) => ((payload as BetData | null)?.resolution ? "a bet is registered before it is resolved, or nothing says what the outcome was measured against" : null)),
    complete: guard({}, ({ state: { data } }) => {
      const gaps = [...registrationGaps(data), ...(data.registered_by && data.registered_at ? [] : ["it does not say who registers it and when"]),
        ...(data.supersedes === data.id ? ["it supersedes itself"] : []), ...(data.id && data.premises?.includes(data.id) ? ["it is a premise of itself"] : [])];
      return gaps.length ? `it is not ready to register: ${gaps.join("; ")}` : null;
    }),
    resolved,
    replaced: replaced<Phase, BetData>("bet", STANDING),
    untested: guard({ kinds: ["pre-registration"] }, ({ state, nodes }) => {
      const by = nodes("pre-registration").filter((n) => planCounts({ status: n.own.s }) && (n.own.data as Partial<PreRegistration>).tests?.includes(state.data.id ?? "")).map((n) => n.id);
      return by.length ? `${by.join(", ")} was registered against this claim, so it does not come back to be reworded: write a new bet` : null;
    }),
  },
  reduce: (data, event) => ({ ...data, ...event.payload }),
  produces: producerOf([
    { field: "premises", kind: "bet", edge: "naive:cites" },
    { field: "supersedes", kind: "bet", edge: "supersedes" },
    { field: "superseded_by", kind: "bet", edge: "supersedes", dependent: "other" },
  ]),
  fields: {
    absent: OWN, proposed: { ...OWN, frozen: paths(["resolution"]) },
    ...Object.fromEntries(STANDING.map((s) => [s, FIXED])),
    withdrawn: { ...OWN, frozen: paths([...CLAIM_FROZEN, "resolution"]) },
  },
  stored: {
    record: "bet",
    read: (record: unknown): { s: Phase; data: BetData } | null => {
      if (record === null || typeof record !== "object") return null;
      const { status = "proposed", ...data } = record as Partial<Bet>;
      return isStatus(status) ? { s: status, data } : null;
    },
    write: (state: NodeState<Phase, BetData>): Readonly<Record<string, unknown>> => ({ status: state.s }),
  },
};
