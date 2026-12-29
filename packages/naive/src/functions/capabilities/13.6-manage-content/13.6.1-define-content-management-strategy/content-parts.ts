// What more than one activity of 13.6.1 uses: the records of the content strategy, how they are found again, and the two
// steps by which a person takes a decision. Each activity is in a file of its own beside ./program.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving, type Leaves } from "../../../../engine/program/ask-first.ts";
import { task, type Facts, type GenerateTask, type Guard, type PersonTask, type Prompt, type Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { all } from "../../activity-parts.ts";

/** The decision on what the content is for, which 13.6.1.1 takes and the activities after it read. */
export const STRATEGY = "content-strategy";
/** How the id of the content project begins, which 13.6.1.1 proposes. */
export const CONTENT_WORK = "content-work-";
/** The one procedure for content, which 13.6.1.4 writes. */
export const PROCEDURE = "look-after-content";
/** Where a reading of how much the content is used says it came from. 13.6.1.8 takes them, and 13.6.1.1 knows them by it. */
export const COUNTED_FROM = "the support cases and the articles that name them";

/** The named fields of each record, with its id. A field a record does not have is left out. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** The value of a field that holds a list, or an empty list. Pure. */
export const listOf = <T>(r: Rec | undefined, field: string): readonly T[] => (Array.isArray(r?.value[field]) ? r.value[field] as readonly T[] : []);

/** The content strategy once a person has settled it. */
export const strategy = (f: Facts): readonly Rec[] => all(f, DecisionRecord).filter((r) => r.id === STRATEGY && r.value["status"] === "decided" && typeof r.value["answer"] === "string");
export const settled: Guard = { says: `${placeOf(DecisionRecord)} holds ${STRATEGY}, decided (${DecisionRecord.id})`, reads: [placeOf(DecisionRecord)], holds: (f) => strategy(f).length > 0 };

/** The articles people may rely on today. */
export const inUse = (f: Facts): readonly Rec[] => all(f, KnowledgeArticle).filter((r) => r.value["status"] === "approved");
export const articleInUse: Guard = { says: `${placeOf(KnowledgeArticle)} holds an article that is in use (${KnowledgeArticle.id})`, reads: [placeOf(KnowledgeArticle)], holds: (f) => inUse(f).length > 0 };

/** The content project that was proposed last and not called off, or none. */
export const contentProject = (f: Facts): readonly Rec[] => all(f, Project).filter((r) => r.id.startsWith(CONTENT_WORK) && r.value["status"] !== "cancelled").toSorted((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 1);
/** What this function pays for today. A line that was cancelled costs nothing more. */
export const paidNow = (f: Facts): readonly Rec[] => all(f, SpendRegister).filter((r) => r.value["function"] === "capabilities" && r.value["status"] !== "cancelled");
/** The outside systems on record that were not cut off. */
export const systems = (f: Facts): readonly Rec[] => all(f, Connection).filter((r) => r.value["status"] !== "revoked");

/** One of the ways a decision could go, as a candidate of it. */
export type Way = { readonly id: string };
type Choice = {
  readonly title: string;
  /** How the ids of these decisions begin, and the id of this one. */
  readonly begins: string;
  readonly id: (_f: Facts) => string;
  readonly question: string;
  /** Whether the ways are plain sentences, or candidates with an id, a label and a reason. */
  readonly ways: "options" | "candidates";
  /** The candidate that has to be among them, for the choice that changes nothing. */
  readonly always?: string;
  readonly reads: readonly RecordHandle[];
  readonly mayRead?: readonly RecordHandle[];
  readonly prompt: Prompt;
  readonly inputs: (_f: Facts) => Readonly<Record<string, unknown>>;
  readonly asks: Prompt;
};
/** One decision: a worker lists the ways it could go, and a person chooses one, gives the reasons and says who decided. */
export const decision = ({ always, ...d }: Choice): readonly [GenerateTask & Leaves, PersonTask] => [
  leaving(task.worker.generate({
    title: d.title, act: create(DecisionRecord, "id", { ids: [d.begins] }), reads: d.reads, mayRead: d.mayRead ?? [], prompt: d.prompt, fills: [d.ways],
    each: (f) => [{ about: d.id(f), inputs: d.inputs(f), fixed: { id: d.id(f), question: d.question, status: "open" } }],
    ...(always === undefined ? {} : { refuse: (r: Rec) => (listOf<Way>(r, d.ways).some((w) => w.id === always) ? null : `one candidate must have the id ${always}`) }),
  }), ["answer", "reasons", "decided_by"]),
  task.person({
    title: d.asks.text, act: create(DecisionRecord, "id", { ids: [d.begins] }), reads: d.reads, mayRead: d.mayRead ?? [], asks: d.asks,
    only: (r) => r.id.startsWith(d.begins) && r.value["status"] === "open",
    fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    ...(d.ways === "options" ? {} : { refuses: (r: Rec) => (listOf<Way>(r, "candidates").some((w) => w.id === r.value["answer"]) ? null : `the answer is the id of the one chosen: ${listOf<Way>(r, "candidates").map((w) => w.id).join(" or ")}`) }),
  }),
];
/** The fields a decision holds once a person has taken it. */
export const decided = (ways: Choice["ways"]) => ["id", "question", ways, "answer", "reasons", "decided_by", "decided_at", "status"] as const;
