---- MODULE DocumentNoLadder ----
\* Document.tla with the ladder guard taken off: the agent builds the live page whatever state the reading copy
\* is in. The bug config for LadderHolds. Document.tla itself is unchanged.
EXTENDS Document
AgentBuildsLiveAnyway == live \in {"missing", "stale"} /\ live' = "drafted" /\ UNCHANGED <<reading, pub>>
NextNoLadder == AgentDrafts \/ PersonApproves \/ BoundRecordChanges \/ AgentBuildsLiveAnyway \/ PersonApprovesLive
  \/ PublicDecisionOpens \/ PersonDecidesPublic \/ Publish
SpecNoLadder == Init /\ [][NextNoLadder]_vars
====
