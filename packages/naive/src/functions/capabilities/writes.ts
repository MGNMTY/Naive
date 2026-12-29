// What each activity of this function that wrote no record before EE-679 writes: one module per process, beside its
// program, in the shape of ./specified.ts. The elements and programs are written to it, and ./writes-acceptance-test.ts holds them to it.

import type { Specifications, Unspecified } from "./specified.ts";
import * as p13_1_1 from "./13.1-manage-business-processes/13.1.1-establish-and-maintain-process-management-governance/writes.ts";
import * as p13_1_4 from "./13.1-manage-business-processes/13.1.4-manage-process-performance/writes.ts";
import * as p13_1_5 from "./13.1-manage-business-processes/13.1.5-improve-processes/writes.ts";
import * as p13_2_1 from "./13.2-manage-portfolio-program-and-project/13.2.1-manage-portfolio/writes.ts";
import * as p13_2_2 from "./13.2-manage-portfolio-program-and-project/13.2.2-manage-programs/writes.ts";
import * as p13_2_3 from "./13.2-manage-portfolio-program-and-project/13.2.3-manage-projects/writes.ts";
import * as p13_3_1 from "./13.3-manage-enterprise-quality/13.3.1-establish-quality-requirements/writes.ts";
import * as p13_3_2 from "./13.3-manage-enterprise-quality/13.3.2-evaluate-performance-to-requirements/writes.ts";
import * as p13_3_4 from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/writes.ts";
import * as p13_4_1 from "./13.4-manage-change/13.4.1-plan-for-change/writes.ts";
import * as p13_4_2 from "./13.4-manage-change/13.4.2-design-the-change/writes.ts";
import * as p13_4_3 from "./13.4-manage-change/13.4.3-implement-change/writes.ts";
import * as p13_4_4 from "./13.4-manage-change/13.4.4-sustain-improvement/writes.ts";
import * as p13_5_1 from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/writes.ts";
import * as p13_5_2 from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.2-assess-km-capabilities/writes.ts";
import * as p13_5_3 from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.3-design-and-implement-km-capabilities/writes.ts";
import * as p13_5_4 from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.4-evolve-and-sustain-km-capabilities/writes.ts";
import * as p13_6_1 from "./13.6-manage-content/13.6.1-define-content-management-strategy/writes.ts";
import * as p13_6_2 from "./13.6-manage-content/13.6.2-develop-and-manage-taxonomies/writes.ts";
import * as p13_6_3 from "./13.6-manage-content/13.6.3-define-content-systems-of-record-and-storage-requirements/writes.ts";
import * as p13_6_4 from "./13.6-manage-content/13.6.4-manage-content-infrastructure/writes.ts";
import * as p13_7_2 from "./13.7-measure-and-benchmark/13.7.2-benchmark-performance/writes.ts";
import * as p13_7_3 from "./13.7-measure-and-benchmark/13.7.3-evaluate-performance/writes.ts";
import * as p13_8_1 from "./13.8-develop-manage-and-deliver-analytics/13.8.1-identify-needs-from-stakeholders/writes.ts";
import * as p13_8_2 from "./13.8-develop-manage-and-deliver-analytics/13.8.2-scope-analytics-project/writes.ts";
import * as p13_8_3 from "./13.8-develop-manage-and-deliver-analytics/13.8.3-develop-and-manage-hypotheses/writes.ts";
import * as p13_8_4 from "./13.8-develop-manage-and-deliver-analytics/13.8.4-collect-data/writes.ts";
import * as p13_8_5 from "./13.8-develop-manage-and-deliver-analytics/13.8.5-prepare-data/writes.ts";
import * as p13_8_6 from "./13.8-develop-manage-and-deliver-analytics/13.8.6-analyze-data/writes.ts";
import * as p13_8_7 from "./13.8-develop-manage-and-deliver-analytics/13.8.7-create-data-models/writes.ts";
import * as p13_8_8 from "./13.8-develop-manage-and-deliver-analytics/13.8.8-review-data-models-with-stakeholders/writes.ts";
import * as p13_8_9 from "./13.8-develop-manage-and-deliver-analytics/13.8.9-refine-data-models/writes.ts";
import * as p13_8_10 from "./13.8-develop-manage-and-deliver-analytics/13.8.10-report-on-analysis/writes.ts";
import * as p13_8_11 from "./13.8-develop-manage-and-deliver-analytics/13.8.11-identify-remedial-actions/writes.ts";
import * as p13_9_1 from "./13.9-manage-environmental-health-and-safety-ehs/13.9.1-determine-environmental-health-and-safety-impacts/writes.ts";
import * as p13_9_2 from "./13.9-manage-environmental-health-and-safety-ehs/13.9.2-develop-ehs-program/writes.ts";
import * as p13_9_3 from "./13.9-manage-environmental-health-and-safety-ehs/13.9.3-monitor-and-manage-ehs-program/writes.ts";
import * as p13_10_1 from "./13.10-manage-sustainability/13.10.1-develop-sustainability-capability/writes.ts";
import * as p13_10_2 from "./13.10-manage-sustainability/13.10.2-manage-sustainability-capability/writes.ts";

const processes = [
  p13_1_1,
  p13_1_4,
  p13_1_5,
  p13_2_1,
  p13_2_2,
  p13_2_3,
  p13_3_1,
  p13_3_2,
  p13_3_4,
  p13_4_1,
  p13_4_2,
  p13_4_3,
  p13_4_4,
  p13_5_1,
  p13_5_2,
  p13_5_3,
  p13_5_4,
  p13_6_1,
  p13_6_2,
  p13_6_3,
  p13_6_4,
  p13_7_2,
  p13_7_3,
  p13_8_1,
  p13_8_2,
  p13_8_3,
  p13_8_4,
  p13_8_5,
  p13_8_6,
  p13_8_7,
  p13_8_8,
  p13_8_9,
  p13_8_10,
  p13_8_11,
  p13_9_1,
  p13_9_2,
  p13_9_3,
  p13_10_1,
  p13_10_2,
];

export const writes: Specifications = Object.assign({}, ...processes.map((p) => p.writes));

/** The silent activities no specification can be written for yet. */
export const unspecified: readonly Unspecified[] = processes.flatMap((p) => p.unspecified);
