// capabilities 13.8.5 "Prepare data". It does what ./writes.ts says of it: each gathered set that was cleaned gets a second
// entry, which names the set it was made from, every step taken and where the file is.

import { e13_8_5 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { versionOf } from "../../../../store/records.ts";
import { all, leftBehind } from "../../activity-parts.ts";
import { list } from "../study.ts";

const PREPARED = "prepared-from", SAID = ["rows", "columns", "steps", "odd_values", "file"] as const;
/** The sets in use that were gathered and not made from another set. */
const gathered = (f: Facts): readonly Rec[] => all(f, DataSet).filter((r) => r.value["status"] !== "retired" && !list(r, "made_from").length && !isPrepared(r));
const isPrepared = (r: Rec): boolean => r.id.startsWith(`${PREPARED}-`);
/** What a prepared set takes over as it stands from the set it was made from. A set that leaves one out has none to take over. */
const taken = (r: Rec): Readonly<Record<string, unknown>> => Object.fromEntries(["covers", "period", "about_people"].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]])));
const somethingGathered: Guard = { says: `${placeOf(DataSet)} holds a data set in use that was gathered`, reads: [placeOf(DataSet)], holds: (f) => gathered(f).length > 0 };

export const program = process(e13_8_5, {
  title: "Prepare data",
  activities: {
    "13.8.5.N1": activity({
      title: "Prepare data",
      entry: somethingGathered,
      exit: leftBehind("each set that was cleaned names the set it was made from, the steps taken and where the file is", [
        {
          record: DataSet, which: isPrepared, fields: ["id", "status", "title", "covers", "made_from", ...SAID],
          wrong: (r, f) => { const from = gathered(f).find((g) => r.id === `${PREPARED}-${g.id}`), lacks = from ? Object.keys(taken(from)).filter((k) => r.value[k] === undefined) : []; return lacks.length ? `has no ${lacks.join(", ")}, and the set it was made from does` : null; },
        },
      ]),
      tasks: {
        "13.8.5.N1.N1": leaving(task.code.compute({
          title: "Prepare the entry for each cleaned set", act: create(DataSet, "id", { ids: [PREPARED] }), reads: [DataSet],
          compute: (f) => gathered(f).map((r) => {
            const id = `${PREPARED}-${r.id}`;
            return { id, value: { id, status: "proposed", title: `Prepared: ${String(r.value["title"])}`, ...taken(r), made_from: [{ set: r.id, version: versionOf(r.value) }] } };
          }),
        }), SAID),
        "13.8.5.N1.N2": task.person({
          title: "Say how the set was prepared", act: create(DataSet, "id", { ids: [PREPARED] }), reads: [DataSet],
          asks: { id: "prepared", text: "What was done to clean and reshape this set, step by step, why, and how many rows did each step take out? How is a missing, doubtful or unusual value marked, and what was done with it? How many rows and how many variables does the finished set hold? Where is the finished file, and where is the code that made it? Say no when this set has not been prepared." },
          fill: SAID, confirm: {}, only: isPrepared,
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
});
