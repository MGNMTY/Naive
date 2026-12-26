// What 8.2.4's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_2_4_1, E8_2_4_2, E8_2_4_3, E8_2_4_4, E8_2_4_5, E8_2_4_6 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { all, forServices, has, inUse, standing, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

const services = (read: Read): readonly Rec[] => inUse(read(Service));
const goals = (read: Read): readonly Rec[] => forServices(standing(read(Goal)));
const kindOf = (s: Rec): string => wordsAt(s, "kind")[0] ?? "it";

export const serviceGoals: readonly [Writing, How] = [specOf(writing, E8_2_4_1), {
  title: "Establish IT service management strategy and goals",
  parts: {
    [Goal.id]: {
      named: ["run-"],
      prompt: "Propose one goal for how the services in the inputs are run, as the people who depend on them would notice it. Say what is counted toward it and for which services. Take what goes wrong today from the incidents only. Where there are none, say that the reason rests on what people expect.",
      // One goal for each kind of service: those customers use, those the business's own people use and those that hold others up.
      items: (read) => [...new Set(services(read).map(kindOf))].toSorted().map((kind) => {
        const mine = services(read).filter((s) => kindOf(s) === kind), ids = mine.map((s) => s.id);
        const hit = standing(read(Incident)).filter((i) => { const on = wordsAt(i, "services"); return !on.length || on.some((x) => ids.includes(x)); });
        return { about: `run-${kind}-services`, settled: { kind: "function" }, from: [[Service, mine], [Incident, hit]] };
      }),
      question: "What should be true for the people who use these services, by what day, and which figure would show it? Say what the way things run today costs them, who answers for the goal, and which goal of the whole business it helps.",
    },
  },
}];

/** What is lost while a service is down, one service for each loss, or the service alone where no loss is written down. */
const losses = (s: Rec): readonly (readonly [string, Rec])[] => {
  const lost = s.value["outage_impact"];
  return Array.isArray(lost) && lost.length ? lost.map((x: unknown, n) => [n ? `${s.id}-${n + 1}` : s.id, { ...s, value: { ...s.value, outage_impact: [x] } }] as const) : [[s.id, s]];
};

export const serviceRequirements: readonly [Writing, How] = [specOf(writing, E8_2_4_2), {
  title: "Identify IT service operating and process requirements",
  parts: {
    [Service.id]: {
      prompt: "A person says in which hours this service has to be up. Change nothing else.",
      items: (read) => services(read).map((s) => ({ about: s.id, from: [[Service, [s]]] })),
      question: "On which days and between which hours must this be working for the people who use it, in which time zone, and what may happen to it outside those hours?",
    },
    [Requirement.id]: {
      named: ["keeps-running-"],
      prompt: "Name one thing that must be done or kept up in the daily running of this service, so that the loss in the inputs does not come about. Write it so that somebody could check it. Where no loss is written down, say that it rests on the word of the person who runs the service.",
      items: (read) => services(read).flatMap(losses).map(([id, s]) => ({ about: `keeps-running-${id}`, from: [[Service, [s]], [Goal, goals(read)]] })),
      question: "Must this hold in the daily running of the service? Put it in your words, and say who may change it and by which phase of the business it has to be true.",
    },
  },
}];

const entryFor = (id: string): string => `service-on-${id}`;
/** Whether a charge says that it pays for this system, by its link or by the name of who is paid. */
const paysFor = (charge: Rec, system: Rec): boolean => {
  const link = wordsAt(charge, "connection")[0], paid = wordsAt(charge, "vendor")[0]?.toLowerCase();
  return link !== undefined ? link === system.id : [...wordsAt(system, "title"), ...wordsAt(system, "system")].some((x) => x.toLowerCase() === paid);
};
/** What people rely on today that no other entry names: each system in use, and each running charge that pays for none of them. */
const notInCatalog = (read: Read, f: Facts): readonly Item[] => {
  const systems = standing(read(Connection)), charges = standing(read(SpendRegister)).filter((c) => has(c, "purpose"));
  const others = (id: string): readonly Rec[] => all(f, Service).filter((s) => s.id !== entryFor(id));
  /** Whether another entry names the system, or goes by its name or by the name of who is paid. */
  const known = (x: Rec): boolean => others(x.id).some((s) => wordsAt(s, "connections").includes(x.id) || wordsAt(s, "connections").some((c) => wordsAt(x, "connection").includes(c))
    || ["title", "system", "vendor"].flatMap((p) => wordsAt(x, p)).some((n) => wordsAt(s, "name").some((m) => m.toLowerCase() === n.toLowerCase())));
  return [
    ...systems.filter((c) => !known(c)).map((c): Item => ({ about: entryFor(c.id), from: [[Connection, [c]], [SpendRegister, charges.filter((x) => paysFor(x, c))]] })),
    ...charges.filter((x) => !systems.some((c) => paysFor(x, c)) && !known(x)).map((x): Item => ({ about: entryFor(x.id), from: [[SpendRegister, [x]]] })),
  ];
};

export const serviceCatalog: readonly [Writing, How] = [specOf(writing, E8_2_4_3), {
  title: "Define IT service catalog",
  parts: {
    [Service.id]: {
      named: ["service-on-"],
      prompt: "Write the catalog entry for the one thing in the inputs that people rely on. Name it as the people who use it would look for it, not as its seller does, and say what it does for them.",
      items: notInCatalog,
      question: "Does this belong in the list of services people can count on? Say what people call it and what it does for them, who uses it, who answers for it, who may ask for it, whom they turn to, how long a request takes, and what they will not get.",
    },
  },
}];

export const serviceFramework: readonly [Writing, How] = [specOf(writing, E8_2_4_4), {
  title: "Establish IT service management framework",
  parts: {
    [Process.id]: {
      prompt: "Ask for a written way to do one kind of work on the services, so that it goes the same way every time. The id of the request says which kind. Leave out how a service is delivered, how people who are stuck are helped, and how a change is put into use. Each of these is described on its own.",
      // A business with one service has none it could end while the rest goes on, so that way is asked for from the second service on.
      items: (read) => ["bringing-in-a-service", ...(services(read).length > 1 ? ["ending-a-service"] : [])].map((work) => ({ about: work, from: [[Goal, goals(read)], [Service, services(read)], [People, read(People)]] })),
    },
    [Policy.id]: {
      prompt: "Ask for one short set of rules that all work on the services keeps to. Leave out what a change must have before it goes out, which is a rule of its own.",
      items: (read) => [{ about: "running-the-services", from: [[Goal, goals(read)], [Service, services(read)], [People, read(People)]] }],
    },
  },
}];

export const serviceRollout: readonly [Writing, How] = [specOf(writing, E8_2_4_5), {
  title: "Define and implement IT service management",
  parts: {
    [Project.id]: {
      named: ["put-the-ways-of-running-services-into-use"],
      prompt: "Plan one project that puts the ways of working in the inputs into daily use. Give each way of working one step, the one that prevents the most trouble first, and say which services it covers. Leave a service with no owner out of the first steps, and say that you did.",
      items: (read) => {
        // A way of working that says which parts of the business it crosses belongs here only if IT is one of them.
        const ways = standing(read(Process)).filter((p) => { const parts = wordsAt(p, "functions"); return !parts.length || parts.includes("it"); });
        return ways.length ? [{ about: "put-the-ways-of-running-services-into-use", settled: { kind: "process" }, from: [[Process, ways], [Service, services(read)], [Goal, goals(read)]] }] : [];
      },
      question: "Who answers for what this brings, who runs it day to day, when does it start and end, and by what day is each step done?",
    },
  },
}];

const FOUNDER_ALONE = /^\s*(only |just )?(the )?founder( alone| only)?\s*\.?\s*$/i;

export const helpWithServices: readonly [Writing, How] = [specOf(writing, E8_2_4_6), {
  title: "Define and deploy support service management process tools and methods",
  parts: {
    [Process.id]: {
      prompt: "Ask for the steps that help somebody who calls about a service, from the first report until they say it is settled. Cover three kinds of call: something is broken, somebody wants something new, and somebody has a question. Say where the three take the same steps and where they part. Name a trouble that ended with no word on how as one to learn from. Leave out how a problem is passed up to somebody who can decide it.",
      // One request for all three kinds of call. No record says yet that one of them takes other steps than the rest.
      items: (read) => [{ about: "helping-people-with-services", from: [[Service, services(read)], [SupportPolicy, read(SupportPolicy)], [Incident, standing(read(Incident))]] }],
    },
    [ChangeRequest.id]: {
      named: ["one-way-to-ask-for-help"],
      prompt: "Draft the change to a new way of asking for help with the services in the inputs. Say where people turned before and where they turn from now on, and what went wrong because help had no fixed way. Say which old address or person still answers while the new way settles in.",
      items: (read) => {
        const shared = services(read).filter((s) => { const who = wordsAt(s, "users"); return who.length > 0 && !who.every((x) => FOUNDER_ALONE.test(x)); });
        return shared.length ? [{ about: "one-way-to-ask-for-help", settled: { type: "normal" }, from: [[Service, shared], [Incident, standing(read(Incident))]] }] : [];
      },
      question: "Where do people turn for help today and where should they turn from now on? Say why it is worth changing, who starts first and who follows.",
    },
  },
}];
