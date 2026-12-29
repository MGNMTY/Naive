import { E13_9_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsPolicyDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";

// APQC PCF 8.0, element 11197, name: "Implement pollution prevention program"
// APQC PCF 8.0, element 11197, definition: "Implementing a program that reduces or eliminates the creation of pollutants through increased efficiency in the use of raw materials, energy, water, or other resources. Implement a program to inspect facilities that store, manufacture, or use hazardous, toxic, or polluting materials."
// Ours, printed from the slots below, name: "Put in place the process for preventing pollution"
// Ours, printed from the slots below, definition: "Put in place the process for preventing pollution, so that preventing pollution comes out the same way each time, whoever does the work. What starts it is stated by the hazardous substance record. What it takes in is stated by the hazardous substance record and the fixed asset record. The steps are stated by the project record and the process record. The rules it is held to are stated by the EHS policy decision and the obligation record. What comes out is stated by the waste manifest record. Whether it goes right is seen from the ehs event record. Who answers for it is stated by the process record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It writes the metric reading, decision record and project records."
export const e13_9_3_4: Element = {
  id: "13.9.3.4", level: 4, parent: E13_9_3,
  pcf_id: 11197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "preventing pollution" }, {
    start: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    uses: proposed([{ record: HazardousSubstance }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed([{ record: Project }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ decision: EhsPolicyDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    watched: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
