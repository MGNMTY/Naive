// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_9 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const CommunicateRequest = owed("communicate", "request", "a request kind with no module yet", "communicate");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const StakeholderUpdateDue = owed("stakeholder-update-due", "trigger", "a schedule with no module yet", "a stakeholder update falls due");
const StrategyChanged = owed("strategy-changed", "trigger", "an event with no module yet", "the strategy changes");

// APQC PCF 8.0, element 18916, name: "Communicate strategies internally and externally"
// APQC PCF 8.0, element 18916, definition: "Conveying planned procedures and methods to both internal departments and external stakeholders like customers, suppliers, etc., in an effective manner based on organizational objective."
// Ours, printed from the slots below, name: "Ask for the communication about the business strategy"
// Ours, printed from the slots below, definition: "Ask for the communication about the business strategy, so that the people the business strategy matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record and a request to communicate that process 1.2.9 raises. What it says is stated by the strategy brief record and the marketing message record. In whose name it is sent is stated by nothing, because no record says in whose name the strategy is sent. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures what people did once they were told the strategy. It goes out only once approved by the publication policy record. It starts when the strategy changes or a stakeholder update falls due. It reads the mission, values, vision, goal, long term strategy and marketing message records. It is held to the publication policy record. The strategy agent performs it. It raises a request to communicate. It compiles strategy brief."
export const e1_2_9: Element = {
  id: "1.2.9", level: 3, parent: E1_2,
  pcf_id: 18916,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: StrategyBrief, words: "the business strategy" }, {
    audience: proposed([{ record: StakeholderProfile }, { request: CommunicateRequest, raised_by: E1_2_9 }], TEMPLATE_DRAFT),
    message: proposed([{ record: StrategyBrief }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the strategy is sent" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures what people did once they were told the strategy" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
