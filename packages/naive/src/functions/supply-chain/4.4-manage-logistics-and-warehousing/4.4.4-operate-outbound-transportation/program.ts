// supply-chain 4.4.4 "Operate outbound transportation". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_4 } from "./element.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { manageTransportationFleetRule } from "./4.4.4.3-manage-transportation-fleet/manage-transportation-fleet.ts";
import { processAndAuditCarrierInvoicesAndDocumentsRule } from "./4.4.4.4-process-and-audit-carrier-invoices-and-documents/process-and-audit-carrier-invoices-and-documents.ts";
import { raises } from "../../raise.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e4_4_4, {
  title: "Operate outbound transportation",
  activities: {
    "4.4.4.1": activity({
      title: "Plan, transport, and deliver outbound product",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.4.2": activity({
      title: "Track carrier delivery performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.4.4.3": activity({
      title: "Manage transportation fleet",
      ...raises("4.4.4.3", "Ask for a vehicle for each run with nothing to drive it", create(Request, "id", { ids: ["wants-fixed-asset--procurement-plan--"] }), [ProcurementPlan, FixedAsset], manageTransportationFleetRule),
    }),
    "4.4.4.4": activity({
      title: "Process and audit carrier invoices and documents",
      ...raises("4.4.4.4", "Ask about each received invoice that bills the same thing again", create(Request, "id", { ids: ["wants-invoice--invoice--"] }), [Invoice], processAndAuditCarrierInvoicesAndDocumentsRule),
    }),
  },
  triggers: [{ kind: "request" }],
});
