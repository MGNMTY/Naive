// external-relationships/monthly-investor-update as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// monthly-investor-update.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. What has moved from prose into code since: who holds
// the venture is a rule, read from the cap table and the investor records, so `check-holders` is a body that stops
// the run when nobody but the founders holds. The steps after it write records, so they keep their engine.

import { code, generate, person, workflow } from "../../../engine/workflow-module.ts";
import { checkHolders } from "../../../engine/element-code/external-relationships.ts";

export default workflow({
  id: "monthly-investor-update",
  function: "external-relationships",
  title: "Draft the monthly investor update",
  goal: "The update is drafted with the same metrics as last month, each citing its source, bad news first and at most three asks, and it is recorded sent only after the founder sends it.",
  measures: ["compliance_met", "learning"],
  trigger: { kind: "schedule", cadence: "monthly" },
  reads: ["investor-relations/updates", "purpose/money/summary", "foundation/goals", "decisions/*", "investors", "governance/ownership"],
  steps: [
    code("check-holders", { do: "Stop here unless someone holds equity or a SAFE in the venture besides its founders, by the ownership record or the investor records." }, checkHolders),
    generate("gather", { do: "Read last month's update and gather the same metrics, defined the same way, from their source records." }),
    generate("draft", { do: "Draft the update with a headline, metrics, highlights, lowlights first when there is bad news, at most three asks and runway.", skill: "stakeholder-update", writes: ["investor-relations/updates/[id]"] }),
    person("ask-to-send", { do: "Raise a decision for the founder to approve and send it; record sent only after the founder sends it.", writes: ["decisions/*"], raises: ["public-commitment"] }),
  ],
  done_criteria: [
    { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" },
    { id: "same-metrics-cited", kind: "review", check: "Does the update report the same metrics as last month, each citing its source, with no more than three specific asks?", reviewer: "strategy-lead" },
  ],
});
