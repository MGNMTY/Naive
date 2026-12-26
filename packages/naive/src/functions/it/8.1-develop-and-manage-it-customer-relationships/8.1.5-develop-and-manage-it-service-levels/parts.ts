// What 8.1.5's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_1_5_1, E8_1_5_4, E8_1_5_6 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { FIGURE, inUse, isInside, needsOf, PROMISE, readsOn, said, saysOr, servicesOf, stands } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

/** What people asked of a service. A request that does not say which service it was about is no sign of what one needs. */
const asked = (read: Read, s: Rec): readonly Rec[] => read(ServiceRequest).filter((r) => stands(r) && said(r, "service").includes(s.id));

export const figuresNeeded: readonly [Writing, How] = [specOf(writing, E8_1_5_1), {
  title: "Understand IT service requirements",
  parts: {
    [Requirement.id]: {
      prompt: "Work out the one figure the people who use this service need most from it, such as its hours, its speed or how soon help comes. Take it from what they asked for and from who depends on the service. Tie it to the goal that would suffer if the service fell below it. In constrains, IT is written as it.",
      items: (read) => {
        const goals = read(Goal).filter(stands);
        return goals.length ? read(Service).filter(inUse).map((s): Item => ({ about: `${FIGURE}${s.id}`, from: [[Service, [s]], [Goal, goals], [ServiceRequest, asked(read, s)]] })) : [];
      },
      question: "What does your work need from this service, with a figure in it, such as the hours it has to be there? Who agrees when that figure may be lowered?",
    },
  },
}];

export const promises: readonly [Writing, How] = [specOf(writing, E8_1_5_4), {
  title: "Define service level agreement",
  parts: {
    [ServiceLevel.id]: {
      prompt: "Draft what the business's own people are promised about this service. Give each thing they need one line to keep and a way to measure it. Draw the line at what the work needs, unless a reading shows that the service has never come near it. Do not promise anything outside the hours the service is watched, and say where nobody knows yet whether a line can be kept.",
      items: (read) => read(Service).filter((s) => inUse(s) && saysOr(s, "kind", "internal")).flatMap((s): readonly Item[] => {
        const needs = needsOf(s, read(Requirement)), readings = read(MetricReading).filter((r) => readsOn(r, s) && said(r, "source").length > 0);
        return needs.length ? [{ about: `${PROMISE}${s.id}`, from: [[Service, [s]], [Requirement, needs], [MetricReading, readings]], settled: { kind: "internal", name: said(s, "name")[0], owner: said(s, "owner")[0] } }] : [];
      }),
      question: "Which line should this service keep, over a week, a month or longer? What does not count as a miss, and how often do you want to see the results?",
    },
  },
}];

export const settledPromises: readonly [Writing, How] = [specOf(writing, E8_1_5_6), {
  title: "Negotiate and establish service level agreements",
  parts: {
    [ServiceLevel.id]: {
      prompt: "Set out for the two sides what was asked for beside what is offered, and what the people let down by a miss would get. Inside a business that is an explanation and a fix, and seldom money. Do not agree to anything for them.",
      items: (read) => read(ServiceLevel).filter(isInside).flatMap((p): readonly Item[] => {
        const services = servicesOf(p, read(Service)).filter(inUse), needs = read(Requirement).filter((r) => services.some((s) => needsOf(s, [r]).length));
        return services.length ? [{ about: p.id, from: [[ServiceLevel, [p]], [Service, services], [Requirement, needs]] }] : [];
      }),
      question: "Do both the people who use this service and whoever runs it agree to this promise? Say which line they settled on, what happens after a miss, and the first day it counts.",
      yes: () => ({ status: "approved" }),
    },
  },
}];
