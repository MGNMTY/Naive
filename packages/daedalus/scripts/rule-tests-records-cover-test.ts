// Every rule of the record kinds that had no test has one: a test its contract lists as a fixture names it.
// The rules are read as the state of the requirements reads them (requirement-state.ts), never by searching text here.
// It says that a rule has a test, and not that the test is a good one or that it passes: that is the test's own run.
//
//   node packages/daedalus/scripts/rule-tests-records-cover-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { runPromise } from "../../effect-base/src/run.ts";
import { readClaimed } from "./requirement-state.ts";

/** Each rule by its model name, with the kinds whose contracts state it, as `<view>/<kind>`. */
const RULES: Readonly<Record<string, readonly string[]>> = {
  AgentNeverMoves: [
    "C1/board-meeting", "C2.1/corporate-transaction", "C2.1/research-synthesis", "C2.10/access-grant", "C2.10/hazardous-substance",
    "C2.10/maintenance-plan", "C2.10/permit", "C2.10/property-option", "C2.10/waste-manifest", "C2.10/work-order", "C2.11/audit-finding",
    "C2.11/audit", "C2.11/authority-notice", "C2.11/continuity-plan", "C2.11/control", "C2.11/corrective-action", "C2.11/exercise", "C2.11/filing",
    "C2.11/legal-hold", "C2.11/legal-matter", "C2.11/policy-exception", "C2.11/policy", "C2.12/advocacy-position", "C2.12/contract", "C2.12/partner",
    "C2.12/press-release", "C2.13/element-retirement", "C2.13/knowledge-article", "C2.13/project-stakeholder-register", "C2.13/project",
    "C2.2/ip-asset", "C2.3/campaign", "C2.3/channel", "C2.3/customer-journey", "C2.3/loyalty-program", "C2.3/market-study", "C2.3/marketing-plan",
    "C2.3/price-list", "C2.3/quote", "C2.3/sales-order", "C2.3/segment", "C2.4/bill-of-materials", "C2.4/inventory-item", "C2.4/lot",
    "C2.4/procurement-plan", "C2.4/production-order", "C2.4/requisition", "C2.4/shipment", "C2.5/service-level", "C2.6/recall",
    "C2.6/return-authorisation", "C2.6/survey", "C2.7/org-unit", "C2.7/shift-schedule", "C2.7/skill", "C2.7/timesheet", "C2.7/training-plan",
    "C2.8/architecture-principle", "C2.8/change-request", "C2.8/configuration-item", "C2.8/incident", "C2.8/instruction-file", "C2.8/service-request",
    "C2.8/service", "C2.8/software-release", "C2.8/venture-data-model", "C2.9/customs-declaration", "C2.9/expense-claim", "C2.9/financial-instrument",
    "C2.9/financial-statement", "C2.9/forecast", "C2.9/fraud-case", "C2.9/invoice", "C2.9/journal-entry", "C2.9/ledger-account", "C2.9/pay-run",
    "C2.9/payment", "C2.9/tax-registration",
  ],
  PersonOnly: [
    "C1/board-meeting", "C2.1/corporate-transaction", "C2.1/research-synthesis", "C2.10/access-grant", "C2.10/hazardous-substance",
    "C2.10/maintenance-plan", "C2.10/permit", "C2.10/property-option", "C2.10/waste-manifest", "C2.10/work-order", "C2.11/audit-finding",
    "C2.11/audit", "C2.11/authority-notice", "C2.11/continuity-plan", "C2.11/control", "C2.11/corrective-action", "C2.11/exercise", "C2.11/filing",
    "C2.11/legal-hold", "C2.11/legal-matter", "C2.11/policy-exception", "C2.11/policy", "C2.12/advocacy-position", "C2.12/contract", "C2.12/partner",
    "C2.12/press-release", "C2.13/element-retirement", "C2.13/knowledge-article", "C2.13/project-stakeholder-register", "C2.13/project",
    "C2.2/ip-asset", "C2.3/campaign", "C2.3/channel", "C2.3/customer-journey", "C2.3/loyalty-program", "C2.3/market-study", "C2.3/marketing-plan",
    "C2.3/price-list", "C2.3/quote", "C2.3/sales-order", "C2.3/segment", "C2.4/bill-of-materials", "C2.4/inventory-item", "C2.4/lot",
    "C2.4/procurement-plan", "C2.4/production-order", "C2.4/requisition", "C2.4/shipment", "C2.5/service-level", "C2.6/recall",
    "C2.6/return-authorisation", "C2.6/survey", "C2.7/org-unit", "C2.7/shift-schedule", "C2.7/skill", "C2.7/timesheet", "C2.7/training-plan",
    "C2.8/architecture-principle", "C2.8/change-request", "C2.8/configuration-item", "C2.8/incident", "C2.8/instruction-file", "C2.8/service-request",
    "C2.8/service", "C2.8/software-release", "C2.8/venture-data-model", "C2.9/customs-declaration", "C2.9/expense-claim", "C2.9/financial-instrument",
    "C2.9/financial-statement", "C2.9/forecast", "C2.9/fraud-case", "C2.9/invoice", "C2.9/journal-entry", "C2.9/ledger-account", "C2.9/pay-run",
    "C2.9/payment", "C2.9/tax-registration",
  ],
  SystemOnly: [
    "C1/board-meeting", "C2.1/corporate-transaction", "C2.1/goal", "C2.1/research-synthesis", "C2.10/access-grant", "C2.10/hazardous-substance",
    "C2.10/maintenance-plan", "C2.10/permit", "C2.10/property-option", "C2.10/waste-manifest", "C2.10/work-order", "C2.11/exercise", "C2.11/filing",
    "C2.11/legal-matter", "C2.12/advocacy-position", "C2.12/contract", "C2.12/partner", "C2.12/press-release", "C2.13/element-retirement",
    "C2.13/knowledge-article", "C2.13/project-stakeholder-register", "C2.13/project", "C2.2/bug", "C2.2/ip-asset", "C2.3/campaign", "C2.3/channel",
    "C2.3/customer-journey", "C2.3/loyalty-program", "C2.3/market-study", "C2.3/marketing-plan", "C2.3/price-list", "C2.3/quote", "C2.3/sales-order",
    "C2.3/segment", "C2.4/bill-of-materials", "C2.4/inventory-item", "C2.4/lot", "C2.4/procurement-plan", "C2.4/production-order", "C2.4/requisition",
    "C2.4/shipment", "C2.5/service-level", "C2.6/recall", "C2.6/return-authorisation", "C2.6/support-case", "C2.6/survey", "C2.7/org-unit",
    "C2.7/shift-schedule", "C2.7/skill", "C2.7/timesheet", "C2.7/training-plan", "C2.8/architecture-principle", "C2.8/change-request",
    "C2.8/configuration-item", "C2.8/incident", "C2.8/instruction-file", "C2.8/service-request", "C2.8/service", "C2.8/software-release",
    "C2.8/venture-data-model", "C2.9/customs-declaration", "C2.9/invoice", "C2.9/journal-entry", "C2.9/pay-run",
  ],
};

test("each of these rules has a test its contract lists", async () => {
  const claimed = new Map((await runPromise(readClaimed(new URL("../../../", import.meta.url).pathname))).map((c) => [c.id, c]));
  const without = Object.entries(RULES).flatMap(([rule, kinds]) => kinds.map((kind) => `${kind}/${rule}`)).flatMap((id) => {
    const rule = claimed.get(id);
    return rule === undefined ? [`${id}: no contract states it`] : "run" in rule.proof ? [] : [`${id}: no test`];
  });
  assert.deepEqual(without, []);
});
