// 6.5.3.5: what is asked of a product whose newest satisfaction figure is past its line, with what its customers said in
// the time the figure covers. The words are sent without the customer's id.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { held, request } from "../../../activity-tasks.ts";
import { PRODUCT_SATISFACTION } from "../6.5.3.4-analyze-product-and-service-satisfaction-data-and-identify-improvement-opportunities/product-satisfaction.ts";
import { linePassed, newestReadings, raisedFromOne, readingsThatCount, within } from "../../monthly-measures.ts";

const ME = "6.5.3.5";
/** What customers wrote about a product in a time, by answer. An answer with no words is left out. */
const wordsOn = (f: Facts, product: string, time: Parameters<typeof within>[1]) => held(f, SurveyResponse).filter((x) => x.product === product && within(x.answered_at, time))
  .map((x) => ({ id: x.id, texts: x.answers.flatMap((a) => a.text?.trim() || []) })).filter((x) => x.texts.length > 0);

/** One request for each product. A figure that names no product asks nothing of any. */
export const productFeedback = (f: Facts): readonly Rec[] => newestReadings(f, PRODUCT_SATISFACTION).flatMap((r) => {
  const line = linePassed(f, PRODUCT_SATISFACTION, r.value);
  if (line === undefined || r.entity === undefined) return [];
  const said = wordsOn(f, r.entity, { start: r.period_start ?? `${r.as_of.slice(0, 7)}-01`, end: r.as_of });
  return [request(f, ME, ProductCapability, { type: MetricReading, id: r.id }, said.map((x) => `survey-response/${x.id}`),
    `${PRODUCT_SATISFACTION} of ${r.entity} was ${r.value} against ${line} up to ${r.as_of}. ${said.length ? `Customers said: ${said.flatMap((x) => x.texts).map((t) => `"${t}"`).join(", ")}.` : "No customer said why in words."}`)];
});
/** Whether the figure behind a request is gone, or was corrected, so that a newer reading speaks for its month. */
export const figureGone = (r: Rec, f: Facts): boolean => r.value["from"] === ME && !raisedFromOne(r, new Set(readingsThatCount(f, PRODUCT_SATISFACTION).map((x) => `metric-reading/${x.id}`)));
