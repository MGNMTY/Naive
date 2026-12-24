// withoutContacts: what reaches or signs in as a customer goes, and the rest of what they wrote stays.
//   node packages/naive/src/platform/redact-contacts-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { withoutAccounts, withoutAccountsIn, withoutContacts } from "./redact.ts";

test("an e-mail address, a phone number and a key are left out", () => {
  assert.equal(withoutContacts("Maria, maria.lopez@example.com, +1 555 010 0199: how do I export?"), "Maria, [email left out], [phone number left out]: how do I export?");
  for (const n of ["07700 900123", "07700900888", "020 7946 0958", "(0161) 496 0000", "01632 960 983"]) assert.equal(withoutContacts(`text ${n} any time`), "text [phone number left out] any time");
  assert.equal(withoutContacts("call (555) 010-0199 or 555-010-0199"), "call [phone number left out] or [phone number left out]");
  assert.ok(!withoutContacts(`my key is ghp_${"a".repeat(36)}`).includes("aaaa"));
});

test("a short number is left out when it is written as one, or when the words before it say it is one", () => {
  assert.equal(withoutContacts("Reach me: 555-0142 or 555.0177"), "Reach me: [phone number left out] or [phone number left out]");
  for (const cue of ["my phone is", "call me on", "text", "phone number:"]) assert.equal(withoutContacts(`${cue} 555 0142 today`), `${cue} [phone number left out] today`);
  for (const said of ["order 555 0142", "I text 40 clients a day", "call me on 2026-12-20"]) assert.equal(withoutContacts(said), said);
});

test("a date, an order number, a long product id and a sentence about a password stay", () => {
  for (const said of ["order 100045678912 on 2026-12-20 10:00", "2026-12-20T10:00:00Z", "my password: it is not accepted", "the-very-long-product-id-of-the-blue-ceramic-kiln-starter-kit"]) assert.equal(withoutContacts(said), said);
});

test("a card, a bank account and a social security number are left out, and a number that only looks like one stays", () => {
  for (const n of ["4242 4242 4242 4242", "5555-5555-5555-4444", "378282246310005"]) assert.equal(withoutAccounts(`no, charge ${n} instead`), "no, charge [card number left out] instead");
  assert.equal(withoutAccounts("pay GB82 WEST 1234 5698 7654 32 please"), "pay [bank number left out] please");
  assert.equal(withoutAccounts("routing number 021000021, account: 000123456789"), "routing number [bank number left out], account: [bank number left out]");
  assert.equal(withoutAccounts("my SSN is 123 45 6789 and hers is 234-56-7890, cvv 123"), "my SSN is [social security number left out] and hers is [social security number left out], cvv [card code left out]");
  for (const said of ["order 4242424242424241", "invoice 1766505600000", "GB82 WEST 1234 5698 7654 33", "ana@example.com or 555-0142", "2026-12-20 to 2027-01-04", "account 12", "0.4242424242424242"]) assert.equal(withoutAccounts(said), said);
  assert.deepEqual(withoutAccountsIn({ a: ["4242424242424242"], n: 4, b: null }), { a: ["[card number left out]"], n: 4, b: null });
});
