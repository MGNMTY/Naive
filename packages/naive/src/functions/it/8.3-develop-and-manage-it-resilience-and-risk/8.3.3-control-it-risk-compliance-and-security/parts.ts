// What 8.3.3's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SavedView } from "../../../../records/types/saved-view.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { filled } from "../../accept-writing.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_3_3_10, E8_3_3_2, E8_3_3_5, E8_3_3_6, E8_3_3_7, E8_3_3_8, E8_3_3_9 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { allows, aYearOn, concerned, live, ON_SYSTEMS, risksToSystems, words } from "../8.3.1-develop-it-compliance-risk-and-security-strategy/which-records.ts";
import { writing } from "./what-it-writes.ts";

const systems = (read: Read): readonly Rec[] => read(ConfigurationItem).filter(live);
const connections = (read: Read): readonly Rec[] => read(Connection).filter(live);

/** Whether a risk concerns a system: it names the system, a service on it or its link to the outside, or no record at all. */
const strikes = (risk: Rec, system: Rec): boolean => concerned(risk, ConfigurationItem, [system]).length > 0
  || [...words(system, "services[]").map((id) => [Service, id] as const), ...words(system, "connection").map((id) => [Connection, id] as const)].some(([type, id]) => concerned(risk, type, [{ id, value: {} }]).length > 0);
/** The systems that are hit, and after them every system that needs one of those to work, however far down the line. */
const reached = (hit: readonly Rec[], all: readonly Rec[]): readonly Rec[] => {
  const next = all.filter((s) => !hit.includes(s) && words(s, "depends_on[]").some((id) => hit.some((h) => h.id === id)));
  return next.length ? reached([...hit, ...next], all) : hit;
};

export const attacks: readonly [Writing, How] = [specOf(writing, E8_3_3_2), {
  title: "Analyze IT security threat impact",
  parts: {
    [Risk.id]: {
      prompt: "Somebody could attack the systems in the inputs in the way the risk says. Say which system is hit first, which others stop because they need it, and which parts of the business stand still. Where a system does not say what it needs, say that the harm may travel further. Ask its owner for a mild and a bad cost, and do not suggest a figure.",
      items: (read) => {
        const all = systems(read), processes = read(Process).filter(live);
        // A system that does not say how much is lost while it is down may be an important one.
        return risksToSystems(read(Risk)).filter((r) => r.value["category"] === "security").flatMap((r): readonly Item[] => {
          const hit = all.filter((s) => strikes(r, s) && !["low", "medium"].some((x) => x === s.value["criticality"]));
          return hit.length ? [{ about: `cost-of-${r.id}`, from: [[Risk, [r]], [ConfigurationItem, reached(hit, all)], [Process, processes]] }] : [];
        });
      },
    },
  },
}];

/** What the view of the risks shows, settled by code so that nobody has to trust a model's filter. */
const OPEN_IT_RISKS = {
  record: Risk.id, scope: "function", function: "it",
  filters: [{ field: "category", op: "in", value: "operational|security|privacy" }, { field: "status", op: "ne", value: "closed" }],
  sort: [{ field: "impact", desc: true }],
};

export const reports: readonly [Writing, How] = [specOf(writing, E8_3_3_6), {
  title: "Establish risk reporting capabilities and responsibilities",
  parts: {
    [Process.id]: {
      prompt: "Ask for one piece of recurring work on telling people about IT risk. An id that starts with regular asks for the report that goes out on a fixed day. One that starts with urgent asks for the warning that can't wait for it, set off by a loss that is too large. Suggest who stands behind it, from the people in the inputs. Do not choose the day or the size of the loss.",
      items: (read) => ["regular-report-on-it-risk", "urgent-warning-on-it-risk"].map((about) => ({ about, from: [[People, read(People)], [Risk, risksToSystems(read(Risk))], [Policy, policies(read).filter((p) => filled(p.value, "limits[].text"))]] })),
    },
    [SavedView.id]: {
      prompt: "Name the view that shows today's open IT risks, and say which of the people in the inputs keeps it: whoever stands behind the report on IT risk. In scope write personal, or function where the view stands already. Naive itself shares the view with the function, and sets which risks it shows and in what order.",
      items: (read) => [{ about: "open-it-risks", from: [[People, read(People)], [Risk, risksToSystems(read(Risk))]], settled: OPEN_IT_RISKS }],
      first: true,
      question: "What do you need to see about each risk to your systems? For instance title, owner, impact (what it could cost), treatment and review_date. Is a plain table fine?",
    },
  },
}];

/** The policies on systems, or every one in force where none is filed under such a topic. */
const policies = (read: Read): readonly Rec[] => {
  const all = read(Policy).filter((p) => live(p) && filled(p.value, "rules[].text")), ours = all.filter((p) => ON_SYSTEMS.includes(p.value["topic"]));
  return ours.length ? ours : all;
};
const OF_TRAINING = "safe-use-of-our-systems-";

export const training: readonly [Writing, How] = [specOf(writing, E8_3_3_5), {
  title: "Develop and deploy risk management training",
  parts: {
    [TrainingPlan.id]: {
      named: ["safe-use-of-our-systems-"],
      prompt: "Plan what the people in the inputs have to learn so that the risks there do not come true. Leave out a risk nobody can prevent by acting differently. Everybody learns what guards against the common risks, and only whoever runs a system learns the rest. Leave out of a need whoever already has the ability.",
      items: (read, f) => {
        // A plan that still runs covers today, so the next one is due when it ends and not when the year turns.
        const runs = (f.records.get(placeOf(TrainingPlan)) ?? []).find((p) => p.id.startsWith(OF_TRAINING) && live(p) && (words(p, "ends")[0] ?? "") > f.today.slice(0, 10));
        const open = risksToSystems(read(Risk)).filter((r) => filled(r.value, "cause"));
        return open.length ? [{
          about: runs?.id ?? `${OF_TRAINING}${f.today.slice(0, 4)}`,
          from: [[Risk, open], [People, read(People)], [Skill, read(Skill).filter(live)], [Policy, policies(read)]],
          settled: { ends: runs?.value["ends"] ?? aYearOn(f.today) },
        }] : [];
      },
      question: "When can the first lesson be, how should each one be taught, and how many hours and how much money may it take? Nothing is a fair answer for the money.",
    },
  },
}];

export const news: readonly [Writing, How] = [specOf(writing, E8_3_3_7), {
  title: "Establish communication standards",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one written standard on how people hear about planned work, a danger and a breakdown in the systems. Say who uses the services, what earlier breakdowns did to them, and when the report on risk goes out. Leave marketing out. Where a service names no place to ask for help, say that one person has to be named for all of them.",
      items: (read) => [{
        about: "how-it-news-reaches-people",
        from: [
          [Service, read(Service).filter(live)],
          [Process, read(Process).filter((p) => { const across = words(p, "functions[]"); return live(p) && allows(across, "it"); })],
          [Incident, read(Incident).filter((i) => live(i) && filled(i.value, "impact"))],
        ],
      }],
    },
  },
}];

/** The payments for a tool: those that name its connection, and those that cannot be told apart because one of the two names none. */
const paidFor = (tool: Rec, payments: readonly Rec[]): readonly Rec[] => { const own = words(tool, "connection")[0]; return own === undefined ? payments : payments.filter((p) => allows(words(p, "connection"), own)); };
/** Whether somebody has already said yes or no to a tool: in a decision about its record, or in the approval its payment names. */
const cleared = (tool: Rec, read: Read, f: Facts): boolean =>
  (f.records.get(placeOf(DecisionRecord)) ?? []).some((d) => d.value["status"] === "decided" && valuesAt(d.value, "decides.path").some((p) => String(p).split("/").at(-1)?.replace(/\.json$/, "") === tool.id))
  || read(SpendRegister).some((x) => filled(x.value, "approval") && words(x, "connection").some((c) => words(tool, "connection").includes(c)));

export const verdicts: readonly [Writing, How] = [specOf(writing, E8_3_3_9), {
  title: "Monitor and manage IT activity risk",
  parts: {
    [DecisionRecord.id]: {
      named: ["may-we-use-"],
      prompt: "People use this tool and nobody has said whether they may. Ask whether the business goes on using it, and give the reasons for and against: what people get from it, the most secret data in it, and what it can change without asking. If it is not known which data went in, count it as the most secret the business has. Do not answer the question.",
      items: (read, f) => systems(read).filter((s) => s.value["kind"] === "application" && !cleared(s, read, f)).map((s) => {
        const own = words(s, "connection");
        return { about: `may-we-use-${s.id}`, from: [[ConfigurationItem, [s]], [Connection, connections(read).filter((c) => allows(own, c.id))], [SpendRegister, paidFor(s, read(SpendRegister))]] };
      }),
      question: "May people go on using this tool? If only for a trial, say until which day. If only for some things, say what it may not be used for.",
      yes: () => ({ status: "decided" }),
    },
  },
}];

/** The findings that still stand and name a safeguard, or that name none. */
const findingsOn = (read: Read, control: Rec): readonly Rec[] => read(AuditFinding).filter((x) => live(x) && x.value["status"] !== "closed" && allows(words(x, "control"), control.id));
/** The safeguards that failed when last tried, each with that trial. One that serves a duty is left to whoever follows up the broken rule. */
const failed = (read: Read, f: Facts): readonly { readonly control: Rec; readonly trial: Rec }[] => {
  const all = f.records.get(placeOf(ControlTest)) ?? [], on = (t: Rec): string => words(t, "tested_on")[0] ?? "";
  return read(Control).filter((c) => live(c) && !filled(c.value, "obligations") && !findingsOn(read, c).some((x) => filled(x.value, "control") && filled(x.value, "obligation"))).flatMap((control) => {
    const trials = read(ControlTest).filter((t) => t.value["control"] === control.id).toSorted((a, b) => on(b).localeCompare(on(a))), trial = trials[0];
    const mended = trial && all.some((t) => t.value["control"] === control.id && t.value["result"] === "effective" && on(t) > on(trial));
    return trial && !mended ? [{ control, trial }] : [];
  });
};

export const repairs: readonly [Writing, How] = [specOf(writing, E8_3_3_10), {
  title: "Identify, supervise and monitor IT risk mitigation measures",
  parts: {
    [CorrectiveAction.id]: {
      prompt: "The safeguard in the inputs was tried and did not hold, so the risk it kept down is open. Ask for the work that closes it: what holds the danger down now, why the safeguard failed, and what mends it for good. If the risk has no plan yet, the first step is for its owner to make one. Blame nobody and promise no day.",
      items: (read, f) => {
        const broken = failed(read, f);
        return risksToSystems(read(Risk)).flatMap((r): readonly Item[] => {
          const mine = broken.filter((b) => words(b.control, "risks[]").includes(r.id));
          if (!mine.length) return [];
          const seen = [...new Set(mine.flatMap((b) => findingsOn(read, b.control)))].filter((x) => allows(words(x, "risk"), r.id) && !filled(x.value, "obligation"));
          return [{ about: `mending-${r.id}`, on: { type: Risk, id: r.id }, from: [[Risk, [r]], [Control, mine.map((b) => b.control)], [ControlTest, mine.map((b) => b.trial)], [AuditFinding, seen]] }];
        });
      },
    },
  },
}];

/** Whether a link to the outside does not say what may pass through it. */
const saysNothing = (c: Rec): boolean => !filled(c.value, "access.reads") && !filled(c.value, "access.writes");
/** Whether a system runs another version than the one that was agreed. */
const isOther = (s: Rec): boolean => { const agreed = words(s, "baseline.version")[0], now = words(s, "version")[0]; return agreed !== undefined && now !== undefined && agreed !== now; };

export const dangers: readonly [Writing, How] = [specOf(writing, E8_3_3_8), {
  title: "Conduct IT risk and threat assessments",
  parts: {
    [Audit.id]: {
      prompt: "Ask for this month's look for what could attack, leak or fail in the systems. Name every system and outside link in the inputs that it covers, and by name those it leaves out. Name the business's own limits it is held against, or say that there are none. Do not say how it came out.",
      items: (read, f) => [{ about: `dangers-${f.today.slice(0, 7)}`, from: [[ConfigurationItem, systems(read)], [Connection, connections(read)], [Policy, policies(read)]] }],
    },
    [AuditFinding.id]: {
      prompt: "Describe the one weak point the inputs show. A link in the inputs does not say what may pass through it. A system in the inputs runs another version than the one that was agreed. Say what somebody could reach or stop because of it, and describe no other weak point.",
      items: (read) => {
        const rules: Item["from"][number] = [Policy, policies(read)];
        return [
          ...connections(read).filter(saysNothing).map((c): Item => ({ about: `what-may-pass-${c.id}`, from: [[Connection, [c]], [ConfigurationItem, systems(read).filter((s) => words(s, "connection").includes(c.id))], rules] })),
          ...systems(read).filter(isOther).map((s): Item => ({ about: `not-as-agreed-${s.id}`, from: [[ConfigurationItem, [s]], rules] })),
        ];
      },
    },
  },
}];
