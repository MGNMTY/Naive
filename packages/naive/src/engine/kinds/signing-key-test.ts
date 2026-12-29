// Tests the signing-key kind (signing-key.ts) over every state, event and actor, and its door: the rules of
// docs/master/B12-authority-and-threat-model/models/identity/SigningKey.tla (BootstrapOnlyByRoot, ActivatedByAPerson, NeverReopens, and ActsSignedByHolder
// at the door and in the log), each guard as
// the TLC bug path that leaving it out produced, and the fields a key is never changing.
//
//   node packages/naive/src/engine/kinds/signing-key-test.ts

import { Effect } from "effect";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import type { Instant, StepCtx } from "../../../../statechart/src/machine.ts";
import { actorOf } from "../../platform/graph/admit.ts";
import { actOf, keyIdOf, newKeyPair, signAct, type SignedAct } from "../../core/signing.ts";
import { judgeSigned, type IdentityFacts } from "../../core/identity.ts";
import { MemoryFs } from "../../core/effect/fs.ts";
import { checkSignatures } from "../../platform/check-signatures.ts";
import type { SigningKey } from "../../records/types/records.d.ts";
import { EVENTS, REGISTERED, STATUSES, eventBetween, signingKey, signingKeyAdmission, statusOf } from "./signing-key.ts";
import type { SigningKeyEvent, SigningKeyState } from "./signing-key.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const at = "2026-12-08T00:00:00Z" as Instant;
const described = REGISTERED[0]!;
const STATES: readonly SigningKeyState[] = ["absent", ...STATUSES];
const ACTORS = ["person", "agent", "system"] as const;
type Who = typeof ACTORS[number];
const ctxOf = (who: Who): StepCtx => ({
  actor: who === "system" ? { kind: "system", id: "clock" } : actorOf(who, who === "person" ? "p1" : "some-agent"),
  at, depends: () => [], override: null, party: () => false, admitted: false,
});
const OPEN = { signer_vouches: true, last: false, due: true };
const step = (from: SigningKeyState, event: SigningKeyEvent, who: Who, payload: unknown = { id: "k", ...OPEN }) => {
  const out = described.stepRaw({ s: from, data: signingKey.initial.data, causes: [] }, event, payload, ctxOf(who));
  return { to: out.to.s as SigningKeyState, moved: out.moved, held: out.held, why: out.refused?.why ?? null };
};
const all = STATES.flatMap((s) => EVENTS.flatMap((e) => ACTORS.map((a) => ({ s, e, a, r: step(s, e, a) }))));

expect("the table breaks none of the machine's rules", kindProblems(new Map([[described.id, described]])).length === 0, kindProblems(new Map([[described.id, described]])));
expect("the machine is total: every state, event and actor gives a state", all.length === 60 && all.every((x) => STATES.includes(x.r.to)));
expect("revoked and expired are absorbing (NeverReopens)", all.filter((x) => x.s === "revoked" || x.s === "expired").every((x) => !x.r.moved));
expect("a key is born only by propose, and starts proposed", all.filter((x) => x.s === "absent" && x.r.moved).every((x) => x.e === "propose" && x.r.to === "proposed"));
expect("only a person activates a key (ActivatedByAPerson)", all.filter((x) => x.e === "activate" && x.r.moved).every((x) => x.a === "person" && x.s === "proposed"));
expect("an agent's activation or revocation is refused, never held", all.filter((x) => x.a === "agent" && x.e !== "propose").every((x) => !x.r.moved && !x.r.held));
expect("anyone may propose a key, an agent included, because a public key alone grants nothing", ACTORS.every((a) => step("absent", "propose", a).to === "proposed"));
expect("statusOf knows the four words and nothing else", statusOf("active") === "active" && statusOf("expired") === "expired" && statusOf("enabled") === null);
expect("eventBetween names the one event between two statuses", eventBetween("proposed", "active") === "activate" && eventBetween("active", "proposed") === null);

const unvouched = step("proposed", "activate", "person", { id: "k2", holder: "p2", holder_kind: "person", signed_by: null, signer_vouches: false, no_person_key: false, actor_is_root: false, actor: "p1" });
expect("vouched: an unsigned activation while a person key is active is refused", !unvouched.moved && /unsigned/.test(unvouched.why ?? ""), unvouched);
const notRoot = step("proposed", "activate", "person", { id: "k1", holder: "p1", holder_kind: "person", signed_by: "k1", signer_vouches: false, no_person_key: true, actor_is_root: false, actor: "p1" });
expect("vouched: a non-root bootstrapping the first person key is refused (the NoRootGuard bug path)", !notRoot.moved && /delegation root/.test(notRoot.why ?? ""), notRoot);
const boot = step("proposed", "activate", "person", { id: "k1", holder: "p1", holder_kind: "person", signed_by: "k1", signer_vouches: false, no_person_key: true, actor_is_root: true, actor: "p1" });
expect("vouched: the root bootstraps their own key signed with it", boot.moved && boot.to === "active", boot);
const someoneElses = step("proposed", "activate", "person", { id: "k1", holder: "p2", holder_kind: "person", signed_by: "k1", signer_vouches: false, no_person_key: true, actor_is_root: true, actor: "p1" });
expect("vouched: the root cannot bootstrap a key someone else holds", !someoneElses.moved, someoneElses);
const lastOne = step("active", "revoke", "person", { id: "k1", last: true });
expect("keep-last: the last active person key is never revoked (the NoKeepLast bug path)", !lastOne.moved && /last active person key/.test(lastOne.why ?? ""), lastOne);
const expired = step("active", "expire", "system", { id: "k1", last: false, due: true });
expect("the clock expires an active key once its time has passed and another person key remains", expired.moved && expired.to === "expired", expired);
const early = step("active", "expire", "system", { id: "k1", last: false, due: false });
expect("due: the clock does not expire a key before its expires time", !early.moved && /has not reached/.test(early.why ?? ""), early);
const lastExpires = step("active", "expire", "system", { id: "k1", last: true, due: true });
expect("keep-last: the last active person key does not expire (the NoKeepLast bug path)", !lastExpires.moved && /last active person key/.test(lastExpires.why ?? ""), lastExpires);
expect("a person cannot fire the clock's expiry", !step("active", "expire", "person", { id: "k1", last: false, due: true }).moved);

// The door, with real keys: what it reads from the records and the signed act.
const pair = (holder: string) => { const p = newKeyPair(); return { ...p, id: keyIdOf(p.publicKey), holder }; };
const k1 = pair("p1"), k2 = pair("p2");
const rec = (k: typeof k1, status: SigningKey["status"], extra: Partial<SigningKey> = {}): SigningKey =>
  ({ id: k.id, holder: { kind: "person", id: k.holder }, alg: "ed25519", public_key: k.publicKey, status, proposed_at: at, ...extra });
const facts = (keys: SigningKey[]): IdentityFacts => ({ business: "v", keys, people: ["p1", "p2"], roots: ["p1"] });
const signed = (k: typeof k1, input: unknown): SignedAct =>
  signAct(actOf({ business: "v", route: `governance/keys/${k.id}`, action: "write", input, holder: { kind: "person", id: k.holder }, at }), k.privateKeyPem, k.publicKey);
const p1 = actorOf("person", "p1"), p2 = actorOf("person", "p2"), agent = actorOf("agent", "it-agent");

const bootRec = rec(k1, "active", { activated: { by: "bootstrap", person: "p1", at } });
const bootDoor = signingKeyAdmission(rec(k1, "proposed"), bootRec, p1, { identity: facts([rec(k1, "proposed")]), signed: signed(k1, bootRec) });
expect("the door admits the root's bootstrap signed with the key itself", bootDoor.then === "pass", bootDoor);
const p2Boot = rec(k2, "active", { activated: { by: "bootstrap", person: "p2", at } });
const p2Door = signingKeyAdmission(rec(k2, "proposed"), p2Boot, p2, { identity: facts([rec(k2, "proposed")]), signed: signed(k2, p2Boot) });
expect("the door refuses a bootstrap by a person who is not the root", p2Door.then !== "pass", p2Door);
const act2 = rec(k2, "active", { activated: { by: k1.id, person: "p1", at } });
const live = [bootRec, rec(k2, "proposed")];
const actDoor = signingKeyAdmission(rec(k2, "proposed"), act2, p1, { identity: facts(live), signed: signed(k1, act2) });
expect("the door admits p1 activating p2's key, signed with p1's active key", actDoor.then === "pass", actDoor);
const unsignedDoor = signingKeyAdmission(rec(k2, "proposed"), { ...act2, activated: { person: "p1", at } }, p1, { identity: facts(live), signed: null });
expect("the door refuses an unsigned activation once a person key is active", unsignedDoor.then !== "pass", unsignedDoor);
const agentDoor = signingKeyAdmission(rec(k2, "proposed"), act2, agent, { identity: facts(live), signed: null });
expect("the door refuses an agent's activation", agentDoor.then === "refuse", agentDoor);
const frozen = signingKeyAdmission(bootRec, { ...bootRec, public_key: k2.publicKey }, p1, { identity: facts(live), signed: null });
expect("a key's public key never changes once written", frozen.then === "refuse" && /never changes/.test(frozen.why), frozen);
const both = [bootRec, act2];
const rev1 = rec(k1, "revoked", { activated: bootRec.activated!, revoked: { by: k2.id, person: "p2", at, why: "lost" } });
const revoked2 = rec(k2, "revoked", { activated: act2.activated!, revoked: { by: k2.id, person: "p2", at, why: "rotating" } });
const raceDoor = signingKeyAdmission(bootRec, rev1, p2, { identity: facts([bootRec, revoked2]), signed: signed(k2, rev1) });
expect("under the lock a revocation signed with a key revoked meanwhile is refused (the NoLock bug path)", raceDoor.then === "refuse", raceDoor);
const okRev = signingKeyAdmission(bootRec, rev1, p2, { identity: facts(both), signed: signed(k2, rev1) });
expect("p2 revokes p1's key while two person keys are active, signed with p2's key", okRev.then === "pass", okRev);
const reopen = signingKeyAdmission(rev1, { ...rev1, status: "active" }, p1, { identity: facts(both), signed: null });
expect("a revoked key is never active again", reopen.then === "refuse", reopen);
const past = "2020-01-01T00:00:00.000Z";
const dueStored = rec(k2, "active", { expires: past, activated: act2.activated });
const dueNext = rec(k2, "expired", { expires: past, activated: act2.activated });
const expDoor = signingKeyAdmission(dueStored, dueNext, p1, { identity: facts([bootRec, dueStored]), signed: signed(k1, dueNext) });
expect("the door expires a key whose time has passed while another person key is active", expDoor.then === "pass", expDoor);
const soleDoor = signingKeyAdmission(dueStored, dueNext, p1, { identity: facts([dueStored]), signed: null });
expect("the door does not expire the last active person key", soleDoor.then === "refuse" && /last active person key/.test(soleDoor.why), soleDoor);

// The rule ActsSignedByHolder. Four holders, one of them a worker whose id is a person's, each with an active key of
// their own. Each signs an act for each, and the act stands only under its own holder's key.
const HOLDERS = [["person", "p1"], ["person", "p2"], ["worker", "w1"], ["worker", "p1"]] as const;
const held = HOLDERS.map(([kind, id]) => ({ holder: { kind, id }, k: pair(id) }));
const active = held.map(({ holder, k }) => rec(k, "active", { holder, activated: { by: "bootstrap", person: "p1", at } }));
const ROUTE = "it/connections/mailer", INPUT = { id: "mailer" }, LATER = "2026-12-09T00:00:00Z";
type Held = (typeof held)[number];
const actFor = (who: Held, signer: Held, claims: Held = signer): SignedAct => ({
  ...signAct(actOf({ business: "v", route: ROUTE, action: "write", input: INPUT, holder: who.holder, at: LATER }), signer.k.privateKeyPem, signer.k.publicKey), key: claims.k.id,
});
const atDoor = (who: Held, act: SignedAct): string => { const j = judgeSigned(facts(active), act, { route: ROUTE, action: "write", input: INPUT, holder: who.holder }, Date.parse(LATER)); return j.ok === false ? j.rule : "stands"; };
/** The log check over a business whose log keeps this act on a line of its holder's. */
const inLog = (who: Held, act: SignedAct): readonly string[] => Effect.runSync(checkSignatures("/v").pipe(Effect.provide(MemoryFs({
  "/v/venture.json": JSON.stringify({ id: "v" }),
  ...Object.fromEntries(active.map((k) => [`/v/governance/keys/${k.id}.json`, JSON.stringify(k)])),
  "/v/provenance.jsonl": `${JSON.stringify({ entity: "it/connections/mailer.json", activity: "write", route: ROUTE, at: LATER, agent: { kind: who.holder.kind === "worker" ? "agent" : "person", id: who.holder.id }, signature: act })}\n`,
})))).errors;
const pairs = held.flatMap((who) => held.map((signer) => ({ who, signer, own: who === signer })));
const saidOf = ({ who, signer }: { who: Held; signer: Held }) => `${signer.holder.kind} ${signer.holder.id} for ${who.holder.kind} ${who.holder.id}`;
expect("ActsSignedByHolder: at the door an act stands under its holder's own key, for a person and for a worker",
  pairs.filter((x) => x.own).every((x) => atDoor(x.who, actFor(x.who, x.signer)) === "stands"));
const wrongAtDoor = pairs.filter((x) => !x.own).map((x) => [saidOf(x), atDoor(x.who, actFor(x.who, x.signer))]);
expect("ActsSignedByHolder: at the door an act signed with anyone else's active key is refused, a worker's of the same id too",
  wrongAtDoor.length === 12 && wrongAtDoor.every(([, rule]) => rule === "identity-wrong-holder"), wrongAtDoor);
expect("ActsSignedByHolder: in the log a line keeps an act its holder signed", pairs.filter((x) => x.own).every((x) => inLog(x.who, actFor(x.who, x.signer)).length === 0), pairs.filter((x) => x.own).map((x) => inLog(x.who, actFor(x.who, x.signer))));
const wrongInLog = pairs.filter((x) => !x.own).map((x) => [saidOf(x), inLog(x.who, actFor(x.who, x.signer))] as const);
expect("ActsSignedByHolder: in the log an act signed with anyone else's active key is an error that names who holds the key",
  wrongInLog.length === 12 && pairs.filter((x) => !x.own).every((x, i) => wrongInLog[i]![1].some((e) => e.includes(`is held by ${x.signer.holder.kind} ${x.signer.holder.id}`))), wrongInLog);
const borrowedName = pairs.filter((x) => !x.own).map((x) => { const act = actFor(x.who, x.signer, x.who); return [saidOf(x), atDoor(x.who, act), inLog(x.who, act).length > 0] as const; });
expect("ActsSignedByHolder: naming the holder's key over someone else's signature is refused at the door and in the log",
  borrowedName.every(([, rule, found]) => rule === "identity-bad-signature" && found), borrowedName);

console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
