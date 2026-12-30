// 9.8.3.4: the internal report on two controls. One test is overdue, one weakness is open and its fix is late. Nothing is stored.
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const OVERDUE = "Which tests are overdue", WORK = "Whether the controls work, grouped by kind of control", UNSET = "Which controls do not say how often they are tested";
const OPEN = "Which weaknesses are open, the most serious first, and who must answer each", LATE = "Which promised fixes are late", READERS = "Which members of the board the report goes to";
const control = (id: string, name: string, component: "control-activity" | "monitoring"): Rec => rec(Control, { id, status: "active", name, objective: "Keep the test accounts right", component, kind: "preventive", owner: "test-founder", tested_every: "quarterly" });
const tested = (id: string, of: string, tested_on: string, result: "effective" | "ineffective", exceptions: number): Rec => rec(ControlTest, { id, control: of, tested_on, method: "inspection", sample: 10, exceptions, result });
const weakness = (id: string, title: string, grade: "minor-nonconformity" | "major-nonconformity"): Rec => rec(AuditFinding, { id, status: "open", title, criterion: "Test control standard 1", condition: title, effect: "Money could go to the wrong account", grade, owner: "test-founder", due: "2026-04-30" });
const boards = (adviser: string | undefined) => [{ id: "test-board", kind: "formal" as const, meets: "quarterly" as const, seats: [
  { id: "test-seat-1", person: "test-founder", type: "founder" as const, appointed_by: "test-founder" }, { id: "test-seat-2", ...(adviser ? { person: adviser } : {}), type: "independent" as const, appointed_by: "board" },
] }];
const steps = (due?: string) => [{ id: "test-call-back", step: "Call the test supplier back", owner: "test-founder", ...(due ? { due } : {}) }];
const business = [
  control("test-bank-check", "Test bank check", "control-activity"), control("test-month-review", "Test month review", "monitoring"),
  tested("test-of-bank-check", "test-bank-check", "2026-02-01", "ineffective", 3), tested("test-of-month-review", "test-month-review", "2025-10-15", "effective", 0),
  weakness("test-a-late-review", "A test review was signed late", "minor-nonconformity"), weakness("test-b-bank-details", "Three of ten changed bank details were not checked", "major-nonconformity"),
  rec(CorrectiveAction, { id: "test-bank-fix", status: "active", title: "Check changed bank details", finding: "test-b-bank-details", steps: steps("2026-02-20"), owner: "test-founder", target_date: "2026-02-28" }),
  rec(Board, { updated: "2026-02-01", boards: boards("test-adviser") }),
];
const open = (owner: string | null) => [{ finding: "test-b-bank-details", owner }, { finding: "test-a-late-review", owner }];
const work = (bank: string, review: string) => ({ "control-activity": { "test-bank-check": bank }, monitoring: { "test-month-review": review } });
const usual = { [OVERDUE]: ["test-month-review"], [WORK]: work("ineffective", "effective"), [UNSET]: [], [OPEN]: open("test-founder"), [LATE]: { "test-bank-fix": ["test-call-back"] }, [READERS]: ["test-founder", "test-adviser"] };
const says = (other: Readonly<Record<string, unknown>>) => ({ leaves: [], says: { ...usual, ...other } });
const untested = says({ [OVERDUE]: ["test-bank-check", "test-month-review"], [WORK]: work("not-tested", "not-tested") });

export const example: Example = {
  business,
  then: says({}),
  missing: [
    { input: Control, set: null },
    { input: ControlTest, set: null, then: untested },
    { input: AuditFinding, set: null, then: says({ [OPEN]: null }) },
    { input: CorrectiveAction, set: null, then: says({ [LATE]: {} }) },
    { input: Board, set: null, then: says({ [READERS]: [] }) },
  ],
  notGoodEnough: [
    { input: Control, set: { tested_every: undefined }, when: "the controls do not say how often they are tested, so nobody can tell whether a test is late", then: says({ [OVERDUE]: [], [UNSET]: ["test-bank-check", "test-month-review"] }) },
    { input: ControlTest, set: { result: "not-tested" }, when: "the tests give no result", then: untested },
    { input: AuditFinding, set: { owner: undefined }, when: "the weaknesses name nobody who must answer them", then: says({ [OPEN]: open(null) }) },
    { input: CorrectiveAction, set: { steps: steps() }, when: "the fix gives no date for its step", then: says({ [LATE]: {} }) },
    { input: Board, set: { boards: boards(undefined) }, when: "one seat does not say who fills it", then: says({ [READERS]: ["test-founder"] }) },
  ],
  changed: [
    { input: Control, set: { tested_every: "annual" }, then: says({ [OVERDUE]: [] }) },
    { input: ControlTest, set: { tested_on: "2026-02-25" }, then: says({ [OVERDUE]: [] }) },
    { input: AuditFinding, set: { owner: "test-adviser" }, then: says({ [OPEN]: open("test-adviser") }) },
    { input: CorrectiveAction, set: { steps: steps("2026-03-20") }, then: says({ [LATE]: {} }) },
    { input: Board, set: { boards: boards("test-investor") }, then: says({ [READERS]: ["test-founder", "test-investor"] }) },
  ],
  takenBack: [
    { input: Control, set: { status: "retired" }, then: says({ [OVERDUE]: [], [WORK]: {} }) },
    { input: ControlTest, set: null, then: untested },
    { input: AuditFinding, set: { status: "withdrawn" }, then: says({ [OPEN]: [] }) },
    { input: CorrectiveAction, set: { status: "cancelled" }, then: says({ [LATE]: {} }) },
    { input: Board, set: null, then: says({ [READERS]: [] }) },
  ],
};
