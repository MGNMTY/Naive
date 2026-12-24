import type { CodeStep } from "../../../../../engine/program/code.ts";
import { moreThanOneCurrency } from "../../../more-than-one-currency.ts";

/** The rule element 9.7.5.3 runs. */
export const foreignExchangeRiskRule: CodeStep = { element: "9.7.5.3", from: "finance/9-7-5-monitor-and-execute-risk-and-hedging-transactions", step: "foreign-exchange-risk", kind: "test", run: moreThanOneCurrency };
