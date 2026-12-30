// customer-service 6.4.4 "Submit regulatory reports". packages/naive/importers/generate-programs.ts wrote its skeleton from
// the element tree (B15, EE-340). No activity stands under the process, so it holds one, numbered under it. Its
// specification is the row 6.4.4 of silent-activities/specified.ts.

import { e6_4_4 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, anyOf, changed, has, process, reaches } from "../../../../engine/program/program.ts";
import { raises, standing } from "../../activity-tasks.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { dueReports, NEEDS, noLongerOwed, nothingOwed } from "./due-reports.ts";

const asks = raises("6.4.4", { title: "Ask for the report the regulator is owed", reads: NEEDS, due: dueReports, gone: noLongerOwed });

export const program = process(e6_4_4, {
  title: "Submit regulatory reports",
  activities: {
    "6.4.4.N1": activity({
      title: "Submit regulatory reports",
      entry: has(placeOf(Obligation), placeOf(Recall)),
      exit: anyOf(standing("each report that is owed was asked for", Request, NEEDS, dueReports, "no report is owed"), nothingOwed),
      // The helper numbers its tasks under 6.4.4, which the request names as its asker, and check-programs wants them under the activity.
      tasks: Object.fromEntries(Object.entries(asks).map(([id, t]) => [id.replace("6.4.4.", "6.4.4.N1."), t])),
    }),
  },
  // Of the duties, only one to report starts it, so a changed tax or licence never asks a business about a recall it does not have.
  // The duty and the recall may be complete on the day they are written, so a new record starts it as a changed one does.
  triggers: [
    { kind: "request" }, { kind: "record-state", type: Obligation, fields: ["title", "kind", "authority", "due_date", "status"], where: { kind: ["report"] } },
    reaches(Obligation, "created", { kind: ["report"] }), { kind: "record-state", type: Recall, state: "created" },
    changed(Recall, ["units", "notified", "remedied", "status"]),
  ],
});
