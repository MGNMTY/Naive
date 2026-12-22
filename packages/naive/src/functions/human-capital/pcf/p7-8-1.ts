// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_8, E7_8_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EmployeeCommunication } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { PeriodStarted, StrategyChanged, TeamPlanChanged } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { InternalTerms } from "../../../records/types/internal-terms.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 10529, name: "Develop employee communication plan"
// APQC PCF 8.0, element 10529, definition: "Creating a plan for managing communication among employees. Inform employees of direction. Counter resistance with change management approaches. Seek specific areas of input to the decision-making process. Seek varying degrees of involvement and co-creation."
export const e7_8_1: Element = {
  id: "7.8.1", level: 3, parent: E7_8,
  pcf_id: 10529,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: EmployeeCommunication, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: StrategyChanged },
    { kind: "event", ref: TeamPlanChanged },
    { kind: "schedule", ref: PeriodStarted },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_8_3,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
