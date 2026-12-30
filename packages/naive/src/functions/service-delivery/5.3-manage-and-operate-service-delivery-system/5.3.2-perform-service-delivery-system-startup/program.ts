// service-delivery 5.3.2 "Perform service delivery system startup". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// It takes a service system a person agreed to live. APQC names no activity under 5.3.2, so its activities are numbered
// 5.3.2.N1 to N4 and their tasks 5.3.2.N1.N1 and on. Each writes the service system itself, because this function owns it:
//
//   N1  planned to starting    code, once every part a record shows can be used and the offer is for sale
//   N2  the trial              a person runs the offer's own procedure on a test case and says what happened
//   N3  starting to live       a person decides, on a trial that passed. A no holds the system with their reason
//   N4  to held, and back      code holds a system whose part failed and starts it again once the part is right. What a
//                              person held, or a part that failed in the trial, a person says is right again
//
// The door lets code change little of what a person agreed: it may move the status along, fill in a field that is empty and
// write why the system is held (`still_open` in ../../record-types.json). So code that starts a system again leaves the old
// trial and the reason it was held on it, and that is how the old trial is known: while `held_because` or `live_since` is there, a
// starting system has not been tried since. The person's next trial takes them off.
//
// It runs once for each service system: a trial may take days, and until it is answered no other system may go unlooked at.
import { e5_3_2 } from "./element.ts";
import { broken, lookAt, partsOf, saidWrong, startedAgain, systemOf, unseen, warnings } from "./parts.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, has, process, reaches, task, type Check, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { all } from "../../raises.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

/** The decision right a yes to going live needs: customers rely on the system from then on. */
const GO_LIVE = "production-ship";
const DECISION = "go-live-";
/** How the reason begins when code holds a system for what its parts' records show. Code lifts only a hold that begins so. */
const BY_CHECK = "Held by the check of its parts: ";

const PARTS = [Connection, FixedAsset, Lease, Supplier] as const, READS = [ServiceOffer, ...PARTS] as const;
const systems = (f: Facts, ...statuses: readonly string[]): readonly Rec[] => all(f, ServiceSystem).filter((r) => statuses.includes(String(r.value["status"])));
const offerOf = (f: Facts, r: Rec): Partial<ServiceOffer> | undefined => all(f, ServiceOffer).find((o) => o.id === r.value["offer"])?.value;

/** Why nobody is served on this offer now, or nothing. */
const notSold = (f: Facts, r: Rec): readonly string[] => { const o = offerOf(f, r), id = `${ServiceOffer.id}/${String(r.value["offer"])}`; return !o ? [`${id} is not there`] : o.status !== "offered" ? [`${id} is ${o.status ?? "in no state"} and not offered`] : []; };
/** Everything that keeps a system from being started, tried or put live. */
const stops = (f: Facts, r: Rec): readonly string[] => [...notSold(f, r), ...broken(f, r), ...saidWrong(r)];
/** The offer's own procedure, as a person finds it. */
const procedureOf = (f: Facts, r: Rec): string | undefined => { const o = offerOf(f, r); return o?.process ? `process ${o.process}${o.runbook ? `, in ${o.runbook}` : ""}` : o?.runbook; };
const noProcedure = (f: Facts, r: Rec): readonly string[] => procedureOf(f, r) || notSold(f, r).length ? [] : [`the procedure of ${ServiceOffer.id}/${String(r.value["offer"])} has to be written first (5.1.2.4)`];

/** Whether a system passed its trial since it was last started, with something to show for it. */
const tried = (f: Facts, r: Rec): boolean => { const t = systemOf(r).trial; return !startedAgain(r) && t !== undefined && t.passed && !!t.evidence && t.on <= f.today; };

const moved = (f: Facts, r: Rec, fields: Readonly<Record<string, unknown>>): Rec => ({ id: r.id, value: { ...r.value, ...fields, updated: f.today } });
const wrong = (f: Facts, r: Rec): boolean => broken(f, r).length > 0 || saidWrong(r).length > 0;
/** Why a system is held now, in words that name each part. */
const because = (f: Facts, r: Rec): string => { const seen = broken(f, r); return `${seen.length ? BY_CHECK : ""}${[...seen, ...saidWrong(r)].join("; ")}`; };
const heldByCheck = (r: Rec): boolean => String(r.value["held_because"] ?? "").startsWith(BY_CHECK);
/** The systems to hold: a part of one that is starting or live is not right. */
const toHold = (f: Facts): readonly Rec[] => systems(f, "starting", "live").filter((r) => wrong(f, r));
/** A system held by the check of its parts whose reason is no longer the true one. What a person said stays as they said it. */
const toSayAgain = (f: Facts): readonly Rec[] => systems(f, "held").filter((r) => heldByCheck(r) && broken(f, r).length > 0 && r.value["held_because"] !== because(f, r));
const toRestart = (f: Facts): readonly Rec[] => systems(f, "held").filter((r) => heldByCheck(r) && !wrong(f, r));
/** A held system only a person can release: code sees nothing wrong with its parts, and the hold is not one code made. */
const forAPerson = (r: Rec, f: Facts): boolean => r.value["status"] === "held" && !broken(f, r).length && (!heldByCheck(r) || saidWrong(r).length > 0);

const toTry = (r: Rec, f: Facts): boolean => r.value["status"] === "starting" && !tried(f, r) && !stops(f, r).length && !noProcedure(f, r).length;
const toDecide = (r: Rec, f: Facts): boolean => r.value["status"] === "starting" && tried(f, r) && !stops(f, r).length;

const listed = (title: string, lines: readonly string[]): readonly string[] => lines.length ? [`${title}: ${lines.join("; ")}`] : [];
const trialSays = (r: Rec): string => { const t = systemOf(r).trial; return t ? `tried on ${t.on}: ${t.tried}. ${t.passed ? "It passed" : "It did not pass"}${t.evidence ? `: ${t.evidence}` : ""}` : "not tried yet"; };
/** What the person who tries it reads of the trial before, or nothing when there was none. */
const before = (r: Rec): readonly string[] => { const was = { ...r, value: r.asked ?? r.value }; return systemOf(was).trial ? [startedAgain(was) ? "it was held since its last trial, so that one no longer counts" : `it was ${trialSays(was)}`] : []; };
const nameOf = (f: Facts, r: Rec): string => `${String(r.value["name"])}, for ${offerOf(f, r)?.name ?? String(r.value["offer"])}`;

/** Why a person's trial cannot be taken as it is, or null. */
const trialRefused = (r: Rec, f: Facts): string | null => {
  const t = systemOf(r).trial;
  if (!t || JSON.stringify(t) === JSON.stringify(r.asked?.["trial"])) return "say what the trial showed, in trial: the day, what was tried, whether it passed and what was seen";
  if (!t.evidence) return "the trial has no evidence, so say what was seen";
  if (t.on > f.today) return `${t.on} has not come yet`;
  const last = systemOf(r).updated;
  if (last !== undefined && t.on < last) return `${t.on} is before the system last changed, on ${last}, so it says nothing of the system as it is now`;
  if (t.failed_part !== undefined && !partsOf(r).some((p) => p.id === t.failed_part)) return `the system has no part ${t.failed_part}: its parts are ${partsOf(r).map((p) => p.id).join(", ")}`;
  return t.passed && t.failed_part !== undefined ? "it says both that the trial passed and that a part failed" : null;
};

/** The person's decision, as a record of its own. A system that goes live again gets another, and the one before stands. */
const decisionOf = (r: Rec, f: Facts): Rec => {
  const taken = new Set(all(f, DecisionRecord).map((d) => d.id)), name = `${DECISION}${r.id}`, system = `${placeOf(ServiceSystem)}/${r.id}`, gap = systemOf(r).gap;
  let id = name;
  for (let n = 1; taken.has(id); n++) id = `${name}-again${n > 1 ? `-${n}` : ""}`;
  const reason = (kind: "for" | "against" | "context", claim: string, ...from: readonly string[]) => ({ claim, kind, citations: from.map((x) => ({ ref: x })) });
  const looks = partsOf(r).flatMap((p) => lookAt(f, p) ?? []);
  return { id, value: { id, question: `Should ${String(r.value["name"])} go live?`, options: ["go live", "hold it"], answer: "go live", class: GO_LIVE, status: "decided", reasons: [
    reason("for", `It was ${trialSays(r)}`, system),
    ...(looks.length ? [reason("for", `Every part a record shows can be used: ${looks.map((l) => l.says).join("; ")}`, ...looks.map((l) => l.from))] : []),
    ...(unseen(r).length ? [reason("context", `No record shows these, and the trial ran with them: ${unseen(r).join(", ")}`, system)] : []),
    ...warnings(f, r).map((w) => reason("against", w, system)),
    ...(gap ? [reason("against", `Known to be missing or too small: ${gap}`, system)] : []),
  ] } };
};

/** An exit check over the systems in these states: `left` names what the activity should have settled, and `notes` what each still waits on. */
const settled = (says: string, statuses: readonly string[], left: (_f: Facts) => readonly Rec[], notes: (_r: Rec, _f: Facts) => readonly string[], lowers = false): Check => ({
  says, reads: [ServiceSystem, ...READS].map(placeOf),
  check: (f) => {
    const undone = left(f), waits = systems(f, ...statuses).flatMap((r) => { const n = notes(r, f); return n.length ? [`${r.id} ${n.join("; ")}`] : []; });
    if (undone.length) return { ok: false, why: `not done for ${undone.map((r) => r.id).join(", ")}` };
    return { ok: true, why: waits.join(". ") || "nothing is left to do", ...(lowers && waits.length ? { lowers: waits.join(". ") } : {}) };
  },
});
const startable = (f: Facts): readonly Rec[] => systems(f, "planned").filter((r) => !stops(f, r).length);
const entry = has(placeOf(ServiceSystem)), reads = [ServiceSystem], mayRead = READS;

export const program = process(e5_3_2, {
  title: "Perform service delivery system startup",
  subject: ServiceSystem,
  activities: {
    "5.3.2.N1": activity({
      title: "Check the parts and start",
      entry,
      exit: settled("every planned system whose parts are in place is starting, and the others say what they lack", ["planned"], startable, (r, f) => listed("stays planned", stops(f, r)), true),
      tasks: {
        "5.3.2.N1.N1": task.code.compute({ title: "Start a planned system whose parts are all in place", act: modify(ServiceSystem, ["status", "updated"]), reads, mayRead, compute: (f) => startable(f).map((r) => moved(f, r, { status: "starting" })) }),
      },
    }),
    "5.3.2.N2": activity({
      title: "Try it once",
      entry,
      exit: settled("every system that is starting was tried, or says why not", ["starting"], () => [], (r, f) => tried(f, r) ? [] : [`is not tried yet${[...stops(f, r), ...noProcedure(f, r)].map((x) => `, ${x}`).join("")}`], true),
      tasks: {
        "5.3.2.N2.N1": task.person({
          title: "Run the offer's own procedure on a test case", act: modify(ServiceSystem, ["trial", "held_because", "live_since", "updated"]), reads, mayRead,
          asks: { id: "5.3.2.N2.trial", text: "Run the offer's own procedure once on a test case. Yes takes what you put in trial: the day (on), the test case and what should come out (tried), whether it did (passed), what was seen (evidence), and the part that failed, if one did (failed_part). No leaves it for later." },
          only: toTry, fill: ["trial"], refuses: trialRefused,
          shows: (r, f) => [nameOf(f, r), `its procedure is ${procedureOf(f, r) ?? "not written"}`, ...before(r), ...listed("no record shows these, so see that they are there", unseen(r)), ...listed("to know", warnings(f, r))].join(". "),
          restsOn: (r, f) => procedureOf(f, r) ?? "",
          confirm: (_r, f) => ({ held_because: undefined, live_since: undefined, updated: f.today }),
        }),
      },
    }),
    "5.3.2.N3": activity({
      title: "Decide it is live",
      entry,
      exit: settled("a person decided on every system that passed its trial", ["starting"], (f) => systems(f, "starting").filter((r) => toDecide(r, f)), (r, f) => [`waits${[tried(f, r) ? "" : " for a trial that passed", ...stops(f, r).map((x) => ` for ${x}`)].filter(Boolean).join(", and")}`]),
      tasks: {
        "5.3.2.N3.N1": task.person({
          title: "Put a system that passed its trial live", act: modify(ServiceSystem, ["status", "live_since", "held_because", "updated"]), reads, mayRead,
          asks: { id: "5.3.2.N3.live", text: "Put this system live? Yes serves customers on it from today and records your decision as a record of its own. No holds it, with your reason." },
          only: toDecide, right: () => GO_LIVE, whyNo: true,
          shows: (r, f) => [nameOf(f, r), trialSays(r), ...listed("no record shows these", unseen(r)), ...listed("to know", [...warnings(f, r), ...listed("missing or too small", systemOf(r).gap ? [systemOf(r).gap!] : []), ...(systemOf(r).replaces ? [`it takes over from ${systemOf(r).replaces}, which stays as it is until a person retires it`] : [])])].join(". "),
          puts: [{ act: create(DecisionRecord, "id", { ids: [DECISION] }), records: (r, f) => [decisionOf(r, f)] }],
          confirm: (_r, f) => ({ status: "live", live_since: f.today, updated: f.today }),
          // A yes alone can write a second record, so the reason of a no is kept on the system.
          reject: (why, _r, f) => ({ status: "held", held_because: why, updated: f.today }),
        }),
      },
    }),
    "5.3.2.N4": activity({
      title: "Hold and restart",
      entry,
      exit: settled("no system runs or starts with a part that is not right, and each that is held says why", ["starting", "held"], (f) => [...toHold(f), ...toSayAgain(f), ...toRestart(f)],
        (r, f) => [...(r.value["status"] === "held" ? [`is held: ${systemOf(r).held_because ?? "nobody said why"}`] : []), ...(wrong(f, r) && r.value["held_because"] !== because(f, r) ? [`what is wrong now: ${[...broken(f, r), ...saidWrong(r)].join("; ")}`] : [])]),
      tasks: {
        "5.3.2.N4.N1": task.code.compute({ title: "Hold a system whose part failed or is gone", act: modify(ServiceSystem, ["status", "held_because", "updated"]), reads, mayRead, compute: (f) => toHold(f).map((r) => moved(f, r, { status: "held", held_because: because(f, r) })) }),
        "5.3.2.N4.N4": task.code.compute({ title: "Say what holds a system now, when that changed", act: modify(ServiceSystem, ["held_because", "updated"]), reads, mayRead, compute: (f) => toSayAgain(f).map((r) => moved(f, r, { held_because: because(f, r) })) }),
        "5.3.2.N4.N2": task.code.compute({ title: "Start a held system again once its parts are right", act: modify(ServiceSystem, ["status", "updated"]), reads, mayRead, compute: (f) => toRestart(f).map((r) => moved(f, r, { status: "starting" })) }),
        "5.3.2.N4.N3": task.person({
          title: "Say that what held a system is put right", act: modify(ServiceSystem, ["status", "parts", "trial", "held_because", "live_since", "updated"]), reads, mayRead,
          asks: { id: "5.3.2.N4.right", text: "Is what held this system put right? Yes starts it again, and it is tried and decided on anew before it is live. No keeps it held." },
          only: forAPerson, shows: (r, f) => `${nameOf(f, r)}. It is held: ${systemOf(r).held_because ?? "nobody said why"}`,
          // Their yes is also the word on a role or another thing no record shows, so the part says whose it is.
          confirm: (r, f, by) => ({ status: "starting", trial: undefined, held_because: undefined, live_since: undefined, updated: f.today,
            parts: partsOf(r).map((p) => !lookAt(f, p) && p.check?.passed === false ? { ...p, check: { passed: true, on: f.today, evidence: `${by} said it is right again` } } : p) }),
        }),
      },
    }),
  },
  // An asset, a lease or a supplier that is lost starts nothing, so a daily look finds it.
  triggers: [{ kind: "request" }, reaches(ServiceSystem, "planned", {}), reaches(Connection, "failing", {}), reaches(Connection, "connected", {}), { kind: "schedule", every: "daily" }],
});
