// The three facts of a person that sign-up asks for, with the question and the refusal in a person's words. The command
// line asks by them, and the person's own space takes no other value. The keys, the questions and the rules are those of the
// kind `founder-fact` (engine/first-day), which is not on main yet.
import { Schema } from "effect";

const isZone = (zone: string): boolean => {
  try { return Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone.length > 0; } catch { return false; }
};
export const FACTS = {
  name: { ask: "What is your name?", refusal: "a name is not empty", value: Schema.String.check(Schema.isTrimmed(), Schema.isNonEmpty(), Schema.isMaxLength(200)) },
  country: { ask: "Which country do you live in? (two letters)", refusal: "a country is its two-letter code, such as US", value: Schema.String.check(Schema.isPattern(/^[A-Z]{2}$/)) },
  time_zone: { ask: "Which time zone are you in?", refusal: "a time zone is an IANA name, such as America/Chicago", value: Schema.String.check(Schema.makeFilter((zone: string) => isZone(zone))) },
} as const;
export type FactKey = keyof typeof FACTS;
export const FACT_KEYS: readonly FactKey[] = ["name", "country", "time_zone"];
export const OrganizationName = Schema.String.check(Schema.isTrimmed(), Schema.isNonEmpty(), Schema.isMaxLength(200));

/** Why these facts are not a person's, or null when each one that is there is one. */
export const notFacts = (said: Readonly<Record<string, unknown>>): string | null =>
  FACT_KEYS.filter((key) => said[key] !== undefined && !Schema.is(FACTS[key].value)(said[key])).map((key) => FACTS[key].refusal)[0] ?? null;
