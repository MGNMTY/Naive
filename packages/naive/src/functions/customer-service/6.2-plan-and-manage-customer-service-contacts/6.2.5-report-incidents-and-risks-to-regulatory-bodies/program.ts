// customer-service 6.2.5 "Report incidents and risks to regulatory bodies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_5 } from "./element.ts";
import { activity, changed, process, reaches } from "../../../../engine/program/program.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { raises } from "../../activity-tasks.ts";
import { eachStands, whenDue } from "../when-due.ts";
import { filingUnwanted, filingWanted } from "./filing-wanted.ts";

const asks = raises("6.2.5", { title: "Ask for the filing", reads: [Obligation], mayRead: [SupportCase, Recall], due: filingWanted, gone: filingUnwanted });

export const program = process(e6_2_5, {
  title: "Report incidents and risks to regulatory bodies",
  // APQC gives it no activity, so it holds one of its own.
  activities: {
    "6.2.5.N1": activity({
      title: "Report incidents and risks to regulatory bodies",
      entry: whenDue("a duty to give notice is not met yet, and a case names a harm or a recall stands", [Obligation], filingWanted, { by: "6.2.5", gone: filingUnwanted }),
      exit: eachStands("a filing is asked for each such duty", Request, [Obligation, SupportCase, Recall], filingWanted),
      // The helper numbers its tasks under 6.2.5, which the request names as its asker, and a task is numbered under its activity.
      tasks: Object.fromEntries(Object.entries(asks).map(([id, t]) => [id.replace("6.2.5.", "6.2.5.N1."), t])),
    }),
  },
  // A harm, a recall or a duty to give notice may be on its record from the first day, so a new record starts it as a changed one does.
  triggers: [
    { kind: "request" }, { kind: "record-state", type: SupportCase, state: "created" }, { kind: "record-state", type: Recall, state: "created" },
    reaches(Obligation, "created", { kind: ["notice"] }),
    changed(Obligation, ["kind", "authority", "due_date", "status"]), changed(SupportCase, ["harm", "product"]), changed(Recall, ["hazard", "product", "status"]),
  ],
});
