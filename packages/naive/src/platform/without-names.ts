// A customer's own words without the names of people in them, for a model or a judge. Code knows the names on the
// business's own records, and the places where people write a name: after "my name is", before "here", in a greeting, at
// the end under "Thanks" or alone after the last sentence, after "a client of mine", and beside an address or a phone
// number. Anywhere else, two or more capitalized words together that no record holds are taken for a name, unless they
// are ordinary words or the business's own. That also takes out some names that are no person's, such as "Google
// Calendar", which costs a vaguer reply, and a name left in is sent out for good. What stays in is one capitalized word
// alone that no record holds and no place marks, and a name written all in small letters or all in capitals.
// Everything here is pure.

import { withoutContacts } from "./redact.ts";

/** A name the business has on record, and whether each word of it is a name of its own, as a person's is and a company's is not. */
export type KnownName = { readonly name: string; readonly person: boolean };

const LEFT = "[name left out]";
const WORD = String.raw`\p{Lu}(?:\.(?=[ \t]+\p{Lu})|[\p{L}'’-]*\p{L})`;
const NAME = String.raw`${WORD}(?:[ \t]+${WORD}){0,2}(?![\p{L}])`;
/** Who a person is to the writer, which is what people say just before they name them. */
const KIN = "client|customer|guest|patient|friend|colleague|coworker|assistant|stylist|employee|partner|boss|manager|wife|husband|son|daughter|mother|father|mom|mum|dad|sister|brother";
const SAID: readonly RegExp[] = [
  new RegExp(String.raw`(?<=\b(?:[Mm]y name is|[Tt]his is|[Ii]['’]?m|I am)[ \t]+)${NAME}`, "gu"),
  new RegExp(String.raw`${NAME}(?=[ \t]+here(?:[ \t]*[,.:;!-]|[ \t]*$|[ \t]+(?:from|at|with|of)\b))`, "gmu"),
  new RegExp(String.raw`(?<=\b(?:${KIN})(?:[ \t]+of[ \t]+(?:mine|ours))?(?:,[ \t]*|[ \t]+(?:(?:is[ \t]+)?(?:called|named)[ \t]+)?))${NAME}`, "gu"),
  new RegExp(String.raw`(?<=^[ \t]*(?:[Hh]i|[Hh]ello|[Hh]ey|[Dd]ear)[ \t]+)${NAME}`, "gmu"),
  new RegExp(String.raw`(?<=\b(?:[Tt]hanks|[Tt]hank you|[Rr]egards|[Bb]est|[Cc]heers|[Ss]incerely|[Yy]ours)[\s,!.-]+)${NAME}(?=\s*$)`, "gu"),
  new RegExp(String.raw`(?<=[.!?][ \t]*\s)(?!Thanks|Thank|Regards|Best|Cheers|Please|Sincerely|Yours|Help|Hello|Hi|Bye|Merci|Gracias|Saludos|Danke)${NAME}(?=\s*$)`, "gu"),
  new RegExp(String.raw`(?!E-?mail|Mail|Phone|Call|Text|Write)${NAME}(?=[ \t]*[(<,]?[ \t]*\[(?:email|phone number) left out\])`, "gu"),
];
/** Words that join, ask, greet or name a day. A capital on one says where it stands and not that it is a name. No word that is also a person's name is here, such as Will, May or Mark. */
const JOINING = new Set(`a about after again all also am an and any are as at be been before but by can cannot change could date delete did do does each else every
  everything find for from get give had has have hello help her here hey hi his how i if in is it its just keep last left let made make maybe me more move my need never new next no not nothing now of off ok
  okay on one only or our out over please put re regards remove send she he should show sign since so some sorry still stop subject take thank thanks that the their them then there these they this those to today tomorrow
  too tried try up update us use very was we were what when where which while who why with without would yes yesterday yet you your
  monday tuesday wednesday thursday friday saturday sunday january february march july september october november december
  best kind warm sincerely wishes happy merry dear hola gracias por favor el la los las un una mi mis no qué que cómo como cuando buenos buenas días tardes para con sin`.split(/\s+/));
const PART = String.raw`\p{Lu}(?:['’]\p{Lu})?\p{Ll}[\p{L}'’-]*`;
const TOGETHER = new RegExp(String.raw`(?<![\p{L}\p{N}])${PART}(?:[ \t]+(?:\p{Lu}\.[ \t]+)*(?:(?:de|la|del|van|von|der|den|da|dos|di|al|bin)[ \t]+){0,2}${PART})+`, "gu");
/** A word as it is looked up: small letters, with no 's, 'm or 't at its end. */
const plainWord = (w: string): string => w.toLowerCase().replace(/['’](?:s|m|t|re|ll|ve|d)$/, "");
/** The names in one text that are two or more capitalized words together: what is left of each run of them between joining words and the business's own, unless each of its words is an ordinary one. */
const together = (text: string, ours: ReadonlySet<string>, ordinary: ReadonlySet<string>): readonly string[] => [...text.matchAll(TOGETHER)].flatMap(([run]) => {
  const parts: string[][] = [[]];
  for (const w of run.split(/[ \t]+/)) if (JOINING.has(plainWord(w)) && /^\p{Lu}/u.test(w) || ours.has(plainWord(w))) parts.push([]); else parts.at(-1)!.push(w);
  return parts.filter((p) => p.filter((w) => /^\p{Lu}[^.]/u.test(w)).length > 1 && !p.every((w) => ordinary.has(plainWord(w)))).map((p) => p.join(" ").replace(/['’]s$/, ""));
});
const inWords = (texts: readonly string[]): readonly string[] => texts.flatMap((t) => t.split(/[^\p{L}\p{N}'’]+/u)).filter(Boolean);
const whole = (words: string, flags: string): RegExp => new RegExp(String.raw`(?<![\p{L}\p{N}])${words.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)}(?![\p{L}\p{N}])`, flags);

/** Free text with no contact detail and no name on the business's records. A word of the business's `own`, such as the name of a plan, is never taken for part of a person's name. */
export const withoutKnown = (text: string, known: readonly KnownName[], own: readonly string[] = []): string => {
  const full = known.filter((k) => k.name.trim().length > 1).toSorted((a, b) => b.name.length - a.name.length);
  const ours = new Set(own.flatMap((o) => o.toLowerCase().split(/[^\p{L}\p{N}]+/u)));
  const parts = new Set(full.filter((k) => k.person).flatMap((k) => k.name.split(/\s+/)).filter((w) => /^\p{Lu}\p{L}{2,}$/u.test(w) && !ours.has(w.toLowerCase())));
  const rest = full.reduce((t, k) => t.replace(whole(k.name.trim(), "giu"), LEFT), withoutContacts(text));
  return [...parts].reduce((t, w) => t.replace(whole(w, "gu"), LEFT), rest);
};

/**
 * Free text with no contact detail, no name on the business's records and no name where people give one, nor any later
 * mention of one they gave, nor two capitalized words together that may be one. `sold` is what the business says of what
 * it sells: a word written small there, or in the text itself, is an ordinary one.
 */
export const withoutNames = (text: string, known: readonly KnownName[], own: readonly string[] = [], sold: readonly string[] = []): string => {
  const rest = withoutKnown(text, known, own);
  const given = SAID.flatMap((re) => [...rest.matchAll(re)].map((m) => ({ name: m[0], person: true })));
  const left = withoutKnown(SAID.reduce((t, re) => t.replace(re, LEFT), rest), given, own);
  const ours = new Set(inWords(own).map(plainWord)), ordinary = new Set(inWords([text, ...sold]).filter((w) => /^\p{Ll}/u.test(w)).map(plainWord));
  return withoutKnown(left, together(left, ours, ordinary).map((name) => ({ name, person: true })), own);
};
