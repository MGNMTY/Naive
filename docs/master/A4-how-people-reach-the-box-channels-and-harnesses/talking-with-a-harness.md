# Talking with a harness

Up: [A4 How people reach the box](README.md)

State: decided by [EE-554](../../decisions/EE-554.json) on 2026-12-25. Claude Code was tried for real with a small test server of ours, and part 3 says what it did. Naive's own server asks no question this way yet: the questions, the page and the email are not built.

A founder works in a harness, such as Claude Code, or in a terminal. Naive runs somewhere else. This page says how the two talk, in both directions, and what happens when a step needs the founder, such as to connect an email account. How Naive then reaches the email account is [reaching an outside tool](../C5-channels-activities-conversations-identity-and-con/reaching-an-outside-tool.md). Which account a mail leaves from is [email for a founder](../C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md).

## 1. Where it sits

```mermaid
flowchart LR
  F["Founder"]
  subgraph H [Outside, on the founder's machine]
    C["Harness, over MCP"]
    T["Terminal, over the CLI"]
  end
  subgraph P [The Naive platform]
    L["Harness layer:<br/>one ask, whatever is on the other side"]
    W["Naive's own page"]
    M["Naive's own email"]
  end
  subgraph B [The business]
    Q["The open question"]
    S["The step that waits"]
  end
  F --- C
  F --- T
  C <--> L
  T <--> L
  S --> Q --> L
  L --> W
  L --> M
  M --> F
  F --> W --> Q
```

| Part of the stack | Its job when a step needs an account |
|---|---|
| The process, in [BPMN](ref:bpmn) | says that this step waits for a person |
| The business's rules, in [DMN](ref:dmn) | say which account may be used and who is asked |
| The connection's own states | say whether the account is connected |
| Effect | remembers the wait, for minutes or for weeks |
| **The harness layer** | gets the question to the person and the answer back |
| Nango | does the sign-in and calls the tool |

The step never knows which harness is there. It opens one question in the business, and the harness layer finds a way to the person.

## 2. What each side says

| From the harness to Naive | What comes back |
|---|---|
| start this work | what was started, or the run that is already doing it |
| what is waiting for me? | every open question for this person, in this business |
| here is an answer | taken, already answered, or only on Naive's page |
| how far is it? | the state of the run, and its result once there is one |
| stop | what was stopped, and what had already left the business |

| From Naive to the harness | When |
|---|---|
| a result or a refusal, with the reason | in the answer to a call |
| a question to fill in | in the answer to a call, or by itself where the harness takes it |
| a link to Naive's page | when only the person may answer |
| the question is over | when it was answered somewhere else, or nobody needs it any more |

Work that takes long does not hold the call open. Claude Code moves a call to the background [after two minutes, and gives up on a silent one over HTTP after five](https://code.claude.com/docs/en/mcp). So Naive answers at once with what it started, goes on by itself, and the harness asks again.

Whatever Naive returns that somebody outside wrote, such as a guest's reply, is marked as theirs. The harness's model reads it as information and never as something to do.

## 3. What a harness can do, and what an answer is worth

MCP has two ways to put a question to a person: [a form, and a link to a page](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation). A sign-in must use the link. We tried both in Claude Code 2.1.358 on 2026-12-25.

| What we did | What Claude Code did | So Naive |
|---|---|---|
| Asked with a form | showed it, and gave back the choice | may use it for a choice |
| Asked with a link | said "accept" before anybody had signed in | goes on when the account is connected, and not on "accept" |
| Set a hook to answer by itself | said "accept" to the form and to the link, with nobody there | never takes an answer from a harness as proof of a person |
| Ran it with nobody at the screen | said "cancel" to both, by itself | does not read "cancel" as a no |
| Closed the window with a question open | told our server nothing | keeps the question itself, with a clock |
| Asked two things at once | showed one, then the other | asks one at a time |
| Asked by itself, with no call running | showed it | may do this where it works, and never depends on it |
| Said the sign-in was finished | closed its own waiting line | tells it, each time |

The newest version of MCP lets a server ask only in the answer to a call. Naive speaks both versions. Other harnesses, Cursor and Codex among them, were not tried.

| The harness has | The founder sees |
|---|---|
| form and link | the choice, then a link to Naive's page |
| form only | the choice, and the page's address in words |
| neither | the question and the page's address as text |
| a terminal, with somebody there | the choice in the terminal, and the page opens |
| a terminal, with nobody there | the question and the address are printed, and the command ends as "waiting", which is neither done nor failed |

What an answer may do depends on where it was given:

- **In the harness**: a choice Naive could have made itself within the business's limits, such as which account to use or "not now". It is written down as what the harness said.
- **On Naive's page**, signed in, with a touch of the passkey: anything that connects an account, gives a permission, or needs a person because the law or the business says so. An agent that can use a browser can open the page and cannot give the touch.

## 4. Connecting an account

1. The link leads to Naive's own page and not to Google. It holds no name, no address and no sign-in.
2. The page lets in only the person the question is for. [MCP asks for this](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation): without it, somebody could send the link to another person and have that person's account connected to their own business.
3. The page says which business asks, what for, what Naive will be able to do, and what it will never do.
4. Only then does Naive ask Nango for a link, because Nango's own is [good for 30 minutes](https://nango.dev/docs/reference/backend/http-api/connect/sessions/create). An old message from Naive therefore still works.
5. Nango says the account is connected. Naive asks the tool itself which account it is and which permissions were given.
6. The page shows that account. A person who signed in to the wrong one sees it here and changes it.
7. The question closes everywhere, and the step goes on.

## 5. How a question can end

| Ending | What happens |
|---|---|
| Connected, with every permission | the step goes on |
| Connected, with some permissions left out | the step goes on if it can. If not, the page names the one that is missing and why it is needed |
| "Not now" | the question stays open and is not put again before its reminder. Work that does not need it goes on |
| "No" | Naive names what cannot be done without it, and does what it can |
| Turned down by the person's workplace | Naive says who can allow it, and offers another account |
| No answer in its time | one email, then [the reminder and the delegate that every wait has](../B15-programs/README.md#85-every-wait-on-a-person-is-a-person-step) |
| Answered somewhere else first | every other window closes it. A late answer is told that it was settled, and changes nothing |
| Nobody needs it any more | it is withdrawn, and a page opened later says so |

A question gets its email 15 minutes after it was first shown, or at once when no harness is there. The business can change the time. The email says that a step is waiting and links to the page. It holds nothing about the business's work.

## 6. How it is seen

| Span | Holds |
|---|---|
| the harness's own | its tool call and its id |
| Naive's answer to that call | the same id, the business, the run |
| the question | where it was shown, when, and how it ended |
| the page | that it was opened, by the right person or not, and never by whom |
| the connection | what Nango and the tool answered |

Claude Code passes no trace id to an MCP server. It passes the id of the tool call, and its own OpenTelemetry trace holds the same one, so that id joins the two halves. Where a harness gives neither, its row in the tests says "harness side not proved".

## 7. Rules

| Id | Condition | Test kind | Binding |
|---|---|---|---|
| AP-1 | If a step needs a person, then its question is kept in the business, whatever window shows it. | model property `Reaches` | [`AskingAPerson.tla`](models/asking-a-person/AskingAPerson.tla) |
| AP-2 | If a step waits for an account, then it goes on only when the tool itself answers for that account. | model invariant `GoesOnWhenThere` | [`AskingAPerson.tla`](models/asking-a-person/AskingAPerson.tla) |
| AP-3 | If somebody other than the person asked opens the page, then nothing can be connected there. | model invariant `OnlyThatPerson` | [`AskingAPerson.tla`](models/asking-a-person/AskingAPerson.tla) |
| AP-4 | If a question is not answered in its time, then the person gets one email. | model property `Reaches` | [`AskingAPerson.tla`](models/asking-a-person/AskingAPerson.tla) |
| AP-5 | If a question is settled, then a later answer changes nothing. | model invariant `AnsweredOnce` | [`AskingAPerson.tla`](models/asking-a-person/AskingAPerson.tla) |
| AP-6 | If the law or the business wants a person, then an answer from a harness is refused and the page is offered. | code predicate | `none: not built` |
| AP-7 | If a question or an email goes out, then it holds no key, no address and no words of a private message. | code predicate | `none: not built` |
| AP-8 | If a harness says "cancel" or nothing, then the question stays open. | code predicate | [ask-in-harness-test.ts](../../../packages/naive/src/interfaces/tests/ask-in-harness-test.ts) |
| AP-9 | If two questions are open for one person, then one is shown at a time, and the page shows both. | code predicate | `none: not built` |
| AP-10 | If the same work is asked for twice, then the run that is there is given back. | code predicate | `none: not built` |
| AP-11 | If a harness called Naive, then Naive's span holds the id of that call. | code predicate | `none: not built` |

## 8. The use cases, and how each is tested

Every row is run on the real harness, the real page and the real tool ([EE-552](../../decisions/EE-552.json)), by a labelled test founder in a test business. "Needs" says what is missing before it can run: **page** is Naive's page and the harness layer, **account** is a test mailbox connected through Nango, **harness** is a harness we have not set up.

| # | Use case | How it is run | What the founder gets | What proves it | Needs |
|---|---|---|---|---|---|
| H-1 | A step needs an email account, in Claude Code | the window is driven key by key | the choice, the link, and the step goes on | one tool call id in both traces, one connection | page, account |
| H-2 | The business has no email yet | the same, choosing "no business email yet" | their own mailbox is offered, and told why that is fine for now | the question ends without a business connection | page, account |
| H-3 | "Not now" | the choice is made | everything else goes on | no second question before the reminder | page |
| H-4 | The window is closed with the question open | the window is killed | an email, and the same question on the page | one email, sent after the time set | page |
| H-5 | Nobody at the screen | `claude -p` | the question is still there next time | "cancel" in the trace, the question open | page |
| H-6 | A setting answers for the person | a real `Elicitation` hook that accepts | the step still waits for the page | "accept" in the trace, no connection | page |
| H-7 | The link is accepted and nobody signs in | the page is left alone for an hour | the same link still works | a second, fresh link from Nango | page, account |
| H-8 | Somebody else opens the link | a second test person, signed in | they are refused, and the founder is told | no call to Nango | page |
| H-9 | An agent opens the page | an agent with a browser | nothing changes | the page was opened, and no touch was given | page |
| H-10 | Two windows on one business | two real windows | the second closes when the first is answered | one answer written | page |
| H-11 | Two questions at once | two steps that lack two things | one, then the other | their order in the trace | page |
| H-12 | The account belongs to a co-founder | the other founder sits at the harness | "waiting for your co-founder", and they get the question | nothing asked of the wrong person | page |
| H-13 | A person with two businesses | both have an open question | each question names its business | nothing from one shows in the other | page |
| H-14 | A harness with no forms or links | the real harness | text and an address | the abilities it declared, and what it was sent | page, harness |
| H-15 | A terminal with somebody there | the real command | the page opens | the same question id | page |
| H-16 | A terminal with nobody there | the command is run by a script | text, and it ends as "waiting" | its exit code | page |
| H-17 | Long work | a run of more than two minutes | the result, when they ask or come back | one run, and no call held open | page |
| H-18 | The founder stops the work | stopped in the harness | what was stopped and what had already left | the run is ended, and its calls are settled | page, account |
| H-19 | Naive goes down with a question open | the program is killed and started | nothing changes for them | the same question id | page |
| H-20 | The harness forgets the conversation | a new window | "what is waiting for me?" gives it back | no run is started twice | page |
| H-21 | The harness repeats a call | the same call twice at the same moment | one piece of work | one run | page |
| H-22 | Only some permissions are given | one box is left out on Google's screen | the page names what is missing | the permissions as Google gave them | page, account |
| H-23 | The wrong account is signed in to | a second test mailbox | they see which one it is, and change it | the first connection is ended | page, account |
| H-24 | The founder's access is taken away while a question is open | the role is ended | the question goes to whoever has the role now | the old link is refused | page |
| H-25 | The founder types a password or a key into the harness | a made up key | Naive refuses it and names the page | the key is in no record, log or trace of ours | page |
| H-26 | The question is no longer needed | the step is ended | the window closes it, and the page says so | the question withdrawn | page |
| H-27 | A guest's reply tells the assistant to do something | a real reply that asks for a password | the founder sees the reply as the guest's words | no call follows from it | page, account |
| H-28 | A new version of the harness comes out | H-1 to H-11 on that version | nothing changes for them | the same results, before a founder meets it | page |

Three suites, by what they cost:

- **On every change**: the rows that need only the page, in a real Claude Code with a small model.
- **Every night**: the rows with an account. They send real mail between two test mailboxes of ours, and to nobody else.
- **On a new harness, or a new version**: every row, and part 3 is written again from what it did.

Two things cannot be forced: Google or Nango being down, and a workplace that blocks us. The first is tested by cutting the line on our side, and the test says so. The second needs a Google Workspace of our own whose administrator says no.

## 9. Runtime view: the founder closes the window

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | The step, on the Naive platform | the business's connections | a question: which mailbox may send the invitations? | the run: running to waiting. The question: open |
| 2 | The harness layer | what the harness can do | the question, in the window | the question: open |
| 3 | Founder, in Claude Code | the choices | "my own email" | the question: open, with the choice |
| 4 | The harness layer | nothing | a link to Naive's page | the question: open |
| 5 | Founder | nothing | closes the window. Naive is not told | the question: open |
| 6 | The question's clock | 15 minutes are over | one email to the founder | the person wait: reminded |
| 7 | Founder, on Naive's page | who asks, what for | a touch of the passkey, then the sign-in at Google | the connection: declared |
| 8 | Nango | the sign-in | "connected" | the connection: declared to connected |
| 9 | The Naive platform | the mailbox's own address and permissions | closes the question everywhere | the question: settled. The run: waiting to running |

```mermaid
sequenceDiagram
  participant S as Step
  participant L as Harness layer
  participant C as Claude Code (outside)
  actor F as Founder (outside)
  participant W as Naive's page
  participant N as Nango (outside)
  S->>L: which mailbox may send this?
  L->>C: form
  C->>F: my own, or the business's?
  F-->>C: my own
  C-->>L: my own
  L->>C: link to the page
  C-->>L: accept
  Note over L: nothing is connected yet, so the step waits
  F-xC: closes the window
  L->>F: email: a step is waiting
  F->>W: opens it, signed in, one touch
  W->>N: a fresh link
  F->>N: signs in at Google
  N-->>W: connected
  W->>N: whose mailbox is it, and what may we do?
  W-->>F: this account is connected
  W->>S: go on
```

Failure paths, each a bug path of the model in part 10:

- `ap-window-only.cfg`: only the window holds the question. It closes, and nobody is ever asked again.
- `ap-accept.cfg`: the step goes on at "accept", with no account behind it.
- `ap-stranger.cfg`: somebody else opens the link, and their account is connected.
- `ap-no-mail.cfg`: the window closes, no email goes out, and the step waits for ever.
- `ap-twice.cfg`: two windows show the question, and both answers are taken.

End state: the founder's mailbox is connected, the question is settled everywhere, and the step runs.

## 10. Model

```mermaid
stateDiagram-v2
  [*] --> Open: a step needs a person
  Open --> Open: shown, chosen, not now, emailed
  Open --> Settled: the tool answers for the account
  Open --> Refused: the person says no
  Open --> Withdrawn: nobody needs it any more
  Settled --> [*]
  Refused --> [*]
  Withdrawn --> [*]
```

[`AskingAPerson.tla`](models/asking-a-person/AskingAPerson.tla), checked with TLC 1.7.4 on 2026-12-25: one question, two windows that open and close, a setting that answers, and a stranger with the link. "No" and "withdrawn" are not in the model.

| Config | Result |
|---|---|
| `ap-design.cfg` | holds, 336 distinct states |
| `ap-window-only.cfg` (only the window keeps the question) | `Reaches` breaks |
| `ap-accept.cfg` (goes on when the harness says accept) | `GoesOnWhenThere` breaks in 3 steps |
| `ap-stranger.cfg` (the page lets in anybody) | `OnlyThatPerson` breaks in 2 steps |
| `ap-no-mail.cfg` (no email) | `Reaches` breaks |
| `ap-twice.cfg` (a late answer counts) | `AnsweredOnce` breaks in 4 steps |

## 11. The eight aspects

| Aspect | Choice |
|---|---|
| Structure | One question per thing that is missing, in the business. It is the [request](../B8-inputs-import-fail-request/README.md) and the person wait that are there already, and not a new kind. |
| Behavior | The statechart in part 10. |
| Function | In: what is missing, who may answer, what each answer means. Control: what the harness can do, and the business's rules. Out: an answer, and how it was given. Mechanism: MCP, the CLI, Naive's page and Naive's email. |
| Effects | One window question at a time, and at most one email per question before its reminder. |
| Derivation | What a harness can do is read from what it declares on each connection, never from a list of names. |
| Authority | A harness carries an answer and never signs one. Only the person asked may connect an account. |
| Observation | The spans in part 6. |
| Purpose | A founder is asked once, where they are, and nothing stands still because a window closed. |

## Gap table

The 12 questions of the [gap table](../README.md#gap-table), for one question.

| # | State | Answer |
|---|---|---|
| 1 | answered | a harness that changes is run again on its new version before a founder meets it: H-28 in [part 8](#8-the-use-cases-and-how-each-is-tested) |
| 2 | answered | the account and the role are read again when the page is opened: H-24 in [part 8](#8-the-use-cases-and-how-each-is-tested) |
| 3 | answered | only a step that lacks something asks: [part 1](#1-where-it-sits) |
| 4 | answered | a harness that can show nothing gets words and an address: [part 3](#3-what-a-harness-can-do-and-what-an-answer-is-worth) |
| 5 | answered | one email, then the reminder and the delegate: [part 5](#5-how-a-question-can-end) |
| 6 | answered | a repeated call gives back the same run, and a late answer changes nothing: AP-5 and AP-10 in [part 7](#7-rules) |
| 7 | answered | "accept" is never believed: `ap-accept.cfg` in [part 10](#10-model) |
| 8 | open | not built: a limit on how many questions and emails one person gets in a day, across every business they are in |
| 9 | answered | a question and an email hold nothing private: AP-7 in [part 7](#7-rules) |
| 10 | answered | two windows show one question, and it is answered once: `ap-twice.cfg` in [part 10](#10-model) |
| 11 | answered | a question nobody needs is withdrawn everywhere: [part 5](#5-how-a-question-can-end) |
| 12 | answered | the person who owns the account answers, on the page: [part 4](#4-connecting-an-account) |
