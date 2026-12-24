import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_1_2, E3_2_6, E3_3_1 } from "../../../marketing-and-sales/handles.ts";
import { type Element, hole, objectOf, proposed } from "../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_2_2 } from "../../../products/handles.ts";
import { AssessInfringement, RecordObligation } from "../../../shared/owed.ts";
import { fromParent } from "../from-parent.ts";
import { E1_1, E1_1_1, E1_1_1_10, E1_1_1_5, E1_1_4, E1_2_2, E1_2_3, E1_2_6, E1_2_7, E1_3_1, E1_3_3, E1_3_7, E1_4_1, E1_4_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { CompetitorSignals } from "../../../../records/types/competitor-signals.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { FreshnessProfiles } from "../../../../records/types/freshness-profiles.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../records/types/market-study.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { Swot } from "../../../../records/types/swot.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

const CompetitorReviewDue = owed("competitor-review-due", "trigger", "a schedule with no module yet", "the competitor review falls due");

// APQC PCF 8.0, element 10017, name: "Assess the external environment"
// APQC PCF 8.0, element 10017, definition: "Assessing all forces, entities, and systems that are external to an organization but can affect its operation. Analyze far-reaching currents in the macroeconomic situation, assess the competition, evaluate technological changes, and identify societal as well as ecological issues of concern. Create a big-picture understanding of externalities, with sufficient depth across individual aspects."
// Ours, printed from the slots below, name: "Assess the business environment in the outside world"
// Ours, printed from the slots below, definition: "Assess the business environment in the outside world, so that the business sees what in the outside world can help or hinder its objectives, early enough to act on it. The conditions now are stated by the competitor record that process 1.1.1 writes, the industry anatomy record that process 1.1.1 writes, the market analysis record and the market study record. Which way each condition moves is stated by the competitor record, the market analysis record and the market study record. What each could do to the business is stated by the swot record. What shows that it is so is stated by the competitor record that process 1.1.1 writes, the industry anatomy record that process 1.1.1 writes, the market analysis record and the market study record. What the business does about it is stated by the swot record, a compliance obligation request that activity 1.1.1.5 raises and a possible infringement request that activity 1.1.1.10 raises. When it is read again is stated by the freshness profiles record. It starts when the intake of a new business is finished or the competitor review falls due. It reads the validation problem, stakeholder profile, icp, validation interview, product and competitor signals records. It is held to the publication policy and venture phase records. The strategy agent performs it. It writes the competitor, industry anatomy, market analysis, research synthesis and request records."
export const e1_1_1: Element = {
  id: "1.1.1", level: 3, parent: E1_1,
  pcf_id: 10017,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: BUSINESS, words: "the outside world" }, {
    conditions: [{ record: Competitor, writer: E1_1_1 }, { record: IndustryAnatomy, writer: E1_1_1 }, { record: MarketAnalysis }, { record: MarketStudy }],
    direction: [{ record: Competitor }, { record: MarketAnalysis }, { record: MarketStudy }],
    effect: { record: Swot },
    evidence: [{ record: Competitor, writer: E1_1_1 }, { record: IndustryAnatomy, writer: E1_1_1 }, { record: MarketAnalysis }, { record: MarketStudy }],
    answer: [{ record: Swot }, { request: RecordObligation, raised_by: E1_1_1_5 }, { request: AssessInfringement, raised_by: E1_1_1_10 }],
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Competitor, type: "stored", place: "inside" },
    { record: IndustryAnatomy, type: "stored", place: "inside" },
    { record: MarketAnalysis, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: fromParent.StakeholderProfile, place: "inside" },
    { record: Icp, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Product, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], VIEW_AND_PROGRAM),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }, { ref: fromParent.VenturePhase, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "schedule", ref: CompetitorReviewDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to see what in the outside world can help or hinder the objectives of the business, early enough to act on it", TEMPLATE_DRAFT),
  arrows: proposed([{"to":E1_1_4,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_1,"kind":"input"}], PAIRWISE_ARROWS, 1),
};
