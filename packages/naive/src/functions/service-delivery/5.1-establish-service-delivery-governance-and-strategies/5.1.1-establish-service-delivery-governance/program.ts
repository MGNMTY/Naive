// service-delivery 5.1.1 "Establish service delivery governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_1_1 } from "./element.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";
import { all, raising, ref } from "../../raises.ts";

export const program = process(e5_1_1, {
  title: "Establish service delivery governance",
  activities: {
    "5.1.1.1": activity({
      title: "Set up and maintain service delivery governance and management system",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "5.1.1.1.N1": task.hole("Learn the venture's services and engagements", "intake carried from service-delivery/intake; tasks not written yet"),
      },
    }),
    "5.1.1.2": activity({
      title: "Manage service delivery performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.1.3": activity({
      title: "Manage service delivery development and direction",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.1.4": raising("5.1.1.4", "Solicit feedback from customer on service delivery satisfaction", [{
      raises: "requests", title: "Ask for a survey of each customer whose job closed", needs: [ServiceEngagement], names: ["wants-survey-"],
      wanted: (f) => all(f, ServiceEngagement).filter((e) => e.value["status"] === "closed").map((e) => ({
        wants: Survey, subject: e.id, about: `how satisfied the customer of ${String(e.value["title"])} is with what was delivered${e.value["closed_on"] ? "" : ". The day it closed is not recorded"}`, basis: [ref(ServiceEngagement, e)],
      })),
    }]),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
});
