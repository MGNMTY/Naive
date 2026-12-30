// capabilities 13.8.3 "Develop and manage hypotheses". It does what ./writes.ts says of it: Strategy is asked for a claim
// when none stands, and for a test that is fixed before anybody looks at the result.

import { e13_8_3 } from "./element.ts";
import { activity, changed, process } from "../../../../engine/program/program.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { aStudy, claims, list, plans, show, studies } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  newClaim: {
    id: "newClaim",
    text: "A study asks a question, and no claim on record still stands. Ask for the claims it needs. Put each in one sentence that could turn out wrong, with what would show it wrong. Say how much of the data had been seen when it was written: nobody has looked yet unless the records say otherwise. Name each earlier claim it replaces or drops, and why. When there is no earlier claim, say so.",
  },
  fairTest: {
    id: "fairTest",
    text: "Ask for the test of each claim this study rests on, fixed before anybody looks at the result. Say what is counted for each claim, the line it must pass, how the answers become a figure, who is left out and why, how many cases are enough, and who accepts the answer. Take the line from what would show the claim wrong, and the number of cases from what the study says is good enough. Take who is left out from the plans that stand. When no such plan is there, say that nobody is left out yet, and copy nothing from a plan listed as withdrawn. When no plan of any kind is there, say that no earlier plan was read. When no claim stands, say that the claim is new and asked for beside this, and word the test for whatever reason it gives. Use only the claims and plans that bear on this study.",
  },
} as const;

const CLAIM = "claim-of-study", TEST = "test-of-study";
const goodEnough = (r: Parameters<typeof list>[0]): boolean => list(r, "acceptance").length > 0;

export const program = process(e13_8_3, {
  title: "Develop and manage hypotheses",
  activities: {
    "13.8.3.N1": activity({
      title: "Develop and manage hypotheses",
      entry: aStudy(", and says what a good enough answer is", goodEnough),
      exit: leftBehind("the test of each claim is asked for, and a claim where none stands", [
        { record: Request, which: requestsFor(Bet, CLAIM), fields: RAISED, unless: "a claim on record still stands" },
        { record: Request, which: requestsFor(PreRegistration, TEST), fields: RAISED },
      ], [Bet, PreRegistration]),
      tasks: {
        "13.8.3.N1.N1": request({
          title: "Ask for a claim that could turn out wrong", from: "13.8.3", wants: Bet, subject: CLAIM, reads: [Project], mayRead: [Bet], prompt: prompts.newClaim,
          due: (f) => {
            const { standing, gone } = claims(f);
            return standing.length ? [] : studies(f).filter(goodEnough).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(Bet, gone)],
              inputs: { study: show([r], "purpose", "problem", "deliverables"), earlier_claims: show(gone, "statement", "falsified_by", "status", "supersede_reason") },
            }));
          },
        }),
        "13.8.3.N1.N2": request({
          title: "Ask for the test of each claim", from: "13.8.3", wants: PreRegistration, subject: TEST, reads: [Project], mayRead: [Bet, PreRegistration], prompt: prompts.fairTest,
          due: (f) => {
            const held = claims(f).standing, p = plans(f);
            return studies(f).filter(goodEnough).map((r) => ({
              of: r.id, basis: [...basisOf(Project, [r]), ...basisOf(Bet, held), ...basisOf(PreRegistration, p.standing)],
              inputs: { study: show([r], "purpose", "problem", "acceptance"), claims: show(held, "statement", "falsified_by"), plans: show(p.standing, "thesis", "exclusions"), withdrawn_plans: show(p.gone, "thesis", "exclusions") },
            }));
          },
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Project, ["purpose", "problem", "acceptance"]), changed(Bet, ["statement", "falsified_by"])],
});
