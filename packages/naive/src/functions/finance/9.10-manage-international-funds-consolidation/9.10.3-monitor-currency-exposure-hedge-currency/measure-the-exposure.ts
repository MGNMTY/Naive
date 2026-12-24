import type { CodeStep } from "../../../../engine/program/code.ts";
import { moreThanOneCurrency } from "../../more-than-one-currency.ts";

/** The rule element 9.10.3 runs. */
export const measureTheExposureRule: CodeStep = { element: "9.10.3", from: "finance/9-10-3-monitor-currency-exposure-hedge-currency", step: "measure-the-exposure", kind: "test", run: moreThanOneCurrency };
