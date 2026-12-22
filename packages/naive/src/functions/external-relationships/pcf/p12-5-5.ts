// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_5 } from "./handles.ts";
import { E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { E3_2_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EmbargoTimeControl } from "../../metamodel/owed-controls.ts";
import { LogThePublicationRequest } from "../../metamodel/owed-requests.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { PressReleaseCleared } from "../../metamodel/owed-triggers.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 11070, name: "Issue press releases"
// APQC PCF 8.0, element 11070, definition: "Issuing press releases to carefully selected media in distribution channels such as the web, newspapers, and social media."
export const e12_5_5: Element = {
  id: "12.5.5", level: 3, parent: E12_5,
  pcf_id: 11070,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("issue", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Disclosure, type: "stored", place: "inside" },
    { record: LogThePublicationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: PressRelease, place: "inside" }], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: EmbargoTimeControl, source: E12 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: PressReleaseCleared }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_6,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
