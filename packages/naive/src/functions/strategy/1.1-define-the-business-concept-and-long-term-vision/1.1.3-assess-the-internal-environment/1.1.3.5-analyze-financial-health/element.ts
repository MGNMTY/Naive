import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_3, E1_1_3_6 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";

const TheFinances = { of: BUSINESS, words: "the finances of the business" };

// APQC PCF 8.0, element 10033, name: "Analyze financial health"
// APQC PCF 8.0, element 10033, definition: "Appraising the financial state of the organization so that management can create resource allocation strategies. Scrutinize the organization's financials--including balance sheets, statements of income, cash-flows, equity holdings, and liquidity-- with the objective of understanding the organization's financial health and capacities. (This analysis directly feeds into Conduct organizational restructuring opportunities [16792] and Define a business concept and long-term vision [17040].)"
// Ours, printed from the slots below, name: "Analyze the business environment in the finances of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the finances of the business, so that the business sees what in the finances of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the money summary record. Which way each condition moves is stated by the money summary record and the forecast record. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the financial statement record. What the business does about it is stated by the budget record. When it is read again is stated by the freshness profiles record. It reads the money summary record."
export const e1_1_3_5: Element = {
  id: "1.1.3.5", level: 4, parent: E1_1_3,
  pcf_id: 10033,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheFinances, {
    // The cash, what comes in and goes out each month, and the runway.
    conditions: { record: MoneySummary },
    // Whether cash grows or shrinks each month, and the cash expected in each period to come.
    direction: [{ record: MoneySummary }, { record: Forecast }],
    effect: { record: Swot, writer: E1_1_3_6 },
    evidence: { record: FinancialStatement },
    // What the business plans to earn and to spend.
    answer: { record: Budget },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: hole("no record type holds what this analysis finds: the view says it reads the money summary and names no record it writes"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: MoneySummary, place: "inside" }], VIEW_DRAFT),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("the business sees what in the finances of the business can help or hinder its objectives, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
