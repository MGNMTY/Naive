// external-relationships 12.4.3 "Develop and perform preventive law programs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.

import { e12_4_3 } from "./element.ts";
import { checkThePublicClaimsRule } from "./has-public-words.ts";
import { process } from "../../../../engine/program/program.ts";
import { asksFor, live } from "../../calls-for.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e12_4_3, {
  title: "Develop and perform preventive law programs",
  activities: {
    "12.4.3.N1": asksFor({
      activity: "12.4.3", title: "Develop and perform preventive law programs",
      opens: "a legal or regulatory risk that is not closed is to be reduced or avoided", reads: [Risk],
      calls: (f) => live(f, Risk)
        .filter(({ value }) => value.status !== "closed" && (value.category === "legal" || value.category === "regulatory") && (value.treatment === "reduce" || value.treatment === "avoid"))
        .map(({ id, ref, value }) => ({ wants: Control, subject: { type: Risk, id }, about: `Set up a check that prevents: ${value.cause}`, basis: [ref] })),
    }),
  },
  // It asks whether there are public words to check. Guarding the activity with it would hide a legal risk of a business that has published nothing.
  unplaced: [checkThePublicClaimsRule],
  // The rule turns on a risk changing, so it is looked at every day and nothing else starts it.
  triggers: [{ kind: "schedule", every: "daily" }],
});
