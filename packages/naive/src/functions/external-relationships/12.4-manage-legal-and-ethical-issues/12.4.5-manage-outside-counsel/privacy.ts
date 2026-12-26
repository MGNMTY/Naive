// What of a legal matter may leave the people who work on it. A legal matter is private unless a person says otherwise, so
// requests other functions read and questions code puts to a person name it by its id alone, and say nothing it holds.
// Only a person can open a matter to a model, by saying on the record that it is not privileged. Pure.
//
// Even then a rule holds back a text that seems to name a person. It cannot know every name, so it is the second lock and
// never the first.

import type { Facts } from "../../../../engine/program/program.ts";
import { withoutContacts } from "../../../../platform/redact.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import type { LegalMatter as Matter, Party as PartyRecord, People as PeopleRecord } from "../../../../records/types/records.d.ts";
import { all } from "./records.ts";

/** The kinds of matter that usually have somebody on the other side. */
export const AGAINST_SOMEONE = new Set<Matter["matter_type"]>(["litigation", "dispute"]);
const words = (s: string): readonly string[] => (s.match(/[\p{L}][\p{L}'’-]*/gu) ?? []).map((w) => w.replace(/['’]s$/i, "").replace(/[-'’]+$/, ""));
/** Words written with a capital that name no person. */
const PLAIN = new Set("I January February March April May June July August September October November December Monday Tuesday Wednesday Thursday Friday Saturday Sunday English French German Spanish American British European".split(" "));

/** The people of the business. */
export const people = (f: Facts): PeopleRecord["people"] => all<PeopleRecord>(f, People).flatMap((p) => p.people ?? []);
const ofParties = (f: Facts, kind: PartyRecord["kind"]): readonly string[] => all<PartyRecord>(f, Party).filter((p) => p.kind === kind).flatMap((p) => words(`${p.name} ${p.legal_name ?? ""}`));
/** Whether a text names a person the records know, however it is written, or gives somebody a title such as Mr. */
export const namesKnown = (f: Facts, text: string): boolean => {
  const others = new Set(ofParties(f, "organization").map((w) => w.toLowerCase()));
  const known = new Set([...ofParties(f, "person"), ...people(f).flatMap((p) => words(p.name))].filter((w) => w.length > 2).map((w) => w.toLowerCase()).filter((w) => !others.has(w)));
  return /\b(?:Mrs?|Ms|Miss|Mx|Dr|Prof)\b\.?\s+\p{L}/iu.test(text) || words(text).some((w) => known.has(w.toLowerCase())) || withoutContacts(text) !== text;
};
/** Whether a text may name a person: one the records know, or a word with a capital that names no organization on record. */
export const mayName = (f: Facts, text: string, known: readonly string[] = []): boolean => {
  const others = new Set([...ofParties(f, "organization"), ...known.flatMap(words)]);
  return namesKnown(f, text) || text.split(/(?<=[.!?:])\s+/).some((sentence) => {
    const capital = words(sentence).map((w) => !PLAIN.has(w) && !others.has(w) && (/^\p{Lu}\p{Ll}/u.test(w) || /^\p{Lu}{3,}$/u.test(w)));
    return capital.some((c, i) => c && (i > 0 || capital[1] === true));
  });
};

/** Why a matter is kept from a model, or null when a person opened it and nothing about it points to a person. */
export const keptPrivate = (f: Facts, m: Matter): string | null => {
  if (m.privileged !== false) return m.privileged ? "it holds what a lawyer said" : "nobody has said on it that it is not privileged";
  if (m.matter_type === "employment") return "it is about somebody who works here";
  const other = all<PartyRecord>(f, Party).find((p) => p.id === m.counterparty);
  if (other?.kind === "person") return "a person is on the other side";
  if (!other && (m.counterparty || AGAINST_SOMEONE.has(m.matter_type))) return "nothing says whether a person is on the other side";
  return mayName(f, m.name, [m.forum ?? ""]) ? "its name may name a person" : null;
};
/** What to call a matter where more people may read than may read the matter itself. */
export const nameOf = (m: Matter): string => `matter ${m.id}`;
