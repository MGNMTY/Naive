---- MODULE ContentChange ----
\* A node's content beside its state. An agent and a person write; a person approves; anyone moves an approved node on.
\* Each write names the state it leaves the node in and the content it leaves. The rule: past approval, the content
\* is the one a person last approved or revised.
\* MODE "design": a content change is judged from the state before the write, and in a settled state only a person's lands.
\* MODE "keep": a write that keeps the state passes whatever it changes, as recordAdmission does today.
\* MODE "carry": a write that keeps the state is judged, and one that also moves it is judged for the move alone.
EXTENDS Naturals
CONSTANTS MODE, Max
VARIABLES state, content, agreed
vars == <<state, content, agreed>>
Settled == {"approved", "running"}
Init == state = "draft" /\ content = 1 /\ agreed = 0
MayChange(who, moves) ==
  \/ state \notin Settled \/ who = "person"
  \/ MODE = "keep" /\ ~moves
  \/ MODE = "carry" /\ moves
Change(who, moves) == content < Max /\ MayChange(who, moves) /\ content' = content + 1
                      /\ agreed' = IF who = "person" /\ state \in Settled THEN content + 1 ELSE agreed
Edit(who) == state # "done" /\ Change(who, FALSE) /\ UNCHANGED state
Approve == state = "draft" /\ state' = "approved" /\ agreed' = content /\ UNCHANGED content
Return == state = "approved" /\ state' = "draft" /\ agreed' = 0 /\ UNCHANGED content
Start(who) == state = "approved" /\ state' = "running" /\ (Change(who, TRUE) \/ UNCHANGED <<content, agreed>>)
Finish == state = "running" /\ state' = "done" /\ UNCHANGED <<content, agreed>>
Next == (\E w \in {"agent", "person"} : Edit(w) \/ Start(w)) \/ Approve \/ Return \/ Finish \/ (state = "done" /\ UNCHANGED vars)
\* What stands approved is what a person agreed to.
ApprovedIsAgreed == state # "draft" => content = agreed
====
