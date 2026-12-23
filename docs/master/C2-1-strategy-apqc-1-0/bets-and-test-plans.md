# Bets and test plans

A page of [the Strategy view](README.md). A business is a set of claims that may be wrong. A bet is one of those claims, and a pre-registration is the plan for testing it. This page says how the two hold each other to what was said before the evidence came in ([EE-220](../../decisions/EE-220.json), [EE-221](../../decisions/EE-221.json)).

A founder who reads the answer first can always find a question it answers. So the order is fixed: the claim, then what will count as proof, then the evidence, then the verdict.

## The two lifecycles

```mermaid
stateDiagram-v2
  state "Bet" as B {
    [*] --> proposed: propose
    proposed --> registered: register [complete]
    registered --> supported: support [resolved]
    registered --> weakened: weaken [resolved]
    registered --> refuted: refute [resolved]
    supported --> registered: reopen
    weakened --> registered: reopen
    refuted --> registered: reopen
    registered --> superseded: supersede [replaced]
    registered --> withdrawn: withdraw
    withdrawn --> proposed: bring-back [untested]
  }
  state "Pre-registration" as P {
    [*] --> draft: draft [nothing-read]
    draft --> planned: register [complete, claims-fixed]
    planned --> judged: judge [observed]
    planned --> replaced: supersede [replaced]
    judged --> replaced: supersede [replaced]
    planned --> off: withdraw
    draft --> off: withdraw
  }
  state "registered" as planned
  state "superseded" as replaced
  state "withdrawn" as off
```

A verdict also moves straight to another one, and a bet under any verdict can be superseded. Every move is a person's. An agent's draft of either waits for a person, and an agent never registers a bet, puts odds on one or says how one came out.

| Rule | Where it is held |
|---|---|
| A bet is registered whole: its claim, what would show it wrong, the odds a person put on it, and its owner | `complete` in [bet.ts](../../../packages/naive/src/engine/kinds/bet.ts) |
| A plan is registered whole: every measure has its line and its date, and it says what does not count | `complete` in [pre-registration.ts](../../../packages/naive/src/engine/kinds/pre-registration.ts) |
| A plan is registered only against bets a person registered | `claims-fixed` |
| Nothing is written as a result before the plan is registered | `nothing-read`, and the results are frozen in a draft |
| The claim and the standard never change after that, for a person either. Results, deviations, odds and evidence are only added to | the field rules of both kinds, which [the door](../kernel/door-and-entry-classes/README.md) asks of every write |
| A withdrawn bet is not reworded while a plan registered against it counts | `untested` |
| A verdict stands on at least one result read after the plan was registered, and each measure's last result is true to its own line. Code does that arithmetic | `observed` |
| What replaces a bet or a plan is one a person registered, that names what it replaces | `replaced` in [replaced.ts](../../../packages/naive/src/engine/kinds/replaced.ts) |

A plan is `on` each bet it tests, so a bet that is withdrawn, refuted or replaced shows on its plan. A bet cites its premises, so a refuted premise shows on every bet that rests on it.

## Runtime view: a founder tests a price

Trigger: the founder wants to know whether parents will pay $150 a month. Where: the business's executable model. Nodes: `bet/parents-pay-150` and `pre-registration/paid-demand`.

```mermaid
sequenceDiagram
  participant A as Strategy agent
  participant F as Founder
  participant D as Door
  participant B as bet node
  participant P as pre-registration node
  A->>D: propose the bet
  D-->>F: held, for the founder to accept
  F->>D: accept, put odds on it, register
  D->>B: proposed, then registered
  A->>D: draft the plan
  F->>D: accept, set each line, register
  D->>B: is the claim registered?
  D->>P: draft, then registered
  A->>D: results as they come in
  D-->>F: held, for the founder to accept
  F->>D: judge
  D->>P: does each result meet its line?
  D->>P: judged
  F->>D: support
  D->>B: supported
```

1. The strategy agent proposes the bet. The door holds it. Node `bet`: absent.
2. The founder accepts it, says how likely they think it is, and registers it. Node `bet`: proposed, then registered. The claim is fixed.
3. The agent drafts the plan from the bet. The founder accepts it, sets the line each measure must pass, and registers it. The door reads the bet's node and refuses if it is only proposed. Node `pre-registration`: draft, then registered. The standard is fixed.
4. Interviews happen outside. Each result is added to the plan with the time it was observed. Node `pre-registration`: registered.
5. The founder judges the test. Code compares each result with its line and refuses a pass that is a fail. Node `pre-registration`: judged.
6. The founder says what the evidence did to the bet. Node `bet`: supported, weakened or refuted.
7. End: both read back as they were written, and every program that waits for a registered plan can start.

### Failure scenario: a claim reworded behind its plan (TLC bug paths of models/test-plan)

A founder writes a bet and a plan, and registers only the plan. The answers come in weak, so they reword the bet, and the plan now supports something nobody tested (`proposed.cfg`, 5 states). The design registers a plan only against a registered bet. The longer way round is to withdraw the bet, bring it back and reword it (`brought-back.cfg`, 8 states). The design refuses to bring it back while the plan counts. Withdrawing the plan frees the bet, and the plan stays readable as withdrawn.

Two more paths end in a refusal. A result written into a draft could have its line moved to meet it (`early.cfg`, 3 states), so a draft takes no result. A plan replaced by one it replaced itself leaves neither in force (`loop.cfg`, 9 states), so only a plan that still stands may take another's place.

## Model

[models/test-plan](models/test-plan/README.md) checks one bet and two plans that may test it.

## Gap table for the bet and the pre-registration

Kinds: `bet`, `pre-registration`.

| # | State | Answer |
|---|---|---|
| 1 | answered | The definition changes while an instance is live: each line names the table it was judged under, so a registered plan is read by the rules it was registered under ([the EarlierTable model](../kernel/models/earlier-table/README.md)) |
| 2 | answered | Something it read changes: a bet's claim does not change once registered, and a bet that ends shows on the plan and on every bet that rests on it ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts)) |
| 3 | answered | What starts it, and can it start itself: a person's first write. Neither kind has a timer or a reaction, so a judged-by date that passes moves nothing by itself ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts)) |
| 4 | answered | An input is missing: registering names every gap at once, such as a measure with no line, and Naive never fills one in ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts)) |
| 5 | answered | A person or outside party answers late or never: a draft waits and never expires, a program that needs a registered plan stays locked and says so, and a test nobody answers is withdrawn, or judged on the zero it saw ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts), [the ContentChange model](../kernel/models/content-change/README.md)) |
| 6 | answered | The same event arrives twice: the same signed act is answered as it was, and lands once ([door-test.ts](../../../packages/kernel/src/door/door-test.ts)) |
| 7 | answered | An answer is wrong, and how that is caught: code compares each result with its line, a wrong entry stays and a later one corrects it, and a verdict on a bet can be taken back ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts)) |
| 8 | answered | What bounds its cost and time: every measure has a date it is judged by, fixed when the plan is registered, and the door limits the size and the rate of writes ([limits-test.ts](../../../packages/kernel/src/door/limits-test.ts)) |
| 9 | answered | What leaves the box and cannot be undone: neither kind calls anything outside. The interviews are the founder's own ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts)) |
| 10 | answered | Two of it run at once on the same thing: two plans may test one bet, and either one keeps its claim fixed. Two acts on one node are ordered, and the later one is read again ([TestPlan.tla](models/test-plan/TestPlan.tla), [the SeenBySigner model](../kernel/models/seen-by-signer/README.md)) |
| 11 | answered | It is ended, cancelled or retired part way: a plan is withdrawn or replaced and stays readable, two never replace each other, and a withdrawn plan holds nobody to anything ([TestPlan.tla](models/test-plan/TestPlan.tla)) |
| 12 | answered | Who may act on it, and who decides: every move is a person's. An agent's draft waits, and its odds or its verdict on a bet are refused ([bets-and-plans-door-test.ts](../../../packages/naive/src/engine/kinds/bets-and-plans-door-test.ts)) |
