import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { customers } from "./what-the-rules-read.ts";

/** A customer record exists with a name on it. */
export const aCustomerExists = Effect.fn("aCustomerExists")(function* (ctx: StepContext) {
  const all = yield* customers(ctx.dir);
  const named = all.filter((c) => (c.name ?? "").trim().length > 0);
  if (!named.length) return { holds: false, why: all.length ? `${all.length} customer record${all.length === 1 ? "" : "s"} exist and none carries a name` : "the business holds no customer record" };
  return { holds: true, why: `${named.length} named customer${named.length === 1 ? "" : "s"}: ${named.map((c) => c.name).join(", ")}` };
});

/** The rule the intake runs. */
export const askCustomersRule: CodeStep = { element: null, from: "marketing-and-sales/intake", step: "ask-customers", kind: "test", run: aCustomerExists };
