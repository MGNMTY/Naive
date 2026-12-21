// Standalone Rule Registry descriptor for the Daedalus consumer-readiness check (EE-437 to EE-444).
export const CONSUMER_READINESS_RULE = {
  id: "daedalus:consumer-readiness",
  about: "Named first consumer and readiness from real use: derives each capability rung from typed facts, inverts consumer uses edges, and flags unused capabilities.",
  subject: "kit" as const,
  move: "in-kit" as const,
  file: "packages/daedalus/src/consumer-readiness/check.ts",
  run: {
    _tag: "command" as const,
    argv: ["node", "packages/daedalus/src/consumer-readiness/check.ts"] as const,
  },
  says: "capability unused after N releases or below required readiness rung",
  list: "packages/daedalus/src/consumer-readiness/unused.json",
  lands: "required" as const,
  severity: "error" as const,
  before_required: [] as const,
  decisions: ["EE-437", "EE-438", "EE-439", "EE-440", "EE-444"] as const,
} as const;
