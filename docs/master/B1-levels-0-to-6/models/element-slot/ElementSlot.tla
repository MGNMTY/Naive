---- MODULE ElementSlot ----
\* One element with two slots (EE-302 cell states): absent, proposed, declared, verified.
\* The element's state is derived: the weakest of its slots. Only the judge proposes (B1), and level 1 slots are verified only by a person (B1, D2).
EXTENDS Naturals
CONSTANTS Slots, Level, ProposeGuardJudge, AgentDeclareHeld, ProveNeedsDeclared, ProveGuardLevel

VARIABLES st, by, method

vars == <<st, by, method>>

States == {"absent", "proposed", "declared", "verified"}
Rank == [absent |-> 0, proposed |-> 1, declared |-> 2, verified |-> 3]

Init == st = [s \in Slots |-> "absent"] /\ by = [s \in Slots |-> "none"] /\ method = [s \in Slots |-> "none"]

\* only the judge proposes over a hole or a proposal; a proposal never overwrites a declared value
Propose(s) == st[s] \in {"absent", "proposed"}
  /\ st' = [st EXCEPT ![s] = "proposed"] /\ by' = [by EXCEPT ![s] = "judge"] /\ method' = [method EXCEPT ![s] = "none"]

\* a non-judge actor's proposal is refused; with the guard switched off it lands (the bug config)
NonJudgeProposes(s) == ~ProposeGuardJudge /\ st[s] \in {"absent", "proposed"}
  /\ st' = [st EXCEPT ![s] = "proposed"] /\ by' = [by EXCEPT ![s] = "agent"] /\ method' = [method EXCEPT ![s] = "none"]

PersonDeclares(s) ==
  /\ st' = [st EXCEPT ![s] = "declared"] /\ by' = [by EXCEPT ![s] = "person"] /\ method' = [method EXCEPT ![s] = "none"]

\* an agent's declare is held for a person; with the hold switched off it lands (the bug config)
AgentDeclares(s) == ~AgentDeclareHeld
  /\ st' = [st EXCEPT ![s] = "declared"] /\ by' = [by EXCEPT ![s] = "model"] /\ method' = [method EXCEPT ![s] = "none"]

\* the evaluator's structural proof holds
Prove(s) == (IF ProveNeedsDeclared THEN st[s] = "declared" ELSE st[s] \in {"proposed", "declared"})
  /\ (ProveGuardLevel => Level # 1)
  /\ st' = [st EXCEPT ![s] = "verified"] /\ method' = [method EXCEPT ![s] = "proof"] /\ UNCHANGED by

\* a person confirms a declared value
Confirm(s) == st[s] = "declared"
  /\ st' = [st EXCEPT ![s] = "verified"] /\ method' = [method EXCEPT ![s] = "person"] /\ UNCHANGED by

\* the proof stops holding
ProofFails(s) == st[s] = "verified" /\ method[s] = "proof"
  /\ st' = [st EXCEPT ![s] = "declared"] /\ method' = [method EXCEPT ![s] = "none"] /\ UNCHANGED by

\* a person opens a slot again
PersonClears(s) == st[s] # "absent"
  /\ st' = [st EXCEPT ![s] = "absent"] /\ by' = [by EXCEPT ![s] = "none"] /\ method' = [method EXCEPT ![s] = "none"]

Next == \E s \in Slots : Propose(s) \/ NonJudgeProposes(s) \/ PersonDeclares(s) \/ AgentDeclares(s) \/ Prove(s) \/ Confirm(s) \/ ProofFails(s) \/ PersonClears(s)

Spec == Init /\ [][Next]_vars

\* the element: the weakest slot
Element == CHOOSE x \in States : (\E s \in Slots : st[s] = x) /\ \A s \in Slots : Rank[st[s]] >= Rank[x]

\* Rules
ProposedByJudge == \A s \in Slots : st[s] = "proposed" => by[s] = "judge"
DeclaredByPerson == \A s \in Slots : st[s] \in {"declared", "verified"} => by[s] = "person"
ContractByPerson == Level = 1 => \A s \in Slots : st[s] = "verified" => method[s] = "person"
ElementVerifiedOnlyWhenAll == Element = "verified" <=> \A s \in Slots : st[s] = "verified"
ElementHoleWhenAnyAbsent == (\E s \in Slots : st[s] = "absent") <=> Element = "absent"
====
