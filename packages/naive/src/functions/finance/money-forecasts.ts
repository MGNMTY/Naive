// The forecasts Finance works out money from. Supply Chain forecasts demand and production in units, and Service Delivery
// forecasts people, each in records of their own (EE-658), so a reader of money passes those by.
import type { Facts } from "../../engine/program/program.ts";
import { Forecast } from "../../records/types/forecast.record.ts";
import { kept, type Kept } from "./records-of-a-run.ts";

const COUNTED: readonly Forecast["kind"][] = ["demand", "production", "headcount"];
/** Every forecast of cash, sales or cost, whatever its status. */
export const moneyForecasts = (f: Facts): readonly Kept<Forecast>[] => kept(f, Forecast).filter((x) => !COUNTED.includes(x.value.kind));
