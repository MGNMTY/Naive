import { E8_4_2, E8_4_4_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, InformationHealthComputation, SystemOfRecordRecommendation } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { DataSourceCheck } from "../../../../../records/types/data-source-check.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 20773, name: "Identify and understand external data sources"
// APQC PCF 8.0, element 20773, definition: "Identifying and understanding external sources of data in relevance of reliability, security, and authenticity."
// Ours, printed from the slots below, name: "Gather the information about each outside source of data"
// Ours, printed from the slots below, definition: "Gather the information about each outside source of data, so that anyone who may see it can rely on what is on record about each outside source of data. What it says is stated by the connection record. Where it comes from is stated by the system of record recommendation record. What it is used for is stated by the knowledge sources record. That it is right is shown by information health, which activity 8.4.4.1 computes. Who may see and change it is stated by the connection record. How long it is kept is stated by the connection record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the connection, system of record recommendation and knowledge sources records. It is held to the decision rights record. The founder performs it. It writes the knowledge sources and data source check records."
export const e8_4_2_3: Element = {
  id: "8.4.2.3", level: 4, parent: E8_4_2,
  pcf_id: 20773,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Connection, words: "each outside source of data" }, {
    holds: proposed({ record: Connection }, TEMPLATE_DRAFT),
    source: proposed({ record: SystemOfRecordRecommendation }, TEMPLATE_DRAFT),
    used_for: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Connection }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: KnowledgeSources, type: "stored", place: "inside" }, { record: DataSourceCheck, type: "stored", place: "inside" }],
  output_types: ["stored"],
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SystemOfRecordRecommendation, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
