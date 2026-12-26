// What 8.7.5's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_7_5_10, E8_7_5_2, E8_7_5_3, E8_7_5_4, E8_7_5_6, E8_7_5_7 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { asked, groupedBy, inUse, lastDayOf, linesOf, linked, mayBeAbout, stands, wordsAt } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

export const supportRoles: readonly [Writing, How] = [specOf(writing, E8_7_5_2), {
  title: "Determine required support resource levels, responsibilities, and capabilities",
  parts: {
    [TeamPlan.id]: {
      prompt: "Work out which kinds of help with IT nobody on the team takes care of yet, from the services and the requests that came in. Ask for a role for that work, or for more hands in a role that has too few. Do not ask again for a role that is filled and covers the work.",
      items: (read) => { const services = read(Service).filter(inUse), requests = read(ServiceRequest).filter(asked); return services.length || requests.length ? [{ about: "it-support-roles", from: [[Service, services], [ServiceRequest, requests], [TeamPlan, read(TeamPlan)]] }] : []; },
    },
    [Skill.id]: {
      prompt: "People asked for this kind of help. Name the one thing a support role must be able to do to give it, and say that it is wanted only if the list of skills does not tie it to that role yet. Do not list several skills.",
      // One for each kind of help people have really asked for.
      items: (read) => groupedBy(read(ServiceRequest).filter(asked), (r) => String(r.value["kind"])).map(([kind, requests]) => ({
        about: `to-settle-${kind}-requests`, from: [[ServiceRequest, requests], [Service, read(Service).filter((s) => inUse(s) && requests.some((r) => mayBeAbout(r, s)))], [TeamPlan, read(TeamPlan)]],
      })),
    },
  },
}];

/** Whether a person may have asked for help because of a failure: about a service it hit, and between its start and its end, as far as the two say. */
const askedBecauseOf = (request: Rec, failure: Rec): boolean => {
  const at = wordsAt(request, "requested_at")[0], [from, to] = [wordsAt(failure, "started_at")[0] ?? wordsAt(failure, "reported_at")[0], wordsAt(failure, "resolved_at")[0]];
  return linked(wordsAt(request, "service"), wordsAt(failure, "services")) && (at === undefined || ((from === undefined || Date.parse(at) >= Date.parse(from)) && (to === undefined || Date.parse(at) <= Date.parse(to))));
};
/** How long an answer is trusted before somebody reads it again. */
const REREAD_AFTER_DAYS = 180;
const answersOwed = (read: Read, f: Facts): readonly Item[] => {
  const id = (r: Rec): string => `answer-to-${r.id}`, written = new Set((f.records.get(placeOf(KnowledgeArticle)) ?? []).map((a) => a.id));
  // A report that was withdrawn asks for no article. One that was written before then is still the answer to that report.
  const settled = read(Incident).filter((i) => wordsAt(i, "resolution").length > 0 && (stands(i) || written.has(id(i))));
  const requests = read(ServiceRequest).filter((r) => wordsAt(r, "fulfilment").length > 0), of = (i: Rec): readonly Rec[] => requests.filter((r) => askedBecauseOf(r, i));
  const about = [...settled.map((i): Pick<Item, "about" | "from"> => ({ about: id(i), from: [[Incident, [i]], [ServiceRequest, of(i)]] })), ...requests.filter((r) => !settled.some((i) => askedBecauseOf(r, i))).map((r): Pick<Item, "about" | "from"> => ({ about: id(r), from: [[ServiceRequest, [r]]] }))];
  return about.map((x) => ({ ...x, settled: { review_due: addDays(f.today.slice(0, 10), REREAD_AFTER_DAYS) } }));
};

export const answers: readonly [Writing, How] = [specOf(writing, E8_7_5_3), {
  title: "Maintain service support knowledge repository",
  parts: {
    [KnowledgeArticle.id]: {
      prompt: "This problem was settled. Write the answer down so that the next person who has it can settle it alone: the question as they would ask it, and the steps that worked in the order they were taken. Leave out names and anything private. Do not add steps that nobody took.",
      items: answersOwed,
      question: "Is this answer right? Who may read it: only your team, your customers too, or anybody? Keep it inside when the steps show how a system is guarded.",
      yes: () => ({ status: "approved" }),
    },
  },
}];

/** Whether some role needs a skill better than anybody here has it. */
const falls = (skill: Rec): boolean => linesOf(skill, "needed_by").some((n) => !linesOf(skill, "held_by").some((h) => Number(h["level"] ?? 0) >= Number(n["level"] ?? 0)));
/** The quarter a day is in, by its name and its last month. */
const quarterOf = (day: string): { readonly name: string; readonly last: string } => { const year = day.slice(0, 4), n = Math.ceil(Number(day.slice(5, 7)) / 3); return { name: `${year}-q${n}`, last: `${year}-${String(n * 3).padStart(2, "0")}` }; };

export const learning: readonly [Writing, How] = [specOf(writing, E8_7_5_4), {
  title: "Maintain service support learning",
  parts: {
    [TrainingPlan.id]: {
      named: ["it-support-learning-"],
      prompt: "Plan what the people and agents who give help with IT have to learn this quarter. Take only the skills a role needs to give that help, and the changes and failures they can practice on. Leave out what everybody else has to learn about a changed system.",
      items: (read, f) => {
        const gaps = read(Skill).filter((s) => stands(s) && falls(s)), quarter = quarterOf(f.today);
        return gaps.length ? [{
          about: `it-support-learning-${quarter.name}`, settled: { ends: lastDayOf(quarter.last) },
          from: [[Skill, gaps], [ChangeRequest, read(ChangeRequest).filter((c) => stands(c) && c.value["status"] !== "fulfilled")], [Postmortem, read(Postmortem).filter((p) => wordsAt(p, "lessons").length > 0)]],
        }] : [];
      },
      question: "How should each of these be learned: with somebody who can do it, in a course, or alone? What does a helper have to pass before they answer alone, and how many working hours may it take in all?",
    },
  },
}];

export const passingUp: readonly [Writing, How] = [specOf(writing, E8_7_5_6), {
  title: "Define IT escalation mechanisms",
  parts: {
    [Process.id]: {
      prompt: "Ask for one written way to pass an IT problem up to somebody who can decide it. Give each level a role and the sign or the waiting time that sends the problem on, and end with the founder. Do not write how a problem is solved.",
      items: (read) => { const services = read(Service).filter(inUse); return services.length ? [{ about: "passing-an-it-problem-up", from: [[Service, services], [TeamPlan, read(TeamPlan)], [Postmortem, read(Postmortem).filter((p) => wordsAt(p, "contributing_causes").length > 0)]] }] : []; },
    },
  },
}];

/** A record that holds a list, with only the lines that count. None where no line does. */
const withLines = (rs: readonly Rec[], field: string, keep: (_line: Readonly<Record<string, unknown>>) => boolean): readonly Rec[] => rs.flatMap((r) => { const lines = linesOf(r, field).filter(keep); return lines.length ? [{ ...r, value: { ...r.value, [field]: lines } }] : []; });
const linesIn = (rs: readonly Rec[], field: string) => rs.flatMap((r) => linesOf(r, field));

export const rosterAndDoor: readonly [Writing, How] = [specOf(writing, E8_7_5_7), {
  title: "Manage IT service support resources",
  parts: {
    [ShiftSchedule.id]: {
      prompt: "Several share the work of helping with IT, so somebody has to know whose turn it is. Say what the roster has to cover this month and when most people ask. Never give a person more hours than they have for the business. Where a roster stands and its roles are gone from the inputs, give their stretches to a person.",
      items: (read, f) => {
        // Nobody is put down who has not said how many hours they have, and no role that is empty or does not say who holds it.
        const people = withLines(read(People), "people", (p) => typeof p["hours_per_week"] === "number"), roles = withLines(read(TeamPlan), "roles", (r) => r["status"] === "filled" && r["occupant"] !== undefined);
        // Those who help are the ones who have picked requests up. Where no request says who did, any agent may, and the founder always does.
        const requests = read(ServiceRequest).filter(asked), known = new Set(requests.flatMap((r) => wordsAt(r, "assigned_to")));
        const helpers = known.size || linesIn(roles, "roles").filter((r) => r["occupant"] === "agent").length + Math.max(1, linesIn(people, "people").length), month = f.today.slice(0, 7);
        // A roster that stands for this month is looked at again also when there is nobody left to share the work with.
        const about = `it-support-${month}`, drawn = (f.records.get(placeOf(ShiftSchedule)) ?? []).some((r) => r.id === about && stands(r));
        return drawn || (roles.length && helpers > 1) ? [{
          about, settled: { ends: lastDayOf(month) },
          from: [[TeamPlan, roles], ...(people.length ? [[People, people] as const] : []), [Service, read(Service).filter(inUse)], [ServiceRequest, requests]],
        }] : [];
      },
      question: "Who is on duty and when, in which time zone, and who steps in when somebody drops out? Say yes only once the people named have agreed to their hours.",
      yes: () => ({ status: "approved" }),
    },
    [Service.id]: {
      prompt: "People need one place to ask for help with this service. Only a person can name it.",
      items: (read) => read(Service).filter(inUse).map((s) => ({ about: s.id, from: [[Service, [s]], [TeamPlan, read(TeamPlan)]] })),
      question: "Where should somebody go when this does not work or they need something: which address, chat or form? Who reads what arrives there?",
    },
  },
}];

export const measures: readonly [Writing, How] = [specOf(writing, E8_7_5_10), {
  title: "Monitor IT service support performance",
  parts: {
    [Metric.id]: {
      named: ["hours-to-settle-requests-"],
      prompt: "Help with this service has to be judged by one figure: how many hours pass until what is in the inputs is settled. Write out the sum, so that anybody gets the same figure from the same records, and count what is still open by its age so far. Do not set the line to meet.",
      items: (read) => read(Service).filter(inUse).flatMap((s): readonly Item[] => {
        const failures = read(Incident).filter((i) => stands(i) && wordsAt(i, "services").includes(s.id));
        return [
          { about: `hours-to-settle-requests-${s.id}`, settled: { unit: "hours", sources: [placeOf(ServiceRequest)] }, from: [[Service, [s]], [ServiceRequest, read(ServiceRequest).filter((r) => asked(r) && mayBeAbout(r, s))]] },
          // A measure for failures begins with the first one that names the service.
          ...(failures.length ? [{ about: `hours-to-end-failures-${s.id}`, settled: { unit: "hours", sources: [placeOf(Incident)] }, from: [[Service, [s]], [Incident, failures]] as const }] : []),
        ];
      }),
      question: "What do you want to know from this figure, and how often will you look at it? How many hours are still fine, at how many would you change something, and who answers for it?",
    },
  },
}];
