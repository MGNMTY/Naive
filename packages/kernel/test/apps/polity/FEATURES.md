# What Polity uses of the kernel

Polity is a contract among people who are equals: each party consents in their own name, owes a duty by a date, and nobody decides for another.
Its kinds are in [`kinds.ts`](./kinds.ts), the path from empty to the end is [`walk.ts`](./walk.ts), and what must not happen is [`wrong-turns-test.ts`](./wrong-turns-test.ts).
Everything here runs in this process with `localModel`, with test keys and a test clock.

- Run the path: `node packages/kernel/test/apps/polity/walk.ts`
- Run the wrong turns: `node packages/kernel/test/apps/polity/wrong-turns-test.ts`

```mermaid
stateDiagram-v2
  state "contract" as C {
    [*] --> offered: propose, by a party
    offered --> offered: consent (not the last), amend (clears the consents)
    offered --> in_force: consent, the last party
    offered --> fell: refuse, or the offer's date comes
    in_force --> kept: close, every duty done
    in_force --> ended: end, by the rule they agreed
  }
  state "duty" as D {
    [*] --> owed: begin, on the contract's terms
    state owed {
      [*] --> running
      running --> late: the date comes
    }
    running --> done: perform
    late --> repaired: perform
    late --> broken: the days for repair are over
  }
```

## A named party

- **What it is.** An event only the people a field names may fire: `by: { who: "party", field: "parties[]" }`.
- **How the application reaches it.** It is written on the event of a kind.
- **How to run it.** `contract/well` takes `consent` from ada, ben and cyd, and from nobody else.
- **What proves it.** "nobody consents for another" and "a duty done late".
- **What goes wrong.** The field is read from the node and not from the payload, so the first event of a node cannot be a party's: `propose` and `begin` are a person's, and a guard checks who. Who consented comes from `by` in `reduce`, never from what was sent.

## An offer that changes

- **What it is.** A contract that has its own `amend`, so no other event changes its content.
- **How the application reaches it.** The kind declares `amend`, lists the fields it writes in `sets`, and clears the consents in `reduce`.
- **How to run it.** cyd amends after ada consented.
- **What proves it.** "wording that changed after a party read it is nobody's consent" and "a contract in force is reworded by nobody".
- **What goes wrong.** Without an `amend` of its own any person may reword an offer, and the consents already given stay on it. The kernel guards only a state that parties agreed to reach. A field no event lists in `sets` is changed only by whoever `keepers` names, so each kind here names them: the parties of a contract, and who owes a duty.

## Consent at the same instant

- **What it is.** Each act names the last line its signer read (`seen`), so nobody signs for what they did not read.
- **How the application reaches it.** `look()` gives `seen`, and `sign` takes it.
- **How to run it.** ada and ben sign on the same read and send at once.
- **What proves it.** "two parties consent at the same instant": one lands and the other gets `SubjectMoved`.
- **What goes wrong.** The second party must look and sign again, though nothing they agreed to changed. An application says so and offers it, and never signs again for them.

## Several moves in one envelope

- **What it is.** Events judged in order that land as one line or not at all.
- **How the application reaches it.** `sign` with more than one event.
- **How to run it.** cyd's consent brings the contract into force and begins the three duties.
- **What proves it.** The walk, and "a duty starts only under the name and on the terms the contract gives it".
- **What goes wrong.** Nothing makes the last party add the `begin` events. If they are left out the contract is in force with no duty running, until any party sends them.

## A date

- **What it is.** A timer on a state, that fires when its date comes with no line and no sender.
- **How the application reaches it.** `timers` on `offered`, `running` and `late`.
- **How to run it.** The walk moves the clock past the 14th and the 19th.
- **What proves it.** The walk reads `late` and then `broken`, and no person's line is between.
- **What goes wrong.** The date is fixed when the state is entered. An act counts from when the door records it, so one signed before the date and sent after it is late.

## Harm that travels

- **What it is.** A cause raised on one node that reaches what depends on it, by the rule of the edge's word.
- **How the application reaches it.** `raises` and `clears` on the duty, `produces` on the contract, and two edge words of its own. The words are typed by adding to `WordTypes` in `src/index.ts`.
- **How to run it.** cyd misses the date and any party reads the contract.
- **What proves it.** The walk reads the contract impaired and then down, from `duty/well/rope`. "a duty done late" reads it sound again.
- **What goes wrong.** A kind with no `keepers` lets any person assert a relation with the same word, and so show harm on what is not theirs. A contract's parties keep it, so a stranger's is refused. The contract's guards read only the duties and members its wording names, so one a party asserts opens no door either.

## Who may read

- **What it is.** An audience a kind gives its nodes, their history and any narrower field.
- **How the application reaches it.** `visibility` on the kind, and `look({ actor, as })`. A contract is read by whoever its `parties` name, and a duty by whoever may read its contract.
- **How to run it.** `mal`, a member and a party to nothing, looks at the model while a contract is in force and a date is missed.
- **What proves it.** "a stranger reads no contract, no duty under it, no run for one and no draft of one, and a party reads them all".
- **What goes wrong.** The host says who the reader is, so a host that takes a name on trust shows a contract to whoever claims to be a party. `look()` with no reader shows only the members.

## A past date

- **What it is.** The whole model as the door had recorded it by `known`, counting what was true by `on`.
- **How the application reaches it.** `look({ actor, as }, { known, on })`, each an instant, either left out.
- **How to run it.** `node packages/kernel/test/apps/as-of-test.ts`. cyd misses the 14th, says on the 16th that it was done on the 13th, and ben leaves on the 17th.
- **What proves it.** "a contract as it stood before a date was missed, while it was, and before a party left", and "what was known by the time of a line is the plain read of the lines up to it" over generated histories.
- **What goes wrong.** An act signed with a time of its own is true from that time, but never from before the last move of the duty, a missed date included. So cyd's duty reads repaired from the 14th and never done on the 13th. A party a new wording leaves out reads none of the contract's past, and one it brings in reads nothing from before it.

## An agent that drafts

- **What it is.** An agent's act that waits as a held line until a person signs it as their own.
- **How the application reaches it.** `agent: "hold"` on the event, `waiting` from `look()`, and `accepts` or `declines` on `sign`.
- **How to run it.** scout drafts a consent and ada accepts it.
- **What proves it.** "an agent drafts for a party, and only a party answers it".
- **What goes wrong.** The draft does not say which party it is for, so any of the three may accept it as their own or decline it.

## Work after a date

- **What it is.** A program the kernel starts once for a move, here the notice that a date was missed.
- **How the application reaches it.** `effects` on the duty, whose program names the service it needs, `Post`. `perform` gives the program its body, and `needing(Post.key)` on what `look` returns lists the duties nobody is told about while the post is down.
- **How to run it.** The walk moves past the date, waits until the run reads `done`, and reads one letter.
- **What proves it.** The walk: one letter, about `duty/well/rope`, and `needing` lists that duty until its date has passed and nothing after.
- **What goes wrong.** The program runs beside whoever moved the clock, so a reader waits for its run and never for a fixed time. The letter is a list in memory, so no real message is sent. Any person may cancel or approve a run, whoever the parties are.
