// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RequestTemplate } from "../../metamodel/head-nouns.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoodsQualifiedForTradePreference = owed("goods-qualified-for-trade-preference", "trigger", "an event with no module yet", "goods qualify under a trade agreement");

// APQC PCF 8.0, element 14096, name: "Process trade preferences"
// APQC PCF 8.0, element 14096, definition: "Preparing global trade under preference, which allows the organization to import/export products at a lower or nil rate of customs duty and/or levy charge."
// Ours, printed from the slots below, name: "Make each request for a lower duty under a trade agreement"
// Ours, printed from the slots below, definition: "Make each request for a lower duty under a trade agreement, so that whoever asks for a lower duty under a trade agreement gets a fair answer in time. Who asks is stated by the customs declaration record. What is asked is stated by the customs declaration record. What entitles them to it is stated by the customs declaration record and the supplier record. Who may answer it is stated by the customs declaration record. By when it is answered is stated by nothing, because no record says when customs answers a claim. The answer, and why, is stated by the customs declaration record. It starts when goods qualify under a trade agreement. It reads the product, supplier and obligation records. It is held to the decision rights record. The finance agent performs it. It writes the customs declaration record."
export const e9_11_8: Element = {
  id: "9.11.8", level: 3, parent: E9_11,
  pcf_id: 14096,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.3), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: CustomsDeclaration, words: "a lower duty under a trade agreement" }, {
    asker: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    asked: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: CustomsDeclaration }, { record: Supplier }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when customs answers a claim" }, TEMPLATE_DRAFT),
    answer: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomsDeclaration, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: GoodsQualifiedForTradePreference }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
