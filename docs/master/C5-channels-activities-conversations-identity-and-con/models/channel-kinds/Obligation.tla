---- MODULE Obligation ----
\* Our promise to a party. open -> kept | broken | released.
\* Bug flags: KeepOnIntent (keep fires when the delivery is only intended),
\* AgentRenegotiates (an agent may move the due date),
\* TimerAfterKeep (the due timer ignores the absorbing state).
EXTENDS Naturals
CONSTANTS KeepOnIntent, AgentRenegotiates, TimerAfterKeep, MaxClock
VARIABLES st, delivery, clock, due, movedBy
vars == <<st, delivery, clock, due, movedBy>>
Init == st = "open" /\ delivery = "none" /\ clock = 0 /\ due = 1 /\ movedBy = "nobody"
Tick == clock < MaxClock /\ clock' = clock + 1 /\ UNCHANGED <<st, delivery, due, movedBy>>
Intend == delivery = "none" /\ delivery' = "intended" /\ UNCHANGED <<st, clock, due, movedBy>>
Deliver == delivery = "intended" /\ delivery' \in {"delivered", "failed"} /\ UNCHANGED <<st, clock, due, movedBy>>
Retry == delivery = "failed" /\ delivery' = "intended" /\ UNCHANGED <<st, clock, due, movedBy>>
Keep == st = "open" /\ (delivery = "delivered" \/ (KeepOnIntent /\ delivery = "intended"))
        /\ st' = "kept" /\ UNCHANGED <<delivery, clock, due, movedBy>>
Due == (st = "open" \/ (TimerAfterKeep /\ st = "kept")) /\ clock > due
       /\ st' = "broken" /\ UNCHANGED <<delivery, clock, due, movedBy>>
Release == st = "open" /\ st' = "released" /\ UNCHANGED <<delivery, clock, due, movedBy>>  \* person, with the party's agreement cited
Renegotiate(who) == st = "open" /\ due < MaxClock /\ (who = "person" \/ AgentRenegotiates)
       /\ due' = due + 1 /\ movedBy' = who /\ UNCHANGED <<st, delivery, clock>>
\* End state: no step is left (the clock bound or an absorbing state)
Done == ~(ENABLED (Tick \/ Intend \/ Deliver \/ Retry \/ Keep \/ Due \/ Release)) /\ UNCHANGED vars
Next == Tick \/ Intend \/ Deliver \/ Retry \/ Keep \/ Due \/ Release \/ Done
        \/ Renegotiate("person") \/ Renegotiate("agent")
Spec == Init /\ [][Next]_vars
KeptNeedsDelivered == st = "kept" => delivery = "delivered"
OnlyPersonMovesDue == movedBy \in {"nobody", "person"}
TypeOK == st \in {"open", "kept", "broken", "released"}
\* absorbing: checked as an action property
Absorbing == [][(st \in {"kept", "broken", "released"}) => st' = st]_vars
====
