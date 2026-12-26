// external-relationships 12.4.1 "Create ethics policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.

import { e12_4_1 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { asksFor, live } from "../../calls-for.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Values } from "../../../../records/types/values.record.ts";

export const program = process(e12_4_1, {
  title: "Create ethics policies",
  activities: {
    "12.4.1.N1": asksFor({
      activity: "12.4.1", title: "Create ethics policies",
      opens: "a value states behaviours, and no approved policy on ethics is in force", reads: [Values], mayRead: [Policy], needs: [Values],
      calls: (f) => live(f, Policy).some(({ value }) => value.topic === "ethics" && value.status === "approved") ? [] : live(f, Values).flatMap(({ ref, value }) => {
        const behaviours = value.values.flatMap((v) => v.behaviours ?? []);
        return behaviours.length ? [{ wants: Policy, subject: { type: Policy, id: "ethics" }, about: `Adopt an ethics policy whose rules are: ${behaviours.join("; ")}`, basis: [ref] }] : [];
      }),
    }),
  },
  // The rule turns on the values or a policy changing, so it is looked at every day and nothing else starts it.
  triggers: [{ kind: "schedule", every: "daily" }],
});
