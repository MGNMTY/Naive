// external-relationships 12.4.2 "Manage corporate governance policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.

import { e12_4_2 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { slug } from "../../../../engine/signals.ts";
import { asksFor, live } from "../../calls-for.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";

export const program = process(e12_4_2, {
  title: "Manage corporate governance policies",
  activities: {
    "12.4.2.N1": asksFor({
      activity: "12.4.2", title: "Manage corporate governance policies",
      opens: "a grant of authority has run past its last day and is still on the register", reads: [Delegation], needs: [Delegation],
      // The last day a grant names is a day it still holds. One with no last day never runs out.
      calls: (f) => live(f, Delegation).flatMap(({ ref, value }) => value.grants.filter((g) => !!g.expires && g.expires < f.today).map((g) => ({
        // The register lets a grant go without an id, or have any words for one. A request's id is small letters, digits and hyphens.
        wants: Delegation, subject: { type: Delegation, id: slug(g.id ?? `${g.from}-to-${g.to}`) }, due: g.expires, about: `Renew or remove the grant from ${g.from} to ${g.to}, which ran out on ${g.expires}`, basis: [ref],
      }))),
    }),
  },
  // The rule turns on a day going by, so it is looked at every day and nothing else starts it.
  triggers: [{ kind: "schedule", every: "daily" }],
});
