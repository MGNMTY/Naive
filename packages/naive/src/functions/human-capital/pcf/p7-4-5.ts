// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4, E7_4_5 } from "./handles.ts";
import { E13_9_2 } from "../../capabilities/pcf/handles.ts";
import { E12_2_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1 } from "../../it/pcf/handles.ts";
import { E11_1_1, E11_1_2, E11_1_3, E11_2_1, E11_2_2, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_1_1, E1_1_4, E1_2_2, E1_2_3 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ObligationTemplate } from "../../metamodel/head-nouns.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EmploymentObligationsComputation = owed("employment-obligations", "computation", "a computation with no module yet");
const EmploymentObligations = owed("employment-obligations", "record-type", "a derived record type with no module yet");
const EmploymentObligationRequest = owed("employment-obligation", "request", "a request kind with no module yet", "employment obligation");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ObligationSourceChanged = owed("obligation-source-changed", "trigger", "an event with no module yet", "a source the obligations cite changes");
const PersonHiredInNewPlace = owed("person-hired-in-new-place", "trigger", "an event with no module yet", "a person is hired in a new place");

// APQC PCF 8.0, element 21437, name: "Monitor legal and regulatory environment"
// APQC PCF 8.0, element 21437, definition: "Awareness of the employee legislature that is in place for the organization. The regulatory environment could include areas, regions, countries, or technologies (around AI, for example)."
// Ours, printed from the slots below, name: "Watch the obligations on the business as an employer"
// Ours, printed from the slots below, definition: "Watch the obligations on the business as an employer, so that the business does what it must about the business as an employer, and can show that it did. What must or must not be done is stated by the obligation record and employment obligations, which process 7.4.5 computes. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when a person is hired in a new place or a source the obligations cite changes. It reads the obligation and people records. It is held to the publication policy record. The human capital agent performs it. It raises an employment obligation request. It computes employment obligations."
export const e7_4_5: Element = {
  id: "7.4.5", level: 3, parent: E7_4,
  pcf_id: 21437,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "the business as an employer" }, {
    says: proposed([{ record: Obligation }, { computed: EmploymentObligationsComputation, from: E7_4_5 }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EmploymentObligationRequest, type: "stored", place: "inside" },
    { record: EmploymentObligations, type: "computed", place: "inside", by: EmploymentObligationsComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonHiredInNewPlace },
    { kind: "event", ref: ObligationSourceChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_2_1,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_1_1,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_9_2,"kind":"input"},{"to":E1_1_4,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
