// What the two activities that hand out work on software share (8.5.4.1 and 8.5.5.1): what code settles in a new handoff,
// the page its holder reads, and when the request to put the result into use goes forward.
import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Handoff } from "../../../records/types/handoff.record.ts";
import type { Item, Part } from "../as-specified.ts";
import { at, leftBehind } from "./picking.ts";

type Fields = Readonly<Record<string, unknown>>;

/** Where a record is kept, from the business's folder. */
export const fileOf = (type: RecordHandle, id: string): string => (filesOf(type)[0] ?? `${placeOf(type)}/*.json`).replace("*", id);
const recordOf = (f: Facts, type: RecordHandle, id: string): Rec | undefined => f.records.get(placeOf(type))?.find((r) => r.id === id);

/** What code settles in a handoff: the business it is for, as an input names it, the page beside it, and that nobody has tried yet. */
export const handedOut = (f: Facts, id: string, from: Item["from"], more: Fields = {}): Fields => {
  const stands = recordOf(f, Handoff, id), tried = stands?.value["attempts"];
  // What was handed out before keeps its business, also when nothing it rested on is left to name it.
  const venture = stands?.value["venture"] ?? from.flatMap(([, rs]) => rs.flatMap((r) => at(r, "venture")))[0];
  return { ...(venture === undefined ? {} : { venture }), brief: `${id}.md`, attempts: typeof tried === "number" ? tried : 0, ...more };
};
/** Work is handed out for one business, and a model does not know which. */
export const namesItsBusiness = (item: Item): string | null => item.settled?.["venture"] === undefined ? "no input names the business the work is for, so it can't be handed out" : null;

/**
 * The page the holder reads. It is written once, with the yes that makes the handoff, so it points at the records and
 * tells nothing they tell: it stays right when they change.
 */
export const withItsPage = (sources: (_id: string, _f: Facts) => readonly string[]): NonNullable<Part["yes"]> => (r, f) => {
  if (recordOf(f, Handoff, r.id)) return {};
  const here = fileOf(Handoff, r.id), read = sources(r.id, f);
  return { brief_text: [`# ${r.id}`, "", "## Outcome", "", `What the title in ${here} names is there, and every check in that record has passed.`, "", "## Work", "",
    `Read ${here} first, and every file it lists under inputs.`, ...(read.length ? ["These say what is wrong or wanted, and why:", "", ...read.map((x) => `- ${x}`), ""] : []),
    "Do the work, run each check and keep what it showed. If the title says that the work is stopped, stop."].join("\n") };
};

/** Whether each of these pieces of work is done. */
export const allDone = (f: Facts, ids: readonly string[]): boolean => ids.length > 0 && ids.every((id) => recordOf(f, Handoff, id)?.value["status"] === "done");
const stateOf = (f: Facts, id: string): string => String(recordOf(f, ChangeRequest, id)?.value["status"] ?? "draft");
/** A request is a draft until its work is done, and is put forward then. One that has left the draft keeps its state. */
export const putForward = (f: Facts, id: string, work: readonly string[]): Fields => allDone(f, work) && stateOf(f, id) === "draft" ? { status: "submitted" } : {};
/** The requests made under ids that begin so, whose ground is gone before anybody approved them. They are taken back. */
export const toTakeBack = (f: Facts, begins: string, called: readonly Item[]): readonly Rec[] =>
  (f.records.get(placeOf(ChangeRequest)) ?? []).filter((r) => r.id.startsWith(begins) && ["draft", "submitted"].includes(stateOf(f, r.id)) && !called.some((i) => i.about === r.id));
export const takenBack: Fields = { status: "cancelled" };
/** Whether a request is in the state its work calls for. */
export const isForward = (r: Rec, item: Item): boolean => item.settled?.["status"] === undefined || r.value["status"] === item.settled["status"];
/** The pieces of work handed out under ids that begin so that nothing calls for any more and that are not finished. */
export const toStop = (f: Facts, begins: string, called: readonly Item[]): readonly Rec[] => leftBehind(f, Handoff, begins, called).filter((h) => h.value["status"] !== "done");
