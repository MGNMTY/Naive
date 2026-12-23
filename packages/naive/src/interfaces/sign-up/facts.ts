// The three facts of a person that sign-up asks for, with the question and the refusal in a person's words. The command
// line asks by them, and the person's own space takes no other value. The keys, the questions and the rules are those of the
// kind `founder-fact` (engine/first-day), which is not on main yet.
import { Schema } from "effect";

const isZone = (zone: string): boolean => {
  try { return Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone.length > 0; } catch { return false; }
};
/** Letters nobody sees: control characters, marks that turn the reading direction, and letters with no width or no ink. They
 *  would let a name look like another one, or give commands to the terminal that shows it. */
export const UNSEEN = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Co}\p{Cs}\u115f\u1160\u2800\u3164\uffa0]/u;
const NAME = "a name is not empty, has at most 200 letters, and none that cannot be seen";
const Name = Schema.String.check(Schema.isTrimmed(), Schema.isNonEmpty(), Schema.isMaxLength(200), Schema.makeFilter((name: string) => !UNSEEN.test(name)));
/** The two-letter codes of ISO 3166-1, all 249, as the time zone database lists them (iso3166.tab, in the public domain, read 2026-12-23). */
const COUNTRIES: ReadonlySet<string> = new Set(`
  AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD
  CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF
  GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN
  KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA
  NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI
  SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
  VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/));
export const FACTS = {
  name: { ask: "What is your name?", refusal: NAME, value: Name },
  country: { ask: "Which country do you live in? (two letters)", refusal: "a country is its two-letter code, such as US", value: Schema.String.check(Schema.makeFilter((code: string) => COUNTRIES.has(code))) },
  time_zone: { ask: "Which time zone are you in?", refusal: "a time zone is an IANA name, such as America/Chicago", value: Schema.String.check(Schema.makeFilter((zone: string) => isZone(zone))) },
} as const;
export type FactKey = keyof typeof FACTS;
export const FACT_KEYS: readonly FactKey[] = ["name", "country", "time_zone"];
export const OrganizationName = Name;
export const NAME_REFUSAL = NAME;
/** Why a record's name is none, or null when it is one. */
export const notName = ({ name }: Readonly<Record<string, unknown>>): string | null => (Schema.is(Name)(name) ? null : NAME);

/** Why these facts are not a person's, or null when each one that is there is one. */
export const notFacts = (said: Readonly<Record<string, unknown>>): string | null =>
  FACT_KEYS.filter((key) => said[key] !== undefined && !Schema.is(FACTS[key].value)(said[key])).map((key) => FACTS[key].refusal)[0] ?? null;
