// What 8.3.7's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
//
// 8.3.7.5 is not built: ./program.ts says why.
import { valuesAt } from "../../../../core/field-path.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_3_7_1, E8_3_7_2, E8_3_7_3, E8_3_7_4, E8_3_7_6 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

type Line = Readonly<Record<string, unknown>>;
const isIn = (r: Rec, field: string, words: readonly string[]): boolean => words.some((w) => r.value[field] === w);
const linesOf = (r: Rec, field: string): readonly Line[] => Array.isArray(r.value[field]) ? r.value[field] as readonly Line[] : [];
const idsIn = (r: Rec, field: string): readonly unknown[] => valuesAt(r.value, field).flat();
const yearOf = (f: Facts): string => f.today.slice(0, 4);

const plansInForce = (read: Read): readonly Rec[] => read(ContinuityPlan).filter((p) => !isIn(p, "status", ["superseded", "retired"]));
const systems = (read: Read): readonly Rec[] => read(ConfigurationItem).filter((c) => !isIn(c, "status", ["proposed", "retired"]));
/** The outside systems the business has joined and not left. */
const joined = (read: Read): readonly Rec[] => read(Connection).filter((c) => !isIn(c, "status", ["declared", "revoked"]));

/** The weak points of the plans in force. Two plans that lean on one outside system or one company share its weak point. */
const weakPoints = (read: Read): readonly { readonly about: string; readonly at: Line; readonly plans: readonly Rec[] }[] => {
  const points = new Map<string, { readonly at: Line; readonly plans: readonly Rec[] }>();
  for (const plan of plansInForce(read)) for (const d of linesOf(plan, "dependencies").filter((x) => x["single_point"] === true)) {
    const about = typeof d["connection"] === "string" ? `stand-in-for-system-${d["connection"]}` : typeof d["party"] === "string" ? `stand-in-for-company-${d["party"]}` : `stand-in-for-${plan.id}-${String(d["id"])}`;
    // Each plan is shown with this weak point alone, so the project is about no other.
    points.set(about, { at: d, plans: [...points.get(about)?.plans ?? [], { ...plan, value: { ...plan.value, dependencies: [d] } }] });
  }
  return [...points].map(([about, p]) => ({ about, ...p }));
};
/** Whether an incident took a service down through this weak point. What it does not say leaves it in. */
const tookDown = (i: Rec, at: Line, plans: readonly Rec[]): boolean => !isIn(i, "status", ["withdrawn"]) && (i.value["kind"] === "service" || idsIn(i, "services").length > 0)
  && (i.value["plan_activated"] === undefined || plans.some((p) => p.id === i.value["plan_activated"])) && (i.value["connection"] === undefined || at["connection"] === undefined || i.value["connection"] === at["connection"]);

export const resilienceProjects: readonly [Writing, How] = [specOf(writing, E8_3_7_1), {
  title: "Conduct IT resilience improvement projects",
  parts: {
    [Project.id]: {
      named: ["stand-in-for-"],
      prompt: "The one thing in dependencies has nothing that can take its place, so a service that leans on it could stay down longer than the business can bear. Propose a project that gives it a stand-in, and end the project with a real recovery trial. Name a failed trial or an outage only where the inputs show one. Do not promise money, people or days, because a person commits those.",
      items: (read) => weakPoints(read).map(({ about, at, plans }): Item => ({
        about, settled: { kind: "it" },
        from: [[ContinuityPlan, plans], [Exercise, read(Exercise).filter((e) => plans.some((p) => p.id === e.value["plan"]) && !isIn(e, "status", ["cancelled"]))], [Incident, read(Incident).filter((i) => tookDown(i, at, plans))]],
      })),
      question: "If this stops working, nothing can take its place today. Who answers for fixing that, when can the work start, when must each stage be done, and what is the most it may cost, in which currency?",
    },
  },
}];

/** The longest a loss may take to begin and still hurt within days. */
const DAYS = 7 * 24;
/** Whether losing a service hurts within days. Where nobody has said when the losses begin, it may, so a plan is asked for. */
const hurtsSoon = (s: Rec): boolean => { const after = valuesAt(s.value, "outage_impact[].after_hours"); return !after.length || after.some((h) => typeof h === "number" && h <= DAYS); };
const partsOf = (read: Read, s: Rec): readonly Rec[] => {
  const named = idsIn(s, "configuration_items");
  return systems(read).filter((c) => named.includes(c.id) || (idsIn(c, "services").length ? idsIn(c, "services").includes(s.id) : !named.length));
};
const reliesOn = (read: Read, s: Rec): readonly Rec[] => { const named = idsIn(s, "connections"); return joined(read).filter((c) => !named.length || named.includes(c.id)); };

export const recoveryPlans: readonly [Writing, How] = [specOf(writing, E8_3_7_2), {
  title: "Develop, document, and maintain IT business continuity planning",
  parts: {
    [ContinuityPlan.id]: {
      prompt: "Ask for a plan that brings the one service in the inputs back when it stops. Name everything it leans on, and mark what has no stand-in. Include a rebuild from a clean copy, for the day an attacker has locked the files. Never write down a password or a key, only where it is kept.",
      items: (read) => read(Service).filter((s) => !isIn(s, "status", ["proposed", "retired"]) && hurtsSoon(s)).map((s) => ({ about: s.id, on: { type: Service, id: s.id }, from: [[Service, [s]], [ConfigurationItem, partsOf(read, s)], [Connection, reliesOn(read, s)]] })),
    },
  },
}];

const dayOf = (v: unknown): string => typeof v === "string" ? v.slice(0, 10) : "";
/** The rules that held on the day a release went out. Where none is filed under IT, one may stand under another topic, so all are shown. */
const rulesThen = (read: Read, release: Rec): readonly Rec[] => {
  const on = dayOf(release.value["deployed_at"]), begun = (p: Rec): boolean => on === "" || dayOf(p.value["effective_from"]) <= on, all = read(Policy);
  const held = all.filter((p) => !isIn(p, "status", ["draft", "in-review", "retired"]) && begun(p) && !(p.value["status"] === "superseded" && all.some((n) => n.value["supersedes"] === p.id && begun(n)))), own = held.filter((p) => isIn(p, "topic", ["it"]));
  return own.length ? own : held;
};
const APPROVED = ["approved", "fulfilled"];

export const changeControl: readonly [Writing, How] = [specOf(writing, E8_3_7_3), {
  title: "Implement and enforce change control procedures",
  parts: {
    [AuditFinding.id]: {
      prompt: "The one release in the inputs went live without an approved change behind it. Ask for that to be written down as a breach. Say when it went live, which change it names or that it names none, and what it could have broken. Do not say that anything did break, and do not blame anybody.",
      items: (read, f) => read(SoftwareRelease).filter((r) => r.value["environment"] === "production").flatMap((r): readonly Item[] => {
        // Every request is looked up here, the approved ones too, since only those clear a release.
        const all = f.records.get(placeOf(ChangeRequest)) ?? [], named = idsIn(r, "changes");
        if (named.length && named.every((id) => all.some((c) => c.id === id && isIn(c, "status", APPROVED)))) return [];
        const touched = idsIn(r, "configuration_items");
        return [{ about: `unapproved-release-${r.id}`, on: { type: SoftwareRelease, id: r.id }, from: [[SoftwareRelease, [r]], [ChangeRequest, all.filter((c) => named.includes(c.id) || c.value["release"] === r.id)], [Policy, rulesThen(read, r)], [ConfigurationItem, read(ConfigurationItem).filter((c) => !touched.length || touched.includes(c.id))]] }];
      }),
    },
  },
}];

/** Whether the business may be unable to work without an outside system: it says which work stops, or nobody has said yet what happens. */
const vital = (c: Rec): boolean => { const says = (k: string): boolean => idsIn(c, `failure.${k}`).length > 0; return says("blocks") || !(says("degrades") || says("stale")); };
/** The plans that lean on an outside system: those that name it, or else those with something they lean on and name no record for. */
const plansOn = (read: Read, c: Rec): readonly Rec[] => {
  const all = plansInForce(read), naming = all.filter((p) => linesOf(p, "dependencies").some((d) => d["connection"] === c.id));
  return naming.length ? naming : all.filter((p) => linesOf(p, "dependencies").some((d) => d["connection"] === undefined && d["party"] === undefined));
};
/** The supplier behind an outside system, where a plan names the company; otherwise every one it may be. */
const suppliersOf = (read: Read, c: Rec, plans: readonly Rec[]): readonly Rec[] => {
  const companies = plans.flatMap((p) => linesOf(p, "dependencies")).filter((d) => d["connection"] === c.id && d["party"] !== undefined).map((d) => d["party"]);
  return read(Supplier).filter((s) => !isIn(s, "status", ["candidate", "retired"]) && (!companies.length || s.value["party"] === undefined || companies.includes(s.value["party"])));
};

export const providerRehearsals: readonly [Writing, How] = [specOf(writing, E8_3_7_4), {
  title: "Execute recurring IT service provider business continuity",
  parts: {
    [Exercise.id]: {
      prompt: "Ask for a rehearsal in which the one outside provider in the inputs is out of reach. Say which failure is played and which steps of the plan are gone through, and that nobody switches the real provider off. Where nobody has said what stops without it, make that the first question. Do not say how the rehearsal came out.",
      items: (read, f) => joined(read).filter(vital).flatMap((c): readonly Item[] => { const plans = plansOn(read, c); return plans.length ? [{ about: `loss-of-${c.id}-${yearOf(f)}`, from: [[ContinuityPlan, plans], [Connection, [c]], [Supplier, suppliersOf(read, c, plans)]] }] : []; }),
    },
  },
}];

/** Where data is kept, gone or not: the data stores, or where none is listed the applications, devices and accounts that hold it instead. */
const storesIn = (read: Read): readonly Rec[] => { const all = read(ConfigurationItem), own = all.filter((c) => isIn(c, "kind", ["data-store"])); return own.length ? own : all.filter((c) => isIn(c, "kind", ["application", "device", "account"])); };
/** Whether a plan counts on a store: it leans on the store's own connection, or on something it names no record for. */
const countsOn = (p: Rec, store: Rec): boolean => { const at = store.value["connection"], on = linesOf(p, "dependencies"); return !on.length || at === undefined || on.some((d) => d["connection"] === at || (d["connection"] === undefined && d["party"] === undefined)); };
/** The turn a store is in: each quarter where the business leans on it heavily or nobody has said, each half year for a middling one, each year for the rest. */
const turnOf = (weight: unknown, f: Facts): string => { const month = Number(f.today.slice(5, 7)); return weight === "low" ? yearOf(f) : weight === "medium" ? `${yearOf(f)}-h${month <= 6 ? 1 : 2}` : `${yearOf(f)}-q${Math.ceil(month / 3)}`; };

export const restoreTests: readonly [Writing, How] = [specOf(writing, E8_3_7_6), {
  title: "Execute recurring IT business operations continuity",
  parts: {
    [Exercise.id]: {
      prompt: "Ask for a trial in which the newest backup is brought back and opened, to see whether it is whole. Say which store it is, or which part of the business where no store is listed, and which limits it has to meet. It is opened in an empty place, never over real data. Do not say how the trial came out.",
      items: (read, f) => {
        const plans = plansInForce(read), stores = storesIn(read);
        // With no store listed, the backup each plan names is brought back all the same.
        if (!stores.length) return plans.map((p) => ({ about: `restore-for-${p.id}-${turnOf(undefined, f)}`, from: [[ContinuityPlan, [p]]] }));
        return stores.filter((s) => systems(read).includes(s)).flatMap((s): readonly Item[] => { const on = plans.filter((p) => countsOn(p, s)); return on.length ? [{ about: `restore-of-${s.id}-${turnOf(s.value["criticality"], f)}`, from: [[ContinuityPlan, on], [ConfigurationItem, [s]]] }] : []; });
      },
    },
  },
}];
