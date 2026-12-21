# B16. Plans, verbs and requirements: requirements, funding and cycles

Up: [B16. Plans, verbs and requirements](README.md)

This page holds section 6 of [B16](README.md) and its sections 6.1 and 6.2, word for word, so that the view README stays under its 32 KB budget.

## 6. Requirements: the verb says what, the parent says where from

A child element knows what it needs, not where the need comes from. Its parent wires it ([B1](../B1-levels-0-to-6/README.md) level contract).

The verb tree is a second layer that carries requirements by kind. Each class row lists the needs its members inherit. For example, a roadmap takes the resource plans as controls: the budget for money and the workforce plan for people. An element knows its own verb ancestors, but never its siblings in a class.

The verb tree discovers requirements. It never delivers them. A check runs at design time:

1. It takes the needs an element's verb classes imply.
2. It confirms the element's parents hand each one down.
3. A need from another function that is missing from that function's level 1 contract becomes a proposed amendment, which a person accepts.

This mirrors Effect itself: an effect names what it requires in its type, and the caller provides it with a Layer.

Agreed 2026-12-16 01:04Z (message cmsg_01TRojivaFzywKqAKrsycdv8LNuyWYh5zddgSwD9VNxKez), with Torian's correction that the roadmap does need the budget.

### 6.1 Funded is a gate, and a real check

The rules for funding a roadmap item:

- **Funded is a state of the item.** A roadmap item cannot move from planned to committed, nor its project from open to building, until it is funded.
- **Funding comes from an allocation act.** The roadmap owner proposes and Finance's holder decides. The allocations on a line never exceed the line.
- **Competing items are ranked, then chosen.** The decision engine ranks them ([B6](../B6-decisions/README.md)), using the priority of the strategic initiative as a control, and a person chooses. There is no first come, first served and no automatic split. An item that loses stays planned, with its reason recorded.
- **The money is checked** (funds availability control, encumbrance accounting). At allocation and at every spend commitment, everything encumbered must stay within what is available. Available means cash Naive fetched from the bank, plus inflows the policy admits, minus committed spend.
- **Funded is derived from balance facts on every read,** never stored.
- **The balance's origin sets the grade.** A balance Naive fetched itself is "original". A balance a person states gives the lower grade "funded (stated)". A balance a harness claims never counts.
- **Estimates use the committed figure plus a contingency** the policy sets.
- **Defunding is proposed, never silent.** A cut lists every funded item it would defund. Each defunded project is held, as a person wait with a deadline, until a person chooses refund, rescope or stop. Stopping uses the retire act. The deadline escalates to the CEO operator, never to a model. Committed spend is honoured. A rescoped project is graded lower.
- **The door serializes allocations on a line.**

Agreed 2026-12-16 01:27Z to 01:33Z (messages cmsg_01TRojivaFzywKqAKrsycdv89caxL7Uu25cBnDZz7Esf7K, cmsg_01TRojivaFzywKqAKrsycdv8943BndFCD8MonamczdTTuT, cmsg_01TRojivaFzywKqAKrsycdv8RiETFF1mY178kHoicDqYdE).

### 6.2 Cycles

There are three kinds of dependency edge:

- **A commitment guard** must be acyclic. A static check refuses a cycle.
- **A proposal loop** may cycle, but it is bounded: each round makes a new version, a policy limits the rounds, and a person ends it by committing. The budget and the roadmap form such a loop: the roadmap is proposed with costs, the budget is sized and committed, then the items are committed within the funds.
- **A computation** must be acyclic, or it is solved explicitly by one code solver with a tolerance and a maximum number of rounds. It fails with a tagged error if it does not converge.

These rules are settled by existing rules:

- Outside constraints are constraint records, used as controls.
- Founder attention is a planned resource, measured by the decision-load detector of [B14](../B14-operators/README.md).
- Elements pin to a version of the verb catalog.

Agreed 2026-12-16 01:35Z (message cmsg_01TRojivaFzywKqAKrsycdv87DJtn6qk3CfgM8TSjp5kRq).
