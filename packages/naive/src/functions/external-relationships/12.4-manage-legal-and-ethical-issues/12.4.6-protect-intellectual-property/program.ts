// external-relationships 12.4.6 "Protect intellectual property". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.

import { e12_4_6 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { asksFor, dueBy, live, within } from "../../calls-for.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { IpAsset } from "../../../../records/types/ip-asset.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";

/** How many days ahead a renewal, an end or a lapse is acted on. An unvalidated prior. */
const AHEAD_DAYS = 90;

export const program = process(e12_4_6, {
  title: "Protect intellectual property",
  activities: {
    // Not written: a record of each use of a right (ip-use). It has to say where the right was seen in use, and no record
    // holds that. A licence says who may use a right and how far that reaches, never that somebody was found using it. It is
    // no task.hole, because the loop takes a program with one to need a model, and renewals would stop where there is none.
    "12.4.6.1": asksFor({
      activity: "12.4.6.1", title: "Manage copyrights, patents, and trademarks",
      opens: `a right in force falls due for renewal within ${AHEAD_DAYS} days, or its renewal day has passed`, reads: [IpAsset],
      // One whose day has passed stays due while the right is still in force, because nobody has renewed it or let it go.
      calls: (f) => live(f, IpAsset).filter(({ value }) => value.status === "active" && dueBy(f, value.renewal_due, AHEAD_DAYS)).map(({ id, ref, value }) => ({
        wants: IpAsset, subject: { type: IpAsset, id }, due: value.renewal_due, about: `Renew ${value.title} before ${value.renewal_due}`, basis: [ref],
      })),
    }),
    "12.4.6.2": asksFor({
      activity: "12.4.6.2", title: "Maintain intellectual property rights and restrictions",
      opens: "a right in force states no limits on its use", reads: [IpAsset],
      calls: (f) => live(f, IpAsset).filter(({ value }) => value.status === "active" && !value.restrictions?.length).map(({ id, ref, value }) => ({
        wants: Policy, subject: { type: IpAsset, id }, about: `Say who may use ${value.title}, for what, and what is forbidden`, basis: [ref],
      })),
    }),
    "12.4.6.3": asksFor({
      activity: "12.4.6.3", title: "Administer licensing terms",
      opens: `a licence in force ends within ${AHEAD_DAYS} days`, reads: [Contract],
      calls: (f) => live(f, Contract).filter(({ value }) => value.contract_type === "licence" && value.status === "issued" && within(f, value.ends, AHEAD_DAYS)).map(({ id, ref, value }) => ({
        wants: Contract, subject: { type: Contract, id }, due: value.ends, about: `Renew ${value.title} or let it end on ${value.ends}`, basis: [ref],
      })),
    }),
    "12.4.6.4": asksFor({
      activity: "12.4.6.4", title: "Administer options",
      opens: `an option not yet taken up can be taken up for ${AHEAD_DAYS} days or less`, reads: [Contract],
      calls: (f) => live(f, Contract).filter(({ value }) => value.contract_type === "option" && value.status === "issued" && !value.option?.exercised_on && within(f, value.option?.exercise_by, AHEAD_DAYS)).map(({ id, ref, value }) => ({
        wants: Contract, subject: { type: Contract, id }, due: value.option?.exercise_by, about: `Take up ${value.title} or let it lapse, by ${value.option?.exercise_by}`, basis: [ref],
      })),
    }),
  },
  // Each rule turns on a day coming near, so it is looked at every day and nothing else starts it.
  triggers: [{ kind: "schedule", every: "daily" }],
});
