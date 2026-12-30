// What one activity writes, and how it is known to (EE-543): the shape Finance states a specification in, and the
// worked example that lets the specification be run and not only read. It says which record types the activity writes,
// field by field and by whom, what it does in each state an input can be in, and what must stand in a small test business
// after each of them.
//
//   ./run-one-activity-for-tests.ts  runs an activity on its example, on a folder and on Postgres
//   ./silent-activities-for-tests.ts, silent-activity-examples-for-tests.ts  what is wrong with a specification or its example
import type { ElementId } from "../../../core/element-id.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Request } from "../../../records/types/request.record.ts";
import type { FieldOf, TypedHandle } from "../../../engine/program/acts.ts";

/** What an activity can do about an input that is not as it should be (EE-543). A wait or an ask always has a time limit, in days. */
export type Answer =
  | { readonly do: "stop" | "go on without it" | "start again", readonly how: string }
  | { readonly do: "use another source", readonly source: RecordHandle | "a person", readonly how: string }
  | { readonly do: "wait" | "ask its maker", readonly days: number, readonly then: "stop" | "go on without it" | "ask a person", readonly how: string };

export const stop = (how: string): Answer => ({ do: "stop", how });
export const goOn = (how: string): Answer => ({ do: "go on without it", how });
export const startAgain = (how: string): Answer => ({ do: "start again", how });
export const useInstead = (source: RecordHandle | "a person", how: string): Answer => ({ do: "use another source", source, how });
export const wait = (days: number, then: "stop" | "go on without it" | "ask a person", how: string): Answer => ({ do: "wait", days, then, how });
export const askMaker = (days: number, then: "stop" | "go on without it" | "ask a person", how: string): Answer => ({ do: "ask its maker", days, then, how });

/**
 * One record type the activity reads, and what it does in each state. The five reasons an input can be missing are
 * answered one by one, because "nobody looked" and "somebody looked and there is none" call for different things.
 * A good input needs no answer: the activity uses it.
 */
export interface Reads {
  readonly record: RecordHandle;
  readonly fields: readonly string[];
  readonly missing: {
    readonly nobodyLooked: Answer;
    readonly beingMade: Answer;
    readonly lookedAndNone: Answer;
    readonly doesNotApply: Answer;
    readonly mayNotBeSeen: Answer;
  };
  readonly notGoodEnough: Answer;
  readonly changed: Answer;
  readonly takenBack: Answer;
}

/** An answer that lets the activity write nothing until the input is right. */
export const holds = (a: Answer): boolean => a.do === "stop" || a.do === "wait" || a.do === "ask its maker";
/** One input, with its fields checked against the record type by the compiler. */
export const input = <T>(record: TypedHandle<T>, fields: readonly [FieldOf<T>, ...FieldOf<T>[]], answers: Omit<Reads, "record" | "fields">): Reads => ({ record, fields, ...answers });
/** The same answer to each of the five reasons an input can be missing. */
export const missingFor = (a: Answer): Reads["missing"] => ({ nobodyLooked: a, beingMade: a, lookedAndNone: a, doesNotApply: a, mayNotBeSeen: a });

/** How a value gets into a field. A model only answers a question; code writes the answer down. */
export type By = "copied" | "worked out by code" | "answered by a model" | "answered by a person";

/** One field the activity writes, and what it comes from: fields of records it reads (`invoice.due_date`), or who says it. */
export interface Fills {
  readonly field: string;
  readonly from: readonly string[];
  readonly by: By;
}

/**
 * What an activity may do later to a record it made. It names the fields it may change and until when. `after` says what
 * happens once a person has answered or approved the record: nothing on it changes, and the new wording waits in a field
 * made for that, or on a record of its own beside it.
 */
export interface Redraws {
  readonly fields: readonly [string, ...string[]];
  readonly until: string;
  readonly after: { readonly field: string; readonly says: string } | { readonly beside: string } | { readonly nothing: string };
}

/** One record type the activity writes. */
export interface Writes {
  readonly record: RecordHandle;
  /** What fact the business asserts by writing it, in one sentence. */
  readonly asserts: string;
  readonly fields: readonly Fills[];
  /**
   * For a question the activity opens: what the answer rests on. The activity never fills it. Today only a person settles
   * a decision, and Naive answers inside the business's own limits once those limits exist (EE-542).
   */
  readonly answer?: readonly string[];
  readonly redraws?: Redraws;
  /** Why the activity writes this although neither its element nor its function's design page names it. A person has to agree each of these on its own. */
  readonly beyondTheDesign?: string;
}
/** One record type the activity writes, with its fields checked against the record type by the compiler. */
export const writes = <T>(record: TypedHandle<T>, asserts: string, fields: { readonly [K in FieldOf<T>]?: Omit<Fills, "field"> }, more: Omit<Writes, "record" | "asserts" | "fields"> = {}): Writes =>
  ({ record, asserts, fields: Object.entries<Omit<Fills, "field"> | undefined>(fields).flatMap(([field, f]) => (f ? [{ field, ...f }] : [])), ...more });

/** A request to the owner of another record. Only what is asked for, why and from what differs between activities. */
export const asksFor = (wants: string, asserts: string, about: Omit<Fills, "field">, basis: readonly string[]): Writes => ({
  record: Request,
  asserts,
  fields: [
    { field: "id", from: ["the record type asked for and the record it is about, by requestIdFor (./request-id.ts), never who asks"], by: "worked out by code" },
    { field: "wants", from: [`the record type asked for, which is always ${wants}`], by: "worked out by code" },
    { field: "about", ...about },
    { field: "from", from: ["the number of this activity"], by: "worked out by code" },
    { field: "basis", from: basis, by: "copied" },
    { field: "raised", from: ["the day the request is raised"], by: "worked out by code" },
    { field: "status", from: ["the first state of every request, which is requested"], by: "worked out by code" },
  ],
});

/** A figure the activity works out and stores nowhere, because the records it reads already hold what it follows from. */
export interface WorksOut { readonly what: string; readonly from: readonly string[] }

interface Common {
  readonly activity: ElementId;
  readonly reads: readonly Reads[];
  readonly worksOut: readonly WorksOut[];
  /** Record types that are not in the data model yet, which the activity will also read or write once they are. */
  readonly waitsFor: readonly string[];
}
export interface WritesSomething extends Common { readonly writes: readonly [Writes, ...Writes[]] }
/** An activity that asserts nothing new. The reason says where its result is seen instead. */
export interface WritesNothing extends Common { readonly writes: readonly []; readonly because: string }
/** What one activity is to do. */
export type Specified = WritesSomething | WritesNothing;

/** One record of a test business. Every value is made up and stands for no real business. */
export interface Rec { readonly record: RecordHandle; readonly id: string; readonly value: Readonly<Record<string, unknown>> }
/** A record of a type kept in one file may carry no id, so its type's name stands in. */
export const rec = <T extends object>(record: RecordHandle & { readonly view: () => { readonly Type: T } }, value: T): Rec =>
  ({ record, id: "id" in value && typeof value.id === "string" ? value.id : record.id, value: value as Rec["value"] });

/**
 * The figures a run works out, by the words `worksOut` gives them, each with its exact value. The run says each one on a
 * line of its own, as `<the words>: <the value as JSON>`, and stores none. Null means this state cannot give the figure,
 * and then the run must not say it.
 */
export type Figures = Readonly<Record<string, unknown>>;

/** What a run leaves: the records it writes or changes, each whole, and the figures it says. */
export interface Result { readonly leaves: readonly Rec[]; readonly says: Figures }

/** One input put in a state, and what is there after the run. */
export interface InState {
  readonly input: RecordHandle;
  /** Fields replaced on every record of that type (undefined takes one away), or null when nobody has made one. */
  readonly set: Readonly<Record<string, unknown>> | null;
  /** Unset when the activity stops, waits or asks: then nothing is written and no figure is said. */
  readonly then?: Result;
  /** The time it is, when that is not the example's own. */
  readonly now?: string;
}
/** A record the first run left that a person has answered or approved since, an input that changes after that, and what stands then. */
export interface Answered {
  readonly record: RecordHandle;
  readonly set: Readonly<Record<string, unknown>>;
  readonly input: RecordHandle;
  readonly change: Readonly<Record<string, unknown>>;
  /** What the second run writes or changes. Empty when the answer simply stands. */
  readonly leaves: readonly Rec[];
  readonly now?: string;
}

/** The time it is in every example that does not name its own. */
export const TEST_NOW = "2026-03-02T09:00:00Z";
export interface Example {
  readonly now?: string;
  readonly business: readonly Rec[];
  /** What a first run leaves with every input in order. */
  readonly then: Result;
  readonly missing: readonly InState[];
  /** `when` says in words what makes the record not good enough to work from. */
  readonly notGoodEnough: readonly (InState & { readonly when: string })[];
  /** The input changes after a first run that is finished, and the activity runs again. */
  readonly changed: readonly (InState & { readonly then: Result })[];
  /** The input is taken back before the activity runs. */
  readonly takenBack: readonly InState[];
  /** One for each record type a person answers after the activity opened it. */
  readonly answered?: readonly Answered[];
  /**
   * What a first run leaves on another day, for an activity whose result follows the day in more than the days it writes
   * down, such as how late a bill is. Unset, a run a week later leaves the same with the new day in place of the old one.
   */
  readonly anotherDay?: { readonly now: string; readonly then: Result };
}
