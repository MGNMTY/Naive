---- MODULE DecisionAgentLands ----
\* The bug config of Decision.tla: an agent's decide lands instead of being held as a draft for a person.
\* Decision.tla is unchanged; this module adds the one action the decision kind's hold refuses to take.
EXTENDS Decision

AgentDecidesLands == st = "open" /\ st' = "decided" /\ decidedBy' = "agent" /\ UNCHANGED <<late, override>>

BugNext == Next \/ AgentDecidesLands
BugSpec == Init /\ [][BugNext]_vars
====
