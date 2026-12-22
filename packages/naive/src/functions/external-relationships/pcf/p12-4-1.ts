// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4 } from "./handles.ts";
import { E6_1_2, E6_2_1, E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E9_7_6 } from "../../finance/pcf/handles.ts";
import { E7_3_2 } from "../../human-capital/pcf/handles.ts";
import { E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6, E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_2_3 } from "../../supply-chain/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CodeOfEthicsDocument } from "../../metamodel/owed-documents.ts";
import { AdoptThePolicyRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { PolicyChanged, ValuesChanged } from "../../metamodel/owed-triggers.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 11044, name: "Create ethics policies"
// APQC PCF 8.0, element 11044, definition: "Creating a code of ethics that communicate the organization's philosophy to employees, vendors, customers, clients, and the public."
export const e12_4_1: Element = {
  id: "12.4.1", level: 3, parent: E12_4,
  pcf_id: 11044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CodeOfEthicsDocument, type: "compiled", place: "inside" },
    { record: AdoptThePolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Values, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ValuesChanged },
    { kind: "event", ref: PolicyChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_5_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_1_2,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E7_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
