---- MODULE MeetingSend ----
\* One meeting's pre-meeting send (message + documents) on a durable timer.
EXTENDS Naturals
CONSTANTS CheckStale, LogFirst, CheckMeeting, AllowAgent, MaxVer

VARIABLES meeting, send, doc, approved, sentVer, deliveries, logged, approver, badSend
vars == <<meeting, send, doc, approved, sentVer, deliveries, logged, approver, badSend>>

Init == meeting = "booked" /\ send = "drafted" /\ doc = 1 /\ approved = 0 /\ sentVer = 0
        /\ deliveries = 0 /\ logged = FALSE /\ approver = "-" /\ badSend = FALSE

Who == IF AllowAgent THEN {"person","agent"} ELSE {"person"}

\* Someone edits a document or the message (agent drafting, or a person).
Edit == /\ doc < MaxVer /\ send \in {"drafted","approved","stale"} /\ doc' = doc + 1
        /\ send' = IF send = "approved" THEN "stale" ELSE send
        /\ UNCHANGED <<meeting, approved, sentVer, deliveries, logged, approver, badSend>>
Approve(w) == /\ send \in {"drafted","stale"} /\ send' = "approved" /\ approved' = doc /\ approver' = w
              /\ UNCHANGED <<meeting, doc, sentVer, deliveries, logged, badSend>>
\* The meeting moves outside our control: the other side cancels or reschedules.
Cancel == /\ meeting = "booked" /\ meeting' = "cancelled"
          /\ send' = IF send \in {"drafted","approved","stale"} THEN "withdrawn" ELSE send
          /\ UNCHANGED <<doc, approved, sentVer, deliveries, logged, approver, badSend>>
\* The durable timer fires.
Fire == /\ send \in IF CheckStale THEN {"approved"} ELSE {"approved","stale"}
        /\ (CheckMeeting => meeting = "booked")
        /\ IF LogFirst
           THEN /\ logged' = TRUE /\ send' = "sending"
                /\ UNCHANGED <<deliveries, sentVer, badSend>>
           ELSE /\ deliveries' = deliveries + 1 /\ sentVer' = doc /\ send' = "sending"
                /\ badSend' = (badSend \/ doc # approved \/ meeting # "booked")
                /\ UNCHANGED logged
        /\ UNCHANGED <<meeting, doc, approved, approver>>
\* Delivery through the channel connection, then the log line.
Deliver == /\ send = "sending" /\ LogFirst /\ logged /\ deliveries = 0 /\ (CheckMeeting => meeting = "booked")
           /\ deliveries' = 1 /\ sentVer' = doc /\ send' = "sent"
           /\ badSend' = (badSend \/ doc # approved \/ meeting # "booked")
           /\ UNCHANGED <<meeting, doc, approved, logged, approver>>
LogAfter == /\ send = "sending" /\ ~LogFirst /\ logged' = TRUE /\ send' = "sent"
            /\ UNCHANGED <<meeting, doc, approved, sentVer, deliveries, approver, badSend>>
\* A crash while sending: on restart the timer fires again unless the log says it went.
\* The meeting was cancelled after the intent was logged: the send is withdrawn, never delivered.
Abort == /\ CheckMeeting /\ send = "sending" /\ meeting # "booked" /\ deliveries = 0 /\ send' = "withdrawn"
         /\ UNCHANGED <<meeting, doc, approved, sentVer, deliveries, logged, approver, badSend>>
Crash == /\ send = "sending" /\ ~logged /\ send' = "approved"
         /\ UNCHANGED <<meeting, doc, approved, sentVer, deliveries, logged, approver, badSend>>
Stop == /\ send \in {"sent","withdrawn"} /\ UNCHANGED vars

Next == Abort \/ Edit \/ Cancel \/ Fire \/ Deliver \/ LogAfter \/ Crash \/ Stop \/ \E w \in Who : Approve(w)
Spec == Init /\ [][Next]_vars

SentOnce == deliveries <= 1
SentWhatWasApproved == ~badSend
OnlyPersonApproves == approver \in {"-","person"}
====
