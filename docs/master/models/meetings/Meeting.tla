---- MODULE Meeting ----
\* C4 as revised: booking state lives on the meeting only. The occurrence is derived
\* (due, met, missed) from the meetings linked to it. A pre-meeting send is bound to
\* the meeting it was approved for, and delivery checks that same meeting.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS BindSendToMeeting, \* FALSE: delivery checks only "some meeting is booked" (the old rule)
          RaiseOnMiss, AllowAgent, Deadline, MaxMeetings
VARIABLES mt, day, send, approvedFor, sentFor, cause, proposer
vars == <<mt, day, send, approvedFor, sentFor, cause, proposer>>
Ids == 1..MaxMeetings
Init == mt = [i \in Ids |-> "none"] /\ day = 0 /\ send = "none" /\ approvedFor = 0 /\ sentFor = 0
        /\ cause = FALSE /\ proposer = "-"
Held == {i \in Ids : mt[i] = "held"}
Live == {i \in Ids : mt[i] \in {"proposed","booked"}}
\* derived, never stored
Occ == IF Held # {} THEN "met" ELSE IF day = Deadline /\ Live = {} THEN "missed" ELSE "due"
Who == IF AllowAgent THEN {"person","agent"} ELSE {"person"}
Free == {i \in Ids : mt[i] = "none"}

Propose(w) == /\ Occ = "due" /\ Live = {} /\ Free # {}
              /\ \E i \in Free : mt' = [mt EXCEPT ![i] = "proposed"]
              /\ proposer' = w /\ UNCHANGED <<day, send, approvedFor, sentFor, cause>>
Book == \E i \in Ids : mt[i] = "proposed" /\ mt' = [mt EXCEPT ![i] = "booked"] /\ UNCHANGED <<day, send, approvedFor, sentFor, cause, proposer>>
\* reschedule keeps the same meeting: it goes back to proposed
Reschedule == \E i \in Ids : mt[i] = "booked" /\ mt' = [mt EXCEPT ![i] = "proposed"] /\ UNCHANGED <<day, send, approvedFor, sentFor, cause, proposer>>
\* cancel ends this meeting; a send approved for it and not in flight is withdrawn
Cancel == \E i \in Ids : /\ mt[i] \in {"proposed","booked"} /\ mt' = [mt EXCEPT ![i] = "cancelled"]
                         /\ send' = IF send = "approved" /\ approvedFor = i THEN "withdrawn" ELSE send
                         /\ UNCHANGED <<day, approvedFor, sentFor, cause, proposer>>
Approve == \E i \in Ids : mt[i] = "booked" /\ send \in {"none","withdrawn"} /\ send' = "approved" /\ approvedFor' = i
                          /\ UNCHANGED <<mt, day, sentFor, cause, proposer>>
Fire == send = "approved" /\ send' = "sending" /\ UNCHANGED <<mt, day, approvedFor, sentFor, cause, proposer>>
Deliver == /\ send = "sending"
           /\ LET ok == IF BindSendToMeeting THEN mt[approvedFor] = "booked" ELSE \E i \in Ids : mt[i] = "booked"
                  to == CHOOSE i \in Ids : mt[i] = "booked" \/ i = approvedFor
              IN IF ok THEN send' = "sent" /\ sentFor' = (IF BindSendToMeeting THEN approvedFor ELSE to)
                       ELSE send' = "withdrawn" /\ UNCHANGED sentFor
           /\ UNCHANGED <<mt, day, approvedFor, cause, proposer>>
Hold == \E i \in Ids : mt[i] = "booked" /\ send # "sending" /\ mt' = [mt EXCEPT ![i] = "held"] /\ UNCHANGED <<day, send, approvedFor, sentFor, cause, proposer>>
Tick == day < Deadline /\ Occ = "due" /\ day' = day + 1 /\ UNCHANGED <<mt, send, approvedFor, sentFor, cause, proposer>>
\* the window closes: live meetings end, and the miss raises a cause on the relationship
Close == /\ day = Deadline /\ Held = {} /\ Live # {}
         /\ mt' = [i \in Ids |-> IF mt[i] \in {"proposed","booked"} THEN "cancelled" ELSE mt[i]]
         /\ send' = IF send = "approved" THEN "withdrawn" ELSE send
         /\ UNCHANGED <<day, approvedFor, sentFor, cause, proposer>>
Raise == Occ = "missed" /\ ~cause /\ RaiseOnMiss /\ cause' = TRUE /\ UNCHANGED <<mt, day, send, approvedFor, sentFor, proposer>>
Done == /\ ~ENABLED (Book \/ Reschedule \/ Cancel \/ Approve \/ Fire \/ Deliver \/ Hold \/ Tick \/ Close \/ Raise \/ \E w \in Who : Propose(w))
        /\ UNCHANGED vars
Next == Book \/ Reschedule \/ Cancel \/ Approve \/ Fire \/ Deliver \/ Hold \/ Tick \/ Close \/ Raise \/ Done \/ \E w \in Who : Propose(w)
Spec == Init /\ [][Next]_vars

CountsOnce == Cardinality(Held) <= 1
SentToTheMeetingApproved == send = "sent" => sentFor = approvedFor
OnlyPersonProposes == proposer \in {"-","person"}
\* checked at the end states: a miss is never silent
MissIsSeen == (Occ = "missed" /\ ~ENABLED Raise /\ RaiseOnMiss) => cause
NoSilentMiss == (Occ = "missed" /\ ~(ENABLED (Raise \/ Close \/ Deliver))) => cause
====
