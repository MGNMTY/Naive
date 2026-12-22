// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ModelAcceptedDecision } from "../../metamodel/owed-decisions.ts";
import { AnalyticModel } from "../../metamodel/owed-records.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { AnalyticModelBuilt } from "../../metamodel/owed-triggers.ts";

// APQC PCF 8.0, element 21463, name: "Review data models with stakeholders"
// APQC PCF 8.0, element 21463, definition: "Confirm data models represent the hypothesis supporting the original research question"
export const e13_8_8: Element = {
  id: "13.8.8", level: 3, parent: E13_8,
  pcf_id: 21463,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ModelAcceptedDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: AnalyticModel, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticModelBuilt }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
