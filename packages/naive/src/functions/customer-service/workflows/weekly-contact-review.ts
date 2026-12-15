// customer-service/weekly-contact-review as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// weekly-contact-review.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// What moved from prose into code: the week's counts are arithmetic over the cases, the customer records and the
// policy's own first response targets. The week is the time since this workflow last finished a run, and the seven
// days before now when it has not finished one; seven days is the only number here, and the step's own sentence
// states it.
//
// The other steps keep their engines: closing a stale case, sending the handoff and proposing the removal each end
// in a record, and a body writes none.

import { code, generate, workflow } from "../../../engine/workflow-module.ts";
import { measureContacts } from "../../../engine/element-code/customer-service.ts";

export default workflow({
  id: "weekly-contact-review",
  function: "customer-service",
  title: "Review contact reasons and response times each week",
  goal: "The week's contact reasons, response times and repeat contacts are counted from the cases, and the top reason has a proposal open or decided.",
  measures: ["usage_or_adoption", "revenue"],
  trigger: { kind: "schedule", cadence: "weekly" },
  reads: ["support/policy", "support/cases", "customers", "product/bugs"],
  steps: [
    generate("close-stale", { do: "Close cases resolved more than seven days ago with no reply from the customer, and reopen any the customer wrote about again.", writes: ["support/cases/[id]"] }),
    code("measure", { do: "Count this week's cases per active customer by reason, the share answered within target, and repeat contacts within seven days.", skill: "support-triage" }, measureContacts),
    code("send-to-product", { do: "Send products the top contact reasons with counts and the cases behind them, as a handoff.", writes: ["operations/handoff/[id]"], raises: ["defer-or-route"] }),
    generate("propose-removal", { do: "For the top contact reason by volume, propose to the growth lead whether to remove it with a product or policy fix, answer it with published help, or keep handling it.", raises: ["set-priorities"] }),
  ],
  done_criteria: [
    { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" },
    { id: "top-reason-decided", kind: "review", check: "Does the top contact reason this week have a proposal open or decided, and does every count cite the cases it came from?", reviewer: "growth-lead" },
  ],
});
