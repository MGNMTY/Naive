// What happens when something a record rests on changes after the record was handed on (EE-654, docs/master/B15-programs/
// what-an-action-sets-off.md, "When something changes after the hand-over"). The process that made the record leaves it
// alone (EE-646) and asks for a change (`asksForChange`). The one later process that changes such records does the work
// and closes the request itself (`closesChanges`), or, where no later process does, a person is asked
// (`ownerLooks`). The check on programs refuses records of which changes are asked for and nobody, or more than one, closes them.

import { Request } from "../../records/types/request.record.ts";
import { create, modify, placeOf, type CreateAct, type ModifyAct, type TypedHandle, type While } from "./acts.ts";
import { reaches, task, type Facts, type IdStarts, type ProgramTrigger, type Rec, type Task } from "./program.ts";
import { requestIdFor, wantIn } from "./request-id.ts";

/** Something a record rests on that changed: its type, its id and, when it helps, what it says now. */
export type Moved = { readonly type: { readonly id: string }; readonly id: string; readonly now?: string };

/** What the process that made the records says about them. */
export type AsksForChange = {
  /** The activity that asks. The two tasks are numbered on from it. */
  readonly activity: string;
  /** The number of the first of them. */
  readonly from: number;
  /** How the ids of the records it makes begin. Left out, it asks about any record of the type. */
  readonly ids?: IdStarts;
  /** In which states the process still changes the record itself, as its own act says it. In any other the record was handed on. */
  readonly mine: Pick<While, "field" | "is">;
  /** What a record rests on that changed since `last` was written, the last request about it, or since the process wrote the record when there is none. Empty for a record nobody uses any more. */
  readonly moved: (_r: Rec, _f: Facts, _last: Rec | null) => readonly Moved[];
  readonly mayRead?: readonly TypedHandle<unknown>[];
};

/** How the names of the requests for a change begin: about any record of a type, or about those whose ids begin so. Several processes may each answer for records of their own. */
const namesOf = (type: { readonly id: string }, [first, ...rest]: IdStarts = [""]): IdStarts => { const start = `${requestIdFor(type)}--${type.id}--`; return [start + first, ...rest.map((id) => start + id)]; };
const isOf = (id: string, ids: IdStarts | undefined): boolean => ids === undefined || ids.some((s) => id.startsWith(s));
/** The act that asks for a change to a record of a type that was handed on. */
export const asksChange = (type: { readonly id: string }, ids?: IdStarts): CreateAct => ({ ...create(Request, "id", { ids: namesOf(type, ids) }), asksChangeOf: type.id });
/** The act that closes such a request once the record was looked at again. It is an answer to the request's words, so it is refused when they changed since they were read. */
export const closesChange = (type: { readonly id: string }, ids?: IdStarts): ModifyAct => ({ ...modify(Request, ["status"], { ids: namesOf(type, ids), while: { field: "status", is: ["requested"], leaves: ["answered"] } }), asRead: ["about", "basis"], closes: type.id });
/** What starts the later process: a change to a record of this type is asked for. Requests about other types do not start it. */
export const changeAsked = (type: { readonly id: string }, ids?: IdStarts): ProgramTrigger => reaches(Request, "requested", {}, namesOf(type, ids));
/** What starts it again: an open request says a further change, so its words change and its status stays. A later process listens for both. */
export const changeSaidAgain = (type: { readonly id: string }, ids?: IdStarts): ProgramTrigger => ({ kind: "record-state", type: Request, fields: ["about"], ids: namesOf(type, ids) });

/** Every request for a change to a record of a type, whatever became of it, with the record it is about and its number, the first one first. */
const changesOf = (type: { readonly id: string }, all: readonly Rec[]): readonly { readonly request: Rec; readonly about: string; readonly nth: number }[] => all.flatMap((request) => {
  const want = wantIn(request.id), about = want?.about;
  return want?.wants === type.id && about?.type === type.id && about.for === "changed-since" ? [{ request, about: about.id, nth: about.nth ?? 1 }] : [];
}).toSorted((a, b) => a.nth - b.nth);
const open = (r: Rec): boolean => r.value["status"] === "requested" && r.held === undefined;
/** The changes to records of a type that are asked for and that nobody has answered, for the task that does the work. */
export const openChanges = (type: { readonly id: string }, f: Facts, ids?: IdStarts): readonly { readonly request: Rec; readonly about: string }[] => changesOf(type, f.records.get(placeOf(Request)) ?? []).filter((x) => open(x.request) && isOf(x.about, ids));

/** The element that asks, by its APQC number: an activity this program numbered on its own belongs to the one it was numbered under. */
const elementOf = (activity: string): string => activity.replace(/(\.N\d+)+$/, "");

/** The words of a request, which code writes (EE-619). */
const wordsFor = (type: { readonly id: string }, id: string, moved: readonly Moved[]): string =>
  `The ${type.id} ${id} is in use, and what it rests on changed after it was handed on: ${moved.map((m) => `${m.type.id} ${m.id}${m.now ? ` (${m.now})` : ""}`).join(", ")}. Look at it again, and change what no longer holds.`;

/** The two tasks of the process that made the records: it asks for each change once, and says a further change in the request that is still open. */
export const asksForChange = <T>(type: TypedHandle<T>, says: AsksForChange): Readonly<Record<string, Task>> => {
  const place = placeOf(type), reads = [type], mayRead = [...(says.mayRead ?? []), Request];
  const due = (f: Facts) => (f.records.get(place) ?? []).flatMap((r) => {
    if (r.held !== undefined || !isOf(r.id, says.ids) || says.mine.is.includes(String(r.value[says.mine.field]))) return [];
    const last = changesOf(type, f.records.get(placeOf(Request)) ?? []).filter((x) => x.about === r.id).at(-1), moved = says.moved(r, f, last?.request ?? null);
    return moved.length ? [{ r, last, moved }] : [];
  });
  const basis = (r: Rec, moved: readonly Moved[], had: unknown): readonly string[] => [...new Set([...(Array.isArray(had) ? had.map(String) : []), `${type.id}/${r.id}`, ...moved.map((m) => `${m.type.id}/${m.id}`)])];
  return {
    [`${says.activity}.N${says.from}`]: task.code.compute({
      title: `Ask for a change to a ${type.id} that was handed on`, act: asksChange(type, says.ids), reads, mayRead,
      compute: (f) => due(f).flatMap(({ r, last, moved }) => {
        if (last && last.request.value["status"] === "requested") return [];
        const id = requestIdFor(type, { type, id: r.id, for: "changed-since", nth: (last?.nth ?? 0) + 1 });
        return [{ id, value: { id, wants: type.id, about: wordsFor(type, r.id, moved), from: elementOf(says.activity), basis: basis(r, moved, []), raised: f.today, status: "requested" } }];
      }),
    }),
    [`${says.activity}.N${says.from + 1}`]: task.code.compute({
      title: "Say a further change in the request nobody has answered", reads, mayRead,
      act: { ...modify(Request, ["about", "basis"], { ids: namesOf(type, says.ids), while: { field: "status", is: ["requested"] } }), raisedHere: true },
      compute: (f) => due(f).flatMap(({ r, last, moved }) => last && open(last.request) ? [{ id: last.request.id, value: { ...last.request.value, about: wordsFor(type, r.id, moved), basis: basis(r, moved, last.request.value["basis"]) } }] : []),
    }),
  };
};

/**
 * The last task of the later process: it closes each request that the task `after` read and got through, as it read it. A
 * request that came or was worded again since then stays open. So does one whose record waits for a person's yes, got no
 * answer or is another run's, and every one when the door refused a write of that task. With `ids` it answers for those records alone.
 */
export const closesChanges = <T>(type: TypedHandle<T>, after: string, ids?: IdStarts): Task => task.code.compute({
  title: `Close the requests for a change to a ${type.id}`, act: closesChange(type, ids), reads: [Request], mayRead: [type], after,
  compute: (f) => {
    const read = f.workedFrom?.get(placeOf(Request)) ?? [];
    const shown = (id: string): readonly Rec[] => (f.records.get(placeOf(type)) ?? []).filter((r) => r.id === id), looked = (id: string): boolean => shown(id).length > 0 && shown(id).every((r) => r.held === undefined) && !f.undone?.has(id);
    return openChanges(type, f, ids).flatMap(({ request, about }) => looked(about) && read.some((r) => r.id === request.id && JSON.stringify(r.value) === JSON.stringify(request.value)) ? [{ id: request.id, value: { ...request.value, status: "answered" } }] : []);
  },
});

/** Where no later process changes the record, or none that looks at what changed, the process that asks puts the request to a person, for the record's owner to answer, and their yes closes it. */
export const ownerLooks = <T>(type: TypedHandle<T>, ids?: IdStarts): Task => task.person({
  title: `Ask the owner to look at a ${type.id} again`, act: closesChange(type, ids), reads: [Request],
  asks: { id: `change-after/${type.id}`, text: "Something this record rests on changed after it was handed on. Change the record if it has to change, or leave it as it is. Say yes once you have looked." },
  shows: (r) => String(r.value["about"]),
  only: (r, f) => openChanges(type, f, ids).some((x) => x.request.id === r.id),
  confirm: { status: "answered" },
});
