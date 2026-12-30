// external-relationships 12.2.3 "Manage relations with trade or industry groups". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_2_3 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asksFor, live, putsToAPerson, type Asked, type Question, type Reason } from "../../calls-for.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";

/** The answer that says the business joins. The question offers it, and what joining takes is asked for once a person gives it. */
const JOIN = "join";
/** The decision about one group, which 12.2.3.1 opens and 12.2.3.3 reads. */
const joinOf = (group: string): string => `join-${group}`;

export const program = process(e12_2_3, {
  title: "Manage relations with trade or industry groups",
  activities: {
    // 12.2.3.3 has the runner ask for a group when there is none, whatever was decided, because a guard cannot say when it
    // needs a record. This one waits for the same group, so the run that is given one goes on to ask whether to join it.
    "12.2.3.1": putsToAPerson({
      activity: "12.2.3.1", title: "Evaluate the requirements for strategic relationships", named: joinOf(""),
      opens: "a trade group or standards body is proposed, says what belonging is for, and nobody was asked whether to join it", reads: [Partner], needs: [Partner],
      calls: (f) => live(f, Partner).flatMap(({ id, ref, value }): readonly Question[] => {
        // A group starts as proposed, and one that was written with no status has not moved on.
        if ((value.status ?? "proposed") !== "proposed" || (value.kind !== "trade-group" && value.kind !== "standards-body") || !value.purpose) return [];
        const costs: readonly Reason[] = value.fee ? [{ kind: "against", claim: `It costs ${value.fee.value} ${value.fee.currency}` }] : [];
        return [{ id: joinOf(id), question: `Join ${value.party}?`, options: [JOIN, "do not join"], reasons: [{ kind: "for", claim: value.purpose }, ...costs], cites: ref }];
      }),
    }),
    "12.2.3.2": activity({
      title: "Monitor the success of the partnerships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.3.3": asksFor({
      activity: "12.2.3.3", title: "Extend or change the relationships",
      opens: "a person decided to join a group that is not retired", reads: [DecisionRecord, Partner], needs: [Partner],
      calls: (f) => {
        const yes = new Map(live(f, DecisionRecord).filter(({ value }) => value.status === "decided" && value.answer === JOIN).map(({ id, ref }) => [id, ref]));
        return live(f, Partner).flatMap(({ id, ref, value }): readonly Asked[] => {
          const decided = yes.get(joinOf(id));
          if (decided === undefined || value.status === "retired") return [];
          return [
            { wants: Contract, subject: { type: Partner, id }, about: `Draw up the membership agreement with ${value.party}`, basis: [decided] },
            // A sum is never guessed, so a group that states no fee is not paid.
            ...(value.fee ? [{ wants: Payment, subject: { type: Partner, id }, about: `Pay ${value.fee.value} ${value.fee.currency} to ${value.party} for the membership`, basis: [decided, ref] } satisfies Asked] : []),
          ];
        });
      },
    }),
  },
  // Both rules turn on a group's record or a person's answer changing, so they are looked at every day.
  triggers: [{ kind: "schedule", every: "daily" }],
  writes: [Handoff],
});
