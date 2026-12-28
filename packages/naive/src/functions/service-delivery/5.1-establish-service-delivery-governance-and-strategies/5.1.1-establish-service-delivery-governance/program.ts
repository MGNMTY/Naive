// service-delivery 5.1.1 "Establish service delivery governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_1_1 } from "./element.ts";
import { activity, process, unchecked, unwritten, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";
import { all, raising, ref, type Reason } from "../../raises.ts";

const offered = (f: Facts): readonly Rec[] => all(f, ServiceOffer).filter((o) => o.value["status"] === "offered");
const active = (f: Facts): readonly Rec[] => all(f, Goal).filter((g) => g.value["status"] === "active");
const context = (claim: string, ...from: readonly string[]): Reason => ({ claim, kind: "context", from });

export const program = process(e5_1_1, {
  title: "Establish service delivery governance",
  activities: {
    "5.1.1.1": raising("5.1.1.1", "Set up and maintain service delivery governance and management system", [{
      raises: "decisions", title: "Ask who governs the delivery of the services offered", needs: [ServiceOffer], mayRead: [Goal], names: ["delivery-governance"],
      wanted: (f) => {
        const offers = offered(f);
        return offers.length ? [{
          id: "delivery-governance", question: "Who approves a change of scope, signs off a deliverable and may change an offer?", options: ["each offer's owner", "the founder for all three"], class: "ownership-or-control",
          reasons: [
            ...offers.map((o) => context(o.value["owner"] ? `${String(o.value["name"])} is answered for by ${String(o.value["owner"])}` : `${String(o.value["name"])} has no owner, so only the founder can take it`, ref(ServiceOffer, o))),
            ...active(f).map((g) => context(`The business has a ${String(g.value["kind"])} goal: ${String(g.value["statement"])}`, ref(Goal, g))),
          ],
        }] : [];
      },
    }]),
    "5.1.1.2": activity({
      title: "Manage service delivery performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.1.3": raising("5.1.1.3", "Manage service delivery development and direction", [{
      raises: "decisions", title: "Ask where each service whose review has come, or whose customers were asked, should go", needs: [ServiceOffer], mayRead: [Goal, Survey], names: ["delivery-direction-"],
      wanted: (f) => {
        // A survey names no offer, so one that closed speaks for every service.
        const goals = active(f), closed = all(f, Survey).filter((s) => s.value["status"] === "completed");
        const shared = [
          ...(goals.length ? goals.map((g) => context(`The business has the goal: ${String(g.value["statement"])}`, ref(Goal, g))) : [context("no goal was found to weigh the service against")]),
          ...(closed.length ? closed.map((s) => context(`${String(s.value["name"])} closed${s.value["closes"] ? ` on ${String(s.value["closes"])}` : ""}`, ref(Survey, s))) : [context("no customer was asked in a survey that has closed")]),
        ];
        return offered(f).filter((o) => closed.length > 0 || String(o.value["review_due"] ?? "") <= f.today).map((o) => ({
          id: `delivery-direction-${o.id}`, question: `Should ${String(o.value["name"])} grow, change, stay as it is or be retired?`, options: ["grow", "change", "keep", "retire"], class: "change-direction",
          reasons: [context(`${String(o.value["name"])} ${o.value["review_due"] ? `is due for review on ${String(o.value["review_due"])}` : "has no date for its review"}`, ref(ServiceOffer, o)), ...shared],
        }));
      },
    }]),
    "5.1.1.4": raising("5.1.1.4", "Solicit feedback from customer on service delivery satisfaction", [{
      raises: "requests", title: "Ask for a survey of each customer whose job closed", needs: [ServiceEngagement], names: ["wants-survey--service-engagement--"],
      wanted: (f) => all(f, ServiceEngagement).filter((e) => e.value["status"] === "closed").map((e) => ({
        wants: Survey, subject: { type: ServiceEngagement, id: e.id }, about: `how satisfied the customer of ${String(e.value["title"])} is with what was delivered${e.value["closed_on"] ? "" : ". The day it closed is not recorded"}`, basis: [ref(ServiceEngagement, e)],
      })),
    }]),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
});
