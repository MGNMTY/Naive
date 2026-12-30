// The shape of one activity's specification: which record it writes, which fields, from which inputs, and what it does in
// each state an input can be in (EE-543). Nothing here runs the work. An activity's own specification sits in the folder
// of its element (`what-it-writes.ts`), beside the element and the code its program runs.
//
// The functions build what their threads specified (EE-679), and each activity is built to its own:
// what-each-activity-writes-acceptance-test.ts holds it there. How an activity starts and waits is under "What the
// activities write" in README.md.
import type { ElementId } from "../../core/element-id.ts";
import type { FieldOf, ModifyAct, CreateAct, TypedHandle } from "../../engine/program/acts.ts";
import type { Owed, RecordHandle } from "../../records/record-type.ts";

/** The six answers an input may give (EE-543). A wait and a question to the input's maker both have a time limit. */
export type Answer =
  | { readonly answer: "stop" | "go-on" | "use-another" | "start-again"; readonly says: string }
  | { readonly answer: "wait" | "ask-its-maker"; readonly days: number; readonly says: string };

/** An answer that lets the activity write nothing until the input is right. */
export const holds = (a: Answer): boolean => a.answer === "stop" || a.answer === "wait" || a.answer === "ask-its-maker";

/** One input: what the activity reads of it, and what it does when the input is not as it should be. */
export type Input = {
  readonly record: RecordHandle;
  readonly reads: readonly string[];
  readonly missing: Answer;
  /** `when` says in words what makes a record that is there not good enough to work from. */
  readonly notGoodEnough: Answer & { readonly when: string };
  readonly changed: Answer;
  readonly takenBack: Answer;
};
export const input = <T>(record: TypedHandle<T>, reads: readonly [FieldOf<T>, ...FieldOf<T>[]], answers: Omit<Input, "record" | "reads">): Input => ({ record, reads, ...answers });

/**
 * Who settles a field, and the input fields it comes from, each as `<record type>.<path>`. What only a person can say,
 * such as what was said at a meeting, is `person`: the activity asks them, and writes nothing for that field until they
 * answer. The test never lets the model give a field code or a person settles, and it wants every field a worker's words
 * come from to be shown to the model.
 */
export type Filled = { readonly by: "code" | "worker" | "person"; readonly from: readonly string[]; readonly says: string };
/**
 * What an activity that makes a record may do to it later. A create never touches a record that is there, so an activity
 * that draws its own record up again names the fields it may change, and until when. `after` says what it does once a
 * person has answered or approved the record: nothing on it is changed, and the new wording waits in a field made for
 * that (`proposed` on a decision) or on a record of its own, whose id `beside` explains.
 */
export type Redraws<F extends string = string> = {
  readonly fields: readonly [F, ...F[]];
  readonly until: string;
  readonly after: { readonly field: F; readonly says: string } | { readonly beside: string } | { readonly nothing: string };
};
/** One record the activity writes. `fields` names every field it fills, and an act that modifies owns exactly those. */
export type Writes = { readonly act: CreateAct | ModifyAct; readonly fields: Readonly<Record<string, Filled>>; readonly redraws?: Redraws };
export const writes = <T>(act: (CreateAct | ModifyAct) & { readonly record: RecordHandle }, _of: TypedHandle<T>, fields: { readonly [K in FieldOf<T>]?: Filled }, redraws?: Redraws<FieldOf<T>>): Writes => ({ act, fields: fields as Readonly<Record<string, Filled>>, ...(redraws ? { redraws } : {}) });

/** One record of a test business. The values are made up and stand for no real business. */
export type Rec = { readonly record: RecordHandle; readonly id: string; readonly value: Readonly<Record<string, unknown>> };
/** A record of a type kept in one file, such as the mission, may carry no id, so its type's name stands in. */
export const rec = <T extends object>(record: TypedHandle<T>, value: T): Rec => ({ record, id: "id" in value && typeof value.id === "string" ? value.id : record.id, value: value as Rec["value"] });

/** One input put in a state, and what the activity must have written then. With an answer that holds, it writes nothing. */
export type InState = {
  readonly input: RecordHandle;
  /** Fields replaced on every record of that type, or null when the records are gone. */
  readonly set: Readonly<Record<string, unknown>> | null;
  /** What the activity leaves when its answer lets it go on or start again. Unset when the answer holds. */
  readonly leaves?: readonly Rec[];
  /** What the model has ready, when that is not what should be left: nothing, because it finds that its words still hold, or a new draft of something the run may not ask it for. */
  readonly modelSays?: readonly Rec[];
  /** The business's time when it runs in this state, when that is not the example's own. */
  readonly now?: string;
};
/** A record of the first run that a person has answered since (`set`), an input that changes after that, and what is left then: the answered record as it stands, with what waits beside it. */
export type Answered = { readonly record: RecordHandle; readonly set: Readonly<Record<string, unknown>>; /** Nobody has answered yet: the first run leaves the record this way by itself, and no person puts it so. */ readonly waits?: true; readonly then: InState & { readonly leaves: readonly Rec[] } };
/** The time it is in every example that does not name its own. */
export const TEST_NOW = "2026-03-02T09:00:00Z";
export type Example = {
  /** The business's time while the activity runs, so a day that code fills in can be said here. */
  readonly now?: string;
  readonly business: readonly Rec[];
  readonly leaves: readonly Rec[];
  readonly missing: readonly InState[];
  readonly notGoodEnough: readonly InState[];
  /** The input changes after a first run that is finished, and the activity runs again. */
  readonly changed: readonly InState[];
  /** The input is taken back before the activity runs. */
  readonly takenBack: readonly InState[];
  /** One for each record the activity may draw up again. */
  readonly answered?: readonly Answered[];
};

export type Specification = {
  readonly activity: ElementId;
  /** One plain sentence a person can agree to. */
  readonly says: string;
  readonly inputs: readonly Input[];
  /**
   * Inputs the element names that this activity does not read yet, and what it reads or does in the meantime. An owed name has
   * no record type to read. A record type that is there now may wait too, until the activity is specified to read it.
   */
  readonly notYet?: readonly { readonly input: Owed<string> | RecordHandle; readonly meanwhile: string }[];
  readonly writes: readonly Writes[];
  /**
   * What else the activity should write once it can: `type` names a record type that is not in the data model yet, or, as
   * `<record type>.<field>`, a field that a type there does not have.
   */
  readonly stillNeeds?: readonly { readonly type: string; readonly says: string }[];
  /** What the activity is to write on a record type that is there now. This part of it is not built. */
  readonly toBeBuilt?: readonly { readonly record: RecordHandle; readonly says: string }[];
  /** The items of the document register (document-contents.json) this closes, by their exact words. */
  readonly closes: readonly string[];
  readonly example: Example;
};
