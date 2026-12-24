import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import type { Ownership, Venture } from "../../records/types/records.d.ts";
import { atLeast, phaseOf, readRecord, standing } from "./what-the-rules-read.ts";

/** The legal forms that are a company of their own, which the founder does not own as themselves. */
const COMPANY = new Set(["llc", "s-corp", "c-corp", "benefit-corp", "nonprofit"]);

/**
 * The test of "the business is in Scale or later, or anyone besides one founder owns or will own a share, or the
 * venture is an LLC or corporation or takes outside money".
 */
export const ownershipIsShared = Effect.fn("ownershipIsShared")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atLeast(phase, "scale")) return { holds: true, why: `${standing(phase)}, which is scale or later` };
  const holders = (yield* readRecord<Ownership>(ctx.dir, "governance/ownership.json"))?.holders ?? [];
  const form = (yield* readRecord<Venture>(ctx.dir, "venture.json"))?.form;
  const found = [
    holders.length > 1 ? `${holders.length} holders in the ownership record (${holders.map((h) => h.id).join(", ")})` : "",
    form?.legal_form && COMPANY.has(form.legal_form) ? `a legal form of ${form.legal_form}` : "",
    form?.funding && form.funding !== "bootstrapped" ? `funding of ${form.funding}` : "",
  ].filter(Boolean);
  if (found.length) return { holds: true, why: `${standing(phase)}, and the business records ${found.join(" and ")}` };
  return { holds: false, why: `${standing(phase)}, which is before scale, the ownership record holds ${holders.length} holder${holders.length === 1 ? "" : "s"}, and the venture is neither a company of its own nor funded from outside` };
});

/** The rule the intake runs. */
export const askOwnershipRule: CodeStep = { element: null, from: "finance/intake", step: "ask-ownership", kind: "test", run: ownershipIsShared };
