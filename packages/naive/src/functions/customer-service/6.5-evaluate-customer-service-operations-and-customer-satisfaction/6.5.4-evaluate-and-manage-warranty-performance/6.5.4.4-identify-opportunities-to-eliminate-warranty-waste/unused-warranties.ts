// 6.5.4.4: the question whether to go on offering a warranty nobody claimed on lately. It is asked of each product people hold
// whose newest figure counts no claim opened in the last full month. Customers already covered stay covered.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { held, pathOf } from "../../../activity-tasks.ts";
import { CLAIMS } from "../6.5.4.2-monitor-and-report-on-warranty-management-metrics/warranty-figures.ts";
import { citesOne, newestReadings, question, readingsThatCount } from "../../monthly-measures.ts";

const WASTE = "warranty-waste-";
/** A retired product is no longer sold, so no new warranty is given on it. */
export const unusedWarranties = (f: Facts): readonly Rec[] => {
  const read = newestReadings(f, CLAIMS);
  return held(f, Product).filter((p) => p.status !== "retired").flatMap((p) => {
    const r = read.find((x) => x.entity === p.id);
    return r && r.value === 0 && (r.count ?? 0) > 0 ? [question(`${WASTE}${p.id}`, `Do we go on offering the warranty on ${p.name}?`, ["stop offering the warranty", "keep it"],
      `${r.id} counts no claim opened in the month that ended on ${r.as_of}, with ${r.count} sold until then`, [pathOf(MetricReading, r.id)])] : [];
  });
};
/** Whether the product behind such a question is gone, or its figure is gone or was corrected to one that asks nothing. */
export const groundsGone = (r: Rec, f: Facts): boolean => r.id.startsWith(WASTE)
  && (!held(f, Product).some((p) => `${WASTE}${p.id}` === r.id) || !citesOne(r, new Set(readingsThatCount(f, CLAIMS).map((x) => pathOf(MetricReading, x.id)))));
