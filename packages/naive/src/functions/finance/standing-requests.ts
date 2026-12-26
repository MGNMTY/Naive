// How Finance's programs ask another part of the business for something (EE-345): one request for one want, named after
// the record wanted and what it is about, kept up to date while it is open and left alone once a person has answered it.
import { isDeepStrictEqual } from "node:util";
import { create, modifyRaised } from "../../engine/program/acts.ts";
import { requestIdFor } from "../../engine/program/import.ts";
import { task, type Facts, type Rec, type Task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { readerOf, type Kept } from "./records-of-a-run.ts";

/** One thing an activity wants from the owner of another record. */
export type Want = {
  readonly wants: RecordHandle;
  /** What it is about: the id of the thing, with a word where one thing could give two wants. Never a day, and never who asks. */
  readonly subject: string;
  readonly about: string;
  readonly basis: readonly string[];
  /**
   * For a want whose answer can turn out wrong, such as a return that was filed short: whether the last answered request
   * still asked for the right thing, and if it did not, the words that name the new want and what it says. Left out, a
   * request a person has answered stands whatever changes.
   */
  readonly again?: { readonly still: (_was: Request) => boolean; readonly subject: string; readonly about: string };
};

const requests = readerOf(Request, "wants-");
const byAge = (a: Kept<Request>, b: Kept<Request>): number => (a.value.raised ?? "").localeCompare(b.value.raised ?? "") || a.id.length - b.id.length || a.id.localeCompare(b.id);
/** Every request for this want: the first, and the ones asked for beside it after a person had answered. */
const familyOf = (f: Facts, w: Want): readonly Kept<Request>[] => {
  const first = requestIdFor(w.wants, w.subject), beside = w.again && requestIdFor(w.wants, `${w.subject} ${w.again.subject}`);
  return requests(f).filter((r) => r.id === first || (beside !== undefined && r.id.startsWith(`${first}-`))).toSorted(byAge);
};

/** Who a request says it is from: the element that asks. An activity of our own, `N1`, has none, so the process above it does. */
const elementOf = (activity: string): string => activity.replace(/\.N\d+$/, "");
type Next = { readonly make: Rec | null; readonly mend: Rec | null };
const NOTHING: Next = { make: null, mend: null };
/** What has to happen to the request for one want: it is made, its words are brought up to date, or nothing. Pure. */
const nextFor = (f: Facts, activity: string, w: Want): Next => {
  const from = elementOf(activity), family = familyOf(f, w), open = family.find((r) => r.value.status === "requested"), last = family.filter((r) => r.value.status !== "requested").at(-1);
  const make = (subject: string, about: string): Next => {
    const id = requestIdFor(w.wants, subject);
    return { make: { id, value: { id, wants: w.wants.id, about, from, basis: [...w.basis], raised: f.today, status: "requested" } satisfies Request }, mend: null };
  };
  if (open) {
    const about = last && w.again ? w.again.about : w.about;
    // Another activity that wants the same thing raised this one, so its words are that one's to keep.
    if (open.value.from !== from || (open.value.about === about && isDeepStrictEqual(open.value.basis ?? [], [...w.basis]))) return NOTHING;
    return { make: null, mend: { id: open.id, value: { ...open.value, about, basis: [...w.basis] } } };
  }
  if (!last) return make(w.subject, w.about);
  return w.again && !w.again.still(last.value) ? make(`${w.subject} ${w.again.subject}`, w.again.about) : NOTHING;
};

/** The wants whose request is not there yet or no longer says what is wanted, for an exit check. */
export const notAsked = (f: Facts, from: string, wants: readonly Want[]): readonly string[] =>
  wants.filter((w) => { const n = nextFor(f, from, w); return n.make !== null || n.mend !== null; }).map((w) => `${requestIdFor(w.wants, w.subject)} is not asked for as it now stands`);

type AsksFor = {
  readonly from: string;
  /** The number of the first of the two tasks. */
  readonly first: number;
  readonly title: string;
  /** The record types it asks for, which is how the ids of its requests begin, so two processes that ask for different things never meet on one. */
  readonly types: readonly [RecordHandle, ...RecordHandle[]];
  readonly reads: readonly RecordHandle[];
  readonly mayRead: readonly RecordHandle[];
  readonly wants: (_f: Facts) => readonly Want[];
};
/** The two tasks that keep an activity's requests: one makes each that is not there, one brings each open one up to date. */
export const requestTasks = ({ from, first, title, types: [type, ...others], reads, mayRead, wants }: AsksFor): Readonly<Record<string, Task>> => {
  const start = (t: RecordHandle): string => `${requestIdFor(t)}-`, ids = { ids: [start(type), ...others.map(start)] } as const, common = { reads, mayRead: [...mayRead, Request] };
  return {
    [`${from}.N${first}`]: task.code.compute({ ...common, title, act: create(Request, "id", ids), compute: (f) => wants(f).flatMap((w) => nextFor(f, from, w).make ?? []) }),
    [`${from}.N${first + 1}`]: task.code.compute({ ...common, title: `${title}, as it now stands`, act: { ...modifyRaised(Request, ["about", "basis"]), ...ids }, compute: (f) => wants(f).flatMap((w) => nextFor(f, from, w).mend ?? []) }),
  };
};
