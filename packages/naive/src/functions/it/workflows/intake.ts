// it/intake as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// intake.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// All three steps to consider carry a test: each turns on how far the business stands and whether it holds a
// connection, and both are records. Every other step goes to its engine as it did before.

import { Effect } from "effect";
import { code, consider, generate, judge, passes, person, workflow } from "../../../engine/workflow-module.ts";
import { checkConnections } from "../../../checks/check-connections.ts";
import type { StepContext } from "../../../engine/workflow-module.ts";
import { atPhaseOrLater, connectionsOf } from "../workflow-rules.ts";

/**
 * Whether the business is in Validation or later, or already uses an outside system that holds records or acts for
 * it, which is a connection record. A phase that cannot be read is unknown, so the step holds.
 */
export const validationOrAnyConnection = Effect.fn("validationOrAnyConnection")(function* (ctx: StepContext) {
  const validation = yield* atPhaseOrLater(ctx.dir, "validation");
  if (validation === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (validation) return { holds: true, why: "The business is in Validation or later." };
  const connections = yield* connectionsOf(ctx.dir);
  return connections.length
    ? { holds: true, why: `The business already records ${connections.length} connection${connections.length === 1 ? "" : "s"}: ${connections.map((c) => c.id).toSorted().join(", ")}.` }
    : { holds: false, why: "The business is before Validation and records no connection, so it uses no outside system Naive knows of." };
});

export default workflow({
  id: "intake",
  function: "it",
  title: "Learn the venture's systems and access",
  goal: "Every outside system the venture connects is a connection record with its scopes and holders, and every account without MFA, every shared credential and every connection with no exit plan is named.",
  measures: ["compliance_met"],
  trigger: { kind: "intake" },
  reads: ["venture", "it/connections", "finance/spend", "knowledge/knowledge-sources", "people/team-plan", "governance/delegation"],
  steps: [
    generate("read-what-exists", { do: "Read the connections, spend register, source map and team plan, and list what is missing, most needed first." }),
    consider(person("ask-systems", { do: "Ask the founder which outside systems the venture uses (email, domain, code host, hosting, payments, storage, any tool an agent acts in), and write one connection each with its capability cluster, what it is authoritative for and its access scopes.", ask: true, writes: ["it/connections/[id]"] }), { why: "Each outside system that holds records or acts for the venture needs a connection record.", when: "The business is in Validation or later, or the venture already uses an outside system that holds records or acts for it." }, validationOrAnyConnection),
    consider(person("ask-access", { do: "Ask which person and which agent role holds credentials for each system, whether any credential is shared, and whether MFA is on for every account that can move money, change DNS, push code or read customer data.", skill: "access-review", ask: true, writes: ["it/connections/[id]"] }), { why: "Shared credentials and accounts without MFA are the commonest way in.", when: "The business is in Validation or later, or a connection record exists." }, validationOrAnyConnection),
    consider(person("tighten", { do: "Remove scopes no role needs and propose MFA where it is off; any widening of access, paid plan or new terms goes to the founder.", skill: "access-review", writes: ["it/connections/[id]"], raises: ["security-tightening", "security-loosening", "spend-money", "legal-or-terms"] }), { why: "Scopes no role needs widen what a leak could reach.", when: "The business is in Validation or later, or a connection record exists." }, validationOrAnyConnection),
    generate("summarize", { do: "Tell the founder in one message which systems the venture connects, which accounts lack MFA, which credentials are shared or wider than their role needs, and which connections have no exit plan, raising the order of fixes to the product lead.", writes: ["decisions/*"], raises: ["set-priorities"] }),
    code("connections-valid", { do: "Check every connection of the business against the capability cluster catalog: each action that sends, pays or signs names its approval class, and no connection claims a field another source owns." }, passes("check-connections", checkConnections)),
    judge("access-named", { do: "Hold what this run wrote to product-lead's review: does every connection name who and which agent role holds access, with what scope, and is every account that can move money, change DNS, push code or read customer data on MFA or open as a decision? Unless the answer is yes, file an open decision for the founder that carries product-lead's recommendation.", judge: { questions: [{ id: "access-named", type: "Noul", criteria: "Does every connection name who and which agent role holds access, with what scope, and is every account that can move money, change DNS, push code or read customer data on MFA or open as a decision?" }], detector: "step-criteria" }, writes: ["decisions/*"] }),
  ],
});
