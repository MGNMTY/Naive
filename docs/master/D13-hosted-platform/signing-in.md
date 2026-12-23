# D13 Hosted platform: how a person signs in

Up: [D13 Hosted platform](README.md)

How the front of the hosted Naive platform lets a person in: who is sent a sign-in code, and what one request at the passkey page may do. Added 2026-12-23 and not verified by the owner. It is built, and it is not deployed.

## Who gets a sign-in code

The accounts are [`packages/hosted`](../../../packages/hosted/README.md), and what a box checks for itself is in [B12, a person's passkeys](../B12-authority-and-threat-model/white-box-details.md#a-persons-passkeys-across-their-boxes).

The mail account sends about 1,000 mails a day, and nothing here raises that. Whoever uses them up shuts everybody else out, so each code is counted against five limits before it is sent, all or none in one statement.

| Counted | At most | Why |
|---|---|---|
| One address | 5 an hour, 20 a day | Nobody guesses codes for it, and nobody fills its mailbox |
| One place: an IPv4 address, or an IPv6 /64 | 10 an hour, 20 a day | One machine cannot ask for the day's mail |
| The wide network around it: a /24, or a /48 | 40 a day | Nor can one rented block |
| All addresses with no account | 100, and 20 more each hour | A flood takes part of an hour's share and never the day's |
| Of those, the ones whose place or address asked before today | half | A network that comes for the first time goes ahead |
| The whole platform | 900 a day | Below the account's own limit |

So 340 codes a day are kept for people who have an account. A refused request is not counted. When the share of new addresses is spent, everybody hears the same words, and only an address with an account is sent a code, so the words do not say who has one.

What it does not stop: somebody with hundreds of networks can take each hour's share of new addresses. New founders then hear when to come back, and people with an account notice nothing. A puzzle or Cloudflare Turnstile on the first request would make that dear, and neither is built. An office where many people sign up behind one address can meet the limit of its place.

[MailDay.tla](models/mail-day/MailDay.tla) checks the shares ([its configs](models/mail-day/README.md)). `design.cfg` holds for a flood from one network, 105 distinct states, and `manynetworks.cfg` for a flood from six, 23,877 distinct states, without the promise to new founders. `founderswait.cfg` asks for that promise too, and breaks. With one rule left out each of these breaks: `onepool.cfg`, `atonce.cfg`, `noahead.cfg` and `countsrefused.cfg`.

What has ended is removed: codes, page requests, sessions, passkeys that never counted, and assistants that nobody let in for 90 days. The sweep runs after a request that may have made a row, at most once in 10 minutes. It has no timer, because a timer would be one more part in the account.

## One request at the passkey page

The command line asks for a page, a person answers it with a passkey, and the command line collects a session. The page's address stands in the process list of the computer that opens the browser, so any program there can read it. Three rules follow.

1. **The address opens nothing.** The page asks for eight letters that only the terminal shows. They are worked out with a key of the platform and are not in the address.
2. **A new passkey waits for the terminal.** The page and the terminal show the same mark, and the terminal asks whether the person made it. No removes it.
3. **The first answer closes the page,** and a session is handed out once.

```mermaid
stateDiagram-v2
  [*] --> asked: the command line asks, and shows an address and a code
  asked --> approved: a passkey that counts signs in, or says that another one goes
  asked --> waits: a new passkey was made and touched
  waits --> approved: yes at the command line
  waits --> denied: no, and the new passkey is gone
  asked --> denied: this was not me
  asked --> ended: ten minutes are over
  waits --> ended: ten minutes are over
  approved --> collected: the command line takes the session, once
  collected --> [*]
  denied --> [*]
  ended --> [*]
```

[PageRequest.tla](models/page-request/PageRequest.tla) checks it against a thief who sees the address alone, or the address and the code ([its configs](models/page-request/README.md)). `design.cfg`, `design-again.cfg` and `design-address.cfg` hold. `nocode.cfg`, `noquestion.cfg` and `twice.cfg` each leave out one of the rules above, and break. What it does not stop: a person who is talked into giving away both, or into touching their passkey for somebody else's request. The page names the computer it lets in, and the terminal says to give the two to nobody. An answer that only the computer itself can take, as [RFC 8252](https://www.rfc-editor.org/rfc/rfc8252#section-7.3) does with an address on the computer, would be stronger. It is not built, and it would end signing in with a phone.

### Runtime view: a founder signs up while a program watches

Trigger: Maya Chen types `naive sign-up`. A program on her computer reads the list of processes. Actors: Maya (person, outside), her command line, the page and the program (outside), the accounts and her space (Naive platform).

| # | Who, where | Reads | Writes | Node and state |
|---|---|---|---|---|
| 1 | Command line | her address | asks for a code | the five counts go up by one, and a mail is sent |
| 2 | Command line | the six digits | its key's public half | page request: asked |
| 3 | The program | the page's address | tries it without the code | page request: asked, as before; it is told to type the code |
| 4 | Maya, the page | the code on her terminal | a new passkey, and a touch of it | page request: asked to waits; the passkey counts nowhere |
| 5 | Maya, the terminal | the passkey's mark, the same as on the page | yes | page request: approved; the passkey counts |
| 6 | Command line | the answer | takes the session | page request: collected |
| 7 | Command line, her space | the passkey's answer | the founding act | `box/<id>`: absent to provisioning to active; `signing-key` for the passkey and the device: active |

Failure paths. Step 1 with a limit reached: no mail, and the words say which limit and when to come back. Step 4 done by somebody who saw the screen as well (`noquestion.cfg` is that without step 5): the mark on the terminal is of a passkey Maya did not make, she says no, and it is gone. Step 6 asked twice (`twice.cfg`): the second time there is nothing to take. End state: one passkey, one session, and a space that knows both keys.

```mermaid
sequenceDiagram
  box Outside
    participant M as Maya
    participant C as Command line
    participant X as Another program
  end
  box Naive platform
    participant A as Accounts
    participant S as Her space
  end
  C->>A: a code for this address
  alt a limit is reached
    A-->>C: which one, and when to come back
  else
    A-->>M: six digits, by mail
    C->>A: the digits, and this device's key
    A-->>C: an address and a code
    Note over A: page request: asked
    X->>A: the address alone
    A-->>X: type the code
    M->>A: the code, a new passkey, a touch
    Note over A: page request: waits
    C->>M: did you make this one?
    alt no
      C->>A: no
      Note over A: page request: denied, the passkey is gone
    else yes
      C->>A: yes
      Note over A: page request: approved
      C->>A: collect
      A-->>C: a session, once
      Note over A: page request: collected
      C->>S: the founding act, with the passkey's answer
      Note over S: box: active
    end
  end
```

| Aspect | How |
|---|---|
| Purpose | A founder gets in within minutes, and nobody gets in as them. |
| Function | Ask for a code, open a page, answer, say yes, collect. Binding: [accounts.ts](../../../packages/hosted/src/accounts/accounts.ts), [limits.ts](../../../packages/hosted/src/accounts/limits.ts). |
| Behavior | The states above. |
| Structure | Rows in the accounts database: the request, the counts, the passkeys. None is a record of a box. |
| Derivation | The code follows from the request and a key. How much is open follows from the hour. |
| Effects | One mail, once for each counted request. The sweep's deletes, which change nothing when they run again. |
| Authority | A passkey signs in. A mailed code only opens a request, and the terminal decides whether a new passkey counts. |
| Observation | None for a person's codes, on purpose: only counts are kept, under a hash, until their hour or day is over. |

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | A page request lives ten minutes and a code five, so what a new version meets is over soon ([the page request](#one-request-at-the-passkey-page)). |
| 2 | answered | Every answer is written only while what it was read from still holds: the page request is open, and the passkey that answers counts ([PageRequest.tla](models/page-request/PageRequest.tla)). |
| 3 | answered | A person's command line starts it, and nothing starts itself ([the runtime view](#runtime-view-a-founder-signs-up-while-a-program-watches)). |
| 4 | answered | Without the code the page opens nothing, and it says which one is missing ([the page request](#one-request-at-the-passkey-page)). |
| 5 | answered | Nobody answers for ten minutes, and the request is ended ([the page request](#one-request-at-the-passkey-page)). |
| 6 | answered | Only the first answer counts, and a session is handed out once: `twice.cfg` ([PageRequest.tla](models/page-request/PageRequest.tla)). |
| 7 | answered | A passkey somebody else made is shown by its mark at the terminal, and no removes it ([the page request](#one-request-at-the-passkey-page)). |
| 8 | answered | At most 900 mails a day, and the shares of them ([who gets a code](#who-gets-a-sign-in-code)). |
| 9 | not applicable | A mail with six digits leaves, and the digits end after five minutes. |
| 10 | answered | One statement counts a code in all its limits or in none, so two requests at once cannot both be the last ([who gets a code](#who-gets-a-sign-in-code)). |
| 11 | answered | A request that is stopped part way keeps a passkey that counts nowhere, and the sweep removes it ([who gets a code](#who-gets-a-sign-in-code)). |
| 12 | answered | Only a passkey that counts signs in, and only the person at the command line lets a new one count ([B12](../B12-authority-and-threat-model/white-box-details.md#a-persons-passkeys-across-their-boxes)). |
