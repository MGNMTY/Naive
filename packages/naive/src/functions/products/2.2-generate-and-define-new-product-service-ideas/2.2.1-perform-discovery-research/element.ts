import { E13_4_1 } from "../../../capabilities/handles.ts";
import { E8_2_1, E8_5_1, E8_6_4 } from "../../../it/handles.ts";
import { E3_2_1 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TechnologyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1_1, E2_2, E2_2_2, E2_2_3, E2_3_1 } from "../../handles.ts";
import { ProductsAgent, TechnologyAssessment } from "../../../shared/owed.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { CompetitorSignals } from "../../../../records/types/competitor-signals.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

const TechnologyShiftNamed = owed("technology-shift-named", "trigger", "an event with no module yet", "Strategy's industry anatomy names a technology shift");
const BetNeedsTechnology = owed("bet-needs-technology", "trigger", "an event with no module yet", "a bet needs a technology");
const TechnologyNamedByFounder = owed("technology-named-by-founder", "trigger", "an event with no module yet", "the founder names a technology");

// APQC PCF 8.0, element 10065, name: "Perform discovery research"
// APQC PCF 8.0, element 10065, definition: "Coordinating R&D activity to identify new technologies to integrate into the revamped portfolio of products/services. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct early-stage R&D activity to close gaps between existing solution offerings and changing market expectations. Triangulate appropriate technologies that can support the development of a revised product/service portfolio."
// Ours, printed from the slots below, name: "Study each technology open to the business"
// Ours, printed from the slots below, definition: "Study each technology open to the business, so that the business keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the validation problem record. How the product meets that need today is stated by the product capability record and the connection record. How fast it changes is stated by the industry anatomy record. What could replace it is stated by the technology assessment record and the competitor signals record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, product capability, industry anatomy, connection, constraints, bet, competitor and competitor signals records. It is held to the constraints and budget records. The products agent performs it. It writes the technology assessment and product capability records."
export const e2_2_1: Element = {
  id: "2.2.1", level: 3, parent: E2_2,
  pcf_id: 10065,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.43), content: proposed("study", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: TechnologyAssessment, words: "the business" }, {
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    today: proposed([{ record: ProductCapability }, { record: Connection }], TEMPLATE_DRAFT),
    pace: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    replacement: proposed([{ record: TechnologyAssessment }, { record: CompetitorSignals }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TechnologyAssessment, type: "stored", place: "inside" },
    { record: ProductCapability, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Constraints, source: E2 },
    { ref: Budget, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyShiftNamed },
    { kind: "event", ref: BetNeedsTechnology },
    { kind: "event", ref: TechnologyNamedByFounder },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to close gaps between existing solution offerings and changing market expectations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E2_2_2,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E8_2_1,"kind":"input"},{"to":E8_6_4,"kind":"input"},{"to":E1_2_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
