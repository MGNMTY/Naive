import { E10_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, BuildBuyOrLeaseDecision, PropertyStrategy } from "../../../../shared/owed.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10956, name: "Appraise the external environment"
// APQC PCF 8.0, element 10956, definition: "Evaluating the impact of the external environment. Evaluate the circumstances, objects, events, and aspects surrounding an organization that affects its actions and selections and that recognizes its opportunities and risks."
// Ours, printed from the slots below, name: "Appraise the business environment in the market for places to rent or buy"
// Ours, printed from the slots below, definition: "Appraise the business environment in the market for places to rent or buy, so that the business sees what in the market for places to rent or buy can help or hinder its objectives, early enough to act on it. The conditions now are stated by the property strategy record. Which way each condition moves is stated by nothing, because rents are read on one date, and nothing says which way they are moving. What each could do to the business is stated by the property option record. What shows that it is so is stated by the property strategy record. What the business does about it is stated by the build, buy or lease decision. When it is read again is stated by nothing, because no record sets a date to read the rents again. It starts when a goal changes, a strategic initiative changes, the team plan changes or intake finds no position on space. It reads the property strategy, requirement and lease records. It is held to the publication policy record. The assets agent performs it. It writes the property strategy and request records."
export const e10_1_1_2: Element = {
  id: "10.1.1.2", level: 4, parent: E10_1_1,
  pcf_id: 10956,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("appraise", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: PropertyStrategy, words: "the market for places to rent or buy" }, {
    conditions: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    direction: proposed({ none: "rents are read on one date, and nothing says which way they are moving" }, TEMPLATE_DRAFT),
    effect: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    evidence: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    answer: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record sets a date to read the rents again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyStrategy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
