import { E8_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, TechnologyStrategyDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { SignalType } from "../../../../../records/types/signal-type.record.ts";
import { Signal } from "../../../../../records/types/signal.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20654, name: "Build and maintain IT strategic intelligence"
// APQC PCF 8.0, element 20654, definition: "Building and maintaining intelligence towards changing organizational goals, supporting management, and operational or functional levels of the business. It is the ability to understand business trends that present threats or opportunities for IT in an organization."
// Ours, printed from the slots below, name: "Watch the business environment in the outside systems the business runs on"
// Ours, printed from the slots below, definition: "Watch the business environment in the outside systems the business runs on, so that the business sees what in the outside systems the business runs on can help or hinder its objectives, early enough to act on it. The conditions now are stated by the connection record and the signal record. Which way each condition moves is stated by the signal record. What each could do to the business is stated by the connection record and the configuration item record. What shows that it is so is stated by the signal record. What the business does about it is stated by the technology strategy decision. When it is read again is stated by the signal type record. It starts when a goal changes, a strategic initiative changes or the yearly review falls due. It reads the connection, configuration item and goal records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the research synthesis and request records. It records the technology strategy decision."
export const e8_2_1_1: Element = {
  id: "8.2.1.1", level: 4, parent: E8_2_1,
  pcf_id: 20654,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessEnvironment, { of: Connection, words: "the outside systems the business runs on" }, {
    conditions: proposed([{ record: Connection }, { record: Signal }], TEMPLATE_DRAFT),
    direction: proposed({ record: Signal }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Signal }, TEMPLATE_DRAFT),
    answer: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    review: proposed({ record: SignalType }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TechnologyStrategyDecision, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
