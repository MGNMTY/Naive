---- MODULE HeldDraft ----
\* One node, open or closed. An agent drafts "close" while the node is open: the door writes a held line that moves
\* no state. Meanwhile a person may close or reopen the node directly. Later a person accepts the draft.
\* REJUDGE: the accept is a new act, judged against the node as it then is. Else the drafted move is applied as held.
\* ONCE: an accept names its held line, and the door refuses it once a line answered the draft. Else it can be accepted twice.
EXTENDS Naturals, Sequences
CONSTANTS REJUDGE, ONCE
VARIABLES node, draft, log
vars == <<node, draft, log>>
Init == node = "open" /\ draft = "none" /\ log = <<>>
Legal(from, ev) == (ev = "close" /\ from = "open") \/ (ev = "reopen" /\ from = "closed")
Next1(from, ev) == IF ev = "close" THEN "closed" ELSE "open"
Draft == draft = "none" /\ node = "open" /\ draft' = "held"
  /\ log' = Append(log, [ev |-> "held", from |-> node]) /\ UNCHANGED node
Person(ev) == Legal(node, ev) /\ Len(log) < 4 /\ node' = Next1(node, ev)
  /\ log' = Append(log, [ev |-> ev, from |-> node]) /\ UNCHANGED draft
Accept == (draft = "held" \/ (~ONCE /\ draft = "decided")) /\ Len(log) < 5 /\ draft' = "decided"
  /\ IF REJUDGE /\ ~Legal(node, "close")
     THEN (log' = log \o <<[ev |-> "accepted", from |-> node], [ev |-> "refused", from |-> node]>> /\ UNCHANGED node)
     ELSE (node' = "closed" /\ log' = log \o <<[ev |-> "accepted", from |-> node], [ev |-> "close", from |-> node]>>)
\* The agent withdraws its draft: it answers the draft like a reject. There is no expiry action: a draft waits.
Withdraw == draft = "held" /\ draft' = "decided" /\ log' = Append(log, [ev |-> "withdrawn", from |-> node]) /\ UNCHANGED node
Reject == draft = "held" /\ draft' = "decided" /\ log' = Append(log, [ev |-> "refused", from |-> node]) /\ UNCHANGED node
Stop == UNCHANGED vars
Next == Draft \/ Accept \/ Reject \/ Withdraw \/ (\E ev \in {"close", "reopen"} : Person(ev)) \/ Stop
Spec == Init /\ [][Next]_vars
\* Every move on the timeline was legal where it landed; held and refused lines move nothing.
LegalWhereItLands == \A i \in 1..Len(log) : log[i].ev \in {"close", "reopen"} => Legal(log[i].from, log[i].ev)
\* A draft moves no state while it is held.
\* A draft is answered at most once.
AnsweredOnce == Len(SelectSeq(log, LAMBDA x : x.ev \in {"accepted", "withdrawn"})) <= 1
HeldMovesNothing == \A i \in 1..Len(log) : log[i].ev = "held" => (i = Len(log) \/ log[i + 1].from = log[i].from)
====
