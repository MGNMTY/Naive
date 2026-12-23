import * as Schema from "effect/Schema";
import * as Workflow from "effect/workflow/Workflow";
import { guard, none, type KernelKind } from "./kind-aspects.ts";
import type { KindId } from "../../../../kernel/src/machine/machine.ts";
import type {} from "./naive-words.ts";
export const Transfer = Workflow.make("BankTransfer", {payload: { amount: Schema.Number }, idempotencyKey: (p) => String(p.amount) });
export const ReadBack = Workflow.make("BankReadBack", {payload: { amount: Schema.Number }, idempotencyKey: (p) => String(p.amount) });
export type M = { pay: { amount: number } };
export const ok: KernelKind<"open" | "paid", null, M> = {
  id: "invoice" as KindId, source: "events",
  states: { open: { stage: "active" as never }, paid: { stage: "done" as never, absorbing: true } },
  initial: { s: "open", data: null },
  events: { pay: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person pays", parse: (r) => ({ ok: true, value: r as { amount: number } }) } },
  moves: [{ from: "open", on: "pay", to: "paid", when: ["funded"] }],
  guards: { funded: guard(["naive:feeds"], ({ depends }) => (depends("naive:feeds").length ? null : "no funds")) },
  effects: [{ on: "pay", program: Transfer, reconcile: ReadBack, bound: { seconds: 60 }, undo: "irreversible", approval: "person" }],
  visibility: none("public-to-box"),
};
