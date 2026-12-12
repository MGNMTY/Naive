import { str, num, int, bool, date, datetime, enumOf, list, obj, ptr } from "../../../../model.ts"

// Value types that several records use. One definition each.
export const source = obj({ url: str(), fetched_at: datetime(), quote: str(), page_hash: str(), source_class: enumOf(["reference-library", "official-primary", "key-person-statement", "third-party"]), basis: enumOf(["stated", "inferred"]) })
export const sources = list(source)
// Products have stable ids inside the catalog company (answer 9, closes P04). A relationship may name one by id.
export const products = list(obj({ id: str(), name: str(), for: str(), does: list(str()), does_not: list(str()), pricing: obj({ model: enumOf(["flat", "per_seat", "usage", "free"]), tiers: list(obj({ name: str(), amount: num(), currency: str(), period: str(), unit: str(), public: bool() }, ["amount"])) }, ["tiers"]) }, ["does_not"]))
// A claim (a judgment) pins the catalog company version it was judged against: only a version number, never catalog fields.
export const claims = list(obj({ dimension: ptr("1.1/comparison-dimensions"), against: ptr("2.1/product-portfolio"), verdict: enumOf(["better", "same", "worse"]), judged_against_company_version: int(), sources }, ["verdict"]))
// anticipated_moves (was "next_move"): from Porter's four-corners competitor analysis. A list of judgments, each pinned
// to the catalog company version it was judged against, like claims.
export const anticipatedMoves = list(obj({ move: str(), kind: enumOf(["expected-next-move", "likely-response"]), wrong_if: str(), judged_against_company_version: int(), sources }, ["wrong_if"]))
// A market size (answer 10): an amount, its currency, the year it describes, and its sources.
export const marketSize = obj({ amount: num(), currency: str(), year: int(), sources })
// Key people carry names in the catalog company (answer 2); no person records are pointed at.
export const keyPeople = list(obj({ name: str(), title: str() }, ["title"]))
// One dependency of a tenant product (answer 7, on 2.1.1/product-portfolio dependencies[]): a catalog company OR a free-text
// technology name, plus what it provides. Exactly one of company and technology is given. Documentation of the pointer's shape.
export const dependency = obj({ company: ptr("1.1/company"), technology: str(), provides: str() }, ["company", "technology"])
export const signalEntry = obj({ signal: str(), support: enumOf(["supported", "withdrawn"]) })
// An industry cell: a rating, the evidence it rests on, and the date it was true.
export const cell = (rating: Parameters<typeof obj>[0][string]) => obj({ rating, evidence: sources, true_on: date() })
