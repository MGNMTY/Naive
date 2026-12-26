// Which connected tools do the finance work, and which kinds of money record each one is the official source for.
import type { Facts } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { recordsOf, type Kept } from "../../figures-and-requests.ts";

/** The kinds of money record that each need one official source: the bills, the books and the payments. */
export const MONEY_RECORDS = ["invoice", "journal-entry", "payment"] as const;
export type MoneyRecord = (typeof MONEY_RECORDS)[number];
const CLUSTERS: readonly string[] = ["finance", "money-and-books"];

export const holdsKind = (c: Kept<Connection>, kind: MoneyRecord): boolean => c.value.authoritative_for.some((a) => a.record === kind);
/** Every tool that does finance work, whatever state it is in. */
export const financeTools = (f: Facts): readonly Kept<Connection>[] => recordsOf(f, Connection).filter((c) => CLUSTERS.includes(c.value.cluster) || MONEY_RECORDS.some((kind) => holdsKind(c, kind)));
export const isConnected = (c: Kept<Connection>): boolean => c.value.status === "connected";
export const nameOf = (c: Kept<Connection>): string => c.value.title ?? c.value.system ?? c.id;
