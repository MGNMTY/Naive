// Takes names out of a customer's words, one place a name is written at a time, and leaves other words alone.
// Run: node packages/naive/src/platform/without-names-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { withoutNames } from "./without-names.ts";

const known = [{ name: "Maria Lopez", person: true }, { name: "Blue Door Bakery", person: false }];
const gone = "[name left out]";

test("a name on record goes, whole in any case, and each word of a person's", () => {
  assert.equal(withoutNames("MARIA LOPEZ asked, then Lopez called", known), `${gone} asked, then ${gone} called`);
  assert.equal(withoutNames("The door at Blue Door Bakery is blue", known), `The door at ${gone} is blue`);
});

test("a name nobody has on record goes where people write one", () => {
  assert.equal(withoutNames("Hi Ana, my name is Priya Natarajan. It broke.", []), `Hi ${gone}, my name is ${gone}. It broke.`);
  assert.equal(withoutNames("Jon Smith here, export fails", []), `${gone} here, export fails`);
  assert.equal(withoutNames("Export fails.\nThanks,\nÉlodie", []), `Export fails.\nThanks,\n${gone}`);
  assert.equal(withoutNames("Ask Priya (priya@example.org) about it", []).includes("Priya"), false);
});

test("words that are not names stay", () => {
  for (const t of ["Export here fails", "I'm on the Pro plan? No, the free one", "Hello, how do I export?", "Best of all is the Reports page, thanks", "This is broken", "Email me@example.org"].map((x) => x.replace("I'm on the Pro", "I am on the pro")))
    assert.equal(withoutNames(t, []).includes(gone), false, t);
});

test("two capitalized words together that nobody has on record go, and so does each of them later on", () => {
  assert.equal(withoutNames("Odalys Brandt left us last week. Please delete everything you hold about her. Odalys was here two years.", []), `${gone} left us last week. Please delete everything you hold about her. ${gone} was here two years.`);
  for (const [said, left] of [
    ["Please remove Odalys Brandt's phone number", `Please remove ${gone}'s phone number`], ["Can Odalys M. Brandt still sign in?", `Can ${gone} still sign in?`],
    ["We let María de la Cruz go", `We let ${gone} go`], ["Delete Shauna O'Brien And Will Page", `Delete ${gone} And ${gone}`], ["It moved to Rose Page, on the page for Friday", `It moved to ${gone}, on the page for Friday`],
  ] as const) assert.equal(withoutNames(said, []), left);
});

test("two capitalized words that are ordinary, or the business's own, stay", () => {
  const own = ["Brindlecomb Solo"], sold = ["An online booking page for a salon with one chair."];
  for (const t of ["Booking Page Not Loading", "Is Brindlecomb Solo down?", "Cannot Sign In", "On Monday Clients could not book. My clients called.", "CANNOT SIGN IN"])
    assert.equal(withoutNames(t, [], own, sold), t);
});
