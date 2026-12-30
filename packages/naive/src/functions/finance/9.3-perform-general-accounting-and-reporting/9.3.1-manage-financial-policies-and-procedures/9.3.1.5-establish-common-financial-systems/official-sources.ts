// 9.3.1.5: which kinds of money record have no official source, or more than one, and the request for the tools that settle it.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { requestOf, withWord, type Guarded, type Named } from "../../../asks-for-records.ts";
import type { Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { financeTools, holdsKind, isConnected, MONEY_RECORDS, type MoneyRecord } from "../finance-tools.ts";

const rulesFor = (f: Facts): readonly Kept<Policy>[] => kept(f, Policy).filter((p) => p.value.topic === "accounting");
const agreedRules = (f: Facts): readonly Kept<Policy>[] => rulesFor(f).filter((p) => p.value.status === "approved");
const sourcesOf = (f: Facts, kind: MoneyRecord): readonly string[] => financeTools(f).filter((c) => isConnected(c) && holdsKind(c, kind)).map((c) => c.id);
const unsettled = (f: Facts): readonly MoneyRecord[] => MONEY_RECORDS.filter((kind) => sourcesOf(f, kind).length !== 1);
/** The tools that held one of these kinds and do not work, or are no longer used. */
const lost = (f: Facts, kinds: readonly MoneyRecord[]): readonly Kept<Connection>[] => financeTools(f).filter((c) => (c.value.status === "failing" || c.value.status === "revoked") && kinds.some((kind) => holdsKind(c, kind)));
const sharedCodes = (f: Facts): readonly string[] => {
  const codes = kept(f, LedgerAccount).filter((a) => a.value.status !== "retired").map((a) => a.value.code);
  return [...new Set(codes.filter((code, i) => codes.indexOf(code) !== i))];
};

const FROM = "9.3.1.5";
/** What a request for these kinds is named by: one tool the business has, and the kinds after it, because no record stands for a kind. */
const wantFor = (tool: string, kinds: readonly MoneyRecord[]): Named => ({ type: Connection, subject: withWord({ type: Connection, id: tool }, kinds.join("-")) });
const tools = (f: Facts): readonly string[] => kept(f, Connection).map((c) => c.id);
/** Every set of kinds a request can be about. */
const SETS = MONEY_RECORDS.reduce<readonly (readonly MoneyRecord[])[]>((sets, kind) => [...sets, ...sets.map((s) => [...s, kind])], [[]]).filter((s) => s.length > 0);
/** The kinds of money record a request is about, by its id. None when it asks for another tool. */
const kindsIn = (f: Facts, id: string): readonly MoneyRecord[] => SETS.find((kinds) => tools(f).some((tool) => requestOf(wantFor(tool, kinds)) === id)) ?? [];
/** The want for these kinds, by the name an earlier request for them has. */
const named = (f: Facts, kinds: readonly MoneyRecord[]): Named => {
  const all = tools(f), asked = all.find((tool) => kept(f, Request).some((r) => r.id === requestOf(wantFor(tool, kinds))));
  return wantFor(asked ?? all[0] ?? "", kinds);
};
/** The kinds still to ask for. One that is in an answered request, or in one another activity raised, is asked for already. */
const toAskFor = (f: Facts): readonly MoneyRecord[] => {
  const others = kept(f, Request).filter((r) => r.value.from !== FROM ? r.value.status !== "withdrawn" : r.value.status === "approved" || r.value.status === "rejected");
  return unsettled(f).filter((kind) => !others.some((r) => kindsIn(f, r.id).includes(kind)));
};
const missingForSources = (f: Facts): readonly string[] =>
  rulesFor(f).length && !agreedRules(f).length ? [`a policy on accounting that is approved, because ${rulesFor(f).map((p) => `${p.id} is ${p.value.status ?? "a draft"}`).join(" and ")}`] : [];

export const financeToolsWanted: Guarded = {
  from: FROM, types: [Connection], about: { [Connection.id]: [Connection] }, reads: [Connection], mayRead: [Policy, LedgerAccount],
  ready: goodEnough({ says: "the connections are listed, and any policy on accounting is agreed", needs: [Connection], weighs: [Policy], lacking: missingForSources }),
  wants: (f) => {
    const kinds = toAskFor(f), broken = lost(f, kinds), rules = agreedRules(f).flatMap((p) => p.value.rules.map((r) => r.text)), codes = kept(f, LedgerAccount).map((a) => a.value.code);
    return kinds.length ? [{
      ...named(f, kinds), basis: [...agreedRules(f), ...financeTools(f)].map((r) => r.id),
      about: { must: [...kinds.filter((kind) => !broken.some((c) => holdsKind(c, kind))), ...broken.map((c) => c.id), ...kinds.flatMap((kind) => sourcesOf(f, kind)), ...rules, ...sharedCodes(f)],
        shows: {
          "kinds of money record to ask for": kinds.map((kind) => ({ kind, "official sources today": sourcesOf(f, kind) })),
          "finance tools": financeTools(f).map((c) => ({ id: c.id, system: c.value.system, status: c.value.status, "is the source for": c.value.authoritative_for.map((a) => a.record), "goes stale": c.value.failure.stale })),
          "accounting rules": rules.length ? rules : "no accounting rules were read",
          "account codes": codes.length ? codes : "there is no list of accounts yet",
          "codes two accounts share": sharedCodes(f),
        } },
    }] : [];
  },
  // The rules no longer stand, or what is missing now is not what it asks for.
  over: (r, f) => {
    const rules = rulesFor(f), ended = rules.length > 0 && rules.every((p) => p.value.status === "retired" || p.value.status === "superseded");
    return ended || !missingForSources(f).length && r.id !== requestOf(named(f, toAskFor(f)));
  },
};
export const kindsWithoutOneSource = (f: Facts): Figures => ({ "Kinds of money record with no official source, or with more than one": Object.fromEntries(unsettled(f).map((kind) => [kind, sourcesOf(f, kind)])) });
