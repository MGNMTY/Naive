// What 8.3.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { onlyIdOf } from "../../../../engine/program/records.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { filled } from "../../accept-writing.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_3_1_3, E8_3_1_4, E8_3_1_5, E8_3_1_6, E8_3_1_8, E8_3_1_9 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";
import { allows, aYearOn, concerned, live, ON_SYSTEMS, risksToSystems, words } from "./which-records.ts";

type From = Item["from"][number];
const RIGHTS = onlyIdOf(placeOf(DecisionRights)) ?? "decision-rights";
const systems = (read: Read): readonly Rec[] => read(ConfigurationItem).filter(live);
const people = (read: Read): From => [People, read(People)];
const constraints = (read: Read): From => [Constraints, read(Constraints)];
/** The same record with only some of the lines of one of its lists, so the model sees the one a record is about. */
const withOnly = (r: Rec, list: string, lines: readonly unknown[]): Rec => ({ ...r, value: { ...r.value, [list]: lines } });
/** The same record without some fields, so the model does not take one matter for another. */
const lessOf = (r: Rec, fields: readonly string[]): Rec => ({ ...r, value: Object.fromEntries(Object.entries(r.value).filter(([k]) => !fields.includes(k))) });

export const tolerance: readonly [Writing, How] = [specOf(writing, E8_3_1_3), {
  title: "Establish IT risk tolerance",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one written policy on the most the business will risk in its systems, with a figure for each kind of risk. Set out the cash the business has and what the known risks could cost, so a person can choose the figures. Do not choose a figure yourself.",
      items: (read) => [{ about: "how-much-we-risk-in-our-systems", from: [[MoneySummary, read(MoneySummary)], [Risk, risksToSystems(read(Risk))], constraints(read)] }],
    },
  },
}];

export const owners: readonly [Writing, How] = [specOf(writing, E8_3_1_4), {
  title: "Establish risk ownership",
  parts: {
    [Risk.id]: {
      prompt: "Somebody has to say who answers for this risk. Suggest one of the people in the inputs and say why: first of all whoever looks after the system it is about. If the risk names no system, suggest the founder. Do not say that anybody has agreed.",
      // Every risk has a name in it from the day it is written, often one an agent put there. Only an answer to this
      // request shows that a person gave it, so each risk is asked about once.
      items: (read) => risksToSystems(read(Risk)).map((r) => ({ about: `owner-of-${r.id}`, from: [[Risk, [r]], people(read), [ConfigurationItem, concerned(r, ConfigurationItem, systems(read))]] })),
    },
  },
}];

/** The unit that looks after systems, or the business itself where no unit does. */
const unitForSystems = (units: readonly Rec[]): Rec | undefined => {
  const all = units.filter(live), it = all.filter((u) => u.value["function"] === "it");
  return it.find((u) => !it.some((x) => words(u, "unit_of").includes(x.id))) ?? all.find((u) => u.value["classification"] === "company") ?? all.find((u) => !filled(u.value, "unit_of"));
};

export const seats: readonly [Writing, How] = [specOf(writing, E8_3_1_5), {
  title: "Establish and maintain risk management roles",
  parts: {
    [OrgUnit.id]: {
      prompt: "Add one seat for each kind of risk to the systems that needs watching, taken from the risks in the inputs. With no risks there, add seats for security, privacy and suppliers. Give each new seat a name of its own and leave the seats that stand as they are. Do not say who sits in a seat.",
      items: (read) => { const unit = unitForSystems(read(OrgUnit)); return unit ? [{ about: unit.id, from: [[OrgUnit, [unit]], people(read), [Risk, risksToSystems(read(Risk))]] }] : []; },
      question: "Who keeps an eye on each of these kinds of trouble? One person may take several.",
    },
    [DecisionRights.id]: {
      prompt: "The business keeps one list of who may decide what. Add one line for each kind of trouble with systems that has to be passed up once it is large or late, taken from the risks in the inputs. Leave out security risks and loosened safeguards, which are settled elsewhere. Do not say when a line applies or who decides.",
      items: (read) => [{ about: RIGHTS, from: [[DecisionRights, read(DecisionRights)], people(read), [Risk, risksToSystems(read(Risk))]] }],
      question: "For each kind of trouble with your systems: how bad or how late does it have to be before somebody else must hear of it, may the person watching it decide alone, and who has the last word?",
    },
  },
}];

/** Duties that never fall on a system, whoever holds them. */
const NOT_ON_SYSTEMS: readonly unknown[] = ["tax", "election"];

export const aims: readonly [Writing, How] = [specOf(writing, E8_3_1_6), {
  title: "Establish compliance objectives",
  parts: {
    [Goal.id]: {
      prompt: "Write one aim that covers every duty in the inputs, worded so that anybody can say whether it is reached. Give it one or more things to count. Do not say which level is good enough: a person says that.",
      // Duties of one kind are met in the same way: a notice by telling somebody, a report by handing it in. The kind
      // "other" says nothing about how a duty is met, so each of those has an aim of its own.
      items: (read) => {
        const all = read(Obligation).filter((o) => live(o) && !NOT_ON_SYSTEMS.includes(o.value["kind"]) && !(o.value["status"] === "met" && o.value["recurrence"] === "once"));
        const aimOf = (o: Rec): string => { const kind = words(o, "kind")[0] ?? "other"; return kind === "other" ? `aim-of-${o.id}` : `aim-of-${kind}-duties`; };
        return [...new Set(all.map(aimOf))].map((about) => {
          const group = all.filter((o) => aimOf(o) === about).toSorted((a, b) => (words(a, "due_date")[0] ?? "").localeCompare(words(b, "due_date")[0] ?? ""));
          return {
            about, from: [[Obligation, group], [Policy, read(Policy).filter((p) => live(p) && ON_SYSTEMS.includes(p.value["topic"]))], constraints(read)],
            // The earliest day is read off the duties, and whoever holds that duty is the first who has to have reached the aim.
            settled: { kind: "function", due: words(group[0]!, "due_date")[0], owner: words(group[0]!, "owner")[0] },
          };
        });
      },
      question: "What level would be good enough for each of these? Say it as a number or in a few words.",
    },
  },
}];

/** Kinds of incident that happen to a system, where the incident names none. */
const TO_A_SYSTEM: readonly unknown[] = ["service", "security", "privacy"];
/** Whether an incident happened to a system: it names the system, or a service on it, or nothing at all. */
const happenedTo = (i: Rec, system: Rec): boolean => {
  const named = words(i, "configuration_items[]"), services = words(i, "services[]");
  if (named.length) return named.includes(system.id);
  return services.length ? words(system, "services[]").some((x) => services.includes(x)) : TO_A_SYSTEM.includes(i.value["kind"]);
};
const SUPPORT = "support_ends", LIMIT = "capacity_limit";

export const risks: readonly [Writing, How] = [specOf(writing, E8_3_1_8), {
  title: "Identify and evaluate IT risk",
  parts: {
    [Risk.id]: {
      prompt: "Describe the one thing that could go wrong, from what the inputs say about the system: fixes that stop on a day, a limit it can reach, or an incident that could happen again. If none of these is there, describe the system being down. An incident with no cause written down shows that trouble is possible and is not itself a cause. Do not estimate the chance or the cost.",
      items: (read, f) => {
        const all = systems(read), incidents = read(Incident).filter((i) => live(i) && !filled(i.value, "duplicate_of"));
        const about = (s: Rec, what: string, less: readonly string[]): Item => ({ about: `${s.id}-${what}`, from: [[ConfigurationItem, [lessOf(s, less)]], [Incident, incidents.filter((i) => !filled(i.value, "cause") && happenedTo(i, s))]] });
        return [
          ...all.flatMap((s): readonly Item[] => {
            const ends = words(s, SUPPORT)[0], again = incidents.some((i) => filled(i.value, "cause") && happenedTo(i, s));
            // A day further off than the year a risk is judged over is not one yet.
            const found = [...(ends !== undefined && ends.slice(0, 10) <= aYearOn(f.today) ? [about(s, "no-more-fixes", [LIMIT])] : []), ...(filled(s.value, LIMIT) ? [about(s, "full", [SUPPORT])] : [])];
            return found.length || again || s.value["criticality"] !== "high" ? found : [about(s, "down", [SUPPORT, LIMIT])];
          }),
          ...incidents.filter((i) => filled(i.value, "cause")).flatMap((i): readonly Item[] => {
            const hit = all.filter((s) => happenedTo(i, s));
            return hit.length ? [{ about: `${i.id}-again`, from: [[ConfigurationItem, hit.map((s) => lessOf(s, [SUPPORT, LIMIT]))], [Incident, [i]]] }] : [];
          }),
        ];
      },
    },
  },
}];

/** Whether a service runs on a system, as either of the two says. Where neither says anything, it may. */
const runsOn = (service: Rec, system: Rec): boolean => {
  const its = words(service, "configuration_items[]"), theirs = words(system, "services[]");
  return its.includes(system.id) || theirs.includes(service.id) || (!its.length && !theirs.length);
};

export const resilience: readonly [Writing, How] = [specOf(writing, E8_3_1_9), {
  title: "Evaluate IT-related risks resiliency",
  parts: {
    [Audit.id]: {
      prompt: "Ask for this year's review of whether the systems could take the risks in the inputs. Name the services and systems it covers, the ones left for another time, and what they are held against. Do not say how it came out.",
      items: (read, f) => [{ about: `standing-up-to-risks-${f.today.slice(0, 4)}`, from: [[Risk, risksToSystems(read(Risk))], [ConfigurationItem, systems(read)], [Service, read(Service).filter(live)], [ContinuityPlan, read(ContinuityPlan).filter(live)]] }],
    },
    [AuditFinding.id]: {
      prompt: "Describe the one gap the inputs show: something with no second way in, or nobody having checked for one, a system that does not say what it needs, or no plan at all for getting back to work. Say what could happen because of it. Do not describe any other gap.",
      items: (read, f) => {
        const all = systems(read).filter((s) => s.value["kind"] !== "dependency"), services = read(Service).filter(live), written = read(ContinuityPlan), plans = written.filter(live), open = risksToSystems(read(Risk));
        const silent = all.filter((s) => !filled(s.value, "depends_on")).map((s): Item => ({ about: `what-${s.id}-needs`, from: [[Risk, open.filter((r) => concerned(r, ConfigurationItem, [s]).length)], [ConfigurationItem, [s]], [Service, services.filter((x) => runsOn(x, s))]] }));
        // A plan taken out of force this year was there for this year's review, so only the next one can miss it.
        const year = f.today.slice(0, 4), wasThere = written.some((p) => (words(p, "updated")[0] ?? year).startsWith(year));
        if (!plans.length && !wasThere) return [{ about: "no-plan-to-come-back", from: [[Risk, open], [ConfigurationItem, all], [Service, services]] }, ...silent];
        const single = plans.flatMap((p) => {
          const named = words(p, "risks[]"), theirs = open.filter((r) => allows(named, r.id));
          const gap = (about: string, plan: Rec, connection: readonly string[]): Item => {
            const parts = all.filter((s) => connection.length === 0 || words(s, "connection").some((c) => connection.includes(c)));
            return { about, from: [[ContinuityPlan, [plan]], [Risk, theirs], [ConfigurationItem, parts], [Service, services.filter((x) => parts.some((s) => runsOn(x, s)))]] };
          };
          const needs = valuesAt(p.value, "dependencies[]");
          if (!needs.length) return [gap(`second-way-in-${p.id}`, p, [])];
          return needs.filter((d) => !valuesAt(d, "single_point").includes(false)).map((d) => gap(`second-way-in-${p.id}-${String(valuesAt(d, "id")[0])}`, withOnly(p, "dependencies", [d]), valuesAt(d, "connection").map(String)));
        });
        return [...single, ...silent];
      },
    },
  },
}];
