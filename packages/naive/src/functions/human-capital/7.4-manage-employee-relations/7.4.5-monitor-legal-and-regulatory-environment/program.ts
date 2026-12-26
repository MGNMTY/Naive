// human-capital 7.4.5 "Monitor legal and regulatory environment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_4_5 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { E7_1_1, E7_4_5 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { dutyThatApplies } from "../../good-enough.ts";
import { helps, needs } from "../../writes-one-record.ts";

export const program = process(e7_4_5, {
  title: "Monitor legal and regulatory environment",
  activities: {
    "7.4.5.N1": asksFor(E7_4_5, {
      title: "Monitor legal and regulatory environment", wants: Obligation, which: "employer",
      from: [needs(People), helps(Obligation, dutyThatApplies)],
      told: "Ask Risk and Compliance to find a duty the law puts on this business as an employer. In `about`, say which roles the people here hold, because they decide which duties can apply. Ask which duty that is, who imposes it, which law or rule it comes from and when it is next due. Go through the duties already on record and name by its title each one that concerns employing people, so it is not asked for twice. Cite no law, authority or date that the records do not hold. Do not say that a duty applies: finding that out is what is asked for.",
    }),
  },
  triggers: [{ kind: "request" }, changed(People, ["people"]), changed(Obligation, ["title", "status"])],
  requires: { meetings: [E7_1_1] },
});
