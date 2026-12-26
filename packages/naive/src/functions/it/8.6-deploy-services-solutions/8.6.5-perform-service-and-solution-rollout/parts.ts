// What 8.6.5's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_6_5_1 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

type Line = Readonly<Record<string, unknown>>;
const linesOf = (r: Rec, field: string): readonly Line[] => { const v = r.value[field]; return Array.isArray(v) ? v as readonly Line[] : []; };
const wordsOf = (v: unknown): readonly string[] => (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === "string" && x !== "");
const slug = (words: string): string => words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** One person in one session of a plan: a session is one way the plan closes a need, and everyone who has the need is in it. */
type Seat = { readonly id: string; readonly person: string; readonly need: Line; readonly session: Line };
const seatsOf = (plan: Rec): readonly Seat[] => linesOf(plan, "actions").flatMap((session) => linesOf(plan, "needs").filter((n) => n["id"] === session["need"]).flatMap((need) =>
  wordsOf(need["people"]).map((person) => ({ id: `${plan.id}-${slug(String(session["id"]))}-${slug(person)}`, person, need, session }))));
/** The day of a session, or of the plan it is in, where one of the two says it. */
const dayOf = (plan: Rec, session: Line): string | undefined => wordsOf([session["starts"], plan.value["starts"]])[0]?.slice(0, 10);

const recordOf = (f: Facts, id: string): Rec | undefined => f.records.get(placeOf(TrainingRecord))?.find((r) => r.id === id);

/** Whether a release is out where people can try it, and may be the one a plan is about: 8.6.2.5 names a plan after its change. */
const maybeOf = (plan: Rec, release: Rec): boolean => {
  const { status } = release.value, changes = wordsOf(release.value["changes"]);
  return (status === undefined || status === "running" || status === "completed") && (!changes.length || !plan.id.startsWith("learning-") || changes.some((c) => plan.id === `learning-${c}`));
};

export const whoWasTrained: readonly [Writing, How] = [specOf(writing, E8_6_5_1), {
  title: "Conduct IT training",
  parts: {
    [TrainingRecord.id]: {
      // Whether somebody was there and how they did is for a person to say, and until then nobody was trained.
      first: true,
      prompt: "The person in the inputs was to take part in the session in the inputs. Write down what the session was, and name the version of the system it was held in where a release is shown. Take the hours from the plan where it gives them. Where a record stands and the system has changed since, keep what the session showed and add that the system works another way now, so a short second session is due. Do not say whether they were there or how they did.",
      items: (read, f: Facts) => read(TrainingPlan).flatMap((plan) => seatsOf(plan)
        // A session that is still to come has nothing to say yet.
        .filter(({ session }) => (dayOf(plan, session) ?? "") <= f.today.slice(0, 10))
        .map(({ id, person, need, session }): Item => {
          // The hours somebody agreed to stay, whatever changes later.
          const hours = [recordOf(f, id)?.value["hours"], session["hours"]].find((x) => typeof x === "number");
          return {
            about: id, settled: { person, competency: need["competency"], ...(hours === undefined ? {} : { hours }) },
            from: [[TrainingPlan, [{ ...plan, value: { ...plan.value, needs: [{ ...need, people: [person] }], actions: [session] } }]], [SoftwareRelease, read(SoftwareRelease).filter((r) => maybeOf(plan, r))]],
          };
        })),
      none: "no session of an agreed plan has had its day yet",
      days: {
        // With no day on the plan it is the day somebody first said how it went, and that day stays.
        completed_on: (f, item) => {
          const [plan] = item.from[0]![1], [session] = plan ? linesOf(plan, "actions") : [];
          return (plan && session ? dayOf(plan, session) : undefined) ?? wordsOf(recordOf(f, item.about)?.value["completed_on"])[0] ?? f.today;
        },
      },
      question: "How did this session go for this person? Were they only there, did they get to the end, or did they show that they could or could not do it? Did they do their own task in the new system without help? Say no if they were not there, if it was not held, or if the hours shown are wrong.",
    },
  },
}];
