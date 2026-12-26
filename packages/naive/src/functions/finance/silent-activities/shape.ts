// The shape of a specification for an activity that writes no record on main (EE-543).
// It says which existing record type the activity should write, field by field, and what the activity does in each
// state an input can be in. It is a proposal: the element and its program change after a person agrees it, and this
// folder goes when they have.
import type { ElementId } from "../../../core/element-id.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Request } from "../../../records/types/request.record.ts";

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

/** How a value gets into a field. A model only answers a question; code writes the answer down. */
export type By = "copied" | "worked out by code" | "answered by a model" | "answered by a person";

/** One field the activity writes, and what it comes from: fields of records it reads (`invoice.due_date`), or who says it. */
export interface Fills {
  readonly field: string;
  readonly from: readonly string[];
  readonly by: By;
}

/** One record the activity writes. */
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
  /** Why the activity writes this although neither its element nor Finance's design page names it. A person has to agree each of these on its own. */
  readonly beyondTheDesign?: string;
}

/** A request to the owner of another record. Only what is asked for, why and from what differs between activities. */
export const asksFor = (wants: string, asserts: string, about: Omit<Fills, "field">, basis: readonly string[]): Writes => ({
  record: Request,
  asserts,
  fields: [
    { field: "id", from: ["the record type asked for, and what the request is about"], by: "worked out by code" },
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
  /** Record types that are drafted and not on main, which the activity will also read or write once they are agreed. */
  readonly waitsFor: readonly string[];
}
export interface WritesSomething extends Common { readonly writes: readonly [Writes, ...Writes[]] }
/** An activity that asserts nothing new. The reason says where its result is seen instead. */
export interface WritesNothing extends Common { readonly writes: readonly []; readonly because: string }
export type SilentActivity = WritesSomething | WritesNothing;
