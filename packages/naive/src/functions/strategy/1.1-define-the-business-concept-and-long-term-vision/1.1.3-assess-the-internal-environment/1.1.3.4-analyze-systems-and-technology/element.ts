import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { E1_1_3 } from "../../../handles.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

const TheSystems = { of: BUSINESS, words: "the systems and technology of the business" };

// APQC PCF 8.0, element 10032, name: "Analyze systems and technology"
// APQC PCF 8.0, element 10032, definition: "Analyzing the capabilities of technology and process automation systems deployed within the organization in order to direct future associated processes. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a broad-based survey to examine various aspects associated with such systems and technologies, with the objective of identifying key facets that are of interest. Investigate the intended purpose, purpose served, utility, longevity, remaining service-life, repair or service requirements, etc."
// Ours, printed from the slots below, name: "Analyze the business environment in the systems and technology of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the systems and technology of the business, so that the business sees what in the systems and technology of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the connection record and the configuration item record. Which way each condition moves is stated by the metric reading record. What each could do to the business is stated by the connection record and the configuration item record. What shows that it is so is stated by the metric reading record. What the business does about it is stated by the change request record. When it is read again is stated by the freshness profiles record. It reads the connection record."
export const e1_1_3_4: Element = {
  id: "1.1.3.4", level: 4, parent: E1_1_3,
  pcf_id: 10032,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheSystems, {
    // Which outside systems are connected or failing and what each holds; what else the systems are made of, version and owner.
    conditions: [{ record: Connection }, { record: ConfigurationItem }],
    direction: { record: MetricReading },
    // What goes stale, blocks or degrades when a connection fails, and how much is lost while an item is down.
    effect: [{ record: Connection }, { record: ConfigurationItem }],
    evidence: { record: MetricReading },
    answer: { record: ChangeRequest },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: hole("no record type holds what this analysis finds: the view says it reads the connections and names no record it writes"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: Connection, place: "inside" }], VIEW_AND_PROGRAM),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("direct future associated processes", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
