import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { E4_1_2_2 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";

/** A forecast that takes in what a customer said is wanted for each thing one told us about an opportunity that is still open, in their own words. */
export const collaborateDemandWithCustomersRule = (f: Facts): readonly Rec[] => {
  const open = new Set(held(f, Opportunity).filter((o) => o.value.pipeline_stage !== "won" && o.value.pipeline_stage !== "lost").map((o) => o.id));
  return held(f, Interaction).flatMap(({ id, value: { direction, opportunity, outcome } }) =>
    direction === "inbound" && outcome && opportunity && open.has(opportunity)
      ? [request({ from: E4_1_2_2, wants: Forecast, subject: { type: Interaction, id: `${id}-customer` }, about: outcome, basis: [named(Interaction, id), named(Opportunity, opportunity)] })]
      : []);
};
