// assets 10.4.11 "Perform waste and hazardous goods management". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_11 } from "./element.ts";
import { askForEachRule } from "./10.4.11.2-maintain-awareness-of-and-communicate-regulatory-requirements/ask-for-each-rule.ts";
import { askForAnAudit } from "./10.4.11.4-manage-compliance-audits/ask-for-an-audit.ts";
import { openTheInspection } from "./10.4.11.5-recognize-need-to-disposition-hazardous-materials-waste/open-the-inspection.ts";
import { chooseHowItLeaves } from "./10.4.11.6-determine-disposition-and-associated-processing/choose-how-it-leaves.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { WasteManifest } from "../../../../records/types/waste-manifest.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

export const program = process(e10_4_11, {
  title: "Perform waste and hazardous goods management",
  activities: {
    "10.4.11.1": activity({
      title: "Maintain material safety data sheets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.2": askForEachRule,
    "10.4.11.3": activity({
      title: "Maintain hazardous material handling and disposal",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.4": askForAnAudit,
    "10.4.11.5": openTheInspection,
    "10.4.11.6": chooseHowItLeaves,
    "10.4.11.7": activity({
      title: "Manage disposition, disposal, reprocessing activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.11.8": activity({
      title: "Manage documentation and reporting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(HazardousSubstance, ["hazard_classes", "quantity", "expires", "location", "status"]), changed(Obligation, ["basis", "status"]), changed(Supplier, ["status"]), changed(WasteManifest, ["received", "discrepancy"]), changed(WorkOrder, ["performed"])],
  requires: { meetings: [E10_1_1] },
});
