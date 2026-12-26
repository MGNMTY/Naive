// What 8.7.2's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_7_2_2, E8_7_2_3, E8_7_2_4, E8_7_2_5, E8_7_2_6 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { asked, groupedBy, HELP, helpIn, inUse, linked, lookedBackOn, mayBeAbout, mayPayFor, stands, wordsAt } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

/** Whether a request may be about one of these systems, by the service or the outside system it names. */
const mayConcern = (request: Rec, systems: readonly Rec[]): boolean => systems.some((c) => linked(wordsAt(request, "connection"), wordsAt(c, "connection")) && linked(wordsAt(request, "service"), wordsAt(c, "services")));

export const kindsOfHelp: readonly [Writing, How] = [specOf(writing, E8_7_2_2), {
  title: "Define IT service support portfolio",
  parts: {
    [Service.id]: {
      named: ["help-with-"],
      prompt: "Describe one kind of help with IT: help with the systems in the inputs, which are all of one sort. Say what somebody who asks ends up with and which of these systems it covers. Do not say who answers for it or what it leaves out.",
      // One kind of help for each sort of system in use. A library inside a program is nothing a person asks for help with.
      items: (read) => groupedBy(read(ConfigurationItem).filter((c) => stands(c) && c.value["kind"] !== "dependency"), (c) => String(c.value["kind"])).map(([kind, systems]) => ({
        about: `${HELP}${kind}`,
        from: [[ConfigurationItem, systems], [TeamPlan, read(TeamPlan)], [ServiceRequest, read(ServiceRequest).filter((r) => asked(r) && mayConcern(r, systems))]],
      })),
      question: "Can people ask for this help from today? Say who answers for it, and what it does not cover. Write \"nothing left out\" if it covers everything.",
      yes: () => ({ status: "active" }),
    },
  },
}];

/** Whether a written way of working may be the one for giving help with IT: nobody has ended it, and it does not say that it belongs to other functions only. */
const mayBeGivingHelp = (p: Rec): boolean => stands(p) && linked(wordsAt(p, "functions"), ["it"]);

export const holdersAndHours: readonly [Writing, How] = [specOf(writing, E8_7_2_3), {
  title: "Create and maintain IT support model",
  parts: {
    [Process.id]: {
      prompt: "Find the way of giving help with IT among the processes in the inputs, and ask for a holder on each of its steps. An agent holds what it can settle alone, a person holds the rest, and the supplier's own help desk comes last. Do not change what is done at a step or how a problem is passed up.",
      items: (read) => {
        const ways = read(Process).filter(mayBeGivingHelp);
        return ways.length ? [{ about: "who-holds-each-step-of-giving-help", from: [[Process, ways], [TeamPlan, read(TeamPlan)]] }] : [];
      },
    },
    [Service.id]: {
      prompt: "This kind of help needs hours in which somebody or something answers. Only a person can set them.",
      items: (read) => helpIn(read(Service).filter(inUse)).map((s) => ({ about: s.id, from: [[Service, [s]], [TeamPlan, read(TeamPlan)], [ServiceRequest, read(ServiceRequest).filter((r) => asked(r) && mayBeAbout(r, s))]] })),
      question: "On which days and between which hours does somebody answer when people ask for this help, and in which time zone? What should they do outside those hours?",
    },
  },
}];

export const whoGivesHelp: readonly [Writing, How] = [specOf(writing, E8_7_2_4), {
  title: "Develop IT support service sourcing strategy",
  parts: {
    [DecisionRecord.id]: {
      named: ["who-gives-"],
      prompt: "Somebody has to give this kind of help. Set out who could: the founder, an agent, a tool people use by themselves or a paid helper, with the way it is done today among them. Say what each would cost in a year in money and in the founder's hours. Do not pick one.",
      items: (read) => helpIn(read(Service).filter(stands)).map((s) => ({
        about: `who-gives-${s.id}`, settled: { decides: { record: Service.id } },
        from: [[Service, [s]], [TeamPlan, read(TeamPlan)], [SpendRegister, read(SpendRegister).filter((x) => stands(x) && mayPayFor(x, s))], [ServiceRequest, read(ServiceRequest).filter((r) => asked(r) && mayBeAbout(r, s))]],
      })),
      question: "Who should give this help from now on: you, an agent, a tool people use by themselves, or somebody you pay? Could you take it back within a few weeks if it goes badly?",
      yes: () => ({ status: "decided" }),
    },
  },
}];

export const rulesOfHelp: readonly [Writing, How] = [specOf(writing, E8_7_2_5), {
  title: "Establish support service framework",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one set of rules for all help with IT inside the business: who is owed help, what gets none, how helpers behave and how long anybody waits. Show how long past requests really took, and count one that is still open as waiting until today. Do not set the longest wait yourself.",
      items: (read) => {
        const help = helpIn(read(Service).filter(stands));
        return help.length ? [{ about: "help-with-it", from: [[Service, help], [TeamPlan, read(TeamPlan)], [ServiceRequest, read(ServiceRequest).filter(asked)]] }] : [];
      },
    },
  },
}];

export const toolForHelp: readonly [Writing, How] = [specOf(writing, E8_7_2_6), {
  title: "Provide service support tools and technology",
  parts: {
    [DecisionRecord.id]: {
      named: ["tool-for-calls-for-help"],
      prompt: "Calls for help with IT have to be taken and answered somewhere. Set out the tools that could do it, with the shared inbox or chat in use today as one of them. Judge each by its price, by what it could read and by whether past requests can be taken out again. Do not pick one.",
      items: (read) => {
        const calls = read(ServiceRequest).filter(asked);
        return calls.length ? [{
          about: "tool-for-calls-for-help", settled: { decides: { record: Connection.id } },
          from: [[ServiceRequest, calls], [Connection, read(Connection).filter(stands)], [SpendRegister, read(SpendRegister).filter(stands)], [TeamPlan, read(TeamPlan)]],
        }] : [];
      },
      question: "Which tool should calls for help be taken and answered in? You may stay with the one you use now. Could you get your past requests out again, and what should get better?",
      // Three months of calls show whether the tool did what was hoped for.
      yes: (r, f) => ({ status: "decided", ...lookedBackOn(r, addDays(f.today.slice(0, 10), 90)) }),
    },
  },
}];
