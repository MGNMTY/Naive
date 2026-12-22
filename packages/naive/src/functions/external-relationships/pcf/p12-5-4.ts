// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_5, E12_5_2, E12_5_5 } from "./handles.ts";
import { E13_6_5, E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConsentOfAnyCustomerNamedControl } from "../../metamodel/owed-controls.ts";
import { ApproveTheTextDecision } from "../../metamodel/owed-decisions.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { AnnounceableMilestoneRecorded, AnnounceableProductRecorded, AnnounceableRaiseRecorded } from "../../metamodel/owed-triggers.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";

// APQC PCF 8.0, element 11069, name: "Create press releases"
// APQC PCF 8.0, element 11069, definition: "Developing press releases to communicate developments and generate interest in the organization."
export const e12_5_4: Element = {
  id: "12.5.4", level: 3, parent: E12_5,
  pcf_id: 11069,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: PressRelease, type: "compiled", place: "inside" },
    { record: ApproveTheTextDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MarketingMessage, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentOfAnyCustomerNamedControl, source: E12 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AnnounceableProductRecorded },
    { kind: "event", ref: AnnounceableRaiseRecorded },
    { kind: "event", ref: AnnounceableMilestoneRecorded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to communicate developments and generate interest in the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E12_5_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E12_5_2,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E13_6_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
