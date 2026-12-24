// The box as a node kind (D13 section 10.1, EE-300, EE-344): one node per business id, `box/<business id>`, on the
// one machine every node kind runs (packages/kernel/src/machine/machine.ts). The table is the statechart TLC
// checked in docs/master/D13-hosted-platform/models/box-lifecycle/Box.tla, whose rules are PersonActsArePersons, DoorReportsImport,
// OnlyCleanupDeletes, DeletedAfterGrace, FinalArchiveBeforeDelete and RefusedFoundsNothing. Its build contract is
// docs/master/D13-hosted-platform/kinds/box.json.
//
//   transition(state, "close", { close_right: true, at }, person, at)   the door's answer: moved, held or refused
//   boxAt(occurrences, on)                                              does this business have a box, and since when
//   deletesAfter(data)                                                  when the cleanup singleton may delete it
//
// The node is kept by the Naive platform outside every box, because a box cannot record that it does not exist, and a
// deleted box's records are shredded while its node still says deleted. So the kind has no `stored`: no business
// record projects it, and its events sit on the Naive platform's own timeline, keyed by business id.
//
// Seven states. Absent is no box: the business never founded one, or its import was refused. A person's signed
// `found` starts provisioning, the door's code reports `provisioned` once the box's Durable Object and key exist, and
// the box imports a business folder when the founding act carried one, else serves acts at once. Active serves acts;
// suspended and closing serve none. A close starts the 30-day grace period, which the person may cancel until the
// cleanup singleton deletes; the door's code writes the final signed archive to the owner (`archived`). Deleted is
// absorbing: what a delete does to storage is BoxLifecycleDO.tla's.
//
// Who sends each event. found, suspend, resume, close and cancel are a person's acts; a model or an agent is refused
// (person-originates), never held. That the person's act is signed is the door's to judge for every kind (EE-300,
// EE-313), not a guard here. provisioned, imported, import-refused and archived are the door's code. delete is the
// cleanup singleton's alone (wrong-party for anyone else). Five guards, each a rule of D13 or a TLC bug path:
//
//   stamped        found and close carry the instant the door admits them, so a close is never back-dated
//   close-right    the person is the founder or holds the close right (B14, D13 gap row 12)
//   with-folder    the founding act carried a business folder, so provisioning goes on to the import
//   grace-over     30 days have passed since the close (Box-nograce.cfg)
//   final-archive  the final signed archive reached the owner after the close (Box-oldexport.cfg)
//
// Built from build spec box (docs/master/builds/box.json), against its frozen tests in box-test.ts. The table (states,
// events, who sends each, moves and the guards' names) is the contract's. The door that sends these events, the
// cleanup singleton and the platform timeline that logs them are D13's and are not built here.

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { Actor, EventSpec, Instant, KindId, NodeKind, NodeState, Occurrence, Parsed, Refusal, RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { describe, replay } from "../../../../kernel/src/machine/machine.ts";

const KIND = "box" as KindId;

export const STATES = ["absent", "provisioning", "importing", "active", "suspended", "closing", "deleted"] as const;
export type BoxState = typeof STATES[number];
export const EVENTS = ["found", "provisioned", "imported", "import-refused", "suspend", "resume", "close", "archived", "cancel", "delete"] as const;
export type BoxEvent = typeof EVENTS[number];

/** The grace period after a close, in milliseconds: 30 days (D13 section 4). */
export const GRACE_MS = 30 * 24 * 60 * 60 * 1000;

/** What the node keeps besides its state. */
export interface BoxData {
  /** The founding act carried a business folder. */
  readonly folder: boolean;
  /** When the box was born: the instant of its `found`. Null when there is no box. */
  readonly founded_at: Instant | null;
  /** When the current close was admitted. Null unless the box is closing or deleted. */
  readonly closed_at: Instant | null;
  /** The final signed archive written to the owner after the current close, by its object key. Null until then. */
  readonly archive: string | null;
}

/** found: stamped with the instant the door admits it; folder: the act carried a business folder. */
export interface FoundPayload { readonly at: Instant; readonly folder: boolean }
/** A person's act on a box that exists: whether they are the founder or hold the close right (B14). The door reads it. */
export interface RightPayload { readonly close_right: boolean }
/** close: the right, and the instant the door admits it. */
export interface ClosePayload extends RightPayload { readonly at: Instant }
/** import-refused: why the replay was refused (B18 section 3). */
export interface RefusedPayload { readonly why: string }
/** archived: the object key of the final signed archive in the owner bucket. */
export interface ArchivedPayload { readonly archive: string }
type Empty = Record<string, never>;
export type BoxEvents = {
  found: FoundPayload;
  provisioned: Empty;
  imported: Empty;
  "import-refused": RefusedPayload;
  suspend: RightPayload;
  resume: RightPayload;
  close: ClosePayload;
  archived: ArchivedPayload;
  cancel: RightPayload;
  delete: Empty;
};

const EMPTY: BoxData = { folder: false, founded_at: null, closed_at: null, archive: null };

const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const personAct = <P,>(why: string): EventSpec<P> =>
  ({ class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why, parse: asIs<P>() });
const doorSays = <P,>(why: string): EventSpec<P> =>
  ({ class: "observation", by: { who: "system", id: "door" }, agent: "refuse", refuse_rule: "wrong-party", why, parse: asIs<P>() });

/** When the cleanup singleton may delete the box: the close plus the grace period. Null unless the box was closed. Pure. */
export function deletesAfter(data: BoxData): Instant | null {
  if (data.closed_at === null) return null;
  return new Date(Date.parse(data.closed_at) + GRACE_MS).toISOString() as Instant;
}

/** The instant a found or close payload carries, or null when it carries none. */
const stampOf = (payload: unknown): unknown => (typeof payload === "object" && payload !== null ? (payload as { at?: unknown }).at : undefined);

export const box: NodeKind<BoxState, BoxData, BoxEvents> = {
  id: KIND,
  source: "events",
  effects: none("undecided"), visibility: none("undecided"),
  states: {
    absent: { stage: "absent" },
    provisioning: { stage: "proposed" },
    importing: { stage: "proposed" },
    active: { stage: "open" },
    suspended: { stage: "open" },
    closing: { stage: "open" },
    deleted: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: EMPTY },
  events: {
    found: personAct("only a person founds a box, with their first signed act, with or without a business folder"),
    provisioned: doorSays("only the door's code reports that a box's Durable Object and its key are made"),
    imported: doorSays("only the door's code reports that a business folder's replay into a box succeeded"),
    "import-refused": doorSays("only the door's code refuses a business folder's replay, and a refused import founds nothing"),
    suspend: personAct("only a person suspends a box: its founder, or a holder of the close right"),
    resume: personAct("only a person resumes a suspended box: its founder, or a holder of the close right"),
    close: personAct("only a person closes a box, with a signed act: its founder, or a holder of the close right"),
    archived: doorSays("only the door's code reports the final signed archive written to the owner"),
    cancel: personAct("only a person cancels a box's close, until the cleanup singleton deletes it"),
    delete: { class: "act", by: { who: "system", id: "cleanup" }, agent: "refuse", refuse_rule: "wrong-party", why: "only the cleanup singleton deletes a box, once its grace period is over and its final archive reached the owner", parse: asIs() },
  },
  moves: [
    { from: "absent", on: "found", to: "provisioning", when: ["stamped"] },
    { from: "provisioning", on: "provisioned", to: "importing", when: ["with-folder"] },
    { from: "provisioning", on: "provisioned", to: "active" },
    { from: "importing", on: "imported", to: "active" },
    { from: "importing", on: "import-refused", to: "absent" },
    { from: "active", on: "suspend", to: "suspended", when: ["close-right"] },
    { from: "suspended", on: "resume", to: "active", when: ["close-right"] },
    { from: ["active", "suspended"], on: "close", to: "closing", when: ["close-right", "stamped"] },
    { from: "closing", on: "archived", to: "same" },
    { from: "closing", on: "cancel", to: "active", when: ["close-right"] },
    { from: "closing", on: "delete", to: "deleted", when: ["grace-over", "final-archive"] },
  ],
  // Each guard answers null when it holds, else the reason it refuses (a reason a caller can read).
  guards: {
    stamped: guard({}, ({ payload, at }) =>
      stampOf(payload) === at ? null : `the act must carry the instant the door admits it (${at}), so it is never back-dated`),
    "close-right": guard({}, ({ payload }) =>
      (typeof payload === "object" && payload !== null && (payload as { close_right?: unknown }).close_right === true)
        ? null : "only the box's founder or a holder of the close right may do this"),
    "with-folder": guard({}, ({ state }) => (state.data.folder ? null : "the founding act carried no business folder")),
    "grace-over": guard({}, ({ state, at }) => {
      const after = deletesAfter(state.data);
      if (after === null) return "the box was not closed, so its grace period has not started";
      return at >= after ? null : `the 30-day grace period runs until ${after}`;
    }),
    "final-archive": guard({}, ({ state }) =>
      (state.data.archive !== null ? null : "the final signed archive has not reached the owner since the close")),
  },
  // What each admitted event keeps in the node's data. A close starts a fresh grace period with no archive, so an
  // archive written before it never counts (FinalArchiveBeforeDelete); a cancel ends it; a refused import leaves no box.
  reduce: (data, event): BoxData => {
    switch (event.kind) {
      case "found": return { folder: event.payload.folder, founded_at: event.payload.at, closed_at: null, archive: null };
      case "import-refused": return EMPTY;
      case "close": return { ...data, closed_at: event.payload.at, archive: null };
      case "archived": return { ...data, archive: event.payload.archive };
      case "cancel": return { ...data, closed_at: null, archive: null };
      default: return data;
    }
  },
};

/** The kind described, for the one registry (index.ts), the Lean generator and the contract check. */
export const REGISTERED: readonly RegisteredKind[] = [describe(box)];

/** The door's answer to one event: the state after it, and whether it moved, was held or was refused. */
export interface Answer {
  readonly to: NodeState<BoxState, BoxData>;
  readonly moved: boolean;
  readonly held: boolean;
  readonly refused: Refusal | null;
}

/** One event through the one machine, as the door asks it: the actor's authority is judged, at the instant `at`. Pure. */
export function transition(state: NodeState<BoxState, BoxData>, event: BoxEvent, payload: unknown, actor: Actor, at: Instant): Answer {
  // No guard reads an edge, no event is overridable and none names a party, so the step needs only who and when.
  return REGISTERED[0]!.stepRaw(state, event, payload, { actor, at, depends: () => [], override: null, party: () => false, admitted: false }) as Answer;
}

/** The one read of a box node. */
export interface BoxRead {
  readonly state: BoxState;
  /** Whether the business has a box now: from its found until a refused import or a delete. */
  readonly has_box: boolean;
  /** When the box was born (its found), null when the business has no box. */
  readonly since: Instant | null;
  /** When the cleanup singleton may delete it, null unless it is closing. */
  readonly deletes_after: Instant | null;
}

/** Does this business have a box, and since when: its node's logged events folded at `on`. Pure. */
export function boxAt(events: readonly Occurrence[], on: Instant): BoxRead {
  const { s, data } = replay(box, events.filter((e) => e.at <= on), on).state;
  const has_box = s !== "absent" && s !== "deleted";
  return { state: s, has_box, since: has_box ? data.founded_at : null, deletes_after: s === "closing" ? deletesAfter(data) : null };
}
