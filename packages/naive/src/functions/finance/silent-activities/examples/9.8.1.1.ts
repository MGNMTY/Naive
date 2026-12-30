// 9.8.1.1: a board with an empty independent seat and no audit committee, and a lender who wants a committee.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const SEATS = "Which seats on the board are empty, and who its independent members are";
/** The board, with who fills its two independent seats. Null is an empty seat, and undefined a seat that does not say. */
const boards = (third: string | null, fourth: string | null | undefined) => [{
  id: "test-board", kind: "formal" as const, meets: "quarterly" as const, seats: [
    { id: "test-seat-1", person: "test-founder", type: "founder" as const, appointed_by: "test-founder" },
    { id: "test-seat-3", person: third, type: "independent" as const, appointed_by: "board" },
    { id: "test-seat-4", ...(fourth === undefined ? {} : { person: fourth }), type: "independent" as const, appointed_by: "board" },
  ],
}];
const people = (adviser: readonly string[] | null) => [
  { id: "test-founder", name: "Test Founder", role: "founder", skills: ["building benches"] },
  ...(adviser ? [{ id: "test-adviser", name: "Test Adviser", role: "adviser", skills: [...adviser] }] : []),
];
const duty = "Keep an audit committee with one independent member";
const business = [
  rec(Board, { updated: "2026-02-01", boards: boards("test-adviser", null) }),
  rec(OrgUnit, { id: "test-oversight-group", status: "active", name: "Test oversight group", classification: "team", purpose: "Read the monthly accounts", posts: [{ id: "test-post", role: "member", person: "test-adviser" }] }),
  rec(People, { venture: "test-business", mode: "team", people: people(["reading accounts"]) }),
  rec(Obligation, { id: "test-committee-duty", title: duty, kind: "other", authority: "Test Lender", basis: "Clause 7 of the test loan agreement", recurrence: "once", due_date: "2026-06-30", prep_days: 30, owner: "test-founder", status: "upcoming" }),
];
const request = (wanted: typeof Board | typeof OrgUnit, about: string, basis = ["board/test-board", "obligation/test-committee-duty"]): Rec =>
  rec(Request, { id: requestIdFor(wanted, { type: Board, id: "test-board" }), wants: wanted.id, about, from: "9.8.1.1", basis, raised: "2026-03-02", status: "requested" });
const seat = request(Board, "Fill the empty independent seat, test-seat-4, with somebody who is free of the daily work.");
const committee = (who: string, what = duty): Rec => request(OrgUnit, `Set up an audit committee, because the test lender asks for this: ${what}. It reads the accounts and meets the auditor. ${who}`);
const named = committee("Test Adviser is independent, can read accounts and could chair it.");
const nobodyReads = committee("Nobody on the list is shown as able to read accounts, so please name someone.");
const first = { leaves: [seat, named], says: { [SEATS]: { empty: ["test-seat-4"], independent: ["test-adviser"] } } };
const asked = (...leaves: readonly Rec[]) => ({ ...first, leaves });
const noAdviser = { set: { boards: boards(null, null) }, leaves: [
  request(Board, "Fill both empty independent seats, test-seat-3 and test-seat-4, with people who are free of the daily work."),
  committee("The board has no independent member now, so its chair waits for the empty seats."),
] };
const two = "Keep an audit committee with two independent members";

export const example: Example = {
  business,
  then: first,
  missing: [{ input: Board, set: null }, { input: OrgUnit, set: null }, { input: People, set: null }, { input: Obligation, set: null }],
  notGoodEnough: [
    { input: Board, set: { boards: boards("test-adviser", undefined) }, when: "a seat does not say whether anybody fills it" },
    { input: OrgUnit, set: { name: "Test audit committee", classification: "committee", posts: undefined }, when: "the committee exists and nobody sits on it",
      then: asked(seat, request(OrgUnit, "Test audit committee has no members. Test Adviser is independent, can read accounts and could chair it.")) },
    { input: People, set: { people: people([]) }, when: "nobody is shown as able to read accounts", then: asked(seat, nobodyReads) },
    { input: Obligation, set: { due_date: "2026-01-31" }, when: "its date has passed and nobody has said whether it was met" },
  ],
  changed: [
    { input: Board, set: noAdviser.set, then: { leaves: noAdviser.leaves, says: { [SEATS]: { empty: ["test-seat-3", "test-seat-4"], independent: [] } } } },
    { input: OrgUnit, set: { name: "Test audit committee", classification: "committee", purpose: "Watch over the accounts" }, then: asked() },
    { input: People, set: { people: people(["talking to buyers"]) }, then: asked(nobodyReads) },
    { input: Obligation, set: { title: two }, then: asked(seat, committee("Test Adviser is independent and can read accounts, and a second independent member has to be found.", two)) },
  ],
  takenBack: [
    { input: Board, set: null },
    { input: OrgUnit, set: { status: "retired" }, then: first },
    { input: People, set: { people: people(null) }, then: asked(seat, nobodyReads) },
    { input: Obligation, set: { status: "not-applicable" }, then: asked(request(Board, "Fill the empty independent seat, test-seat-4.", ["board/test-board"])) },
  ],
  // The founder agreed to both requests. An adviser who leaves shows in the figures, and the answers stand.
  answered: [{ record: Request, set: { status: "approved" }, input: Board, change: noAdviser.set, leaves: [] }],
};
