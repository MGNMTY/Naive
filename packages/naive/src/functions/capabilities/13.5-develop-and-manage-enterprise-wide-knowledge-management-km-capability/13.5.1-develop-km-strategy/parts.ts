// What the activities of 13.5.1 "Develop KM strategy" share: the records one of them leaves and another reads, and how a
// decision is prepared by a worker and taken by a person. Each activity is in a file of its own beside ./program.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving, type Leaves } from "../../../../engine/program/ask-first.ts";
import { task, type Facts, type GenerateTask, type Guard, type PersonTask, type Prompt, type Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { all } from "../../activity-parts.ts";

/** The decision 13.5.1.1 leaves, which every later activity here rests on. */
export const GOVERNED = "how-knowledge-is-governed";
/** The process 13.5.1.5 leaves, by its id and by the name it gives it. */
export const CAUGHT = "answers-caught-and-reused", CAUGHT_NAME = "Catch an answer and use it again";
/** How the ids of the project 13.5.1.6 begins, and of the entries 13.5.1.7 makes, start. */
export const PROJECT = "keep-what-we-know", LEARNER = "knowledge-";

/** The named fields of each record, with its id, as a worker is shown them. A field that is not there is left out. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** A field that holds a list, or an empty one when it is not there. Pure. */
export const listOf = <T>(v: unknown): readonly T[] => (Array.isArray(v) ? v as readonly T[] : []);
/** The records of a type whose status is one of these. Pure. */
export const having = (f: Facts, type: RecordHandle, ...statuses: readonly string[]): readonly Rec[] => all(f, type).filter((r) => statuses.includes(String(r.value["status"])));
/** The records of a type whose status is none of these. Pure. */
export const notHaving = (f: Facts, type: RecordHandle, ...statuses: readonly string[]): readonly Rec[] => all(f, type).filter((r) => !statuses.includes(String(r.value["status"])));

/** The decision on how knowledge is looked after, once a person has taken it. */
export const governed = (f: Facts): readonly Rec[] => having(f, DecisionRecord, "decided").filter((r) => r.id === GOVERNED);
/** The way that was chosen, as a worker is shown it. */
export const chosen = (f: Facts) => show(governed(f), "question", "answer");
export const wayChosen: Guard = { says: `${placeOf(DecisionRecord)} holds ${GOVERNED}, and it is decided`, reads: [placeOf(DecisionRecord)], holds: (f) => governed(f).length > 0 };

/** The process for keeping answers, known by its id, or by its name when it was given another id. */
export const caught = (f: Facts): readonly Rec[] => notHaving(f, Process, "retired").filter((r) => r.id === CAUGHT || r.value["name"] === CAUGHT_NAME).slice(0, 1);
export type Step = { readonly id: string; readonly do: string; readonly by?: string; readonly uses?: readonly string[] };
export const stepsOf = (r: Rec | undefined): readonly Step[] => listOf(r?.value["steps"]);

export type Person = { readonly id: string; readonly name: string; readonly role: string; readonly skills?: readonly string[]; readonly hours_per_week?: number };
/** The people on record in the business. */
export const people = (f: Facts): readonly Person[] => all(f, People).flatMap((r) => listOf<Person>(r.value["people"]));

/** What a decision holds once a person has taken it, beside the ways they chose from. */
export const DECIDED = ["id", "question", "answer", "reasons", "decided_by", "decided_at", "status"] as const;
/** One decision: a worker writes the ways to choose from, and a person chooses, says why and says who decided. Nothing is written until they do. */
export const decision = (d: {
  readonly id: string; readonly question: string; readonly title: string; readonly reads: readonly RecordHandle[]; readonly mayRead?: readonly RecordHandle[];
  readonly prompt: Prompt; readonly inputs: (_f: Facts) => Readonly<Record<string, unknown>>; readonly ways: "options" | "candidates"; readonly finish?: NonNullable<GenerateTask["finish"]>;
  readonly choose: string; readonly asks: Prompt;
}): readonly [GenerateTask & Leaves, PersonTask] => {
  const act = create(DecisionRecord, "id", { ids: [d.id] });
  return [
    leaving(task.worker.generate({
      title: d.title, act, reads: d.reads, mayRead: d.mayRead ?? [], prompt: d.prompt, fills: [d.ways], ...(d.finish ? { finish: d.finish } : {}),
      each: (f) => [{ about: d.id, inputs: d.inputs(f), fixed: { id: d.id, question: d.question, status: "open" } }],
    }), ["answer", "reasons", "decided_by"]),
    task.person({
      title: d.choose, act, reads: d.reads, mayRead: d.mayRead ?? [], asks: d.asks, only: (r) => r.id === d.id && r.value["status"] === "open",
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
  ];
};

/** The systems knowledge can be kept in, by where they stand: programs, stores of data and accounts, and not the devices or networks under them. */
export const systems = (f: Facts, status: "active" | "retired"): readonly Rec[] => having(f, ConfigurationItem, status).filter((r) => ["application", "data-store", "account"].includes(String(r.value["kind"])));
