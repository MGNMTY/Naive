import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E4_1_2_2 } from "../../../handles.ts";
import { held, question } from "../../../raise.ts";

/** A person is asked what the business plans for, once for each demand forecast this process drafted, with what customers said beside it. */
export const developDemandConsensusForecastRule = (f: Facts): readonly Rec[] => {
  const words = held(f, Request).filter((r) => r.value.from === E4_1_2_2 && r.value.status !== "rejected" && r.value.status !== "withdrawn").map((r) => r.value.about);
  const said = words.length > 0 ? `Customers said: ${words.join("; ")}` : "No customer said anything about what they will need";
  return held(f, Forecast).filter((x) => x.value.status === "draft").map(({ id, value }) => question(
    `agreed-${id}`, `How many units does the business plan for? This is about the draft forecast ${id}`,
    [value.lines.map((l) => `${l.quantity} units of ${l.product} in ${l.period}`).join(", "), "Another figure the person gives"],
    [...value.assumptions ?? [], said].join(". "),
  ));
};
