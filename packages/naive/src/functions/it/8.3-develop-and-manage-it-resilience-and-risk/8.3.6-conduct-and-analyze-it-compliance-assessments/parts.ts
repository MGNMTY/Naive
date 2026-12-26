// What 8.3.6's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_3_6_1, E8_3_6_2, E8_3_6_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

const isIn = (r: Rec, field: string, words: readonly string[]): boolean => words.some((w) => r.value[field] === w);
const day = (v: unknown): string => typeof v === "string" ? v.slice(0, 10) : "";
/** The duties that hold today, narrowed to those named where any is. */
const duties = (read: Read, named: readonly unknown[]): readonly Rec[] => read(Obligation).filter((o) => !isIn(o, "status", ["not-applicable"]) && (!named.length || named.includes(o.id)));

/**
 * Whether a repair is too big to finish inside its own plan: some of it is still to do, and the plan's last day has gone by,
 * comes before a step that is left, or was never set.
 */
const outgrown = (r: Rec, today: string): boolean => {
  const last = day(r.value["target_date"]), left = ((Array.isArray(r.value["steps"]) ? r.value["steps"] : []) as readonly Readonly<Record<string, unknown>>[]).filter((s) => s["done"] === undefined);
  return left.length > 0 && (last < today || left.some((s) => day(s["due"]) > last));
};
/** The breach a repair answers, where either of the two names the other. */
const breachOf = (read: Read, r: Rec): Rec | undefined => read(AuditFinding).find((b) => r.value["finding"] === undefined ? b.value["corrective_action"] === r.id : b.id === r.value["finding"]);
/** The breaches to show beside a repair: the one it answers, or every one that answers to no other repair where it names none. */
const breachesFor = (read: Read, r: Rec): readonly Rec[] => { const own = breachOf(read, r); return own ? [own] : r.value["finding"] === undefined ? read(AuditFinding).filter((b) => b.value["corrective_action"] === undefined) : []; };

export const repairProjects: readonly [Writing, How] = [specOf(writing, E8_3_6_1), {
  title: "Conduct projects to enhance IT compliance and remediate risk",
  parts: {
    [Project.id]: {
      named: ["repairs-of-"],
      prompt: "The repairs in the inputs are too big to finish inside their own plans. Propose one project that finishes them together. End it with a new test of the mended control. Do not promise money or people, because a person commits those.",
      items: (read, f) => {
        const repairs = read(CorrectiveAction).filter((r) => !isIn(r, "status", ["completed", "cancelled"]) && !isIn(r, "trigger", ["incident", "complaint", "exercise"]) && outgrown(r, f.today));
        // Repairs of one control belong together, since the project ends with a new test of it. One with no known control stands alone.
        const groups = new Map<string, readonly Rec[]>();
        for (const r of repairs) { const control = breachOf(read, r)?.value["control"], id = typeof control === "string" ? `repairs-of-control-${control}` : `repairs-of-${r.id}`; groups.set(id, [...groups.get(id) ?? [], r]); }
        return [...groups].flatMap(([about, all]): readonly Item[] => {
          // A project a person started with the same decision covers the repair already.
          const others = (f.records.get(placeOf(Project)) ?? []).filter((p) => p.id !== about && !isIn(p, "status", ["cancelled"]) && p.value["decision"] !== undefined);
          const mine = all.filter((r) => !others.some((p) => p.value["decision"] === r.value["decision"])), breaches = [...new Set(mine.flatMap((r) => breachesFor(read, r)))];
          return mine.length ? [{ about, from: [[CorrectiveAction, mine], [AuditFinding, breaches], [Obligation, duties(read, breaches.flatMap((b) => valuesAt(b.value, "obligation")))]], settled: { kind: "it" } }] : [];
        });
      },
      question: "These repairs are too big to finish on the side. Who answers for getting them done, when can the work start, and what is the most it may cost, in which currency?",
    },
  },
}];

/** The half of the year a round covers, the period the specification names. */
const halfOf = (f: Facts): string => `${f.today.slice(0, 4)}-h${Number(f.today.slice(5, 7)) <= 6 ? 1 : 2}`;
const running = (read: Read): readonly Rec[] => read(Control).filter((c) => !isIn(c, "status", ["proposed", "retired"]));
/** Who the business buys services from today. One that sells goods runs no control over a system. */
const boughtServices = (read: Read): readonly Rec[] => read(Supplier).filter((s) => !isIn(s, "status", ["candidate", "retired"]) && (s.value["kind"] === undefined || s.value["kind"] === "service"));

export const controlRounds: readonly [Writing, How] = [specOf(writing, E8_3_6_2), {
  title: "Conduct IT compliance control auditing of internal and external services",
  parts: {
    [Audit.id]: {
      prompt: "Ask for one round in which the controls over the business's systems and bought services are looked at. Say what the round has to show and which controls and suppliers it covers. Do not say how the round came out.",
      items: (read, f) => running(read).length ? [{ about: `controls-over-systems-${halfOf(f)}`, from: [[Control, running(read)], [Supplier, boughtServices(read)]] }] : [],
    },
    [ControlTest.id]: {
      prompt: "Ask for a trial of the one control in the inputs. Say how often it should have run, what each run leaves behind and what the tester should read. Where it leaves nothing behind, say that watching or asking proves less. Do not say whether it works.",
      // The id names the control and the period only, so a trial another review has asked for in the same period is the same request.
      items: (read, f) => running(read).map((c) => ({ about: `${c.id}-${halfOf(f)}`, from: [[Control, [c]], [Supplier, boughtServices(read)]] })),
    },
  },
}];

/** The failed trials that still stand, by control: those since it was last seen working, oldest first. */
const failures = (read: Read, f: Facts): readonly { readonly control: Rec; readonly first: Rec; readonly last: Rec }[] => read(Control).flatMap((control) => {
  const tried = (f.records.get(placeOf(ControlTest)) ?? []).filter((t) => t.value["control"] === control.id && !isIn(t, "result", ["not-tested"])).toSorted((a, b) => day(a.value["tested_on"]).localeCompare(day(b.value["tested_on"])) || a.id.localeCompare(b.id));
  const since = tried.slice(tried.findLastIndex((t) => t.value["result"] !== "ineffective") + 1).map((t) => t.id), failed = read(ControlTest).filter((t) => since.includes(t.id)).toSorted((a, b) => since.indexOf(a.id) - since.indexOf(b.id));
  return failed.length ? [{ control, first: failed[0]!, last: failed.at(-1)! }] : [];
});
/**
 * One item for each rule a failed control leaves unmet: each duty it serves, or the business's own rule where it serves none.
 * A control that only treats a risk breaks no rule, and is followed up with that risk. The id is made from the trial that
 * first showed the failure, so a second failed trial raises nothing new, and a failure after a repair does.
 */
const breaches = (read: Read, f: Facts): readonly Item[] => failures(read, f).flatMap(({ control, first, last }): readonly Item[] => {
  const named = valuesAt(control.value, "obligations").flat().map(String), at = `failed-${first.id}`;
  if (!named.length) return valuesAt(control.value, "risks").flat().length ? [] : [{ about: at, from: [[ControlTest, [last]], [Control, [control]], [Obligation, duties(read, [])]] }];
  return named.filter((id) => !read(Obligation).some((o) => o.id === id && isIn(o, "status", ["not-applicable"]))).map((id) => ({ about: `${at}-${id}`, from: [[ControlTest, [last]], [Control, [control]], [Obligation, duties(read, [id])]] }));
});

export const breachesPassedUp: readonly [Writing, How] = [specOf(writing, E8_3_6_4), {
  title: "Identify and escalate IT compliance issues and remediation requirements",
  parts: {
    [AuditFinding.id]: {
      prompt: "A control failed its trial, so a rule is not met. Ask for that breach to be written down, with which rule it is and what was seen. Where no duty in the inputs is what this control keeps, say that the rule is the business's own. Give the cause as a condition, never as somebody's fault.",
      items: breaches,
    },
    [CorrectiveAction.id]: {
      prompt: "A control failed its trial, so a rule is not met and has to be put right. Ask for a repair plan: what stops the harm today, and what has to change so that it does not come back. Do not name who does it, because a person says that.",
      items: breaches,
    },
  },
}];
