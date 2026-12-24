import type { CodeStep } from "../../../../engine/program/code.ts";
import { moreThanOneCurrency } from "../../more-than-one-currency.ts";

/** The rule element 9.10.1 runs. */
export const recordTheRatesRule: CodeStep = { element: "9.10.1", from: "finance/9-10-1-monitor-international-rates", step: "record-the-rates", kind: "test", run: moreThanOneCurrency };
