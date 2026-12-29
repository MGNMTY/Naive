// The specification of the silent activities (silent-activities.ts) held to the register, the data model, the schemas and
// its own cases, and the acceptance tests held to programs made up here. It passes today, and has to.
//   node packages/naive/src/functions/external-relationships/silent-activities-test.ts
//
// Every specified activity is written here as it might be built, in a stand-in no business ever runs. With it the
// acceptance tests pass, so they can be passed, and each fault put into it is found, for every activity.

import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { runSync } from "../../core/effect/run.ts";
import { create, modify, modifyRaised, placeOf } from "../../engine/program/acts.ts";
import { activity, process as processOf, task, type Facts, type Program, type Rec, type Task } from "../../engine/program/program.ts";
import { addDays } from "../../platform/clock.ts";
import { readDataModel } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { elements } from "./elements.ts";
import { CASES, typeAt } from "./silent-activities-cases-for-tests.ts";
import { expect, finish, problemsOf } from "./silent-activities-for-tests.ts";
import { NEW_TYPES } from "./new-types.ts";
import { AHEAD_DAYS, ASKED_OF_OURSELVES, GROUND_GONE, LEFT, NEEDS_WORDS, NOT_CALLED_FOR, SPECIFIED, type Specified } from "./silent-activities.ts";

type Json = Readonly<Record<string, unknown>>;
const model = readDataModel();
const typeNamed = new Map(model.records.map((r) => [r.id, r]));

// ---- The specification, held to the register, the data model and the schemas.
const register12 = runSync(readJson(new URL("./document-contents.json", import.meta.url).pathname)) as Register;
const silent = register12.rows.filter((r) => !r.writes.length).map((r) => r.activity);
const named = [...SPECIFIED.map((s) => s.activity), ...LEFT.map((l) => l.activity)];
expect(`each of the ${silent.length} activities that write nothing is specified or left with a reason, once`, [
  ...silent.filter((a) => named.filter((n) => n === a).length !== 1).map((a) => `${a} is named ${named.filter((n) => n === a).length} times`),
  // One of the new types is written by the activity's program once it is built, so naming it as the writer says nothing about today.
  ...named.filter((a) => !silent.includes(a) && !NEW_TYPES.some((t) => t.writers.includes(a))).map((a) => `${a} already writes a record`),
]);
expect("every type and field the specification names exists, and every request says what it asks for", [...SPECIFIED, ...NEEDS_WORDS].flatMap((s) => [
  ...s.writes.flatMap((w) => [
    ...Object.keys(w.fields).filter((f) => !definesPath(w.record.id, f)).map((f) => `${s.activity} fills ${w.record.id}.${f}`),
    ...(w.record.id === "request" && !typeNamed.has(w.wants ?? "") ? [`${s.activity} asks for ${w.wants}`] : []),
  ]),
  ...s.inputs.flatMap((i) => i.reads.filter((f) => !definesPath(i.record.id, f)).map((f) => `${s.activity} reads ${i.record.id}.${f}`)),
]));
const wrongIn = (type: string, value: unknown): readonly string[] => { const got = validateValue(`${type}.schema.json`, value); return got.status === 0 ? [] : [(got.stdout || got.stderr).trim()]; };
expect("each activity that waits for a person's words says what it does with them, and no other does", (() => {
  const wait = LEFT.filter((l) => l.waits === "person-words").map((l) => l.activity).join(), said = NEEDS_WORDS.map((s) => s.activity).join();
  return wait === said ? [] : [`${wait} wait, and ${said} say what they do`];
})());
expect("every specified activity has a case, and every record in it fits its schema", [
  ...SPECIFIED.filter((s) => !CASES[s.activity]).map((s) => `${s.activity} has no case`),
  ...Object.entries(CASES).flatMap(([a, c]) => [c.business, c.leaves, c.second?.put ?? {}, c.second?.leaves ?? {}, ...c.tried.flatMap((t) => [t.put, t.leaves, t.startsWith ?? {}])].flatMap((files) => Object.entries(files).flatMap(([f, v]) => v === null ? [] : wrongIn(typeAt(f) ?? "", v).map((p) => `${a} ${f}: ${p}`)))),
]);
expect("every input is tried missing, not good enough, changed and taken back", SPECIFIED.flatMap((s) => [
  ...s.inputs.flatMap((i) => (["missing", "poor", "changed", "takenBack"] as const).filter((state) => !CASES[s.activity]!.tried.some((t) => t.input === i.record.id && t.state === state)).map((state) => `${s.activity} never tries ${i.record.id} ${state}`)),
  ...CASES[s.activity]!.tried.filter((t) => !s.inputs.some((i) => i.record.id === t.input)).map((t) => `${s.activity} tries ${t.input}, which it does not read`),
]));
/** What a field written with braces allows: any words where a record's own value stands, and every other word as it is. */
const worded = (template: string): RegExp => new RegExp(`^${template.split(/\{[^}]*\}/).map((x) => x.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".+")}$`);
const says = (template: string, v: unknown): boolean => worded(template).test(String(v));
expect("every record a case leaves has the fields its specification fills, in its words", SPECIFIED.flatMap((s) => {
  const c = CASES[s.activity]!;
  return [c.leaves, ...c.tried.map((t) => t.leaves)].flatMap((files) => Object.entries(files).flatMap(([f, v]) => {
    const type = typeAt(f), w = s.writes.find((x) => x.record.id === type && x.wants === v["wants"]);
    if (!w) return [`${s.activity} leaves ${f}, which it does not say it writes`];
    const have = Object.keys(v).toSorted().join(), want = Object.keys(w.fields).toSorted().join();
    return [
      ...(have === want ? [] : [`${f} has ${have}, and the specification fills ${want}`]),
      ...(says(w.id, v["id"]) ? [] : [`${f} is not named ${w.id}`]),
      ...(type !== "request" ? says(w.fields["question"]!, v["question"]) ? [] : [`${f} does not ask as specified`]
        : says(w.fields["about"]!, v["about"]) || v["about"] === NOT_CALLED_FOR.replace("{basis[0]}", (v["basis"] as readonly string[])[0]!) ? [] : [`${f} is about ${JSON.stringify(v["about"])}`]),
    ];
  }));
}));
/** The record types an element names as inputs or controls today; an owed decision is kept as a decision-record. */
const namedBy = (id: string): ReadonlySet<string> => {
  const e = elements.find((x) => x.id === id)!;
  const inputs = "value" in e.inputs && Array.isArray(e.inputs.value) ? e.inputs.value as readonly { readonly record: { readonly id: string, readonly owed?: string } }[] : [];
  const controls = "value" in e.controls && Array.isArray(e.controls.value) ? e.controls.value as readonly { readonly ref: { readonly id: string } }[] : [];
  return new Set([...inputs.map((i) => i.record.owed === "decision" ? "decision-record" : i.record.id), ...controls.map((c) => c.ref.id)]);
};
expect("an input the element does not name today is said to be one, and no other is", [...SPECIFIED, ...NEEDS_WORDS].flatMap((s) => {
  const has = namedBy(s.activity), said = Object.keys(s.notOnTheElement ?? {}), extra = s.inputs.map((i) => i.record.id).filter((i) => !has.has(i));
  return [...extra.filter((i) => !said.includes(i)).map((i) => `${s.activity} reads ${i}, which its element does not name`), ...said.filter((i) => !extra.includes(i)).map((i) => `${s.activity} says ${i} is not named, and it is`)];
}));
const ourselves = [...new Set(SPECIFIED.flatMap((s) => s.writes.flatMap((w) => w.wants !== undefined && typeNamed.get(w.wants)?.function === "external-relationships" ? [w.wants] : [])))].toSorted();
expect("the types a request would ask this function itself for are the ones listed", JSON.stringify(ourselves) === JSON.stringify(ASKED_OF_OURSELVES) ? [] : [`today they are ${ourselves.join(", ")}`]);

// ---- The acceptance tests, on a right program for each activity and on wrong ones.
const REQUESTS = placeOf(Request), DECISIONS = placeOf(DecisionRecord);
const all = (f: Facts, place: string): readonly Rec[] => f.records.get(place) ?? [];
const str = (v: unknown): string => String(v ?? "");
const dueBy = (f: Facts, day: unknown): boolean => typeof day === "string" && day <= addDays(f.today, AHEAD_DAYS);
const within = (f: Facts, day: unknown): boolean => dueBy(f, day) && String(day) >= f.today;
type Sum = { readonly value: number; readonly currency: string };
type Reason = { readonly kind: string; readonly claim: string };
/** What one record of the business calls for: a request, or a decision a person has to take. */
type Called = { readonly id: string; readonly basis: readonly string[] } & ({ readonly wants: string; readonly about: string } | { readonly question: string; readonly options: readonly string[]; readonly reasons: readonly Reason[] });
const OBLIGATIONS = "legal/obligations", PARTNERS = "relationships/partners", IP = "relationships/ip", CONTRACTS = "relationships/contracts", MATTERS = "relationships/matters", RISKS = "legal/risks";
const CALLS: Readonly<Record<string, (_f: Facts) => readonly Called[]>> = {
  "12.2.1.2": (f) => {
    const people = all(f, "people").flatMap((p) => p.value["people"] as readonly { readonly id: string }[]);
    return people.length ? all(f, OBLIGATIONS).filter((d) => d.value["status"] === "upcoming").map((d) => ({
      id: `who-leads-${d.id}`, basis: [`${OBLIGATIONS}/${d.id}`], question: `Who leads the dealings with ${str(d.value["authority"])}?`, options: people.map((p) => p.id),
      reasons: [{ kind: "context", claim: `The duty ${d.id} names ${str(d.value["authority"])}` }],
    })) : [];
  },
  "12.2.3.1": (f) => all(f, PARTNERS).filter((p) => p.value["status"] === "proposed" && ["trade-group", "standards-body"].includes(str(p.value["kind"])) && p.value["purpose"]).map((p) => {
    const fee = p.value["fee"] as Sum | undefined;
    return { id: `join-${p.id}`, basis: [`${PARTNERS}/${p.id}`], question: `Join ${str(p.value["party"])}?`, options: ["join", "do not join"], reasons: [{ kind: "for", claim: str(p.value["purpose"]) }, ...(fee ? [{ kind: "against", claim: `It costs ${fee.value} ${fee.currency}` }] : [])] };
  }),
  "12.2.3.3": (f) => all(f, DECISIONS).filter((d) => d.value["status"] === "decided" && d.value["answer"] === "join").flatMap((d) => all(f, PARTNERS).filter((p) => d.id === `join-${p.id}` && p.value["status"] !== "retired").flatMap((p): readonly Called[] => {
    const fee = p.value["fee"] as Sum | undefined, party = str(p.value["party"]);
    return [
      { id: `wants-contract--partner--${p.id}`, wants: "contract", about: `Draw up the membership agreement with ${party}`, basis: [`${DECISIONS}/${d.id}`] },
      ...(fee ? [{ id: `wants-payment--partner--${p.id}`, wants: "payment", about: `Pay ${fee.value} ${fee.currency} to ${party} for the membership`, basis: [`${DECISIONS}/${d.id}`, `${PARTNERS}/${p.id}`] }] : []),
    ];
  })),
  "12.4.1": (f) => {
    const rules = all(f, "strategy/values").flatMap((v) => v.value["values"] as readonly { readonly behaviours?: readonly string[] }[]).flatMap((v) => v.behaviours ?? []);
    const inForce = all(f, "legal/policies").some((p) => p.value["topic"] === "ethics" && p.value["status"] === "approved");
    return rules.length && !inForce ? [{ id: "wants-policy--policy--ethics", wants: "policy", about: `Adopt an ethics policy whose rules are: ${rules.join("; ")}`, basis: ["strategy/values"] }] : [];
  },
  "12.4.2": (f) => all(f, "governance/delegation").flatMap((d) => d.value["grants"] as readonly Readonly<Record<string, string | null>>[]).filter((g) => typeof g["expires"] === "string" && g["expires"] < f.today)
    .map((g) => ({ id: `wants-delegation--${g["expires"]}--delegation--${g["id"]}`, wants: "delegation", about: `Renew or remove the grant from ${g["from"]} to ${g["to"]}, which ran out on ${g["expires"]}`, basis: ["governance/delegation"] })),
  "12.4.3": (f) => all(f, RISKS).filter((r) => r.value["status"] !== "closed" && ["legal", "regulatory"].includes(str(r.value["category"])) && ["reduce", "avoid"].includes(str(r.value["treatment"])))
    .map((r) => ({ id: `wants-control--risk--${r.id}`, wants: "control", about: `Set up a check that prevents: ${str(r.value["cause"])}`, basis: [`${RISKS}/${r.id}`] })),
  "12.4.4.1": (f) => all(f, OBLIGATIONS).filter((d) => d.value["status"] === "missed")
    .map((d) => ({ id: `wants-corrective-action--${str(d.value["due_date"])}--obligation--${d.id}`, wants: "corrective-action", about: `Put right ${str(d.value["title"])}, owed to ${str(d.value["authority"])} and missed on ${str(d.value["due_date"])}`, basis: [`${OBLIGATIONS}/${d.id}`] })),
  "12.4.6.1": (f) => all(f, IP).filter((a) => a.value["status"] === "active" && dueBy(f, a.value["renewal_due"]))
    .map((a) => ({ id: `wants-ip-asset--${str(a.value["renewal_due"])}--ip-asset--${a.id}`, wants: "ip-asset", about: `Renew ${str(a.value["title"])} before ${str(a.value["renewal_due"])}`, basis: [`${IP}/${a.id}`] })),
  "12.4.6.2": (f) => all(f, IP).filter((a) => a.value["status"] === "active" && !(a.value["restrictions"] as readonly unknown[] | undefined)?.length)
    .map((a) => ({ id: `wants-policy--ip-asset--${a.id}`, wants: "policy", about: `Say who may use ${str(a.value["title"])}, for what, and what is forbidden`, basis: [`${IP}/${a.id}`] })),
  "12.4.6.3": (f) => all(f, CONTRACTS).filter((c) => c.value["contract_type"] === "licence" && c.value["status"] === "issued" && within(f, c.value["ends"]))
    .map((c) => ({ id: `wants-contract--${str(c.value["ends"])}--contract--${c.id}`, wants: "contract", about: `Renew ${str(c.value["title"])} or let it end on ${str(c.value["ends"])}`, basis: [`${CONTRACTS}/${c.id}`] })),
  "12.4.6.4": (f) => all(f, CONTRACTS).flatMap((c) => {
    const o = c.value["option"] as { readonly exercise_by?: string; readonly exercised_on?: string } | undefined;
    return c.value["contract_type"] === "option" && c.value["status"] === "issued" && !o?.exercised_on && within(f, o?.exercise_by) ? [{ id: `wants-contract--${o!.exercise_by}--contract--${c.id}`, wants: "contract", about: `Take up ${str(c.value["title"])} or let it lapse, by ${o!.exercise_by}`, basis: [`${CONTRACTS}/${c.id}`] }] : [];
  }),
  "12.4.7": (f) => all(f, MATTERS).filter((m) => ["dispute", "litigation"].includes(str(m.value["matter_type"])) && ["open", "in-progress"].includes(str(m.value["status"])) && m.value["exposure"]).map((m) => {
    const cost = m.value["exposure"] as Sum;
    return { id: `resolve-${m.id}`, basis: [`${MATTERS}/${m.id}`], question: `How is ${str(m.value["name"])} resolved?`, options: ["settle", "defend", "do nothing"], reasons: [{ kind: "context", claim: `It could cost ${cost.value} ${cost.currency}` }] };
  }),
};
type Said = { readonly claim: string; readonly given_by?: unknown };
/** The reasons with who gave each, as the router wrote it on the ones that are there already (EE-683). */
const withGivers = (r: { readonly value: Readonly<Record<string, unknown>> }, reasons: readonly Said[]) => {
  const there = (r.value["reasons"] ?? []) as readonly Said[];
  return reasons.map((x) => { const by = there.find((t) => t.claim === x.claim)?.given_by; return by === undefined ? x : { ...x, given_by: by }; });
};
const cited = (reasons: readonly Reason[], ref: string) => reasons.map((r) => ({ ...r, citations: [{ ref }] }));

/** One fault put into a right program. */
type Fault = {
  /** Writes nothing at all. */ readonly idle?: true;
  /** Writes what the test's own case has, whatever the business says. */ readonly copies?: true;
  /** Never looks at a record again once it is there. */ readonly deaf?: true;
  /** Words a record again after a person has answered it. */ readonly overwrites?: true;
  /** Writes one record more than is called for. */ readonly extra?: true;
  /** Fills in what only a person may say. */ readonly answers?: true;
  /** Leaves out what the record rests on. */ readonly bare?: true;
  /** Words it without a value the record holds. */ readonly vague?: true;
  /** Asks a model first. */ readonly asks?: true;
  /** Does one subject and stops. */ readonly one?: true;
};
const built = (s: Specified, x: Fault = {}): Program => {
  const e = elements.find((y) => y.id === s.activity.split(".").slice(0, 3).join("."))!, decides = s.writes[0].record.id === "decision-record", creates = decides ? create(DecisionRecord) : create(Request), place = decides ? DECISIONS : REQUESTS;
  const same = Object.entries(CASES[s.activity]!.leaves).map(([f, value]) => ({ id: str(value["id"]), file: f, value }));
  const value = (c: Called, today: string): Json => "wants" in c
    ? { id: c.id, wants: c.wants, about: x.vague ? "Something has to be done" : c.about, from: s.activity, ...(x.bare ? {} : { basis: c.basis }), raised: today, status: x.answers ? "approved" : "requested" }
    : { id: c.id, question: x.vague ? "What has to be decided?" : c.question, options: c.options, reasons: x.bare ? c.reasons : cited(c.reasons, c.basis[0]!), status: x.answers ? "decided" : "open", ...(x.answers ? { answer: c.options[0] } : {}) };
  const called = (f: Facts): readonly Rec[] => {
    if (x.idle) return [];
    if (x.copies) return same;
    const now = CALLS[s.activity]!(f).map((c) => ({ id: c.id, value: value(c, f.today) }));
    const kept = x.one ? now.slice(0, s.writes.length) : now;
    return x.extra && kept[0] ? [...kept, { id: `${kept[0].id}-too`, value: { ...kept[0].value, id: `${kept[0].id}-too` } }] : kept;
  };
  const there = (f: Facts): readonly Rec[] => all(f, place).filter((r) => decides ? r.id.startsWith(s.writes[0].id.split("{")[0]!) : r.value["from"] === s.activity);
  const open = (r: Rec): boolean => x.overwrites === true || r.value["status"] === (decides ? "open" : "requested");
  const make = (f: Facts): readonly Rec[] => called(f).filter((c) => !there(f).some((r) => r.id === c.id)).map((c) => ({ id: c.id, value: c.value }));
  const reword = (f: Facts): readonly Rec[] => x.deaf || x.copies ? [] : there(f).filter(open).flatMap((r) => {
    const now = called(f).find((c) => c.id === r.id), ref = decides ? (r.value["reasons"] as readonly { readonly citations: readonly { readonly ref: string }[] }[] | undefined)?.[0]?.citations?.[0]?.ref : (r.value["basis"] as readonly string[] | undefined)?.[0];
    if (!now && ref === undefined) return [];
    const next = decides
      ? now ? { ...r.value, question: now.value["question"], options: now.value["options"], reasons: withGivers(r, now.value["reasons"] as readonly Said[]) } : { ...r.value, reasons: withGivers(r, cited([{ kind: "context", claim: GROUND_GONE.replace("{citation}", ref!) }], ref!)) }
      : { ...r.value, about: now ? now.value["about"] : NOT_CALLED_FOR.replace("{basis[0]}", ref!) };
    return JSON.stringify(next) === JSON.stringify(r.value) ? [] : [{ id: r.id, value: next }];
  });
  const reads = s.inputs.filter((i) => i.required).map((i) => i.record), mayRead = [...s.inputs.filter((i) => !i.required).map((i) => i.record), s.writes[0].record];
  const tasks: Readonly<Record<string, Task>> = {
    ...(x.asks ? { [`${s.activity}.N0`]: task.worker.generate({ title: "Ask a model", act: creates, reads, mayRead, fills: ["id"], prompt: { id: "ask", text: "ASK" }, each: (f) => make(f).map((r) => ({ about: r.id, inputs: {}, fixed: r.value })) }) } : {}),
    [`${s.activity}.N1`]: task.code.compute({ title: "Draw up what is called for", act: creates, reads, mayRead, compute: make }),
    [`${s.activity}.N2`]: task.code.compute({ title: "Word an open one again", act: decides ? modify(DecisionRecord, ["question", "options", "reasons"]) : modifyRaised(Request, ["about"]), reads, mayRead, compute: reword }),
  };
  return processOf(e, { title: "A stand-in", maxTries: 1, activities: { [s.activity]: activity({
    title: s.activity, tasks,
    entry: { says: "there is something to draw up or word again", reads: [...reads, ...mayRead].map(placeOf), needs: s.inputs.filter((i) => i.required && CASES[s.activity]!.tried.some((t) => t.input === i.record.id && t.asks)).map((i) => placeOf(i.record)), holds: (f) => x.asks === true || make(f).length + reword(f).length > 0 },
    exit: { says: "nothing is left to draw up", reads: [...reads, ...mayRead].map(placeOf), check: (f) => make(f).length + reword(f).length ? { ok: false, why: "something is left" } : { ok: true, why: "done" } },
  }) } });
};
for (const s of SPECIFIED) expect(`${s.activity} can be built to its case`, await problemsOf([built(s)], s));
const FAULTS: readonly (readonly [string, Fault, RegExp])[] = [
  ["writes nothing", { idle: true }, /with every input in order: \S+ was not written/],
  ["writes the test's own answer whatever the business says", { copies: true }, /: \S+ was written, and nothing calls for it/],
  ["never looks again at an input that changed or was taken back", { deaf: true }, /^after a first run, .* is .*, not /],
  ["words again what a person has answered", { overwrites: true }, /^after a person answered, .* is .*, not /],
  ["writes one record too many", { extra: true }, /-too\.\S+ was written, and nothing calls for it/],
  ["gives a person's answer itself", { answers: true }, /\.status is "(approved|decided)"/],
  ["leaves out what the record rests on", { bare: true }, /\.(basis|reasons\[0\]\.citations) is not there/],
  ["words it without the record's own values", { vague: true }, /\.(about|question) is "/],
  ["asks a model", { asks: true }, /a model was asked/],
  ["does the first subject and leaves the second", { one: true }, /^with a second one beside the first: \S+ was not written/],
];
for (const [name, fault, found] of FAULTS) {
  const missed: string[] = [];
  // 12.4.1 has one ethics policy to ask for, so it has no second subject to leave.
  for (const s of SPECIFIED.filter((x) => !fault.one || CASES[x.activity]!.second)) if (!(await problemsOf([built(s, fault)], s, found)).some((p) => found.test(p))) missed.push(`not found for ${s.activity}`);
  expect(`a program that ${name} is found, for every activity`, missed);
}
finish();
