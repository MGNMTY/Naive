import type { CodeStep } from "../../../../../engine/program/code.ts";
import { moreThanOneCurrency } from "../../../more-than-one-currency.ts";

/** The rule element 9.7.4.6 runs. */
export const foreignCurrencyRule: CodeStep = { element: "9.7.4.6", from: "finance/9-7-4-manage-debt-and-investment", step: "foreign-currency", kind: "test", run: moreThanOneCurrency };
