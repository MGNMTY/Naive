// An exchange with somebody outside, kept as one interaction: the note is opened with what is known beforehand, and a
// person who took part says the rest. 3.5.2.3 keeps the account reviews this way, 3.5.2.4 the contacts that look after a
// customer, and 3.5.5.2 what a partner was sent. A note no person has finished counts as nothing held, made or sent, and
// while one waits no second one is opened for the same party.
import { create, modify, type FieldOf } from "../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../engine/program/program.ts";
import { now } from "../../../platform/clock.ts";
import { withoutContacts } from "../../../platform/redact.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { all, type Kept } from "./what-a-run-reads.ts";

export type Note = Kept<Interaction>;
/** The moment a note is opened, by the business clock, to the second. */
const opened = (): string => `${now().toISOString().slice(0, 19)}Z`;

/** One kind of exchange: how its ids begin, whom it is with, and when a person has finished telling it. */
export type Kind = { readonly prefix: string; readonly told: (_n: Note) => boolean };

export const exchanges = ({ prefix, told }: Kind) => {
  const names = { ids: [prefix] as const };
  const idOf = (f: Facts, whom: string): string => `${prefix}${whom}-${f.today}`;
  const mine = (f: Facts, whom: string): readonly Note[] => all(f, Interaction).filter((n) => n.id.startsWith(`${prefix}${whom}-`) && /^\d{4}-\d{2}-\d{2}$/.test(n.id.slice(prefix.length + whom.length + 1)));
  return {
    idOf,
    /** What code settles of a new note, whoever it is with. */
    settled: (f: Facts, whom: string) => ({ id: idOf(f, whom), happened_at: opened(), direction: "outbound" as const }),
    opens: create(Interaction, "id", names),
    tells: (fields: readonly [FieldOf<Interaction>, ...FieldOf<Interaction>[]]) => modify(Interaction, fields, names),
    /** Whether a note is to be opened today: none waits for a person, and none was opened today. */
    isDue: (f: Facts, whom: string): boolean => !mine(f, whom).some((n) => !told(n) || n.id === idOf(f, whom)),
    /** Whether a person has still to finish this note. */
    waits: (r: Rec): boolean => r.id.startsWith(prefix) && !told({ ...(r.value as unknown as Interaction), id: r.id }),
    /** What is still to happen to the note with this party, or null when a person has finished it. */
    unfinished: (f: Facts, whom: string): string | null => {
      const open = mine(f, whom).find((n) => !told(n));
      return open ? `nobody has told ${open.id} yet` : mine(f, whom).some((n) => n.id === idOf(f, whom)) ? null : `no note is open for ${whom}`;
    },
  };
};

/** Why what a person told cannot be kept as it is: it holds a way to reach somebody. The schema refuses a promise with no day. */
export const untellable = (r: Rec): string | null => {
  const { follow_up: promises = [], attendees = [], observations = [], outcome = "" } = r.value as Partial<Interaction>;
  const told = JSON.stringify([promises, attendees, observations, outcome]);
  return withoutContacts(told) === told ? null : "it holds an email address, a phone number or an account, and an interaction names people by reference only";
};
