// finance 9.1.3 "Perform cost accounting and control". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_1_3 } from "./element.ts";
import { unitProfit } from "./9.1.3.2-perform-profit-center-accounting/unit-profit.ts";
import { costOfSales } from "./9.1.3.3-perform-cost-of-sales-analysis/cost-of-sales.ts";
import { productCost } from "./9.1.3.4-perform-product-costing/product-cost.ts";
import { unitCostDifference } from "./9.1.3.5-perform-variance-analysis/unit-cost-difference.ts";
import { profitabilityReport } from "./9.1.3.6-report-on-profitability/profitability-report.ts";
import { whenTheBooksMove } from "../books.ts";
import { activity, changed, process, reaches, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";

export const program = process(e9_1_3, {
  title: "Perform cost accounting and control",
  activities: {
    "9.1.3.1": activity({
      title: "Perform inventory accounting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.1.3.2": activity({
      title: "Perform profit center accounting",
      ...unitProfit,
      tasks: {},
    }),
    "9.1.3.3": activity({
      title: "Perform cost of sales analysis",
      ...costOfSales,
      tasks: {},
    }),
    "9.1.3.4": activity({
      title: "Perform product costing",
      ...productCost,
      tasks: {},
    }),
    "9.1.3.5": activity({
      title: "Perform variance analysis",
      ...unitCostDifference,
      tasks: {},
    }),
    "9.1.3.6": activity({
      title: "Report on profitability",
      ...profitabilityReport,
      tasks: {},
    }),
  },
  // A month's report is worked out once the month is over, and again when what it was read from is put right.
  triggers: [
    { kind: "schedule", every: "monthly" }, ...whenTheBooksMove, reaches(Invoice, "issued", {}), reaches(Invoice, "void", {}), changed(Invoice, ["lines"]),
    reaches(BillOfMaterials, "approved", {}), changed(BillOfMaterials, ["lines", "makes", "unit_cost", "assembly_minutes"]), changed(PurchaseOrder, ["lines"]), reaches(ProductionOrder, "completed", {}), changed(ProductionOrder, ["produced"]),
    reaches(PayRun, "completed", {}), reaches(PriceList, "approved", {}), changed(PriceList, ["lines"]), reaches(MetricReading, "created", {}), changed(MetricReading, ["value"]),
    reaches(FinancialStatement, "approved", {}), reaches(Policy, "approved", { topic: ["budget"] }), changed(Policy, ["limits"]), { kind: "request" },
  ],
  requires: { meetings: [E9_1_1] },
});
