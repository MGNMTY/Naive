import type { CodeStep } from "../../../../../engine/program/code.ts";
import { owesARiskReport } from "../owes-a-risk-report.ts";

/** The rule element 11.1.1.5 runs. */
export const reportEnterpriseRiskRule: CodeStep = { element: "11.1.1.5", from: "risk-and-compliance/11-1-1-establish-the-enterprise-risk-framework-and", step: "report-enterprise-risk", kind: "test", run: owesARiskReport };
