// 5.3.1.N2: the plan of what one service offer is delivered on. A model proposes the parts, from what the offer promises
// and what the business has already. Code refuses a plan that leaves a promise out, names a record that is not there or
// asks for the same thing twice, and settles everything else on the record. A person agrees the plan, says who answers for
// it and how much it can carry, or turns it down and says why. A person's own changes are held to the same rules.
//
// A plan is written again, and agreed again, when a person turned it down, when the offer promises something else, when
// something it asked for will not come, and when the business got something a missing part could be. An offer that is
// already delivered on a live system gets a new plan beside it, never a change to what customers rely on.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { task, type Brief, type Check, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import type { ServiceOffer as OfferRecord, ServiceSystem as SystemRecord } from "../../../../records/types/records.d.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { all, beyond, denied, fieldOf, gone, isHeld, listed, meansFor, meansOf, missingIn, nameless, newFor, nextId, onSale, type Part, plain, planOf, plansOf, promisesOf, raisedFor, runningOf, seen, uncovered, wordsOf } from "./offer-parts.ts";

/** A part as the model is shown it and may write it: what it is and what it is for, never who answers for it. */
const bare = (p: Part): Partial<Part> => ({ id: p.id, needed_for: p.needed_for.map(plain), kind: p.kind, ...Object.fromEntries((["connection", "fixed_asset", "lease", "supplier", "role", "other"] as const).flatMap((k) => p[k] === undefined ? [] : [[k, plain(p[k])]])) });
const inputsFor = (f: Facts, o: OfferRecord, now: SystemRecord | null): Brief["inputs"] => {
  const no = now ? denied(f, o, now, now.parts).map(wordsOf) : [];
  return {
    offer: { outcome: nameless(f, o, o.outcome), left_out: (o.excludes ?? []).map((t) => nameless(f, o, t)), customer_brings: (o.prerequisites ?? []).map((t) => nameless(f, o, t)) },
    promises: promisesOf(o), has_already: meansOf(f),
    ...(now ? { parts_now: now.parts.map(bare) } : {}),
    ...(no.length ? { cannot_have: no } : {}),
    ...(now?.status === "turned-down" && now.turned_down ? { turned_down: nameless(f, o, now.turned_down) } : {}),
  };
};
/**
 * The parts of a plan a rewrite keeps: nothing happened to them, and they do not serve a promise beside something that was
 * refused or is gone, which another way of keeping that promise may do without. Whatever else is dropped is told.
 */
const kept = (f: Facts, o: OfferRecord, plan: SystemRecord): readonly Part[] => {
  const lost = plan.parts.filter((p) => gone(f, p)).concat(denied(f, o, plan, plan.parts)), beside = new Set(lost.flatMap((p) => p.needed_for.map(plain)));
  const open = new Set([...lost, ...plan.parts.filter((p) => p.needed_for.some((t) => beside.has(plain(t)))), ...missingIn(f, plan.parts).filter((p) => newFor(f, plan).some((m) => m.kind === p.kind))].map((p) => p.id));
  return plan.status === "turned-down" ? [] : plan.parts.filter((p) => !open.has(p.id) && beyond(o, p).length < p.needed_for.length);
};
/** What a part is, as a model is shown it, so a contact detail or a stray space never makes one part two. */
const whatIs = (p: Part): string => plain(p[fieldOf(p.kind)] ?? wordsOf(p)).toLowerCase();
const sameThing = (a: Part, b: Part): boolean => a.kind === b.kind && whatIs(a) === whatIs(b);
const considered = (f: Facts): readonly string[] => meansOf(f).map(seen);

/** Whether a plan nobody started up yet has to be written again, and why. Pure. */
export const whyAgain = (f: Facts, o: OfferRecord, plan: SystemRecord): string | null => {
  const left = uncovered(o, plan.parts), more = plan.parts.flatMap((p) => beyond(o, p)), no = denied(f, o, plan, plan.parts), fresh = newFor(f, plan);
  return plan.status === "turned-down" ? `you said no to the last plan: ${(plan.turned_down ?? "no reason was given").replace(/\.+$/, "")}`
    : left.length ? `no part is there for ${listed(left)}`
    : more.length ? `the offer no longer promises ${listed(more.map(plain))}`
    : no.length ? `${listed(no.map(wordsOf))} was asked for and turned down`
    : fresh.length ? `the business has ${listed(fresh.map((m) => m.id))} now, which a missing part could be`
    : plan.status === "draft" && plan.parts.some((p) => gone(f, p)) ? "something it names is gone" : null;
};

/** What is wrong with a plan's parts that the schema cannot say, or null: the same for what a model drafts and what a person changes. Pure. */
export const wrongWith = (f: Facts, o: OfferRecord, plan: SystemRecord, parts: readonly Part[]): string | null => {
  const means = meansOf(f), ids = new Set<string>(), used = new Set<string>(), no = new Set(denied(f, o, plan, parts).map((p) => p.id));
  const wrong = parts.flatMap((p): string[] => {
    const field = fieldOf(p.kind), value = p[field], out: string[] = [];
    if (ids.has(p.id)) out.push(`two parts are called ${p.id}`);
    ids.add(p.id);
    const stray = beyond(o, p);
    if (stray.length) out.push(`${p.id} is needed for ${stray.map((t) => JSON.stringify(t)).join(" and ")}, which the offer does not promise in those words`);
    const others = (["connection", "fixed_asset", "lease", "supplier", "role"] as const).filter((k) => k !== field && p[k] !== undefined);
    if (others.length) out.push(`${p.id} is a ${p.kind} and also names a ${others.join(" and a ")}`);
    if (p.owner !== undefined && !p.owner.trim()) out.push(`${p.id} has a blank owner`);
    if (!isHeld(p.kind)) return value?.trim() ? out : [...out, `${p.id} does not say which ${p.kind === "role" ? "role" : "thing"} it is`];
    if (value === undefined && !p.other?.trim()) out.push(`${p.id} names no ${p.kind} the business has, so \`other\` has to say what is needed`);
    if (value !== undefined && meansFor(means, p) === null) out.push(`the business has no ${p.kind} called ${value}`);
    const same = `${p.kind}/${value ?? wordsOf(p).toLowerCase()}`;
    if (used.has(same)) out.push(`${value ?? wordsOf(p)} is in two parts: name it once, with everything it is needed for`);
    used.add(same);
    if (no.has(p.id)) out.push(`${wordsOf(p)} was asked for and turned down, so the plan has to do without it`);
    return out;
  });
  const left = uncovered(o, parts);
  if (left.length) wrong.push(`no part is there for ${left.map((t) => JSON.stringify(t)).join(" and ")}`);
  return wrong.length ? wrong.join("; ") : null;
};
/** What is wrong with a model's draft: all of that, and anything only a person may say. */
const refuse = (d: Rec, f: Facts): string | null => {
  const o = onSale(f), s = d.value as SystemRecord, theirs = s.parts.filter((p) => p.owner !== undefined || p.ready_by !== undefined || p.check !== undefined).map((p) => p.id);
  return theirs.length ? `${listed(theirs)}: who answers for a part, when it is ready and whether it was checked is a person's to say` : o && wrongWith(f, o, s, s.parts);
};
/**
 * Puts back each part a rewrite had to leave alone, when the model dropped it or reworded it. What it added to the
 * part's use stays, and a use the offer no longer promises goes.
 */
const putBack = (o: OfferRecord, must: readonly Part[], parts: readonly Part[]): readonly Part[] => {
  const still = (p: Part, also: readonly string[]): Part => ({ ...p, needed_for: [...new Set([...p.needed_for, ...also])].filter((t) => !beyond(o, { ...p, needed_for: [t] }).length).filter((t, n, all) => all.findIndex((x) => plain(x).toLowerCase() === plain(t).toLowerCase()) === n) });
  const twin = (p: Part): Part | undefined => parts.find((x) => sameThing(x, p)) ?? parts.find((x) => x.id === p.id && x.kind === p.kind);
  const taken = new Map(must.flatMap((p) => { const x = twin(p); return x ? [[x, p] as const] : []; }));
  return [...parts.map((x) => { const p = taken.get(x); return p ? still(p, x.needed_for) : x; }), ...must.filter((p) => !twin(p)).map((p) => still(p, []))];
};
/** What a plan had that the new one has nothing for, by its id or by what it is: said to the person, so nothing goes without a word. */
const droppedWords = (was: readonly Part[], parts: readonly Part[]): readonly string[] =>
  was.filter((p) => !parts.some((x) => sameThing(x, p) || (x.id === p.id && x.kind === p.kind))).map((p) => `${wordsOf(p)}${p.owner ? `, which ${p.owner} answered for` : ""}`);
/**
 * Gives each part its owner, its date and its own words back, which a person said and the model saw without them, and
 * writes down what changed and why, which is what the person reads first. A plan that was agreed and
 * comes back with the same parts stays agreed, so nobody is asked the same thing because something unrelated was bought.
 */
const keepTheirs = (d: Rec, f: Facts): Rec => {
  const o = onSale(f), s = d.value as SystemRecord, plan = o && planOf(f, o), was = plan ?? (o && runningOf(f, o));
  const parts = (o && plan ? putBack(o, kept(f, o, plan), s.parts) : s.parts).map((p) => { const old = was?.parts.find((x) => x.id === p.id); const words = old && sameThing(old, p) && old.other !== undefined && (p.other === undefined || plain(old.other) === plain(p.other)) ? { other: old.other } : {}; return { ...p, ...words, ...(old?.owner ? { owner: old.owner } : {}), ...(plan && old?.ready_by ? { ready_by: old.ready_by } : {}) }; });
  const same = plan?.status === "planned" && plan.parts.length === parts.length && plan.parts.every((p) => parts.some((x) => x.id === p.id && sameThing(x, p) && listed(x.needed_for.map(plain)) === listed(p.needed_for.map(plain))));
  const why = o && (plan ? whyAgain(f, o, plan) : was && `${was.name ?? was.id} has no part for ${listed(uncovered(o, was.parts))}`), out = was ? droppedWords(was.parts, parts) : [];
  const changed = why ? `${why[0]!.toUpperCase()}${why.slice(1)}.${out.length ? ` No longer in the plan: ${out.join("; ")}.` : ""}` : undefined;
  return { ...d, value: { ...s, ...(same ? { status: plan.status, parts: plan.parts } : { parts, ...(changed ? { changed } : {}) }) } };
};

const PLAN = "Plan what one service is delivered on. `promises` lists everything the customer is owed, and the equipment and the places the offer says it needs. Name each thing the business cannot deliver without: a tool or an account (`connection`), equipment it owns (`fixed-asset`), a place or equipment it rents (`lease`), an outside supplier (`supplier`), the work of a person in a role (`role`), or anything none of these is (`other`). For each part give a short id in small letters and hyphens, its kind, and in `needed_for` every promise it is there for, copied word for word. Each promise needs at least one part. When something in `has_already` does the job, name it by its id in the field for its kind (`connection`, `fixed_asset`, `lease`, `supplier`). When nothing there does, leave that field out and say in `other` what is needed, in plain words. For equipment `promises` names, use its own words there. Never name a brand or a person. List each thing once, however many promises it serves, and add nothing the promises do not need.";
const MAY = { reads: [ServiceOffer], mayRead: [ServiceSystem, Request, Connection, FixedAsset, Lease, Supplier] } as const;

/** Drafts the first plan for an offer, or the next one when what it runs on no longer covers what it promises. */
export const draftPlan = task.worker.generate({
  title: "Draft what the offer is delivered on",
  act: create(ServiceSystem),
  ...MAY,
  fills: ["parts"],
  prompt: { id: "service-system-plan", text: `${PLAN} \`parts_now\`, when it is given, is what the service runs on today: keep what still does its job, under the same id.` },
  each: (f) => {
    const o = onSale(f), now = o && runningOf(f, o);
    if (!o || !promisesOf(o).length || planOf(f, o) || (now && !uncovered(o, now.parts).length)) return [];
    const id = nextId(f, o);
    return [{ about: id, inputs: inputsFor(f, o, now), fixed: { id, name: `${o.name} delivery`, offer: o.id, status: "draft", considered: considered(f), ...(now ? { replaces: now.id, ...(now.owner ? { owner: now.owner } : {}), ...(now.capacity ? { capacity: { amount: now.capacity.amount, unit: now.capacity.unit, per: now.capacity.per } } : {}) } : {}) } }];
  },
  refuse, finish: keepTheirs,
});

/** Writes a plan again that was not started up yet, when there is a reason to. */
export const redraftPlan = task.worker.generate({
  title: "Write the plan again when something it rests on changed",
  act: modify(ServiceSystem, ["status", "parts", "considered", "changed"]),
  ...MAY,
  fills: ["parts"],
  prompt: { id: "service-system-replan", text: `${PLAN} \`parts_now\` is the plan as it stands. Change only what has to change, and keep every other part under the same id. \`turned_down\`, when it is given, is why a person said no: put that right first. \`cannot_have\`, when it is given, lists what the business will not get: find another way, and do not ask for it again. Part ids are only labels: when a part becomes a different thing, give it a new id.` },
  each: (f) => {
    const o = onSale(f), plan = o && planOf(f, o);
    return o && plan && promisesOf(o).length && whyAgain(f, o, plan) !== null ? [{ about: plan.id, inputs: inputsFor(f, o, plan), fixed: { id: plan.id, status: "draft", considered: considered(f) } }] : [];
  },
  refuse, finish: keepTheirs,
});

/** What the person reads: what is promised, what each part is and whether the business has it, and what stands from before. Pure. */
export const planInWords = (r: Rec, f: Facts): string => {
  const s = r.value as SystemRecord, o = onSale(f), means = meansOf(f), promises = o ? promisesOf(o) : [];
  const have = (p: Part): string => {
    if (p.kind === "role") return "a person's work";
    if (!isHeld(p.kind)) return "nobody is asked for this, so whoever answers for it sees to it";
    const m = meansFor(means, p);
    return m ? `you have ${m.is.replaceAll("-", " ")}, on record as ${m.id}${m.trouble ? `, which ${m.trouble}` : ""}` : "you do not have it, so it will be asked for";
  };
  const serves = (p: Part): string => {
    const at = promises.flatMap((t, n) => p.needed_for.some((x) => plain(x).toLowerCase() === t.toLowerCase()) ? [String(n + 1)] : []);
    return at.length === promises.length && at.length > 1 ? "every promise" : at.length ? `promise${at.length === 1 ? "" : "s"} ${listed(at)}` : "nothing it promises now";
  };
  const limit = s.capacity?.limited_by, c = s.capacity;
  return [
    ...(s.changed ? [`Why you are asked ${s.replaces && !s.turned_down ? "for a new plan" : "again"}: ${s.changed}`] : []),
    `What ${o?.name ?? s.offer} promises:`, ...promises.map((t, n) => `${n + 1}. ${t}`),
    "What it is delivered on:", ...s.parts.map((p) => `- ${wordsOf(p)} (${have(p)}), for ${serves(p)}.${p.owner ? ` ${p.owner} answers for it.` : ""}${p.ready_by ? ` Due ${p.ready_by}.` : ""}`),
    s.owner ? `${s.owner} answers for the whole, and for every part that names nobody else.` : "Nobody answers for the whole yet.",
    c ? `The most it can carry, as you last said: ${c.amount} ${c.unit} a ${c.per}${limit === undefined ? "" : `, limited by ${limit}${s.parts.some((p) => p.id === limit) ? "" : ", which is no longer part of it, so say it again"}`}.` : "How much it can carry is not said yet.",
    ...(s.replaces ? [`It takes over from ${s.replaces}, which goes on as it is until then.`] : []),
  ].join("\n");
};

/** What is wrong with the plan as a yes would leave it, or null. Pure. */
export const wrongYes = (r: Rec, f: Facts): string | null => {
  const s = r.value as SystemRecord, o = onSale(f);
  if (!o) return "the offer is no longer on sale, so it needs no plan";
  const wrong = [
    ...(s.owner?.trim() ? [] : ["it does not say who answers for it"]),
    ...(s.capacity && s.capacity.amount > 0 && s.capacity.unit.trim() ? [] : ["it does not say how much it can carry"]),
    ...(s.capacity?.limited_by !== undefined && !s.parts.some((p) => p.id === s.capacity?.limited_by) ? [`it is limited by ${s.capacity.limited_by}, which is not one of the parts`] : []),
  ];
  const parts = wrongWith(f, o, s, s.parts);
  return [...wrong, ...(parts === null ? [] : [parts])].join("; ") || null;
};

/** The task a person settles: whether this is what the service is delivered on, who answers for it, and what it can carry. */
export const agreePlan = task.person({
  title: "Agree what the offer is delivered on",
  act: modify(ServiceSystem, ["status", "owner", "capacity", "parts", "turned_down"]),
  reads: [ServiceSystem, ServiceOffer],
  mayRead: [Request, Connection, FixedAsset, Lease, Supplier],
  asks: { id: "agree-service-plan", text: "Is this what your service is delivered on? If it is, say yes, and say who answers for it (`owner`) and the most you can serve (`capacity`), such as 10 cleans a week. If something is missing, wrong or not needed, say no and what to change in your own words, and it is written again." },
  confirm: { status: "planned" },
  fill: ["owner", "capacity", "parts"],
  reject: (why) => ({ status: "turned-down", turned_down: why.trim() || "no reason was given" }),
  only: (r, f) => { const o = onSale(f), s = r.value as SystemRecord; return s.status === "draft" && o !== null && whyAgain(f, o, s) === null; },
  shows: planInWords,
  refuses: wrongYes,
});

/** What is left behind when an offer needs no plan, which only a person can clear. */
const leftBy = (f: Facts): string | null => {
  const o = all<OfferRecord>(f, ServiceOffer)[0], plans = o ? plansOf(f, o).map((s) => s.id) : [], open = o ? raisedFor(f, o).filter((r) => r.status === "requested").map((r) => r.id) : [];
  const said = [...(plans.length ? [`${listed(plans)} is no longer needed, and only a person can retire a plan`] : []), ...(open.length ? [`${listed(open)} ${open.length === 1 ? "is" : "are"} still open, and only a person can withdraw a request`] : [])];
  return said.length ? said.join("; ") : null;
};

const left = (f: Facts): { readonly lowers?: string } => { const said = leftBy(f); return said === null ? {} : { lowers: said }; };

/** The activity's exit check: an offer on sale has an agreed plan, or a running system, that covers every promise. */
export const agreed: Check = {
  says: "an offer on sale has a plan a person agreed, with a part for everything it promises, someone who answers for it and the most it can carry",
  reads: [ServiceOffer, ServiceSystem, Request, Connection, FixedAsset, Lease, Supplier].map(placeOf),
  check: (f) => {
    const o = onSale(f);
    if (!o) return { ok: true, why: "the offer is not on sale, so it needs no plan", ...left(f) };
    if (!promisesOf(o).length) return { ok: false, why: `${o.id} does not say what it includes` };
    const plan = planOf(f, o), now = runningOf(f, o);
    if (!plan) return now && !uncovered(o, now.parts).length ? { ok: true, why: `${now.id} covers everything ${o.id} promises`, ...left(f) } : { ok: false, why: `${o.id} has no plan` };
    if (plan.status === "turned-down") return { ok: false, why: `the plan was turned down: ${nameless(f, o, plan.turned_down ?? "no reason was given")}` };
    const again = whyAgain(f, o, plan);
    if (again !== null) return { ok: false, why: `the plan for ${plain(o.name)} has to be written again, because ${again}` };
    if (plan.status === "draft") return { ok: false, why: `nobody has agreed the plan for ${plain(o.name)} yet` };
    const wrong = [...(plan.owner?.trim() ? [] : ["nobody answers for it"]), ...(plan.capacity ? [] : ["it does not say how much it can carry"])];
    return wrong.length ? { ok: false, why: `${plan.id}: ${wrong.join("; ")}` } : { ok: true, why: `${plan.id} is agreed, with ${plan.parts.length} part${plan.parts.length === 1 ? "" : "s"}` };
  },
};
