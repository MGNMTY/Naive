// human-capital 7.4.1 "Manage labor relations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_4_1 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { E7_1_1, E7_4_1 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { dutyThatApplies } from "../../good-enough.ts";
import { needs } from "../../writes-one-record.ts";

export const program = process(e7_4_1, {
  title: "Manage labor relations",
  activities: {
    "7.4.1.N1": asksFor(E7_4_1, {
      title: "Manage labor relations", wants: Contract, which: "speaking-for-employees",
      from: [needs(People), needs(Obligation, dutyThatApplies)],
      told: "Ask for an agreement that recognizes who speaks for the employees. In `about`, say which roles the people here hold, so it is clear whom the agreement would cover, and which matters it has to settle. Take the matters from the duties that bear on how the business treats its employees, name each by its title, and leave the other duties out. Where no duty shown bears on that, say so. Where no record says who speaks for the employees, say that it is still to be settled, and name no union, person or group for it. Do not say what the agreement should give either side.",
    }),
  },
  triggers: [{ kind: "request" }, changed(People, ["people"]), changed(Obligation, ["title", "status"])],
  requires: { meetings: [E7_1_1] },
});
