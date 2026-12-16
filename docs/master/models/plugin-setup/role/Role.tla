---- MODULE Role ----
\* A role node. A lead or person adopts a proposed role for one business as temporary.
\* Only a person makes it durable (promote decision) or retires it. Retired never changes.
CONSTANT AgentPromotes
\* AgentPromotes: the bug config lets a lead agent make a role durable with no person.
VARIABLES st, promotedBy
vars == <<st, promotedBy>>
Init == st \in {"proposed", "durable"} /\ promotedBy = IF st = "durable" THEN "library" ELSE "nobody"
LeadAdopts == st = "proposed" /\ st' = "temporary" /\ UNCHANGED promotedBy
PersonPromotes == st = "temporary" /\ st' = "durable" /\ promotedBy' = "person"
AgentPromotesRole == AgentPromotes /\ st = "temporary" /\ st' = "durable" /\ promotedBy' = "agent"
PersonRetires == st \in {"temporary", "durable"} /\ st' = "retired" /\ UNCHANGED promotedBy
PersonDropsProposal == st = "proposed" /\ st' = "retired" /\ UNCHANGED promotedBy
Done == st = "retired" /\ UNCHANGED vars
Next == LeadAdopts \/ PersonPromotes \/ AgentPromotesRole \/ PersonRetires \/ PersonDropsProposal \/ Done
Spec == Init /\ [][Next]_vars
DurableNeedsPerson == st = "durable" => promotedBy \in {"person", "library"}
RetiredStays == [][st = "retired" => st' = "retired"]_vars
====
