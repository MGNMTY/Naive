// assets 10.4.10 "Perform abandonment". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_10 } from "./element.ts";
import { askForTheDutyToWatch } from "./10.4.10.3-monitor-site-for-duration-of-time-required-by-regulators/ask-for-the-duty-to-watch.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permit } from "../../../../records/types/permit.record.ts";

export const program = process(e10_4_10, {
  title: "Perform abandonment",
  activities: {
    "10.4.10.1": activity({
      title: "Demolish and secure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.10.2": activity({
      title: "Restore site",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "10.4.10.3": askForTheDutyToWatch,
    "10.4.10.4": activity({
      title: "Prepare handover to new operator or landowner",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(Permit, ["conditions", "status"]), changed(Lease, ["status", "end"]), changed(Obligation, ["status"])],
  requires: { meetings: [E10_1_1] },
  writes: [Lease, FixedAsset, DecisionRecord],
});
