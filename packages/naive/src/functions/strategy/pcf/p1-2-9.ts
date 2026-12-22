// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { LongTermStrategy } from "../../metamodel/owed-records.ts";
import { CommunicateRequest } from "../../metamodel/owed-requests.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { StakeholderUpdateDue, StrategyChanged } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";

// APQC PCF 8.0, element 18916, name: "Communicate strategies internally and externally"
// APQC PCF 8.0, element 18916, definition: "Conveying planned procedures and methods to both internal departments and external stakeholders like customers, suppliers, etc., in an effective manner based on organizational objective."
export const e1_2_9: Element = {
  id: "1.2.9", level: 3, parent: E1_2,
  pcf_id: 18916,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: StrategyBrief, type: "compiled", place: "inside" },
    { record: CommunicateRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Values, place: "inside" },
    { record: Vision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: StrategyChanged },
    { kind: "schedule", ref: StakeholderUpdateDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
