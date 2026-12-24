// Redacting secrets and personal data from text before anything else reads it (transcript diagnosis,
// framework bundles). Patterns, not a guarantee: anything that looks like a credential is replaced.

// A name that holds a secret: the word anywhere in it (clientSecret, PGPASSWORD, x_auth_token), or one that ends in _key or _pass.
const SECRET_NAME = String.raw`[A-Za-z0-9_-]*(?:api[_-]?key|access[_-]?key|private[_-]?key|secret|token|password|passwd|passphrase|pwd)(?:[_-]?(?:key|value|string|base))*|pass|[A-Za-z0-9]+(?:[_-][A-Za-z0-9]+)*[_-](?:key|pass)`;
const QUOTED = String.raw`\\"(?:[^"\\]|\\[^"])*\\"|"[^"]*"|'[^']*'`;

const PATTERNS: [string, RegExp][] = [
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY(?: BLOCK)?-----|$)/g],
  ["langsmith-key", /\blsv2_(?:pt|sk)_[A-Za-z0-9_]{16,}/g],
  ["anthropic-key", /\bsk-ant-[A-Za-z0-9_-]{16,}/g],
  ["openai-style-key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{16,}/g],
  ["github-token", /\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}/g],
  ["gitlab-token", /\bglpat-[A-Za-z0-9_-]{16,}/g],
  ["naive-worker-token", /\bnwt_[A-Za-z0-9_-]{43}(?![A-Za-z0-9_-])/g],
  ["huggingface-token", /\bhf_[A-Za-z0-9]{20,}/g],
  ["google-key", /\bAIza[A-Za-z0-9_-]{30,}/g],
  ["aws-access-key", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["slack-token", /\bxox[abpors]-[A-Za-z0-9-]{10,}/g],
  ["slack-webhook", /\bhooks\.slack\.com\/services\/[A-Za-z0-9/_-]+/g],
  ["stripe-key", /\b[rs]k_(?:live|test)_[A-Za-z0-9]{16,}/g],
  ["stripe-webhook", /\bwhsec_[A-Za-z0-9+/]{16,}/g],
  ["jwt", /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g],
  ["url-credentials", /\b([a-z][a-z0-9+.-]*:\/\/)[^\s:/@]*:[^\s/@]+@/gi],
  ["authorization", new RegExp(String.raw`(["']?)\b(Authorization)\1\s*[:=]\s*(${QUOTED}|(?:(?:Bearer|Basic|Token|Digest)\s+)?[^\s"',]+)`, "gi")],
  ["bearer", /\b[Bb]earer\s+[A-Za-z0-9._~+/=-]{16,}/g],
  ["cookie", /\b((?:Set-)?Cookie["']?\s*:\s*)[^\n]+/gi],
  ["cli-flag", new RegExp(String.raw`(--[a-z-]*(?:password|passwd|passphrase|token|secret|api-?key)[a-z-]*[ =])(?:${QUOTED}|\S+)`, "gi")],
  ["cli-user", /((?:\s-u\s*|\s--user[ =]))[^\s:]*:\S+/g],
  // These clients take a password straight after -p, so the rest of the command stays readable. A bare mysql -p prompts and holds nothing.
  ["mysql-password", new RegExp(String.raw`(\b(?:mysql|mariadb)[a-z-]*\b[^\n|;&]*?\s-p)(?:${QUOTED}|[^\s"'\\]\S*)`, "g")],
  ["sshpass-password", new RegExp(String.raw`(\bsshpass\b[^\n|;&]*?\s-p\s*)(?:${QUOTED}|\S+)`, "g")],
  // An unquoted password can hold spaces, so it runs to the end of the line.
  ["password-line", /(\b[A-Za-z0-9_-]*(?:password|passwd|passphrase)(?:\s*[=:]\s*|\s+is\s+))(?!\\?["'])[^\n]+/gi],
  // NAME=value, name: value, "name": "value" in any case, where the name is a secret's.
  ["assignment", new RegExp(String.raw`(\\?["']?)\b(${SECRET_NAME})\1(\s*[=:]\s*)(?:${QUOTED}|[^\s,;}]+)`, "gi")],
  ["email", /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g],
  ["hex", /\b[0-9a-fA-F]{32,}\b/g],
  ["base64", /(?<![A-Za-z0-9+/_-])[A-Za-z0-9+/_-]{40,}={0,2}(?![A-Za-z0-9+/_-])/g],
];

export function findSecrets(text: unknown) {
  const found: { kind: string, index: number | undefined }[] = [];
  for (const [kind, re] of PATTERNS) for (const m of String(text).matchAll(re)) found.push({ kind, index: m.index });
  return found;
}

const PHONE = /(?<![\w-])(?:(?:\+|00)[1-9](?:[\s().-]{0,2}\d){7,14}|(?:\(\d{3}\)\s?|\d{3}[\s.-])\d{3}[\s.-]\d{4}|\(?0\d{2,4}\)?[\s.-]\d{3,4}[\s.-]?\d{3,4}|07\d{9}|\d{3}[.-]\d{4})(?![\w-])/g;
/** A short number people call by what they write before it: "my phone is 555 0142". */
const CALLED = /(?<=\b(?:phone|mobile|cell|telephone|tel|number|call|ring|text)(?:\s+(?:is|me|us|them|him|her|on|at|number|no))*[\s.:]+)(?!\d{4}-\d{2}-\d{2})\+?\d[\d\s().-]{5,}\d(?![\w-])/gi;
const CONTACTS = new Set(["base64", "hex", "password-line", "assignment", "cookie"]);

/**
 * A customer's own words without what reaches or signs in as them: e-mail addresses, phone numbers and credentials.
 * Narrower than `redact`, whose broad patterns would take a sentence about a password or a long product id with them.
 * It cannot tell a name from any other word, nor most phone numbers written as bare digits from an order number, so both stay in. A British mobile is told by its 07.
 */
export const withoutContacts = (text: string): string =>
  PATTERNS.filter(([kind]) => !CONTACTS.has(kind)).reduce((out, [kind, re]) => out.replace(re, `[${kind} left out]`), withoutAccounts(text)).replace(PHONE, "[phone number left out]").replace(CALLED, "[phone number left out]");

/** The digits of a payment card, by the first digits card schemes use and the check digit every card number ends in (ISO/IEC 7812-1). */
const isCard = (digits: string): boolean => /^(?:3[0-9]|4|5[1-5]|2[2-7]|6)/.test(digits) && [...digits].toReversed().reduce((sum, d, i) => sum + (i % 2 ? (Number(d) * 2 > 9 ? Number(d) * 2 - 9 : Number(d) * 2) : Number(d)), 0) % 10 === 0;
/** An international bank account number, by its two check digits (ISO 13616). */
const isIban = (said: string): boolean => { const c = said.replace(/\s/g, "").toUpperCase(); return [...`${c.slice(4)}${c.slice(0, 4)}`].reduce((rest, ch) => Number(`${rest}${parseInt(ch, 36)}`) % 97, 0) === 1; };
const CARD = /(?<![\w.-])\d(?:[ -]?\d){12,18}(?![\w-]|\.\d)/g;
const IBAN = /\b[A-Za-z]{2}\d{2}(?: ?[A-Za-z0-9]{4}){2,7}(?: ?[A-Za-z0-9]{1,3})?\b/g;
/** Numbers no check digit proves, told by the words before them. */
const NAMED: readonly (readonly [string, RegExp])[] = [
  ["social security number", /(?<![\w-])(?!000|666|9)\d{3}-(?!00)\d{2}-(?!0000)\d{4}(?![\w-])/g],
  ["social security number", /(?<=\b(?:ssn|social security(?: number)?)(?:\s+is)?[\s:#]+)\d{3}[ -]?\d{2}[ -]?\d{4}(?![\w-])/gi],
  ["bank number", /(?<=\b(?:account|acct|routing|sort code|aba)(?:\s+(?:number|no|num))?\.?(?:\s+is)?[\s:#]+)\d(?:[ -]?\d){5,16}(?![\w-])/gi],
  ["card code", /(?<=\b(?:cvv2?|cvc2?|security code)(?:\s+is)?[\s:#]+)\d{3,4}(?!\w)/gi],
];
/** The credentials a model or a record never needs: the patterns with a shape of their own, not the broad ones. */
const KEYS = new Set([...CONTACTS, "email"]);

/**
 * A text without the numbers that open an account or prove who somebody is: keys, payment cards, bank accounts and social
 * security numbers. Every question to a model or a judge passes through it, and so do a person's words in an answer, since
 * a no is where people paste things. Contacts stay, because some work is about them; `withoutContacts` takes those too.
 * It knows numbers and not sentences: a street address or a word about somebody's health stays in.
 */
export const withoutAccounts = (text: string): string =>
  NAMED.reduce((out, [kind, re]) => out.replace(re, `[${kind} left out]`),
    PATTERNS.filter(([kind]) => !KEYS.has(kind)).reduce((out, [kind, re]) => out.replace(re, `[${kind} left out]`), text)
      .replace(IBAN, (m) => isIban(m) ? "[bank number left out]" : m).replace(CARD, (m) => isCard(m.replace(/\D/g, "")) ? "[card number left out]" : m));
/** The same for every text inside a value. */
export const withoutAccountsIn = <T>(v: T): T => typeof v === "string" ? withoutAccounts(v) as T : Array.isArray(v) ? v.map(withoutAccountsIn) as T
  : typeof v === "object" && v !== null ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withoutAccountsIn(x)])) as T : v;

const SECRET = "[REDACTED:secret]";
const KEEP_PREFIX = new Set(["url-credentials", "cookie", "cli-flag", "cli-user", "mysql-password", "sshpass-password", "password-line"]);

// A replacer gets the match and its capture groups. Every pattern's replacement is one, so String.replace takes them all alike;
// the plain label has no $ in it, so returning it is the same as passing it as a replacement string.
type Replacer = (_match: string, ..._groups: string[]) => string;

export function redact(text: unknown) {
  let out = String(text);
  for (const [kind, re] of PATTERNS) {
    const replacer: Replacer = KEEP_PREFIX.has(kind) ? (_, prefix) => `${prefix}${SECRET}${kind === "url-credentials" ? "@" : ""}`
      : kind === "assignment" ? (_, q, name, sep) => `${q}${name}${q}${sep}${q ? `${q}${SECRET}${q}`.replace(/'/g, '"') : SECRET}`
      : kind === "authorization" ? (_, q, name, value) => `${q}${name}${q}: ${/^\\?["']/.test(value) ? `"${SECRET}"` : SECRET}`
      : () => `[REDACTED:${kind}]`;
    out = out.replace(re, replacer);
  }
  return out;
}
