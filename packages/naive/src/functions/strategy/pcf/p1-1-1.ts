// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_1, E1_1_1_1, E1_1_1_2, E1_1_1_8, E1_1_4, E1_2_2, E1_2_3, E1_2_6, E1_2_7, E1_3_1, E1_3_3, E1_3_7, E1_4_1, E1_4_2 } from "./handles.ts";
import { E2_1_1, E2_2_2 } from "../../products/pcf/handles.ts";
import { E3_1_2, E3_2_6, E3_3_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, DEFINITION_CUE, PAIRWISE_ARROWS, VIEW_DRAFT, VIEW_AND_PROGRAM, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../metamodel/sources.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { CompetitorSignals } from "../../../records/types/competitor-signals.record.ts";
import { Icp } from "../../../records/types/icp.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { ResearchSynthesis } from "../../../records/types/research-synthesis.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { CompetitorTemplate, TechnologyTemplate } from "../../metamodel/head-nouns.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const CompetitorReviewDue = owed("competitor-review-due", "trigger", "a schedule with no module yet", "the competitor review falls due");
const TheBusiness = { of: BUSINESS, words: "the business" };

// APQC PCF 8.0, element 10017, name: "Assess the external environment"
// APQC PCF 8.0, element 10017, definition: "Assessing all forces, entities, and systems that are external to an organization but can affect its operation. Analyze far-reaching currents in the macroeconomic situation, assess the competition, evaluate technological changes, and identify societal as well as ecological issues of concern. Create a big-picture understanding of externalities, with sufficient depth across individual aspects."
export const e1_1_1: Element = {
  id: "1.1.1", level: 3, parent: E1_1,
  pcf_id: 10017,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for environment, so no template can be keyed to it"),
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
  mechanism: proposed({ role: fromParent.StrategyLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "schedule", ref: CompetitorReviewDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_1_4,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_1,"kind":"input"}], PAIRWISE_ARROWS, 1),
};

// APQC PCF 8.0, element 19945, name: "Identify competitors"
// APQC PCF 8.0, element 19945, definition: "Identifying your competitors, their service and/or product. Evaluating competitors’ strategies to determine their strengths and weaknesses relative to those of your own product or service."
// Ours, printed from the slots below, name: "Identify each competitor of the business"
// Ours, printed from the slots below, definition: "Identify each competitor of the business, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the icp record. What it offers them is stated by the competitor record that activity 1.1.1.1 writes. What it does and does not do beside the product is stated by the competitor record that activity 1.1.1.2 writes. What it is likely to do next is stated by the competitor record. It reads the validation problem and icp records. It writes the competitor and research synthesis records."
export const e1_1_1_1: Element = {
  id: "1.1.1.1", level: 4, parent: E1_1_1,
  pcf_id: 19945,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, TheBusiness, {
    customers: { record: Icp },
    offering: { record: Competitor, writer: E1_1_1_1 },
    comparison: { record: Competitor, writer: E1_1_1_2 },
    next_move: { record: Competitor },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Competitor, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Icp, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine their strengths and weaknesses relative to those of your own product or service", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10021, name: "Analyze and evaluate competition"
// APQC PCF 8.0, element 10021, definition: "Assessing the competitive forces in the marketplace that could potentially affect the organization. Analyze various aspects of business competition including competing firms. Aggregate competitive intelligence, create benchmarks to juxtapose processes and performance metrics, and inject crucial information about the competition into management models to synthesize insights."
// Ours, printed from the slots below, name: "Analyze each competitor of the business"
// Ours, printed from the slots below, definition: "Analyze each competitor of the business, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the icp record. What it offers them is stated by the competitor record that activity 1.1.1.1 writes. What it does and does not do beside the product is stated by the competitor record that activity 1.1.1.2 writes. What it is likely to do next is stated by the competitor record. It reads the competitor, product and industry anatomy records. It writes the competitor and industry anatomy records."
export const e1_1_1_2: Element = {
  id: "1.1.1.2", level: 4, parent: E1_1_1,
  pcf_id: 10021,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, TheBusiness, {
    customers: { record: Icp },
    offering: { record: Competitor, writer: E1_1_1_1 },
    comparison: { record: Competitor, writer: E1_1_1_2 },
    next_move: { record: Competitor },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Competitor, type: "stored", place: "inside" },
    { record: IndustryAnatomy, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to synthesize insights", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21421, name: "Identify potential product or service alternatives"
// APQC PCF 8.0, element 21421, definition: "Examining if there are other existing products or services in the marketplace, and building the business case to make a go/no go decision based upon substitutions."
export const e1_1_1_3: Element = {
  id: "1.1.1.3", level: 4, parent: E1_1_1,
  pcf_id: 21421,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for alternative, so no template can be keyed to it"),
  outputs: proposed([{ record: Competitor, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationInterview, place: "inside" },
    { record: Icp, place: "inside" },
    { record: Competitor, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10022, name: "Identify economic trends"
// APQC PCF 8.0, element 10022, definition: "Determining large-scale macroeconomic shifts and trends, with medium to long- term relevance for the organization. Vet the immediate and the larger economic ecosystem to identify broad-based movements that affect the organization. In the immediate vicinity, for example, examine the stock price of key vendors/suppliers in the organizational value-chain. In the larger economic ecosystem, analyze according to geographical distribution where factors such as interest rates, taxation structures, oil prices, and unemployment rates are explored."
export const e1_1_1_4: Element = {
  id: "1.1.1.4", level: 4, parent: E1_1_1,
  pcf_id: 10022,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for trend, so no template can be keyed to it"),
  outputs: proposed([
    { record: MarketAnalysis, type: "stored", place: "inside" },
    { record: IndustryAnatomy, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Icp, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify broad - based movements that affect the organization", DEFINITION_CUE, 0.98),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10023, name: "Identify political and regulatory factors"
// APQC PCF 8.0, element 10023, definition: "Identifying areas of concern pertaining to public policy and regulation, established by sovereign or multinational authorities. Examine various regions and geopolitical formations to identify those political and regulatory issues- present or developing-that can potentially affect the organization. Plan for an iterative process, partitioned across regional and geopolitical entities that have a direct bearing on the organization's activities. Assess changes in environmental compliance, product standards, trade barriers, etc."
export const e1_1_1_5: Element = {
  id: "1.1.1.5", level: 4, parent: E1_1_1,
  pcf_id: 10023,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for factor, so no template can be keyed to it"),
  outputs: proposed([
    { record: IndustryAnatomy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Icp, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10027, name: "Identify environmental factors"
// APQC PCF 8.0, element 10027, definition: "Identifying changes in ecological ecosystems that can be directly or indirectly detrimental to the organization. Analyze ecological factors within the immediate ecosystem for near to middle-term impact. Analyze the ecology, at large, to get a sense of long-term shifts and concerns. Gather analyses from research publications. Speak to subject matter experts. Engage with advocacy groups, lawyers, journalists, and the active populations."
export const e1_1_1_6: Element = {
  id: "1.1.1.6", level: 4, parent: E1_1_1,
  pcf_id: 10027,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.69), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for factor, so no template can be keyed to it"),
  outputs: proposed([{ record: IndustryAnatomy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: owed("research-publications", "record-type", "a phrase of APQC's definition, not a record type", "research publications"), "place":"inside"}], DEFINITION_CUE, 0.88, ["grounded"]),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a sense of long - term shifts and concerns", DEFINITION_CUE, 0.97),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10026, name: "Identify social and cultural changes"
// APQC PCF 8.0, element 10026, definition: "Distinguishing changes in societal makeup, as well as the cultural composite. Isolate shifts in the societal composition and distribution, as well as the value systems and attributes that bind the organization together. Analyze well- regarded publications--and gather the perspective of public intellectuals and opinion leaders--on relevant issues."
export const e1_1_1_7: Element = {
  id: "1.1.1.7", level: 4, parent: E1_1_1,
  pcf_id: 10026,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for change, so no template can be keyed to it"),
  outputs: proposed([{ record: MarketAnalysis, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("the view names what the process reads, not what each activity reads, and its program holds no task that reads anything"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10024, name: "Assess new technologies"
// APQC PCF 8.0, element 10024, definition: "Assessing developments in technologies presently being used by the business, new technologies that have a potential for the business, and any disruptive innovations. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a survey of advancement in technologies that are already deployed with inputs from the personnel closely working with them, tracking utility and feasibility for deployment. Arrange for mid- to senior-level management personnel who explore contingent uses to assess new and disruptive technologies. Follow up with desk research, involving physical scoping and viability assessment."
// Ours, printed from the slots below, name: "Assess each technology open to the business"
// Ours, printed from the slots below, definition: "Assess each technology open to the business, so that the business keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the validation problem record. How the product meets that need today is stated by the product record. How fast it changes is stated by the industry anatomy record that activity 1.1.1.8 writes. What could replace it is stated by the industry anatomy record that activity 1.1.1.8 writes. It reads the competitor and industry anatomy records. It writes the industry anatomy record."
export const e1_1_1_8: Element = {
  id: "1.1.1.8", level: 4, parent: E1_1_1,
  pcf_id: 10024,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(TechnologyTemplate, TheBusiness, {
    need: { record: ValidationProblem },
    today: { record: Product },
    pace: { record: IndustryAnatomy, writer: E1_1_1_8 },
    replacement: { record: IndustryAnatomy, writer: E1_1_1_8 },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IndustryAnatomy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10025, name: "Analyze demographics"
// APQC PCF 8.0, element 10025, definition: "Analyzing statistical data relating to the size, distribution, and composition of relevant populations, as well as their characteristics. Perform quantitative analysis over raw data-sets gathered from well-founded sources such as government census or large, private databases. Consider employing primary research in collecting required statistics. Use comprehensive studies (reports, briefs, and articles) to assist with the analysis, in place of raw data."
export const e1_1_1_9: Element = {
  id: "1.1.1.9", level: 4, parent: E1_1_1,
  pcf_id: 10025,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for demographics, so no template can be keyed to it"),
  outputs: proposed([{ record: MarketAnalysis, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("the view names what the process reads, not what each activity reads, and its program holds no task that reads anything"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16790, name: "Evaluate intellectual property"
// APQC PCF 8.0, element 16790, definition: "Establishing measures and procedures for identifying various intellectual property threats and concerns."
export const e1_1_1_10: Element = {
  id: "1.1.1.10", level: 4, parent: E1_1_1,
  pcf_id: 16790,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for intellectual property, so no template can be keyed to it"),
  outputs: proposed([
    { record: IndustryAnatomy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
