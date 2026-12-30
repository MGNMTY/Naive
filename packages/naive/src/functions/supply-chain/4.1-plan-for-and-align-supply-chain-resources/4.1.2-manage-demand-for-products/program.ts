// supply-chain 4.1.2 "Manage demand for products". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_2 } from "./element.ts";
import { developBaselineDemandForecastsRule } from "./4.1.2.1-develop-baseline-demand-forecasts/develop-baseline-demand-forecasts.ts";
import { collaborateDemandWithCustomersRule } from "./4.1.2.2-collaborate-demand-with-customers/collaborate-demand-with-customers.ts";
import { developDemandConsensusForecastRule } from "./4.1.2.3-develop-demand-consensus-forecast/develop-demand-consensus-forecast.ts";
import { monitorActivityAgainstDemandForecastAndReviseForecastRule } from "./4.1.2.5-monitor-activity-against-demand-forecast-and-revise-forecast/monitor-activity-against-demand-forecast-and-revise-forecast.ts";
import { evaluateAndReviseDemandForecastingApproachRule } from "./4.1.2.6-evaluate-and-revise-demand-forecasting-approach/evaluate-and-revise-demand-forecasting-approach.ts";
import { raises } from "../../raise.ts";
import { create, own, ownRaised } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";

export const program = process(e4_1_2, {
  title: "Manage demand for products",
  activities: {
    "4.1.2.1": activity({
      title: "Develop baseline demand forecasts",
      ...raises("4.1.2.1", "Draft a baseline forecast of each product", create(Forecast, "id", { ids: ["demand-of-"] }), [SalesOrder], developBaselineDemandForecastsRule),
    }),
    "4.1.2.2": activity({
      title: "Collaborate demand with customers",
      ...raises("4.1.2.2", "Ask for a forecast that takes in what each customer said", create(Request, "id", { ids: ["wants-forecast--interaction--"] }), [Interaction, Opportunity], collaborateDemandWithCustomersRule),
    }),
    "4.1.2.3": activity({
      title: "Develop demand consensus forecast",
      ...raises("4.1.2.3", "Ask a person what the business plans for", create(DecisionRecord, "id", { ids: ["agreed-demand-of-", "agreed-demand-revised-"] }), [own(Forecast, ["demand-of-", "demand-revised-"]), ownRaised(Request)], developDemandConsensusForecastRule),
    }),
    "4.1.2.4": activity({
      title: "Determine available to promise",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.2.5": activity({
      title: "Monitor activity against demand forecast and revise forecast",
      ...raises("4.1.2.5", "Draft a revision of each forecast outside the line", create(Forecast, "id", { ids: ["demand-revised-"] }), [Forecast, SalesOrder, Metric], monitorActivityAgainstDemandForecastAndReviseForecastRule),
    }),
    "4.1.2.6": activity({
      title: "Evaluate and revise demand forecasting approach",
      ...raises("4.1.2.6", "Ask a person whether to forecast a product another way", create(DecisionRecord, "id", { ids: ["forecast-method-"] }), [Forecast, SalesOrder, Metric], evaluateAndReviseDemandForecastingApproachRule),
    }),
    "4.1.2.7": activity({
      title: "Measure demand forecast accuracy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
});
