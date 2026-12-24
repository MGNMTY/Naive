import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { readRecord, recordsUnder } from "../../../../engine/workflow-facts.ts";
import type { MarketingMessage, Publications } from "../../../../records/types/records.d.ts";

/** The venture has public words to check: a marketing message record, or an entry in the publications record. */
export const hasPublicWords = Effect.fn("hasPublicWords")(function* (ctx: StepContext) {
  const messages = yield* recordsUnder<MarketingMessage>(ctx.dir, "marketing/message");
  if (messages.length) return { holds: true, why: `the venture holds ${messages.length} marketing message record${messages.length === 1 ? "" : "s"}, each one words a page shows` };
  const entries = (yield* readRecord<Publications>(ctx.dir, "governance/publications.json"))?.entries ?? [];
  if (entries.length) return { holds: true, why: `the venture has published ${entries.length} artifact${entries.length === 1 ? "" : "s"}: ${entries.map((e) => `${e.artifact} to ${e.channel}`).join(", ")}` };
  return { holds: false, why: "the venture holds no marketing message record and has published nothing, so there is no public claim to check" };
});

/** The rule element 12.4.3 runs. */
export const checkThePublicClaimsRule: CodeStep = { element: "12.4.3", from: "external-relationships/12-4-3-develop-and-perform-preventive-law-programs", step: "check-the-public-claims", kind: "test", run: hasPublicWords };
