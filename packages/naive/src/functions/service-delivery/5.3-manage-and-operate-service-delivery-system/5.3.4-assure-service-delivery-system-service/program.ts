// service-delivery 5.3.4 "Assure service delivery system service". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// APQC names no activity under this process, so its activities are numbered N1 to N3. A request names the element that
// raised it by an APQC number, and only the process has one, so every request here is from 5.3.4.
//
// What is known comes first: N1 and N2 ask for what the records already show, and only then is a person asked why a run
// fell short (N3). A remedy can hang on that answer, so N3 asks for the remedies again once it has it.

import { e5_3_4 } from "./element.ts";
import { tellTheClientRule } from "./behind-on-a-promise.ts";
import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, allOf, process, reaches, task, type Activity, type Guard, type Rec, type Task } from "../../../../engine/program/program.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { all, raising, ref, type Requests } from "../../raises.ts";
import { runOf, SHORTFALL, shortfallProblem } from "../5.3.3-operate-service-delivery-system/what-a-run-says.ts";
import { performanceIn } from "./performance.ts";
import { causeless, notJudged, remediesWanted, tellingsWanted } from "./promises.ts";

/** A promise can fail on an engagement or on a run, so either is enough to begin. With neither, the engagement is asked for, as was agreed. */
const either: Guard = { says: "a service engagement or a service run exists", reads: [placeOf(ServiceEngagement)], holds: (f) => all(f, ServiceEngagement).length + all(f, ServiceRun).length > 0 };
/** The activity that raises one kind of request, with its tasks numbered under it. */
const raises = (at: string, title: string, part: Omit<Requests, "raises" | "needs">, leftOut: Parameters<typeof raising>[3]): Activity => {
  const a = raising("5.3.4", title, [{ ...part, raises: "requests", needs: [ServiceEngagement] }], leftOut);
  return { ...a, entry: either, tasks: Object.fromEntries(Object.values(a.tasks).map((t, n) => [`${at}.N${n + 1}`, t.kind === "person" ? { ...t, asks: { ...t.asks, id: `${at}.N${n + 1}.withdraw` } } : t])) };
};
const remedies = raises("5.3.4.N1", "Ask for each remedy a customer is owed", {
  title: "Ask for the remedy of each broken promise", mayRead: [ServiceRun, ServiceLevel], names: ["wants-invoice--service-engagement--", "wants-invoice--service-run--"], wanted: remediesWanted,
}, (f) => [...notJudged(f), ...causeless(f)]);

const fellShort = (r: Rec): boolean => ["missed", "interrupted"].includes(runOf(r).status ?? "due") && !runOf(r).shortfall;
/** The same task where a run is enough, so it begins without an engagement. */
const onARun = (t: Task): Task => t.kind === "compute" ? { ...t, needs: [] } : t;
const AT = "5.3.4.N3";
const causes = activity({
  title: "Say why each run fell short",
  // A business with no run has nothing to say here, and nobody is asked for one.
  entry: { says: "nothing has to be there first", reads: [], holds: () => true },
  exit: allOf({ says: "every run that fell short says why, and each promise has been counted", reads: [ServiceRun, ServiceEngagement, ServiceLevel].map(placeOf), check: (f) => {
    const lacks = all(f, ServiceRun).filter(fellShort).map((r) => ref(ServiceRun, r));
    return lacks.length ? { ok: false, why: `${lacks.join(", ")} fell short and nobody has said why` } : { ok: true, why: performanceIn(f).join("; ") || "no promise is in force" };
  } }, remedies.exit),
  tasks: {
    [`${AT}.N1`]: task.person({
      title: "Say why a run fell short", act: modify(ServiceRun, ["shortfall"]), reads: [], mayRead: [ServiceRun, ServiceLevel],
      asks: { id: `${AT}.N1.cause`, text: `This run fell short of what was sold, and nobody has said why. ${SHORTFALL} When nobody knows the cause, say other. A customer who caused it is owed no remedy. No writes nothing.` },
      only: fellShort, confirm: {}, fill: ["shortfall"], refuses: shortfallProblem,
      shows: (r) => { const run = runOf(r); return `${run.offer} for ${run.customer}, due at ${run.due}, was ${run.status === "missed" ? "missed" : `stopped part way: ${run.interruptions?.map((x) => x.what).join("; ") || "nobody said by what"}`}.`; },
    }),
    [`${AT}.N2`]: onARun(remedies.tasks["5.3.4.N1.N1"]!),
  },
});

export const program = process(e5_3_4, {
  title: "Assure service delivery system service",
  // Nothing here is drafted, so a second try would only put the same question again.
  maxTries: 1,
  activities: {
    "5.3.4.N1": remedies,
    "5.3.4.N2": raises("5.3.4.N2", "Ask for each customer who was let down to be told", {
      title: "Ask for the customer to be told of each broken promise", mayRead: [ServiceRun], names: ["wants-interaction--service-engagement--", "wants-interaction--service-run--"], wanted: tellingsWanted,
    }, notJudged),
    "5.3.4.N3": causes,
  },
  unplaced: [tellTheClientRule],
  triggers: [{ kind: "request" }, reaches(ServiceRun, "missed", {})],
});
