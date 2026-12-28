// What of a legal matter may leave the people who work on it. A legal matter is private unless a person says otherwise, so
// requests other functions read and questions code puts to a person name it by its id alone, and say nothing it holds.
// No AI model sees one, so no task of this process asks a model (EE-709). Pure.

import type { Facts } from "../../../../engine/program/program.ts";
import { People } from "../../../../records/types/people.record.ts";
import type { LegalMatter as Matter, People as PeopleRecord } from "../../../../records/types/records.d.ts";
import { all } from "./records.ts";

/** The kinds of matter that usually have somebody on the other side. */
export const AGAINST_SOMEONE = new Set<Matter["matter_type"]>(["litigation", "dispute"]);
/** The people of the business. */
export const people = (f: Facts): PeopleRecord["people"] => all<PeopleRecord>(f, People).flatMap((p) => p.people ?? []);
/** What to call a matter where more people may read than may read the matter itself. */
export const nameOf = (m: Matter): string => `matter ${m.id}`;
