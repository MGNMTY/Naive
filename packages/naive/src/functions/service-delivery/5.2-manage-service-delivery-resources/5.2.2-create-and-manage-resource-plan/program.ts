// service-delivery 5.2.2 "Create and manage resource plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_2_2 } from "./element.ts";
import { activity, process, unchecked, unwritten, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Requisition } from "../../../../records/types/requisition.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { all, decisionNow, raising, ref } from "../../raises.ts";
import { inOrder, jobOf, sum, touches, weekOf } from "../hours.ts";

const NOT_KNOWN = "not known";
const offered = (f: Facts) => inOrder(f, ServiceOffer).flatMap((r) => { const offer = r.value as unknown as ServiceOffer; return offer.status === "offered" ? [{ r, offer, skills: offer.skills ?? [] }] : []; });
/** Every place on every engagement, with the days it takes: its own, or else the engagement's. */
const places = (f: Facts) => inOrder(f, ServiceEngagement).flatMap((r) => {
  const job = jobOf(r);
  return (job.assignments ?? []).map((place) => ({ r, job, place, from: place.starts ?? job.start ?? null, to: place.ends ?? job.end ?? null }));
});
type Held = ReturnType<typeof places>[number];
/** The place that takes a person past the hours they give, counting their places in the order they begin. Null when none does. */
const pastHours = (theirs: readonly Held[], gives: number): Held | null => {
  let hours = 0;
  return theirs.toSorted((a, b) => (a.from ?? "").localeCompare(b.from ?? "") || a.job.id.localeCompare(b.job.id) || a.place.id.localeCompare(b.place.id)).find((p) => (hours += p.place.hours_per_week ?? 0) > gives) ?? null;
};
const uncovered = (f: Facts) => places(f).filter((p) => !p.place.holder);
const coverId = (p: { readonly r: Rec; readonly place: { readonly id: string } }): string => `cover-${p.r.id}-${p.place.id}`;
const people = (f: Facts) => all(f, People).flatMap((r) => (r.value as unknown as People).people);

export const program = process(e5_2_2, {
  title: "Create and manage resource plan",
  activities: {
    "5.2.2.1": raising("5.2.2.1", "Define and manage skills taxonomy", [{
      raises: "requests", title: "Ask for each skill an offer needs and the register does not hold", needs: [ServiceOffer], mayRead: [Skill], names: ["wants-skill--skill--"],
      wanted: (f) => {
        const held = new Set(all(f, Skill).filter((s) => s.value["status"] !== "retired").map((s) => s.id)), offers = offered(f);
        return [...new Set(offers.flatMap((o) => o.skills.map((s) => s.skill)))].filter((id) => !held.has(id)).toSorted().map((id) => {
          const needing = offers.filter((o) => o.skills.some((s) => s.skill === id));
          const needs = needing.map(({ offer, skills }) => { const level = Math.max(0, ...skills.map((s) => s.skill === id ? s.level ?? 0 : 0)); return `${offer.name} needs at ${level ? `level ${level}` : `a level that is ${NOT_KNOWN}`}`; });
          return { wants: Skill, subject: { type: Skill, id }, about: `the skill ${id}, which ${needs.join(" and ")}`, basis: needing.map((o) => ref(ServiceOffer, o.r)) };
        });
      },
    }], (f) => offered(f).filter((o) => !o.skills.length).map((o) => `${o.offer.name} names no skill it needs`)),
    "5.2.2.2": activity({
      title: "Create resource plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.3": raising("5.2.2.3", "Match resource demand with capacity, skills, and capabilities", [{
      raises: "decisions", title: "Put each place nobody holds to a person", needs: [ServiceEngagement], mayRead: [Budget], names: ["cover-"],
      wanted: (f) => uncovered(f).filter((p) => p.job.status === "active").map((p) => {
        const { r, job, place } = p, skills = (place.skills ?? []).map((s) => s.level ? `${s.skill} at level ${s.level}` : s.skill), from = p.from ?? f.today;
        // A budget covers whole months, so one that holds the first or the last day of the place could pay for it.
        const budgets = inOrder(f, Budget).filter((b) => { const { start, end } = b.value as unknown as Budget; return end >= from.slice(0, 7) && (!p.to || start <= p.to.slice(0, 7)); });
        return {
          id: coverId(p), question: `How should we cover ${place.role} on ${job.title}?`, options: ["hire", "subcontract", "defer the work", "decline the work"] as const, class: "spend-money",
          reasons: [
            { claim: `Nobody holds ${place.role}. Its hours a week are ${place.hours_per_week ?? NOT_KNOWN}. ${skills.length ? `It takes ${skills.join(", ")}` : "It names no skill"}.`, kind: "context" as const, from: [ref(ServiceEngagement, r)] },
            ...budgets.map((b) => ({ claim: `The budget ${String(b.value["title"])} covers its days and could pay for it.`, kind: "context" as const, from: [ref(Budget, b)] })),
            ...(budgets.length ? [] : [{ claim: "For these days no budget was found, so the cost is not known to be covered.", kind: "context" as const, from: [] }]),
          ],
        };
      }),
    }]),
    "5.2.2.4": raising("5.2.2.4", "Collaborate with suppliers and partners to supplement skills and capabilities", [{
      raises: "requests", title: "Ask for a supplier for each place a person decided to subcontract", needs: [DecisionRecord, ServiceEngagement], mayRead: [Supplier], names: ["wants-requisition--service-engagement--"],
      wanted: (f) => {
        const decided = new Map(all(f, DecisionRecord).filter((d) => d.value["status"] === "decided" && d.value["answer"] === "subcontract").map((d) => [d.id, d]));
        return uncovered(f).filter((p) => p.job.status !== "closed" && p.job.status !== "cancelled").flatMap((p) => {
          const { r, job, place } = p, decision = decided.get(decisionNow(f, coverId(p))), needs = new Set([place.role, ...(place.skills ?? []).map((s) => s.skill)]);
          if (!decision) return [];
          const suppliers = inOrder(f, Supplier).filter((s) => { const v = s.value as unknown as Supplier; return v.status === "approved" && v.supplies.some((x) => needs.has(x)); });
          return [{
            wants: Requisition, subject: { type: ServiceEngagement, id: `${r.id}-${place.id}` }, basis: [ref(DecisionRecord, decision), ...suppliers.map((s) => ref(Supplier, s))],
            // Its own days only: the engagement's are not what a supplier would be asked to give.
            about: `a supplier for ${place.role} on ${job.title}: ${place.hours_per_week ?? NOT_KNOWN} hours a week from ${place.starts ?? NOT_KNOWN} to ${place.ends ?? NOT_KNOWN}`,
          }];
        });
      },
    }]),
    "5.2.2.5": activity({
      title: "Identify critical resources and supplier capacity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.6": raising("5.2.2.6", "Monitor and manage resource capacity and availability", [{
      raises: "requests", title: "Ask for shifts for each person assigned more hours than they give", needs: [People, ServiceEngagement], names: ["wants-shift-schedule--service-engagement--"],
      wanted: (f) => {
        const days = weekOf(f.today), week = places(f).filter((p) => p.job.status === "active" && touches(days, p.from, p.to));
        return people(f).flatMap((person) => {
          const theirs = week.filter((p) => p.place.holder?.kind === "person" && p.place.holder.id === person.id), hours = sum(theirs.map((p) => p.place.hours_per_week ?? 0));
          if (person.hours_per_week === undefined) return [];
          // A request never names a person, so it is about the place that takes them past their hours.
          const past = pastHours(theirs, person.hours_per_week);
          if (!past) return [];
          const unknown = theirs.filter((p) => p.place.hours_per_week === undefined).map((p) => `${p.place.role} on ${p.job.title}`);
          return [{
            wants: ShiftSchedule, subject: { type: ServiceEngagement, id: `${past.job.id}-${past.place.id}` }, basis: [ref(People, person), ...new Set(theirs.map((p) => ref(ServiceEngagement, p.r)))],
            about: `shifts for ${person.name}, who is assigned ${hours} hours a week and gives ${person.hours_per_week}${unknown.length ? `. Left out, because its hours are ${NOT_KNOWN}: ${unknown.join(", ")}` : ""}`,
          }];
        });
      },
    }], (f) => people(f).filter((p) => p.hours_per_week === undefined).map((p) => `${p.name} is not judged, because the hours they give are ${NOT_KNOWN}`)),
  },
  triggers: [{ kind: "request" }],
});
