// assets 10.4.9 "Provide government reporting". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e10_4_9 } from "./element.ts";
import { askForEachReturn } from "./ask-for-each-return.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { E10_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { WasteManifest } from "../../../../records/types/waste-manifest.record.ts";

export const program = process(e10_4_9, {
  title: "Provide government reporting",
  activities: { "10.4.9.N1": askForEachReturn },
  triggers: [{ kind: "request" }, changed(Obligation, ["due_date", "basis", "status"]), changed(FixedAsset, ["cost", "status"]), changed(WasteManifest, ["wastes", "received"]), changed(Lease, ["status"])],
  requires: { meetings: [E10_1_1] },
  writes: [DecisionRecord],
});
