// human-capital 7.4.3 "Manage labor management partnerships". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_4_3 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { helps, needs, writesOneRecord, type Given } from "../../writes-one-record.ts";

const agreementSigned = { says: "an agreement that was signed and is not void", good: (c: Contract): boolean => c.signed_on !== undefined && c.status !== "void" };
/** A worker is shown when a talk was held and never what was said: any talk may be about one person, and the committee's record is read by everybody (EE-612). */
const talkHeld = { says: "a talk that was held", good: (m: Meeting): boolean => m.status === "closed", shows: (m: Meeting) => ({ closed_at: m.closed_at }) };
const theAgreement = (g: Given) => g.of(Contract)[0];
const aYearAfter = (day: string): string => `${Number(day.slice(0, 4)) + 1}${day.slice(4)}`;

export const program = process(e7_4_3, {
  title: "Manage labor management partnerships",
  activities: {
    "7.4.3.N1": writesOneRecord<OrgUnit>("7.4.3.N1", {
      title: "Manage labor management partnerships", writes: OrgUnit, named: "committee-",
      from: [needs(Contract, agreementSigned), helps(Meeting, talkHeld)],
      settled: (g) => {
        const agreement = theAgreement(g);
        return { id: `committee-${agreement?.id}`, name: `Committee of the business and ${agreement?.value.counterparty}`, classification: "committee", status: "proposed", review_due: aYearAfter(g.today) };
      },
      renews: ["name"],
      worded: {
        fields: ["posts", "remit", "meets"],
        told: `Propose the committee in which the business and the other side of the agreement shown work together. A person decides whether it is set up.
In \`posts\`, write one seat for each seat the agreement gives a side: a short \`id\`, the \`role\` it carries, the side it speaks for in \`speaks_for\` (\`business\` or \`employees\`), and in \`note\` the words of the agreement it rests on. Name no person and no worker for a seat, because the sides choose them.
In \`remit\`, list what the committee may settle by itself in \`settles\`, what it may only recommend in \`recommends\`, and what it leaves alone in \`leaves_out\`. Take these from the agreement only. You are shown when talks were held, and never what was said in one.
In \`meets\`, say how often it meets, how many must be there and from which side, and who runs the meetings, as the agreement says it.
Where the agreement names no seats, leave \`posts\` empty. Where it is silent on anything else, write that it does not say. Make up no seat, number, name or date, and add no term the two sides did not sign. Use plain, whole sentences.`,
      },
      open: (u) => u.status === "proposed",
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }, changed(Contract, ["title", "counterparty", "status", "signed_on"]), changed(Meeting, ["closed_at", "status"])],
});
