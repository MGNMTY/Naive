import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { moneyAccounts } from "./what-the-rules-read.ts";

/** The test of "a bank, card or payment account in the venture's name already exists". */
export const hasAnAccount = Effect.fn("hasAnAccount")(function* (ctx: StepContext) {
  const accounts = yield* moneyAccounts(ctx.dir);
  if (!accounts.length) return { holds: false, why: "the business records no money account, so there is no balance to ask after" };
  return { holds: true, why: `the business records ${accounts.length} money account${accounts.length === 1 ? "" : "s"}` };
});

/** The rule the intake runs. */
export const askAccountsRule: CodeStep = { element: null, from: "finance/intake", step: "ask-accounts", kind: "test", run: hasAnAccount };
