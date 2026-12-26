// 9.3.1.1: which outside finance tools have no written promise of how fast and how well they work, and the request for one.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { goodEnough, recordsOf, wantOf, type Asks, type Figures, type Kept, type WordedWant } from "../../../figures-and-requests.ts";
import { financeTools, isConnected, nameOf } from "../finance-tools.ts";

type Tool = Kept<Connection>;
const plain = (s: string | undefined): string => (s ?? "").trim().toLowerCase();
/** The contract that stands with the provider of a tool. A provider is known by its system, its title or its id. */
const contractOf = (f: Facts, tool: Tool): Kept<Contract> | undefined => recordsOf(f, Contract).find((c) =>
  [tool.value.system, tool.value.title, tool.id].some((name) => plain(name) === plain(c.value.counterparty)) && c.value.status !== "void" && c.value.status !== "draft");
/** A promise is a duty of theirs with a measure beside it. Without a measure nobody can say whether it was kept. */
const isPromised = (c: Kept<Contract> | undefined): boolean => (c?.value.terms ?? []).some((t) => t.on === "them" && Boolean(t.measured_by));

const inUse = (f: Facts): readonly Tool[] => financeTools(f).filter(isConnected);
const unpromised = (f: Facts): readonly Tool[] => inUse(f).filter((t) => !isPromised(contractOf(f, t)));
const saysWhatStops = (t: Tool): boolean => t.value.failure.blocks.length > 0;
const wantFor = (t: Tool, basis: readonly string[] = []) => wantOf(ServiceLevel, t.id, basis);

export const missingForPromises = (f: Facts): readonly string[] => !inUse(f).length ? ["a connection of a finance tool that is connected"] : [
  ...inUse(f).filter((t) => !saysWhatStops(t)).map((t) => `what stops when ${nameOf(t)} is down, which its connection does not say`),
  ...inUse(f).filter((t) => !contractOf(f, t)).map((t) => `a contract that stands with the provider of ${nameOf(t)}`),
];

export const promisesWanted: Asks<WordedWant> = {
  from: "9.3.1.1", reads: [Connection, Contract],
  ready: goodEnough({ says: "a connected finance tool says what stops without it, and its contract is there", needs: [Connection, Contract], lacking: missingForPromises, opens: (f) => inUse(f).some((t) => saysWhatStops(t) && contractOf(f, t)) }),
  wants: (f) => unpromised(f).flatMap((t) => {
    const contract = contractOf(f, t), terms = (contract?.value.terms ?? []).map((term) => term.text), stops = t.value.failure.blocks;
    return contract && stops.length ? [{
      ...wantFor(t, [t.id, contract.id]), holds: [...stops, ...terms],
      inputs: { tool: { title: nameOf(t), "stops when it is down": stops }, contract: { title: contract.value.title, terms: terms.length ? terms : "the contract has no terms about the work" } },
    }] : [];
  }),
  // The provider is no longer used, its contract fell through, or the promise is written now.
  over: (r, f) => !unpromised(f).some((t) => wantFor(t).id === r.id && contractOf(f, t)),
};
export const unpromisedTools = (f: Facts): Figures => ({ "Which finance providers have no written promise yet": unpromised(f).map((t) => t.id) });
