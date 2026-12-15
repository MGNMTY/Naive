// service-delivery/intake as a TypeScript module (packages/naive/src/engine/workflow-module.ts).
// intake.json beside it is generated from this module by scripts/workflow-json.ts and must not be edited by hand.
//
// scripts/workflow-module.ts wrote this module from that JSON. Its three steps to consider now carry the test that
// says whether their `when` holds, each a rule over the business's own records, so nothing judges those `when`s by
// reading prose. No step carries a code body: every step of this workflow is a person's or an agent's.
//
// Each `when` here is "the business is in Beachhead or later, or <something the records show>", and both halves are
// decidable, which is why these tests are written at all. A business with no venture record counts as not having
// reached a phase, so the test falls back to the records and never passes on a phase it could not read.

import { consider, generate, person, workflow } from "../../../engine/workflow-module.ts";
import { deliverableDueSoon, engagementRunningOrSigned, sellsAService } from "../../../engine/element-code/service-delivery.ts";

export default workflow({
  id: "intake",
  function: "service-delivery",
  title: "Learn the venture's services and engagements",
  goal: "Every service the venture sells is an offer, every running engagement has its deliverables with an acceptance test each, and every unsigned statement of work is named.",
  measures: ["revenue", "flow_and_lead_time"],
  trigger: { kind: "intake" },
  reads: ["venture", "foundation/telos", "product", "customers", "validation/pricing", "service-delivery/offers", "service-delivery/engagements", "operations/handoff"],
  steps: [
    generate("read-what-exists", { do: "Read the service offers, engagements, customers and handoffs, and list what is missing, most needed first." }),
    consider(person("ask-offers", { do: "Ask the founder which services the venture sells, with the outcome, what each includes and excludes and how it is priced, and draft one offer per service; any new or retired offer goes to the founder.", ask: true, writes: ["service-delivery/offers/[id]"], raises: ["strategy-or-constitution"] }), { why: "Each service the venture sells needs its scope and price written down.", when: "The business is in Beachhead or later, or the venture already sells a service." }, sellsAService),
    consider(person("ask-engagements", { do: "Ask which client engagements are running or signed, and write one engagement each with its deliverables, due dates and the acceptance test for each deliverable.", skill: "engagement-delivery", ask: true, writes: ["service-delivery/engagements/[id]"] }), { why: "Running engagements carry deliverables and dates the venture must meet.", when: "The business is in Beachhead or later, or a client engagement is running or signed." }, engagementRunningOrSigned),
    consider(generate("open-handoffs", { do: "Open a handoff for each deliverable due in the next two weeks, with the acceptance test as its done criteria, and list it on the engagement.", writes: ["operations/handoff/[id]", "service-delivery/engagements/[id]"] }), { why: "Deliverables due soon need someone working on them.", when: "The business is in Beachhead or later (handoffs from Validation), or an engagement has a deliverable due in the next two weeks." }, deliverableDueSoon),
    person("summarize", { do: "Tell the founder in one message which engagements run, what is due in the next two weeks, every deliverable without an acceptance test and any unsigned statement of work, raising the order of work to the product lead.", writes: ["decisions/*"], raises: ["set-priorities", "legal-or-terms"] }),
  ],
  done_criteria: [
    { id: "records-valid", kind: "conformance", check: "node packages/naive/src/platform/check-records.ts \"$NAIVE_VENTURE\"" },
    { id: "every-deliverable-testable", kind: "review", check: "Does every deliverable of every active engagement have an acceptance test the client can apply?", reviewer: "product-lead" },
  ],
});
