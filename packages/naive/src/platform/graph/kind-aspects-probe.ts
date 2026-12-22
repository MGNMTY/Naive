import * as Schema from "effect/Schema";
import * as Workflow from "effect/workflow/Workflow";
import { guard, none, type KernelKind } from "./kind-aspects.ts";
import type { KindId } from "./machine.ts";
const Transfer = Workflow.make("BankTransfer", {payload: { amount: Schema.Number }, idempotencyKey: (p) => String(p.amount) });
const ReadBack = Workflow.make("BankReadBack", {payload: { amount: Schema.Number }, idempotencyKey: (p) => String(p.amount) });
type M = { pay: { amount: number } };
const ok: KernelKind<"open" | "paid", null, M> = {
  id: "invoice" as KindId, source: "events",
  states: { open: { stage: "active" as never }, paid: { stage: "done" as never, absorbing: true } },
  initial: { s: "open", data: null },
  events: { pay: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person pays", parse: (r) => ({ ok: true, value: r as { amount: number } }) } },
  moves: [{ from: "open", on: "pay", to: "paid", when: ["funded"] }],
  guards: { funded: guard(["feeds"], ({ depends }) => (depends("feeds").length ? null : "no funds")) },
  effects: [{ on: "pay", program: Transfer, reconcile: ReadBack, bound: { seconds: 60 }, undo: "irreversible", approval: "person" }],
  visibility: none("public-to-box"),
};
// each line below must fail tsc
const badRead: KernelKind<"open" | "paid", null, M> = { ...ok, guards: { g: guard(["feeds"], ({ depends }) => (depends("cites").length ? null : "x")) } };
const badIrrev: KernelKind<"open" | "paid", null, M> = { ...ok, effects: [{ on: "pay", program: Transfer, reconcile: ReadBack, bound: { seconds: 1 }, undo: "irreversible", approval: "none" }] };
const badNone: KernelKind<"open" | "paid", null, M> = { ...ok, effects: none("public-to-box") };
const { effects: _e, ...noEffects } = ok; const missing: KernelKind<"open" | "paid", null, M> = noEffects;
const literal: KernelKind<"open" | "paid", null, M> = { ...ok, guards: { g: { reads: ["feeds"], test: () => null } } };
export { literal, ok, badRead, badIrrev, badNone, missing };
