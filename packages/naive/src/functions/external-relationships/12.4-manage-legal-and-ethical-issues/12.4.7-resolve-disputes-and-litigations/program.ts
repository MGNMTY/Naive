// external-relationships 12.4.7 "Resolve disputes and litigations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.

import { e12_4_7 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { live, putsToAPerson } from "../../calls-for.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";

export const program = process(e12_4_7, {
  title: "Resolve disputes and litigations",
  activities: {
    "12.4.7.N1": putsToAPerson({
      activity: "12.4.7", title: "Resolve disputes and litigations", named: "resolve-",
      opens: "a dispute or lawsuit is open, and what it could cost is stated", reads: [LegalMatter],
      calls: (f) => live(f, LegalMatter).flatMap(({ id, ref, value }) =>
        (value.matter_type === "dispute" || value.matter_type === "litigation") && (value.status === "open" || value.status === "in-progress") && value.exposure ? [{
          id: `resolve-${id}`, question: `How is ${value.name} resolved?`, options: ["settle", "defend", "do nothing"], cites: ref,
          reasons: [{ kind: "context", claim: `It could cost ${value.exposure.value} ${value.exposure.currency}` }],
        }] : []),
    }),
  },
  // The rule turns on a matter opening, changing or closing, so the matters are looked at every day.
  triggers: [{ kind: "schedule", every: "daily" }],
});
