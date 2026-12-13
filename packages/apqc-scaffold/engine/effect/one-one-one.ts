// Effect types for process 1.1.1 and each of its activities and the one task.
// Each export is Effect<A, E, R> on effect 4.2.1. A is a Schema of the records the element writes,
// in draft for a run and sealed for a seal. E is Schema.TaggedError only. R is Context services.
// The activities are yielded inside the process body. They are not services. The process channels
// are the compiler's union of the children's channels (typeof run1_1_1, typeof seal1_1_1).
import { Context, Effect, Schema } from "effect"
import { Writer_1_1 } from "./writers.ts"

const str = Schema.String
const strs = Schema.Array(Schema.String)
const draft = Schema.Literals(["draft"])
const sealed = Schema.Literals(["sealed"])
const next = Schema.Array(Schema.Literals(["draft", "wait", "escalate", "fix-and-retry", "stop"]))

export class NotReady extends Schema.TaggedError<NotReady>()("NotReady", {
  process: Schema.String,
  input: Schema.String,
  from: Schema.Array(Schema.String),
  rule: Schema.Literal("C37"),
  reason: Schema.String,
  owner: Schema.String,
  next,
}) {}

export class SealRefused extends Schema.TaggedError<SealRefused>()("SealRefused", {
  process: Schema.String,
  input: Schema.String,
  from: Schema.Array(Schema.String),
  rule: Schema.Literal("C37"),
  reason: Schema.String,
  owner: Schema.String,
  next,
}) {}

export class Refusal extends Schema.TaggedError<Refusal>()("Refusal", {
  rule: Schema.String,
  reason: Schema.String,
  owner: Schema.String,
  next,
}) {}

export class DecodeFailed extends Schema.TaggedError<DecodeFailed>()("DecodeFailed", {
  record: Schema.String,
  reason: Schema.String,
}) {}

export class ExecutorFailed extends Schema.TaggedError<ExecutorFailed>()("ExecutorFailed", {
  who: Schema.Literals(["agent", "human"]),
  reason: Schema.String,
}) {}

export class SourceFailed extends Schema.TaggedError<SourceFailed>()("SourceFailed", {
  source: Schema.String,
  reason: Schema.String,
}) {}

export class ConfigRejected extends Schema.TaggedError<ConfigRejected>()("ConfigRejected", {
  key: Schema.String,
  reason: Schema.String,
}) {}

const stated = <const Id extends string, F extends Schema.Struct.Fields>(id: Id, state: typeof draft | typeof sealed, fields: F) =>
  Schema.Struct({ state, record: Schema.Literals([id]), body: Schema.Struct(fields) })

const companyFields = {
  "relationships[].against": str,
  "relationships[].role": str,
  "relationships[].status": str,
  "relationships[].dropped_reason": str,
  "relationships[].claims[]": strs,
  "relationships[].strategy.target_customers[]": strs,
  "relationships[].strategy.price_position": str,
  "relationships[].against_company_product": str,
  "relationships[].company_version_at_entry": str,
  "relationships[].anticipated_moves[]": strs,
}
export const CompanyRelationshipDraft = stated("1.1/company-relationship", draft, companyFields)
export const CompanyRelationshipSealed = stated("1.1/company-relationship", sealed, companyFields)
export type CompanyRelationshipDraft = typeof CompanyRelationshipDraft.Type
export type CompanyRelationshipSealed = typeof CompanyRelationshipSealed.Type

const dimensions = { "dimensions[]": strs }
export const ComparisonDimensionsDraft = stated("1.1/comparison-dimensions", draft, dimensions)
export const ComparisonDimensionsSealed = stated("1.1/comparison-dimensions", sealed, dimensions)
export type ComparisonDimensionsDraft = typeof ComparisonDimensionsDraft.Type
export type ComparisonDimensionsSealed = typeof ComparisonDimensionsSealed.Type

const personBody = { notes: Schema.Record(Schema.String, Schema.Unknown) }
export const PersonDraft = stated("1.1/person", draft, personBody)
export const PersonSealed = stated("1.1/person", sealed, personBody)
export type PersonDraft = typeof PersonDraft.Type
export type PersonSealed = typeof PersonSealed.Type

const profileFields = { industry: str }
export const VentureProfileDraft = stated("venture/venture-profile", draft, profileFields)
export const VentureProfileSealed = stated("venture/venture-profile", sealed, profileFields)
export type VentureProfileDraft = typeof VentureProfileDraft.Type
export type VentureProfileSealed = typeof VentureProfileSealed.Type

const trendFields = { relevance: str, impact: str, "sources[]": strs, trend_version_at_entry: str }
export const TrendRelationshipDraft = stated("1.1/trend-relationship", draft, trendFields)
export const TrendRelationshipSealed = stated("1.1/trend-relationship", sealed, trendFields)
export type TrendRelationshipDraft = typeof TrendRelationshipDraft.Type
export type TrendRelationshipSealed = typeof TrendRelationshipSealed.Type

const marketFields = { "segments[]": strs, serviceable_market: str, obtainable_market: str, market_version_at_entry: str }
export const MarketAnalysisDraft = stated("1.1/market-analysis", draft, marketFields)
export const MarketAnalysisSealed = stated("1.1/market-analysis", sealed, marketFields)
export type MarketAnalysisDraft = typeof MarketAnalysisDraft.Type
export type MarketAnalysisSealed = typeof MarketAnalysisSealed.Type

const segmentFields = { icp: str, why_targeted: str, segment_version_at_entry: str }
export const SegmentRelationshipDraft = stated("1.1/segment-relationship", draft, segmentFields)
export const SegmentRelationshipSealed = stated("1.1/segment-relationship", sealed, segmentFields)
export type SegmentRelationshipDraft = typeof SegmentRelationshipDraft.Type
export type SegmentRelationshipSealed = typeof SegmentRelationshipSealed.Type

const decisionFields = { "continue-or-stop": str, "strategy-or-constitution": str }
export const DecisionsDraft = stated("platform/decisions", draft, decisionFields)
export const DecisionsSealed = stated("platform/decisions", sealed, decisionFields)
export type DecisionsDraft = typeof DecisionsDraft.Type
export type DecisionsSealed = typeof DecisionsSealed.Type

export const NothingDraft = Schema.Struct({ state: draft, wrote: Schema.Literals([0]) })
export const NothingSealed = Schema.Struct({ state: sealed, wrote: Schema.Literals([0]) })
export type NothingDraft = typeof NothingDraft.Type
export type NothingSealed = typeof NothingSealed.Type

type ReadDraft<A> = () => Effect.Effect<A, DecodeFailed>
type ReadStart<A> = () => Effect.Effect<A, NotReady | DecodeFailed>
type ReadSeal<A> = () => Effect.Effect<A, SealRefused | DecodeFailed>

export class OfferingReader extends Context.Service<OfferingReader, { readonly readDraft: ReadStart<{ readonly customer: string; readonly need: string; readonly category: string }> }>()("naive/reader/3.2/offering") {}
export class IcpReader extends Context.Service<IcpReader, { readonly readDraft: ReadStart<{ readonly segment: string; readonly where_to_find: string }> }>()("naive/reader/3.1/icp") {}
export class PortfolioReader extends Context.Service<PortfolioReader, { readonly readDraft: ReadDraft<{ readonly performance: string }>; readonly readSealed: ReadSeal<{ readonly performance: string }> }>()("naive/reader/2.1/product-portfolio") {}
export class VentureProfileReader extends Context.Service<VentureProfileReader, { readonly readDraft: ReadDraft<VentureProfileDraft>; readonly readSealed: ReadSeal<VentureProfileSealed> }>()("naive/reader/venture/venture-profile") {}
export class JurisdictionsReader extends Context.Service<JurisdictionsReader, { readonly readDraft: ReadDraft<{ readonly "jurisdictions[]": readonly string[] }>; readonly readSealed: ReadSeal<{ readonly "jurisdictions[]": readonly string[] }> }>()("naive/reader/1.1/jurisdictions") {}
export class ProblemReader extends Context.Service<ProblemReader, { readonly readDraft: ReadDraft<{ readonly statement: string; readonly pain: string; readonly frequency: string }>; readonly readSealed: ReadSeal<{ readonly statement: string; readonly pain: string; readonly frequency: string }> }>()("naive/reader/1.1/problem") {}
export class RegulatoryReader extends Context.Service<RegulatoryReader, { readonly readDraft: ReadDraft<{ readonly procedures: string }>; readonly readSealed: ReadSeal<{ readonly procedures: string }> }>()("naive/reader/11.2/regulatory-compliance") {}
export class IpPortfolioReader extends Context.Service<IpPortfolioReader, { readonly readDraft: ReadDraft<{ readonly "rights[]": readonly string[] }>; readonly readSealed: ReadSeal<{ readonly "rights[]": readonly string[] }> }>()("naive/reader/12.4/ip-portfolio") {}
export class CustomerNeedsReader extends Context.Service<CustomerNeedsReader, { readonly readDraft: ReadDraft<{ readonly "needs[]": readonly string[]; readonly pain: string }>; readonly readSealed: ReadSeal<{ readonly "needs[]": readonly string[]; readonly pain: string }> }>()("naive/reader/1.1.2/customer-needs") {}

export class Executor extends Context.Service<Executor, {
  readonly who: "agent" | "human"
  readonly perform: (step: string) => Effect.Effect<void, ExecutorFailed>
}>()("naive/Executor") {}

export class OutsideWorld extends Context.Service<OutsideWorld, {
  readonly fetch: (source: string) => Effect.Effect<unknown, SourceFailed>
}>()("naive/OutsideWorld") {}

export class ProcessConfig extends Context.Service<ProcessConfig, {
  readonly get: (key: string) => Effect.Effect<string, ConfigRejected>
}>()("naive/ProcessConfig") {}

export class Tracer extends Context.Service<Tracer, {
  readonly span: (name: string) => Effect.Effect<void>
}>()("naive/Tracer") {}

type RunE = NotReady | Refusal | DecodeFailed | ExecutorFailed | SourceFailed | ConfigRejected
type SealE = RunE | SealRefused
type QuietE = Refusal | DecodeFailed | ExecutorFailed | ConfigRejected
type QuietSealE = QuietE | SealRefused
type WorldR = Executor | ProcessConfig | Tracer | OutsideWorld | Writer_1_1
type QuietR = Executor | ProcessConfig | Tracer

const companyDraft: CompanyRelationshipDraft = {
  state: "draft", record: "1.1/company-relationship",
  body: {
    "relationships[].against": "", "relationships[].role": "", "relationships[].status": "", "relationships[].dropped_reason": "",
    "relationships[].claims[]": [], "relationships[].strategy.target_customers[]": [], "relationships[].strategy.price_position": "",
    "relationships[].against_company_product": "", "relationships[].company_version_at_entry": "", "relationships[].anticipated_moves[]": [],
  },
}
const companySealed: CompanyRelationshipSealed = { ...companyDraft, state: "sealed" }
const dimensionsDraft: ComparisonDimensionsDraft = { state: "draft", record: "1.1/comparison-dimensions", body: { "dimensions[]": [] } }
const dimensionsSealed: ComparisonDimensionsSealed = { ...dimensionsDraft, state: "sealed" }
const personDraft: PersonDraft = { state: "draft", record: "1.1/person", body: { notes: {} } }
const personSealed: PersonSealed = { ...personDraft, state: "sealed" }
const profileDraft: VentureProfileDraft = { state: "draft", record: "venture/venture-profile", body: { industry: "" } }
const profileSealed: VentureProfileSealed = { ...profileDraft, state: "sealed" }
const trendDraft: TrendRelationshipDraft = { state: "draft", record: "1.1/trend-relationship", body: { relevance: "", impact: "", "sources[]": [], trend_version_at_entry: "" } }
const trendSealed: TrendRelationshipSealed = { ...trendDraft, state: "sealed" }
const marketDraft: MarketAnalysisDraft = { state: "draft", record: "1.1/market-analysis", body: { "segments[]": [], serviceable_market: "", obtainable_market: "", market_version_at_entry: "" } }
const marketSealed: MarketAnalysisSealed = { ...marketDraft, state: "sealed" }
const segmentDraft: SegmentRelationshipDraft = { state: "draft", record: "1.1/segment-relationship", body: { icp: "", why_targeted: "", segment_version_at_entry: "" } }
const segmentSealed: SegmentRelationshipSealed = { ...segmentDraft, state: "sealed" }
const decisionsDraft: DecisionsDraft = { state: "draft", record: "platform/decisions", body: { "continue-or-stop": "", "strategy-or-constitution": "" } }
const decisionsSealed: DecisionsSealed = { ...decisionsDraft, state: "sealed" }
const nothingDraft: NothingDraft = { state: "draft", wrote: 0 }
const nothingSealed: NothingSealed = { state: "sealed", wrote: 0 }

const world = Effect.gen(function* () {
  yield* Executor
  yield* ProcessConfig
  yield* Tracer
  yield* OutsideWorld
  yield* Writer_1_1
})

export type Draft_1_1_1_1 = { readonly companyRelationship: CompanyRelationshipDraft; readonly comparisonDimensions: ComparisonDimensionsDraft }
export type Sealed_1_1_1_1 = { readonly companyRelationship: CompanyRelationshipSealed; readonly comparisonDimensions: ComparisonDimensionsSealed }
export type Run_1_1_1_1 = Effect.Effect<Draft_1_1_1_1, RunE, WorldR | OfferingReader | PortfolioReader>
export type Seal_1_1_1_1 = Effect.Effect<Sealed_1_1_1_1, SealE, WorldR | OfferingReader | PortfolioReader>
export const run1_1_1_1: Run_1_1_1_1 = Effect.gen(function* () {
  yield* world
  yield* OfferingReader
  yield* PortfolioReader
  return { companyRelationship: companyDraft, comparisonDimensions: dimensionsDraft }
})
export const seal1_1_1_1: Seal_1_1_1_1 = Effect.gen(function* () {
  yield* world
  yield* OfferingReader
  yield* PortfolioReader
  return { companyRelationship: companySealed, comparisonDimensions: dimensionsSealed }
})

export type Run_1_1_1_1_N1 = Effect.Effect<PersonDraft, RunE, WorldR>
export type Seal_1_1_1_1_N1 = Effect.Effect<PersonSealed, SealE, WorldR>
export const run1_1_1_1_N1: Run_1_1_1_1_N1 = Effect.gen(function* () { yield* world; return personDraft })
export const seal1_1_1_1_N1: Seal_1_1_1_1_N1 = Effect.gen(function* () { yield* world; return personSealed })

export type Draft_1_1_1_2 = { readonly companyRelationship: CompanyRelationshipDraft; readonly ventureProfile: VentureProfileDraft }
export type Sealed_1_1_1_2 = { readonly companyRelationship: CompanyRelationshipSealed; readonly ventureProfile: VentureProfileSealed }
export type Run_1_1_1_2 = Effect.Effect<Draft_1_1_1_2, RunE, WorldR | IcpReader | PortfolioReader>
export type Seal_1_1_1_2 = Effect.Effect<Sealed_1_1_1_2, SealE, WorldR | IcpReader | PortfolioReader>
export const run1_1_1_2: Run_1_1_1_2 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader
  return { companyRelationship: companyDraft, ventureProfile: profileDraft }
})
export const seal1_1_1_2: Seal_1_1_1_2 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader
  return { companyRelationship: companySealed, ventureProfile: profileSealed }
})

export type Draft_1_1_1_3 = { readonly companyRelationship: CompanyRelationshipDraft; readonly decisions: DecisionsDraft }
export type Sealed_1_1_1_3 = { readonly companyRelationship: CompanyRelationshipSealed; readonly decisions: DecisionsSealed }
export type Run_1_1_1_3 = Effect.Effect<Draft_1_1_1_3, RunE, WorldR | IcpReader | PortfolioReader | ProblemReader>
export type Seal_1_1_1_3 = Effect.Effect<Sealed_1_1_1_3, SealE, WorldR | IcpReader | PortfolioReader | ProblemReader>
export const run1_1_1_3: Run_1_1_1_3 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader; yield* ProblemReader
  return { companyRelationship: companyDraft, decisions: decisionsDraft }
})
export const seal1_1_1_3: Seal_1_1_1_3 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader; yield* ProblemReader
  return { companyRelationship: companySealed, decisions: decisionsSealed }
})

export type Run_1_1_1_4 = Effect.Effect<TrendRelationshipDraft, RunE, WorldR | IcpReader | PortfolioReader | VentureProfileReader>
export type Seal_1_1_1_4 = Effect.Effect<TrendRelationshipSealed, SealE, WorldR | IcpReader | PortfolioReader | VentureProfileReader>
export const run1_1_1_4: Run_1_1_1_4 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader; yield* VentureProfileReader
  return trendDraft
})
export const seal1_1_1_4: Seal_1_1_1_4 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader; yield* VentureProfileReader
  return trendSealed
})

export type Run_1_1_1_5 = Effect.Effect<TrendRelationshipDraft, RunE, WorldR | IcpReader | PortfolioReader | VentureProfileReader | JurisdictionsReader | RegulatoryReader>
export type Seal_1_1_1_5 = Effect.Effect<TrendRelationshipSealed, SealE, WorldR | IcpReader | PortfolioReader | VentureProfileReader | JurisdictionsReader | RegulatoryReader>
export const run1_1_1_5: Run_1_1_1_5 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader; yield* VentureProfileReader; yield* JurisdictionsReader; yield* RegulatoryReader
  return trendDraft
})
export const seal1_1_1_5: Seal_1_1_1_5 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader; yield* VentureProfileReader; yield* JurisdictionsReader; yield* RegulatoryReader
  return trendSealed
})

export type Run_1_1_1_6 = Effect.Effect<TrendRelationshipDraft, RunE, WorldR | IcpReader | PortfolioReader>
export type Seal_1_1_1_6 = Effect.Effect<TrendRelationshipSealed, SealE, WorldR | IcpReader | PortfolioReader>
export const run1_1_1_6: Run_1_1_1_6 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader
  return trendDraft
})
export const seal1_1_1_6: Seal_1_1_1_6 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* PortfolioReader
  return trendSealed
})

export type Run_1_1_1_7 = Effect.Effect<TrendRelationshipDraft, RunE, WorldR | IcpReader | CustomerNeedsReader>
export type Seal_1_1_1_7 = Effect.Effect<TrendRelationshipSealed, SealE, WorldR | IcpReader | CustomerNeedsReader>
export const run1_1_1_7: Run_1_1_1_7 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* CustomerNeedsReader
  return trendDraft
})
export const seal1_1_1_7: Seal_1_1_1_7 = Effect.gen(function* () {
  yield* world; yield* IcpReader; yield* CustomerNeedsReader
  return trendSealed
})

export type Run_1_1_1_8 = Effect.Effect<TrendRelationshipDraft, RunE, WorldR | PortfolioReader>
export type Seal_1_1_1_8 = Effect.Effect<TrendRelationshipSealed, SealE, WorldR | PortfolioReader>
export const run1_1_1_8: Run_1_1_1_8 = Effect.gen(function* () {
  yield* world; yield* PortfolioReader
  return trendDraft
})
export const seal1_1_1_8: Seal_1_1_1_8 = Effect.gen(function* () {
  yield* world; yield* PortfolioReader
  return trendSealed
})

export type Draft_1_1_1_9 = { readonly marketAnalysis: MarketAnalysisDraft; readonly segmentRelationship: SegmentRelationshipDraft; readonly decisions: DecisionsDraft }
export type Sealed_1_1_1_9 = { readonly marketAnalysis: MarketAnalysisSealed; readonly segmentRelationship: SegmentRelationshipSealed; readonly decisions: DecisionsSealed }
export type Run_1_1_1_9 = Effect.Effect<Draft_1_1_1_9, RunE, WorldR | IcpReader>
export type Seal_1_1_1_9 = Effect.Effect<Sealed_1_1_1_9, SealE, WorldR | IcpReader>
export const run1_1_1_9: Run_1_1_1_9 = Effect.gen(function* () {
  yield* world; yield* IcpReader
  return { marketAnalysis: marketDraft, segmentRelationship: segmentDraft, decisions: decisionsDraft }
})
export const seal1_1_1_9: Seal_1_1_1_9 = Effect.gen(function* () {
  yield* world; yield* IcpReader
  return { marketAnalysis: marketSealed, segmentRelationship: segmentSealed, decisions: decisionsSealed }
})

export type Run_1_1_1_10 = Effect.Effect<NothingDraft, QuietE, QuietR | VentureProfileReader | PortfolioReader | IpPortfolioReader>
export type Seal_1_1_1_10 = Effect.Effect<NothingSealed, QuietSealE, QuietR | VentureProfileReader | PortfolioReader | IpPortfolioReader>
export const run1_1_1_10: Run_1_1_1_10 = Effect.gen(function* () {
  yield* Executor; yield* ProcessConfig; yield* Tracer
  yield* VentureProfileReader; yield* PortfolioReader; yield* IpPortfolioReader
  return nothingDraft
})
export const seal1_1_1_10: Seal_1_1_1_10 = Effect.gen(function* () {
  yield* Executor; yield* ProcessConfig; yield* Tracer
  yield* VentureProfileReader; yield* PortfolioReader; yield* IpPortfolioReader
  return nothingSealed
})

export type Draft_1_1_1 = {
  readonly identifyCompetitors: Draft_1_1_1_1
  readonly keyPeople: PersonDraft
  readonly analyzeCompetition: Draft_1_1_1_2
  readonly alternatives: Draft_1_1_1_3
  readonly economicTrends: TrendRelationshipDraft
  readonly politicalFactors: TrendRelationshipDraft
  readonly environmentalFactors: TrendRelationshipDraft
  readonly socialChanges: TrendRelationshipDraft
  readonly technologies: TrendRelationshipDraft
  readonly demographics: Draft_1_1_1_9
  readonly intellectualProperty: NothingDraft
}
export type Sealed_1_1_1 = {
  readonly identifyCompetitors: Sealed_1_1_1_1
  readonly keyPeople: PersonSealed
  readonly analyzeCompetition: Sealed_1_1_1_2
  readonly alternatives: Sealed_1_1_1_3
  readonly economicTrends: TrendRelationshipSealed
  readonly politicalFactors: TrendRelationshipSealed
  readonly environmentalFactors: TrendRelationshipSealed
  readonly socialChanges: TrendRelationshipSealed
  readonly technologies: TrendRelationshipSealed
  readonly demographics: Sealed_1_1_1_9
  readonly intellectualProperty: NothingSealed
}

type ErrOf<T> = T extends Effect.Effect<infer _A, infer E, infer _R> ? E : never
type ReqOf<T> = T extends Effect.Effect<infer _A, infer _E, infer R> ? R : never

export const run1_1_1: Effect.Effect<
  Draft_1_1_1,
  ErrOf<Run_1_1_1_1> | ErrOf<Run_1_1_1_1_N1> | ErrOf<Run_1_1_1_2> | ErrOf<Run_1_1_1_3> | ErrOf<Run_1_1_1_4> | ErrOf<Run_1_1_1_5> | ErrOf<Run_1_1_1_6> | ErrOf<Run_1_1_1_7> | ErrOf<Run_1_1_1_8> | ErrOf<Run_1_1_1_9> | ErrOf<Run_1_1_1_10>,
  ReqOf<Run_1_1_1_1> | ReqOf<Run_1_1_1_1_N1> | ReqOf<Run_1_1_1_2> | ReqOf<Run_1_1_1_3> | ReqOf<Run_1_1_1_4> | ReqOf<Run_1_1_1_5> | ReqOf<Run_1_1_1_6> | ReqOf<Run_1_1_1_7> | ReqOf<Run_1_1_1_8> | ReqOf<Run_1_1_1_9> | ReqOf<Run_1_1_1_10>
> = Effect.gen(function* () {
  return {
    identifyCompetitors: yield* run1_1_1_1,
    keyPeople: yield* run1_1_1_1_N1,
    analyzeCompetition: yield* run1_1_1_2,
    alternatives: yield* run1_1_1_3,
    economicTrends: yield* run1_1_1_4,
    politicalFactors: yield* run1_1_1_5,
    environmentalFactors: yield* run1_1_1_6,
    socialChanges: yield* run1_1_1_7,
    technologies: yield* run1_1_1_8,
    demographics: yield* run1_1_1_9,
    intellectualProperty: yield* run1_1_1_10,
  }
})

export const seal1_1_1: Effect.Effect<
  Sealed_1_1_1,
  ErrOf<Seal_1_1_1_1> | ErrOf<Seal_1_1_1_1_N1> | ErrOf<Seal_1_1_1_2> | ErrOf<Seal_1_1_1_3> | ErrOf<Seal_1_1_1_4> | ErrOf<Seal_1_1_1_5> | ErrOf<Seal_1_1_1_6> | ErrOf<Seal_1_1_1_7> | ErrOf<Seal_1_1_1_8> | ErrOf<Seal_1_1_1_9> | ErrOf<Seal_1_1_1_10>,
  ReqOf<Seal_1_1_1_1> | ReqOf<Seal_1_1_1_1_N1> | ReqOf<Seal_1_1_1_2> | ReqOf<Seal_1_1_1_3> | ReqOf<Seal_1_1_1_4> | ReqOf<Seal_1_1_1_5> | ReqOf<Seal_1_1_1_6> | ReqOf<Seal_1_1_1_7> | ReqOf<Seal_1_1_1_8> | ReqOf<Seal_1_1_1_9> | ReqOf<Seal_1_1_1_10>
> = Effect.gen(function* () {
  return {
    identifyCompetitors: yield* seal1_1_1_1,
    keyPeople: yield* seal1_1_1_1_N1,
    analyzeCompetition: yield* seal1_1_1_2,
    alternatives: yield* seal1_1_1_3,
    economicTrends: yield* seal1_1_1_4,
    politicalFactors: yield* seal1_1_1_5,
    environmentalFactors: yield* seal1_1_1_6,
    socialChanges: yield* seal1_1_1_7,
    technologies: yield* seal1_1_1_8,
    demographics: yield* seal1_1_1_9,
    intellectualProperty: yield* seal1_1_1_10,
  }
})

export type Run1_1_1 = typeof run1_1_1
export type Seal1_1_1 = typeof seal1_1_1
