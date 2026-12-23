// Polity, as an application of the kernel: people who are equals, a contract among several of them, and the duty each
// one owes under it. SPCT names the parts: entry is consented per party, an operation is assigned to one party, exit
// is a party's own act, and authority is only what the contract gives. No founder decides for anybody.
import { edgeWord, edgeWordsOf, nodeId, producer, type AnyKind, type FieldPath, type GuardCtx, type Instant, type KindId, type NodeKind, type Product } from "../../../src/index.ts";

const asIs = <P,>() => (raw: unknown) => ({ ok: true, value: raw as P }) as const;
const day = 86_400_000;
const path = (p: string) => p as FieldPath;
const after = (at: string, days: number) => new Date(Date.parse(at) + days * day).toISOString() as Instant;
const own = <D,>(n: { readonly own: { readonly data: unknown } }) => n.own.data as D;

export const MEMBER = "member" as KindId, CONTRACT = "contract" as KindId, DUTY = "duty" as KindId;

// ---------------------------------------------------------------- a member

interface Member { readonly person?: string }
export const member: NodeKind<"absent" | "here" | "left", Member, { join: object; leave: object }> = {
  id: MEMBER, source: "events",
  states: { absent: { stage: "absent" }, here: { stage: "open" }, left: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: {
    join: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", sets: ["person"], why: "a person joins in their own name", parse: asIs() },
    leave: { class: "act", by: { who: "party", field: path("person") }, agent: "refuse", refuse_rule: "wrong-party", why: "only {person} takes {person} out", parse: asIs() },
  },
  moves: [{ from: "absent", on: "join", to: "here" }, { from: "here", on: "leave", to: "left" }],
  reduce: (data, e, _, { by }) => (e.kind === "join" ? { person: by.id } : data),
};

// ---------------------------------------------------------------- a contract

/** One operation one party owes, as the wording says it. */
export interface Owed { readonly duty: string; readonly by: string; readonly does: string; readonly due: string }
export interface Wording {
  readonly parties: readonly string[];
  readonly owes: readonly Owed[];
  /** How many days late a duty may still be done. After them any other party may end the contract. */
  readonly repair_days: number;
  readonly open_until: string;
}
interface Contract extends Partial<Wording> { readonly consents?: readonly string[] }
type C = GuardCtx<string, Contract>;
const duties = (c: C) => c.depends("polity:owes").map((d) => ({ s: d.own.s, stage: d.stage, ...own<Partial<Owed>>(d) }));

export const contract: NodeKind<"absent" | "offered" | "in_force" | "kept" | "ended" | "fell", Contract, { propose: Wording; consent: object; refuse: object; close: object; end: object; lapse: object }> = {
  id: CONTRACT, source: "events",
  states: {
    absent: { stage: "absent" },
    offered: { stage: "proposed", timers: [{ timer: "offer", fires: "lapse", due: (_, d) => d.open_until as Instant }] },
    in_force: { stage: "open" },
    kept: { stage: "done", absorbing: true }, ended: { stage: "gone", absorbing: true }, fell: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person proposes a contract", parse: asIs() },
    consent: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, sets: ["consents"], why: "each party consents in their own name", parse: asIs() },
    refuse: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, why: "a party turns the offer down", parse: asIs() },
    close: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, why: "a party closes a contract that was kept", parse: asIs() },
    end: { class: "act", by: { who: "party", field: path("parties[]") }, agent: "hold", refuse_rule: null, why: "a party ends it by the rule they agreed", parse: asIs() },
    lapse: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "an offer not taken up in time falls", parse: asIs() },
  },
  moves: [
    { from: "absent", on: "propose", to: "offered", when: ["among-members"] },
    { from: "offered", on: "consent", to: "in_force", when: ["once", "last"] },
    { from: "offered", on: "consent", to: "same", when: ["once"] },
    { from: "offered", on: "refuse", to: "fell" }, { from: "offered", on: "lapse", to: "fell" },
    { from: "in_force", on: "close", to: "kept", when: ["all-done"] },
    { from: "in_force", on: "end", to: "ended", when: ["broken-by-another"] },
  ],
  guards: {
    "among-members": (c) => {
      const w = c.payload as Wording, here = c.nodes("member").filter((m) => m.own.s === "here").map((m) => own<Member>(m).person);
      if (w.parties.length < 2 || !w.parties.includes(c.actor.id)) return "a contract is among two parties or more, and whoever proposes it is one";
      const stranger = [...w.parties, ...w.owes.map((o) => o.by)].find((p) => !here.includes(p) || !w.parties.includes(p));
      return stranger === undefined ? null : `${stranger} is not a member and a party`;
    },
    once: (c) => (c.state.data.consents?.includes(c.actor.id) ? `${c.actor.id} has consented already` : null),
    last: (c) => {
      const missing = c.state.data.parties!.filter((p) => p !== c.actor.id && !c.state.data.consents?.includes(p));
      return missing.length ? `${missing.join(" and ")} have not consented` : null;
    },
    "all-done": (c) => (duties(c).every((d) => d.stage === "done") ? null : "somebody has not done what they owe"),
    "broken-by-another": (c) => (duties(c).some((d) => d.s === "broken" && d.by !== c.actor.id) ? null : "no other party is past the days for repair"),
  },
  // Who consented is who the door proved signed, never a name the consent carries.
  reduce: (data, e, _, { by }) => (e.kind === "propose" ? { ...e.payload, consents: [] } : e.kind === "consent" ? { ...data, consents: [...data.consents!, by.id] } : data),
  produces: producer(["polity:owes", "polity:binds"], ({ s, data }) => (s === "absent" ? [] : [
    ...(data.owes ?? []).map((o) => ({ kind: "polity:owes" as const, on: nodeId(DUTY, o.duty), at: path("owes[].duty") })),
    ...(data.parties ?? []).map((p) => ({ kind: "polity:binds" as const, on: nodeId(MEMBER, p), at: path("parties[]") })),
  ])),
};

// ---------------------------------------------------------------- a duty

interface Duty extends Partial<Owed> { readonly contract?: string; readonly repair_days?: number }
/** `owed` holds two states, and one row on `owed` lets its party do it in either. Done late, it is `repaired`. */
export const duty: NodeKind<"absent" | "owed" | "running" | "late" | "done" | "repaired" | "broken", Duty, { begin: Duty; perform: object; miss: object; fail: object }> = {
  id: DUTY, source: "events",
  states: {
    absent: { stage: "absent" },
    owed: { stage: "open", type: "compound", initial: "running" },
    running: { stage: "open", parent: "owed", timers: [{ timer: "due", fires: "miss", due: (_, d) => d.due as Instant }] },
    late: { stage: "open", parent: "owed", timers: [{ timer: "repair", fires: "fail", due: (at, d) => after(at, d.repair_days ?? 0) }] },
    done: { stage: "done", absorbing: true }, repaired: { stage: "done", absorbing: true }, broken: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    begin: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a party starts the duties once the contract is in force", parse: asIs() },
    perform: { class: "act", by: { who: "party", field: path("by") }, agent: "hold", refuse_rule: null, why: "only {by}, who owes it, does it", parse: asIs() },
    miss: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "the date came and it was not done", parse: asIs() },
    fail: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "the days for repair are over", parse: asIs() },
  },
  moves: [
    { from: "absent", on: "begin", to: "owed", when: ["as-agreed"] },
    { from: "late", on: "perform", to: "repaired" }, { from: "owed", on: "perform", to: "done" },
    { from: "running", on: "miss", to: "late" }, { from: "late", on: "fail", to: "broken" },
  ],
  guards: {
    "as-agreed": (c) => {
      const said = c.payload as Duty, of = c.nodes("contract").find((n) => n.id === said.contract), w = of && own<Contract>(of);
      if (of?.own.s !== "in_force") return "its contract is not in force";
      if (!w!.parties!.includes(c.actor.id)) return `${c.actor.id} is no party to it`;
      return w!.owes!.some((o) => o.by === said.by && o.does === said.does && o.due === said.due) && w!.repair_days === said.repair_days ? null : "the contract does not say this";
    },
  },
  reduce: (data, e) => (e.kind === "begin" ? e.payload : data),
  raises: (e) => (e.kind === "miss" ? [{ kind: "overdue", about: "due", weight: "impaired" }] : e.kind === "fail" ? [{ kind: "overdue", about: "due", weight: "down" }] : []),
};

declare module "../../../src/index.ts" {
  interface WordTypes { readonly polity: { readonly cause: never; readonly edge: "polity:owes" | "polity:binds"; readonly system: never } }
}
/** Harm in a duty reaches the contract, and so does a party who left. */
export const POLITY: Product = {
  product: "polity",
  words: edgeWordsOf({
    "polity:owes": edgeWord("the dependent, a contract, has the other node as a duty under it", [
      { when: { standing: "down" }, cause: "upstream", weight: "down" }, { when: { standing: "impaired" }, cause: "upstream", weight: "impaired" },
    ]),
    "polity:binds": edgeWord("the dependent, a contract, has the other node as a party", [{ when: { stage: ["absent", "gone"] }, cause: "orphaned", weight: "impaired" }]),
  }),
  kinds: [member, contract, duty] as unknown as readonly AnyKind[],
};
