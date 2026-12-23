---- MODULE DelegatedRight ----
\* An agent signs a move that is a person's. A person may have given it the right to that class of decision before, and
\* may take the right back at any time, also between the signing and the judging. A move may carry a change of content.
\*   MODE "design"   the door reads the right at the head it judges at, and the right never covers approved content
\*   MODE "signed"   the door takes the right as it stood when the agent signed
\*   MODE "claimed"  the door takes the agent's word that it holds the right
\*   MODE "content"  the right covers a change to what a person approved
CONSTANT MODE
VARIABLES right, node, words, sent, did
vars == <<right, node, words, sent, did>>
Idle == [is |-> FALSE, saw |-> FALSE, says |-> FALSE, edits |-> FALSE]
Init == right = FALSE /\ node = "absent" /\ words = "none" /\ sent = Idle /\ did = "none"

Give == ~right /\ right' = TRUE /\ did' = "person" /\ UNCHANGED <<node, words, sent>>
TakeBack == right /\ right' = FALSE /\ did' = "person" /\ UNCHANGED <<node, words, sent>>
PersonAdds == node = "absent" /\ node' = "active" /\ words' = "approved" /\ did' = "person" /\ UNCHANGED <<right, sent>>
AgentSigns == ~sent.is /\ \E says, edits \in BOOLEAN : sent' = [is |-> TRUE, saw |-> right, says |-> says, edits |-> edits]
  /\ did' = "sign" /\ UNCHANGED <<right, node, words>>
Holds == right \/ (MODE = "signed" /\ sent.saw) \/ (MODE = "claimed" /\ sent.says)
Settled == words = "approved"
Lands == Holds /\ (~(sent.edits /\ Settled) \/ MODE = "content")
\* The agent adds the record, or asks for its end.
Judge == sent.is /\ node \in {"absent", "active"} /\ sent' = Idle /\ UNCHANGED right
  /\ IF Lands
     THEN /\ node' = (IF node = "absent" THEN "active" ELSE "ending")
          /\ words' = (IF node = "absent" \/ sent.edits THEN "agents" ELSE words)
          /\ did' = (IF sent.edits /\ Settled THEN "agent rewrites" ELSE "agent moves")
     ELSE did' = "held" /\ UNCHANGED <<node, words>>
Next == Give \/ TakeBack \/ PersonAdds \/ AgentSigns \/ Judge \/ UNCHANGED vars

\* An agent makes a person's move only while a person lets it.
MovesOnlyWithTheRight == did \in {"agent moves", "agent rewrites"} => right
\* The right to move a record is no right to change what a person approved in it.
ApprovedWordsStay == did # "agent rewrites"
====
