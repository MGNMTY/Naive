// 9.9.2.7: a tax authority asks about one test return. An answer is drafted, and the owner of the letter is asked to have it sent.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const LEFT = "Days left to answer";
const usd = (value: number) => ({ value, currency: "USD" });
const letter = rec(AuthorityNotice, { id: "test-letter", status: "open", authority: "Test Comptroller", received_on: "2026-02-27", reference: "TEST-L17", kind: "information-request", subject: "Why the January return shows so little tax", filing: "test-filing-january", respond_by: "2026-03-12" });
const filed = rec(Filing, { id: "test-filing-january", status: "issued", title: "Test sales tax return, January 2026", kind: "tax-return", authority: "Test Comptroller", form: "TEST-114", period_start: "2026-01-01", period_end: "2026-01-31", due: "2026-02-20", filed_on: "2026-02-18", filed_by: "test-founder", amount: usd(96), confirmation: "TEST-RECEIPT-1" });
const books = (tax: number) => [{ account: "test-sales", debit: usd(tax) }, { account: "test-sales-tax-owed", credit: usd(tax) }];
const entry = rec(JournalEntry, { id: "test-tax-january", status: "issued", entry_date: "2026-01-31", period: "2026-01", source: "invoice", source_record: "test-bill", evidence: ["finance/invoices/test-bill.json"], explanation: "Only one test order was delivered in January", lines: books(96) });

const ASKED = `Answer letter TEST-L17 from the Test Comptroller, "Why the January return shows so little tax"`, KEEP = "Keep on the letter what was sent, by whom and when.";
interface Facts { readonly by?: string; readonly shown?: number | null; readonly booked?: number | null; readonly raised?: string }
const answer = ({ by = "2026-03-12", shown = 96, booked = 96, raised = "2026-03-02" }: Facts = {}): Rec => rec(Request, {
  id: requestIdFor(AuthorityNotice, { type: AuthorityNotice, id: "test-letter" }), wants: "authority-notice", from: "9.9.2.7", raised, status: "requested",
  about: `${ASKED}, by ${by}. Proposed answer: ${shown === null ? "Form TEST-114 for January was withdrawn" : `Form TEST-114 shows ${shown} USD`}${booked === null ? ", and the books hold nothing for it." : `, and the books show ${booked} USD of tax. Only one test order was delivered in January.`} ${KEEP}`,
  basis: ["authority-notice/test-letter", "filing/test-filing-january", ...(booked === null ? [] : ["journal-entry/test-tax-january"])],
});
const answers = (f: Facts, left = 10): Result => ({ leaves: [answer(f)], says: { [LEFT]: { "test-letter": left } } });
const further = rec(Request, {
  id: requestIdFor(AuthorityNotice, { type: AuthorityNotice, id: "test-letter-return-90" }), wants: "authority-notice", from: "9.9.2.7", raised: "2026-03-02", status: "requested", basis: ["authority-notice/test-letter", "filing/test-filing-january", "journal-entry/test-tax-january"],
  about: `${ASKED}, once more by 2026-03-12. Proposed answer: Form TEST-114 now shows 90 USD, and the books show 96 USD of tax. Only one test order was delivered in January. ${KEEP}`,
});

export const example: Example = {
  business: [letter, filed, entry],
  then: answers({}),
  anotherDay: { now: "2026-03-09T09:00:00Z", then: answers({ raised: "2026-03-09" }, 3) },
  missing: [{ input: AuthorityNotice, set: null }, { input: Filing, set: null }, { input: JournalEntry, set: null }],
  notGoodEnough: [
    { input: AuthorityNotice, set: { respond_by: undefined }, when: "the letter gives no day to answer by" },
    { input: Filing, set: { amount: undefined }, when: "the return shows no amount" },
    { input: JournalEntry, set: { evidence: undefined }, when: "no bill or receipt stands behind the entry" },
  ],
  changed: [
    { input: AuthorityNotice, set: { respond_by: "2026-03-09" }, then: answers({ by: "2026-03-09" }, 7) },
    { input: Filing, set: { amount: usd(90) }, then: answers({ shown: 90 }) },
    { input: JournalEntry, set: { lines: books(98) }, then: answers({ booked: 98 }) },
  ],
  takenBack: [
    { input: AuthorityNotice, set: { status: "withdrawn" } },
    { input: Filing, set: { status: "void" }, then: answers({ shown: null }) },
    { input: JournalEntry, set: { status: "void" }, then: answers({ booked: null }) },
  ],
  // An answer already approved stands when only the day moves. When the return is corrected, the authority would be left with a wrong amount, so a further answer waits beside it.
  answered: [
    { record: Request, set: { status: "approved" }, input: AuthorityNotice, change: { respond_by: "2026-03-09" }, leaves: [] },
    { record: Request, set: { status: "approved" }, input: Filing, change: { amount: usd(90) }, leaves: [further] },
  ],
};
