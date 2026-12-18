# Disclosure model

A TLA+ model of one disclosure: a snapshot of a document sent to an outside party. A person approves the exact bytes for one audience. The disclosure is logged before it is delivered, and it is delivered once.

The code follows it in two commands:

- [`approve` in disclose.ts](../../../../../packages/naive/src/router/orchestration/disclose.ts#L106-L114) takes a person's approval of a drafted disclosure and refuses an agent (OnlyPersonApproves).
- [`sent` in disclose.ts](../../../../../packages/naive/src/router/orchestration/disclose.ts#L121-L137) renders the snapshot again, logs it only when the bytes hash to the approved sha256, then marks it delivered, and refuses a second delivery (SentIsApproved, NeverUnlogged, SentOnce).

## Files

| File | Holds |
|---|---|
| [Disclosure.tla](Disclosure.tla) | The model. Its four constants turn each rule of the code on or off |
| [Design.cfg](Design.cfg) | The code: every rule on. All five invariants hold |
| [AgentApproves.cfg](AgentApproves.cfg) | An agent may approve. Breaks OnlyPersonApproves |
| [DeliverFirst.cfg](DeliverFirst.cfg) | Delivery before the log. Breaks NeverUnlogged |
| [NoHashCheck.cfg](NoHashCheck.cfg) | No hash compare before the log. Breaks SentIsApproved |
| [NoFilter.cfg](NoFilter.cfg) | No audience filter on the snapshot. Breaks NothingWithheldLeaks |

Run TLC 1.8.0 on Disclosure.tla once per config. The C2.11 view walks the scenario and names each bug config in its runtime view.
