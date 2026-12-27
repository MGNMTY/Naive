// What 8.7.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_7_1_3, E8_7_1_4, E8_7_1_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { groupedBy, inUse, isHelp, lookedBackOn, mayPayFor, runsOn, stands, wordsAt } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

export const waysOfDelivering: readonly [Writing, How] = [specOf(writing, E8_7_1_3), {
  title: "Create and maintain IT service delivery model",
  parts: {
    [Process.id]: {
      prompt: "Ask for a written way to hand this one service to the people who need it, and to take it away when they no longer do. Name each step in order and the role that does it. Do not describe how faults or calls for help are dealt with, which is written elsewhere.",
      items: (read) => read(Service).filter(inUse).map((s) => ({ about: `delivering-${s.id}`, on: { type: Service, id: s.id }, from: [[Service, [s]], [TeamPlan, read(TeamPlan)], [DecisionRights, read(DecisionRights)]] })),
    },
  },
}];

const SENSITIVE = ["restricted", "confidential", "internal", "public"] as const;
/** The most sensitive data on the systems a service runs on, or that nobody has rated it. */
const dataOf = (service: Rec, systems: readonly Rec[]): string => {
  const rated = systems.filter((c) => runsOn(service, c)).flatMap((c) => wordsAt(c, "data_class"));
  return SENSITIVE.find((x) => rated.includes(x)) ?? "unrated";
};

export const places: readonly [Writing, How] = [specOf(writing, E8_7_1_4), {
  title: "Determine IT service delivery locations and activities",
  parts: {
    [DecisionRecord.id]: {
      named: ["place-for-"],
      prompt: "These services hold data that is equally sensitive, so one answer can fit them all. Set out the places they could run and where the work on them could be done, with the place in use today among them. Name each system whose place is not known as one whose data could be anywhere. Do not pick a place.",
      // How sensitive the data is decides which places are allowed and how hard a later move is, so services alike in that share the question.
      items: (read) => {
        // A system that is gone still says what its service holds: the place was chosen with it in mind, and its end asks nothing new.
        const all = read(ConfigurationItem), systems = all.filter(inUse);
        return groupedBy(read(Service).filter(inUse), (s) => dataOf(s, all)).map(([data, services]) => ({
          about: `place-for-services-with-${data}-data`, settled: { decides: { record: Service.id } },
          from: [[Service, services], [ConfigurationItem, systems.filter((c) => services.some((s) => runsOn(s, c)))], [Obligation, read(Obligation).filter(stands)]],
        }));
      },
      question: "Where should these services and their data be kept, and who does the work on them: somebody on the spot, somebody far away, or another firm? Would it be hard to move later?",
      yes: () => ({ status: "decided" }),
    },
  },
}];

/** Whether a supplier may be given work today. */
const mayBeUsed = (s: Rec): boolean => stands(s) && s.value["status"] !== "suspended";

const RUNS = "who-runs-";
/** The day to look back at who runs a service: once the first three months are over, or two weeks before a yearly payment for it comes round, whichever is sooner. */
const lookBackAt = (f: Facts, question: string): string => {
  const today = f.today.slice(0, 10), service = f.records.get(placeOf(Service))?.find((s) => `${RUNS}${s.id}` === question);
  const paid = (f.records.get(placeOf(SpendRegister)) ?? []).filter((x) => service && stands(x) && x.value["cadence"] === "annual" && mayPayFor(x, service));
  return [addDays(today, 90), ...paid.flatMap((x) => wordsAt(x, "renewal_date")).map((d) => addDays(d.slice(0, 10), -14)).filter((d) => d > today)].toSorted()[0]!;
};

export const whoRunsIt: readonly [Writing, How] = [specOf(writing, E8_7_1_5), {
  title: "Define IT service delivery sourcing strategy",
  parts: {
    [DecisionRecord.id]: {
      named: ["who-runs-"],
      prompt: "Somebody has to run this service from day to day. Set out who could: the business itself, an agent, a contractor or a supplier, with what each is good for and what it would cost in a year. Do not ask whether to buy or build new software, and do not pick anybody.",
      // Who gives help with IT is settled by 8.7.2.4, so the same question is not put twice.
      items: (read) => read(Service).filter((s) => stands(s) && !isHelp(s)).map((s) => ({
        about: `${RUNS}${s.id}`, settled: { decides: { record: Service.id } },
        from: [[Service, [s]], [SpendRegister, read(SpendRegister).filter((x) => stands(x) && mayPayFor(x, s))], [TeamPlan, read(TeamPlan)], [Supplier, read(Supplier).filter(mayBeUsed)]],
      })),
      question: "Who should run this service from day to day: you, an agent, a contractor or a supplier? Could somebody else take over later, and what should the first months show if you chose well?",
      yes: (r, f) => ({ status: "decided", ...lookedBackOn(r, lookBackAt(f, r.id)) }),
    },
  },
}];
