// Rating scales of the industry cells (answer 5, Torian, Dec 12, 2026). Adopted from
// docs/design/VENTURE_ANATOMY_MATRIX_2026-11-22.md lines 60-66. Each level has a one-line description.
// C20 checks that every industry and industry-regulation cell uses exactly one of these scales.
export type ScaleLevel = { readonly level: string; readonly description: string }
export type Scale =
  | { readonly kind: "levels"; readonly levels: readonly ScaleLevel[]; readonly source: string | null }
  | { readonly kind: "number"; readonly unit: string; readonly description: string; readonly source: string | null }

const FORCE = (what: string): Scale => ({
  kind: "levels",
  source: "Porter's five forces (Porter 1979)",
  levels: [
    { level: "low", description: what + " barely limits the profit a firm in the industry can keep" },
    { level: "medium", description: what + " limits profit noticeably, but firms can still earn above their cost of capital" },
    { level: "high", description: what + " pushes profit toward the cost of capital or below" },
  ],
})

export const SCALES = {
  regulation: { kind: "levels", source: null, levels: [
    { level: "none", description: "no industry-specific rules; general business law only" },
    { level: "light", description: "registration, disclosure or standard rules, with no prior approval needed" },
    { level: "licensed", description: "a licence or authorisation is required before operating" },
    { level: "heavy", description: "ongoing supervision, audits or approval of each product or change" },
  ] },
  cost_of_error: { kind: "levels", source: "failure severity / criticality, as in IEC 61508 safety integrity levels and FDA device risk classes I-III", levels: [
    { level: "reversible", description: "a failure is undone cheaply and nobody is harmed (FDA class I-like, below IEC 61508 SIL 1)" },
    { level: "costly", description: "a failure loses money or customers but harms no one" },
    { level: "harmful", description: "a failure can injure people, their finances or their data (FDA class II-like, SIL 1-2)" },
    { level: "safety-critical", description: "a failure can kill or seriously injure (FDA class III-like, SIL 3-4)" },
  ] },
  capital_intensity: { kind: "levels", source: null, levels: [
    { level: "low", description: "a new entrant can start with little capital; mostly people and software" },
    { level: "medium", description: "a new entrant needs material capital for equipment, inventory or compliance" },
    { level: "high", description: "a new entrant needs large up-front capital (plants, networks, balance sheet)" },
  ] },
  time_to_revenue_days: { kind: "number", unit: "days", description: "days from start to first revenue for a new entrant", source: null },
  clockspeed: { kind: "levels", source: "Fine 1998, Clockspeed", levels: [
    { level: "slow", description: "products and processes change over many years (decade-scale cycles)" },
    { level: "medium", description: "products and processes change every few years" },
    { level: "fast", description: "products and processes change within months to a year" },
  ] },
  supplier_power: FORCE("Supplier bargaining power"),
  buyer_power: FORCE("Buyer bargaining power"),
  threat_of_entrants: FORCE("The threat of new entrants"),
  threat_of_substitutes: FORCE("The threat of substitutes"),
  rivalry: FORCE("Rivalry among existing competitors"),
} as const satisfies Record<string, Scale>

export type ScaleName = keyof typeof SCALES
export const levelsOf = (s: Scale): readonly string[] => (s.kind === "levels" ? s.levels.map((l) => l.level) : [])

// Which scale each cell uses, per record. Every property of these records other than the listed identity ones is a cell.
export const CELL_SCALE: Readonly<Record<string, { readonly identity: readonly string[]; readonly cells: Readonly<Record<string, ScaleName>> }>> = {
  "1.1/industry": {
    identity: ["id"],
    cells: { rivalry: "rivalry", supplier_power: "supplier_power", threat_of_substitutes: "threat_of_substitutes", buyer_power: "buyer_power", capital_intensity: "capital_intensity", time_to_revenue_days: "time_to_revenue_days", clockspeed: "clockspeed", threat_of_entrants: "threat_of_entrants", cost_of_error: "cost_of_error" },
  },
  "1.1/industry-regulation": { identity: ["id", "industry", "jurisdiction"], cells: { regulation: "regulation" } },
}
