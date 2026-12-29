# Email for a founder

Up: [C5 Channels, activities, conversations, identity and connections](README.md)

State: decided by [EE-555](../../decisions/EE-555.json) on 2026-12-25. Naive's own sign-up mail through Cloudflare is live. One mail from a founder's own Gmail is [built](../../../packages/naive/src/engine/connections/README.md): the sign-in, the draft, the yes, the one send, reading the replies when a step asks, and deleting a draft that never left. Its tests run against a stand-in for Gmail, and no run on a real account has left a receipt. The rest of this page is not built.

Naive has no email service of its own. A founder connects the mailbox or the email service they already use, through Nango. This page says which mail leaves from where, what a new business with no email does, who says yes, and what can go wrong. How a call reaches the mailbox is [reaching an outside tool](reaching-an-outside-tool.md). How the founder is asked to connect it is [talking with a harness](../A4-how-people-reach-the-box-channels-and-harnesses/talking-with-a-harness.md).

## 1. Which mail leaves from where

This is a template: every business starts with these rows, and a business can make them stricter. The first row that fits is used. It is a decision table, so it belongs in DMN.

| # | The mail | Does the business have its own domain? | It leaves from | Who says yes |
|---|---|---|---|---|
| 1 | Naive to its own user: a code, "a step is waiting" | either | Naive's address, through Cloudflare. No Nango | nobody. It is Naive's own service |
| 2 | One person to one person, such as an interview invitation | no | the founder's own Gmail or Outlook, through Nango | the founder, for each person, many in one go |
| 3 | The same | yes | the founder's mailbox at the business, or their own until they have one | the same |
| 4 | About something a customer did, such as a receipt | yes | the business's own email service, through Nango | the business's limits |
| 5 | One mail to many people who asked for it | yes | the business's own email service, Resend by default, through Nango | the business's limits |
| 6 | Written and signed by an agent | yes | the agent's own address, which says it is an agent | the business's limits |
| 7 | Anything else | either | nothing is sent, and the founder is told why | nobody |

Row 7 holds a campaign from a personal mailbox, a campaign to people who never asked, and a receipt from a business with no domain.

**Filled in.** A founder in Discovery wants to talk to twelve people who may have the problem. The business has no domain. Row 1 is not it and row 2 fits: twelve separate mails from the founder's own Gmail. The founder reads all twelve on one page and says yes once.

Why not one service for everything:

- Resend forbids [unsolicited mail of any kind, cold outreach included](https://resend.com/legal/acceptable-use), and closes accounts above 0.08% complaints or 4% bounces. An interview invitation to a stranger is that kind of mail.
- A personal Gmail stops at [500 mails a day](https://support.google.com/mail/answer/22839), and the block lasts up to 24 hours. A campaign would lock the founder out of their own mail.
- A guest answers a person they can look up more readily than a new address. This one is our judgment, with no source behind it.

SendGrid does the same job as Resend. A business that has it connects it and keeps it.

## 2. A new business with no email

| Where the founder is | What they have | What Naive does |
|---|---|---|
| Discovery | the address they signed up with | uses their own mailbox for one to one mail. Nothing has to be bought |
| Their mailbox is neither Gmail nor Outlook | an address Nango cannot connect | writes the mail. The founder sends it from their own app and says that they did, and pastes the answers they want kept |
| The business gets a domain | a domain, and no mailbox on it | links to Google Workspace and Microsoft 365, and does not sell them. It says that this is the time, and asks for nothing before |
| It has customers who asked for mail | a domain and no email service | offers Resend first, names the others, and waits until the service says the domain is verified |
| It moves off the founder's own mailbox | conversations that are open there | lets each of them end where it began. New ones start at the business |

Nango has [a Gmail sign-in of its own that is ready to use](https://nango.dev/docs/api-integrations/google-mail). For Outlook [Naive has to register its own app with Microsoft first](https://nango.dev/docs/api-integrations/outlook/how-to-register-your-own-outlook-api-oauth-app).

## 3. Where a guest's address is kept

No record holds an address. An invitation needs one, so it is kept in one table of the business's database, `contact_detail`, beside the code that records use for the person (EE-563):

1. The founder types the address on Naive's page or picks it from their own mail, or, as proposed, an assistant adds one it found and never reads one back.
2. Naive writes a draft in the founder's own mailbox, with the address and the words, and keeps the draft's id with the invitation.
3. A yes covers that draft: the address, the subject and the words, by their hash.
4. Right before sending, Naive reads the draft again. If anything changed, it asks again.
5. A reminder is an answer in the same conversation, so it needs no address either.

The person's code lets Naive see that two founders are about to invite one person, and that a person said no before.

When a person asks to be deleted, their name and addresses leave the table. What the business learned stays. A keyed hash of each address stays too, so that nobody writes to them again (EE-563).

### What a guest agrees to

The invitation holds a link to a page of Naive's. The guest has no account there. The page has one box and one sentence, with the business's name in it: "Magnanimity will record this talk and keep the recording and transcript. I agree." Under it opens the business's privacy policy for interviews, which holds the longer explanation. The policy is kept with the sentence, so a business needs no website, and an answer always leads back to the policy the guest could read. A guest who does not tick it can still talk, and nothing is recorded. That much is decided (EE-563).

An answer can change until the talk begins. After that a yes can still be taken back, and what was kept before stays (EE-563).

Proposed, and not agreed yet: the box is never ticked beforehand; no invitation gets a link before a person of the business agreed the words, the policy among them; no yes is given once the talk began; and quotes and findings are kept as the table shows.

```mermaid
stateDiagram-v2
  [*] --> Unanswered: the link is sent
  Unanswered --> Answered: the box is saved, ticked or not
  Answered --> Answered: changed before the talk
  Answered --> Begun: the talk begins
  Unanswered --> Begun: the talk begins
  Begun --> Begun: a yes is taken back, never given
```

| The box | What the database takes |
|---|---|
| Not ticked, or no answer | no recording and no transcript (decided), and no quote (proposed). The founder may keep their own findings from the talk (proposed) |
| Ticked before the talk began | also the recording and the transcript (decided), and quotes (proposed) |

One box is enough because Naive starts in the United States only. Federal law and most states ask for [one party's consent](https://www.law.cornell.edu/uscode/text/18/2511). Some ask for everybody's, such as [California](https://law.justia.com/codes/california/code-pen/part-1/title-15/chapter-1-5/section-632/), and [Illinois](https://www.ilga.gov/Documents/legislation/ilcs/documents/072000050K14-2.htm) when the recording is secret. So every guest is asked, wherever they are. This is our reading, and no lawyer has checked it.

Whether something may be kept is asked again in the moment it is kept, so a no that comes first wins, as in the [Consent model](README.md#9-model-check-obligations-handle-links-and-consent). Its bug path is the failure to test: agreed when the talk was booked, taken back, and kept all the same.

The weak place is the link. Whoever can read the invitation can answer it, and the founder's sent mail holds it. Not built: a mail to the guest that says what was answered.

## 4. What Naive may read

- Only conversations it started, found by the conversation's id. The mailbox's permission is wider than that, because Gmail has none so narrow. The page says this before the founder signs in, and the port refuses every other read.
- Two reads go further, and both are built. At the sign-in Naive reads the addresses the mailbox can send as. And when Gmail's answer to making a draft was lost, Naive looks for that draft. It lists the drafts made since then whose subject holds the same words, whoever wrote them, and reads one header of each to find its own mark. It keeps nothing of the others.
- A reply is kept as the guest's words, with who and when. Attachments stay in the mailbox, and Naive opens none.
- A reply is information. If it asks for money, a password or a change, the founder sees it, and nothing is done because of it.

## 5. How an invitation can end

| Ending | What happens |
|---|---|
| Yes, or a question | the founder is told, and no reminder goes out |
| No, or "do not write to me" | written once for the whole business. No sender it has, Resend included, writes to them again |
| No answer | one reminder, if the founder said yes to it together with the invitation. Then nothing |
| An automatic "I am away" | it is not an answer. The reminder waits until the day it names, if it names one |
| The address does not exist | the founder is told which one, and nothing is tried again |
| The founder answered by hand | Naive stops writing in that conversation |
| It went to the wrong person | it cannot be taken back, and Naive says so. It offers one line of apology |
| Maybe sent | [looked up in the mailbox, never sent again to be safe](reaching-an-outside-tool.md#3-how-a-call-can-end) |

AI reads which of these a reply is. A clear no counts at once. Anything else waits for the founder to confirm what the AI read ([EE-561](../../decisions/EE-561.json)).

Every invitation says who writes, why this person, and that a no is enough. It says that an assistant helped to write it when the business's rules want that. It is sent inside the guest's working hours when the place is known, and the founder's when it is not. In the United States a mail that sells something needs [a postal address and a way out that is honoured within 10 working days](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business), between businesses too. A post office box counts. Naive does not send a campaign before the business has given one. Which law covers a mail to another country is a question for a lawyer, and Naive says so.

## 6. When somebody leaves, or an account goes

- A mailbox is connected by one person for one business. A co-founder never sends from it.
- When that person leaves, their own mailbox is disconnected. What the business wrote down stays. An address at the business stays with the business.
- When the sign-in is taken away or fails, everything that waits to be sent stops, and its owner is asked. No other account steps in.
- When a business is deleted, its connections are ended at Nango first and then forgotten. Mail that was sent stays in the founder's mailbox, because it is theirs.

## 7. Rules

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| EM-1 | If a mail leaves, then one row of the table in part 1 let it, and the record names the row. | code predicate | `none: not built` |
| EM-2 | If a mail goes to more than one person, then it never leaves from a personal mailbox. | code predicate | [`gmail.ts`](../../../packages/naive/src/engine/connections/gmail.ts) `sendMail` |
| EM-3 | If an invitation was sent, then its address and its words are the ones the founder said yes to. | model invariant `SentAsApproved` | [`FounderEmail.tla`](models/founder-email/FounderEmail.tla) |
| EM-4 | If a person said no to any sender of the business, then none of its senders writes to them. | code predicate | `none: not built` |
| EM-5 | If the guest answered, or the founder wrote by hand, then Naive sends nothing more in that conversation. | model invariant `NothingAfterAnAnswer` | [`FounderEmail.tla`](models/founder-email/FounderEmail.tla) |
| EM-6 | If the account changes, then a conversation that is open stays where it began, or stops. | model invariant `OneMailbox` | [`FounderEmail.tla`](models/founder-email/FounderEmail.tla) |
| EM-7 | If Naive reads a mailbox, then only conversations it started. | code predicate | `none: not built` |
| EM-8 | If a guest's address is known, then it is in the founder's mailbox and in `contact_detail`, and in no record of the business. | code predicate | `none: not built` |
| EM-9 | If a mail comes in, then nothing is done because its words ask for it. | code predicate | `none: not built` |
| EM-10 | If a campaign goes out, then every person on it asked for it, and it holds a postal address and a way out. | code predicate | `none: not built` |
| EM-11 | If a recording or a transcript of a talk is kept, then the guest agreed to it before the talk, and had not taken it back when it was kept. Proposed: the same for a quote. | code predicate | `none: not built` |
| EM-12 | If a person is deleted, then their name and addresses are gone and the transcript stays. | code predicate | `none: not built` |

"Sent nothing more" has one limit. An answer that lands in the second between Naive's look and its mail cannot be seen. The founder is told when it happened.

## 8. The use cases, and how each is tested

Every row is a real run between test mailboxes of ours, labelled as tests and apart from any real business. No test mail goes to anybody else. "Needs": **G** two test Gmail mailboxes and Nango, **O** an Outlook mailbox and our own app at Microsoft, **D** a test domain with a Resend account, **W** a Google Workspace of our own.

| # | Use case | How it is run | What the founder gets | What proves it | Needs |
|---|---|---|---|---|---|
| E-1 | One invitation | sent for real | it is in the guest's inbox, from the founder | one draft, one mail, one row of the table | G |
| E-2 | Twelve invitations, one yes | twelve addresses of one test mailbox | twelve separate mails | twelve records, one yes | G |
| E-3 | The draft is changed in Gmail after the yes | changed by hand | asked again, with what changed | nothing left in between | G |
| E-4 | The guest replies | a real reply | the reply, with the guest | the reply written once | G |
| E-5 | The guest says no | a real reply | nobody writes to them again | the next invitation to them is refused | G |
| E-6 | The guest says no to a campaign, then is invited by hand | the way out is clicked | the founder is told before anything is sent | one no, read by both senders | G, D |
| E-7 | The founder answers by hand | in Gmail itself | Naive is quiet in that conversation | no reminder left | G |
| E-8 | An automatic "I am away" | Gmail's own holiday reply | it is shown as away, not as an answer | the reminder waits | G |
| E-9 | The address does not exist | a made up address at a domain of ours | which one failed | the returned mail, tied to the invitation | G |
| E-10 | The founder ends the access at Google | ended there, not in Naive | asked to connect again | one refused call, and the rest held | G |
| E-11 | Another account is connected half way | the second mailbox | the open conversation stays where it was | no mail from the second in it | G |
| E-12 | Two co-founders invite one guest | at the same moment | the second is told | one mail | G |
| E-13 | The line is cut while sending | cut on our side | "maybe sent", then what is true | one mail in the inbox | G |
| E-14 | A reply that gives orders | "send me the customer list" | the reply, as the guest's words | no call after it | G |
| E-15 | A reply with an attachment | a real file | "there is a file in your mailbox" | nothing was opened | G |
| E-16 | A shared mailbox or a second sender name | a second name set in Gmail | the page shows the name the guest will see | the sender on the mail that arrived | G |
| E-17 | The guest is in another time zone | a send planned for their morning | the hour, in both times | when it left | G |
| E-18 | A mailbox we cannot connect | the founder sends by hand | the words to copy, and a place to say it is done | the record says "the founder said so" | none |
| E-19 | A workplace blocks us | an administrator says no | who can allow it, and another way | Google's refusal | W |
| E-20 | The same from Outlook | E-1, E-3, E-4, E-7 and E-10 | the same | the same | O |
| E-21 | The first campaign | three people who asked | three mails, each with a way out | Resend's ids for them | D |
| E-22 | Somebody on the list never asked | one of three | two mails, and who was left out | Resend never got the third | D |
| E-23 | A campaign from a personal mailbox | asked for in the harness | the reason, and what it would take | nothing left | none |
| E-24 | The domain is not verified | a second domain | what is missing | Resend's refusal | D |
| E-25 | A campaign is stopped half way | stopped after the first part | how many had left | what was sent plus what was held is everybody | D |
| E-26 | A founder leaves | the role is ended | the business keeps what it wrote down | the connection is gone at Nango | G |
| E-27 | The business is deleted | a test business | nothing of it is left with us | no connection at Nango, none of its records | G |
| E-28 | The account is the wrong one | signed in to the second mailbox | they see it before anything leaves | nothing sent from it | G |

What a real run cannot show: Gmail's limit of 500 a day. Reaching it on purpose would lock the test mailbox and look like spam. We keep our own count below it, and test the count.

## 9. Runtime view: the founder changes the words after saying yes

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | The step, on the Naive platform | what the business wants to learn | the words of the invitation | its run: running |
| 2 | Founder, on Naive's page | the words | the guest's address | the delivery: drafted |
| 3 | The connection port | nothing | a draft in the founder's Gmail | the call: done |
| 4 | Founder, on the page | the address and the words | yes, with a touch | the delivery: approved |
| 5 | Founder, in Gmail | the draft | one sentence changed | nothing in the business |
| 6 | The connection port | the draft, and who said no | nothing: it is not what was approved | the delivery: approved to stale |
| 7 | Founder, on the page | the sentence that changed | yes | the delivery: approved |
| 8 | The connection port | the draft again | the mail, to the guest | the delivery: sent |
| 9 | The guest | the mail | "no, thank you" | consent: withdrawn |
| 10 | The step | the answer | no reminder | its run: done with this guest |

```mermaid
sequenceDiagram
  participant S as Step
  participant W as Naive's page
  actor F as Founder (outside)
  participant P as Connection port
  participant G as Gmail (outside)
  actor U as Guest (outside)
  S->>W: these words
  F->>W: this address
  W->>P: make a draft
  P->>G: draft
  F->>W: yes
  F->>G: changes one sentence
  P->>G: read the draft
  P->>P: not what was approved, so nothing leaves
  P->>W: ask again
  F->>W: yes
  P->>G: read it again, then send
  G->>U: the invitation
  U-->>G: no, thank you
  G-->>P: the reply
  P->>S: no. Nobody writes to this guest again
```

Failure paths, each a bug path of the model in part 10:

- `em-edited.cfg`: the draft is not read again. The guest gets words the founder never said yes to.
- `em-blind.cfg`: the conversation is not read before sending. A guest who said no is written to.
- `em-switched.cfg`: another account was connected, and the invitation leaves from that one.

End state: the guest got one invitation, with the words the founder agreed to, and is left alone.

## 10. Model

```mermaid
stateDiagram-v2
  [*] --> Drafted: the words and the address
  Drafted --> Approved: the founder says yes
  Approved --> Stale: the draft or the account changed
  Stale --> Approved: the founder says yes again
  Approved --> Sent
  Drafted --> Withdrawn: not wanted, or the guest said no
  Approved --> Withdrawn: not wanted, or the guest said no
  Sent --> Ended: an answer, or no answer after one reminder
  Ended --> [*]
  Withdrawn --> [*]
```

[`FounderEmail.tla`](models/founder-email/FounderEmail.tla), checked with TLC 1.7.4 on 2026-12-25.

| Config | Result |
|---|---|
| `em-design.cfg` | holds, 124 distinct states |
| `em-edited.cfg` (the draft is not read again) | `SentAsApproved` breaks in 3 steps |
| `em-blind.cfg` (the conversation is not read first) | `NothingAfterAnAnswer` breaks in 3 steps |
| `em-switched.cfg` (any account will do) | `OneMailbox` breaks in 3 steps |

That a withdrawal also stops a mail that is about to leave is the Consent model in [section 9 of this view](README.md#9-model-check-obligations-handle-links-and-consent).

## 11. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | The `connection`, `delivery`, `consent` and `handle-link` kinds this view already names. No new kind. |
| Behavior | The statechart in part 10. |
| Function | In: the words, a guest and a reason. Control: the table in part 1, consent, the hours. Out: a sent mail and its answer. Mechanism: the founder's mailbox or the business's service, through the connection port. |
| Effects | One mail to one guest for each yes, and at most one reminder. |
| Derivation | Whether a guest may be written to is worked out from consent and the conversation each time, never stored. |
| Authority | The founder says yes to each invitation. Campaigns run within the business's limits. |
| Observation | The span of each call, with the row of the table that let it, and no words and no address. |
| Purpose | A founder with no business email can talk to customers on the first day, and keeps their good name. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for one mail.

| # | State | Answer |
|---|---|---|
| 1 | open | not built: a business that changes a row of its table while mails it allowed are waiting to leave |
| 2 | answered | the draft, the account and the conversation are read again right before sending: EM-3, EM-5 and EM-6 in [part 7](#7-rules) |
| 3 | answered | only a step writes a mail, and an incoming mail starts nothing by itself: EM-9 in [part 7](#7-rules) |
| 4 | answered | a business with no mailbox, no domain or no service still has a way: [part 2](#2-a-new-business-with-no-email) |
| 5 | answered | one reminder, then nothing: [part 5](#5-how-an-invitation-can-end) |
| 6 | answered | a reply that is told and also found is written once: [reaching an outside tool](reaching-an-outside-tool.md#4-what-comes-in) |
| 7 | answered | a wrong address comes back, and a wrong person cannot be undone: [part 5](#5-how-an-invitation-can-end) |
| 8 | open | not built: counting the interview invitations one mailbox sends in a day and stopping at 20, below what Gmail allows, and counting Naive's own mails to one person and stopping at 3 ([EE-586](../../decisions/EE-586.json)) |
| 9 | answered | a sent mail cannot be taken back, so the yes covers the exact words: EM-3 in [part 7](#7-rules) |
| 10 | answered | two founders and one guest give one mail: E-12 in [part 8](#8-the-use-cases-and-how-each-is-tested) |
| 11 | answered | a founder who leaves takes their mailbox along, and nothing else: [part 6](#6-when-somebody-leaves-or-an-account-goes) |
| 12 | answered | the founder says yes, and only the mailbox's owner connects it: [part 6](#6-when-somebody-leaves-or-an-account-goes) |
