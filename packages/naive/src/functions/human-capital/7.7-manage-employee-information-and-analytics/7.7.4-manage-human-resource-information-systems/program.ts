// human-capital 7.7.4 "Manage human resource information systems". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_4 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E7_7_4 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { needs } from "../../writes-one-record.ts";

const notRevoked = { says: "a system that is not revoked", good: (c: Connection): boolean => c.status !== "revoked" };

export const program = process(e7_7_4, {
  title: "Manage human resource information systems",
  activities: {
    "7.7.4.N1": asksFor(E7_7_4, {
      title: "Manage human resource information systems", wants: Connection, about: TeamPlan, which: "team-plan-staff-system",
      from: [needs(Connection, notRevoked)],
      told: "Ask IT for the connection of a staff system, which is a system that holds who works here, their hours, their leave or their pay. In `about`, go through the systems shown. Where one of them is a staff system and its status is failing, name it by its title, say what stops or goes stale while it fails, as its record says, and say what has to work again. Where none of them is a staff system, say that one is missing and what it has to hold. Where the staff systems shown all work, say so and ask for nothing more. Leave out every system that has nothing to do with staff. Name no product that is not in the records, and guess no cause of a failure.",
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }, changed(Connection, ["title", "status"])],
});
