// An exchange with somebody outside, kept as one interaction: the note is opened with what is known beforehand, and a
// person who took part says the rest. 3.5.2.3 keeps the account reviews this way, 3.5.2.4 the contacts that look after a
// customer, and 3.5.5.2 what a partner was sent. A note no person has finished counts as nothing held, made or sent, and
// while one waits no second one is opened for the same party.
import { create, modify, own, type FieldOf } from "../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../engine/program/program.ts";
import { withoutContacts } from "../../../platform/redact.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { under } from "../records-under-one-name.ts";
import { all, thisMoment, type Kept } from "../what-a-run-reads.ts";

export type Note = Kept<Interaction>;

/** One kind of exchange: how its ids begin, whom it is with, and when a person has finished telling it. */
export type Kind = { readonly prefix: string; readonly told: (_n: Note) => boolean };

export const exchanges = ({ prefix, told }: Kind) => {
  const names = { ids: [prefix] as const };
  const idOf = (f: Facts, whom: string): string => `${prefix}${whom}-${f.today}`;
  const notesWith = (f: Facts, whom: string): readonly Note[] => under(all(f, Interaction), `${prefix}${whom}`);
  return {
    /** The notes of this kind, as a guard or a check reads back only them. */
    mine: own(Interaction, names.ids),
    idOf,
    /** What code settles of a new note, whoever it is with. */
    settled: (f: Facts, whom: string) => ({ id: idOf(f, whom), happened_at: thisMoment(), direction: "outbound" as const }),
    opens: create(Interaction, "id", names),
    tells: (fields: readonly [FieldOf<Interaction>, ...FieldOf<Interaction>[]]) => modify(Interaction, fields, names),
    /** Whether a note is to be opened today: none waits for a person, and none was opened today. */
    isDue: (f: Facts, whom: string): boolean => !notesWith(f, whom).some((n) => !told(n) || n.id === idOf(f, whom)),
    /** Whether a person has still to finish this note. */
    waits: (r: Rec): boolean => r.id.startsWith(prefix) && !told({ ...(r.value as unknown as Interaction), id: r.id }),
    /** What is still to happen to the notes with this party, or null when there is one and a person has finished each. The day does not count, because a person may answer a run on a later day than it asked. */
    unfinished: (f: Facts, whom: string): string | null => {
      const notes = notesWith(f, whom), open = notes.find((n) => !told(n));
      return open ? `nobody has told ${open.id} yet` : notes.length ? null : `no note is open for ${whom}`;
    },
  };
};

/** Why what a person told cannot be kept as it is: it holds a way to reach somebody. The schema refuses a promise with no day. */
export const untellable = (r: Rec): string | null => {
  const { follow_up: promises = [], attendees = [], observations = [], outcome = "" } = r.value as Partial<Interaction>;
  const told = JSON.stringify([promises, attendees, observations, outcome]);
  return withoutContacts(told) === told ? null : "it holds an email address, a phone number or an account, and an interaction names people by reference only";
};
