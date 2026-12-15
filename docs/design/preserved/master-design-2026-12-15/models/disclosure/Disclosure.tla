---- MODULE Disclosure ----
(* Sending a snapshot of a document to an outside party. A person approves the
   exact bytes (hash) for one audience. The disclosure is logged before delivery;
   delivery is idempotent by the disclosure id, so a crash and retry never sends
   twice and never sends unlogged. A field above the audience's clearance is
   withheld when the snapshot is rendered. *)
EXTENDS Naturals
CONSTANTS LogFirst, PersonApproves, HashCheck, Filter
VARIABLES st, approvedHash, sentHash, logged, deliveries, by, leaked, edits
vars == <<st, approvedHash, sentHash, logged, deliveries, by, leaked, edits>>

Hashes == {"h1", "h2"}
\* the rendered bytes change when a record changes after approval
Current == IF edits = 0 THEN "h1" ELSE "h2"

Init == /\ st = "drafted" /\ approvedHash = "none" /\ sentHash = "none"
        /\ logged = FALSE /\ deliveries = 0 /\ by = "none" /\ leaked = FALSE /\ edits = 0

Approve(a) == /\ st = "drafted"
              /\ (IF PersonApproves THEN a = "person" ELSE TRUE)
              /\ st' = "approved" /\ approvedHash' = Current /\ by' = a
              /\ UNCHANGED <<sentHash, logged, deliveries, leaked, edits>>

RecordChanges == /\ edits = 0 /\ edits' = 1
                 /\ UNCHANGED <<st, approvedHash, sentHash, logged, deliveries, by, leaked>>

Log == /\ st = "approved" /\ ~logged /\ LogFirst
       /\ (IF HashCheck THEN Current = approvedHash ELSE TRUE)
       /\ logged' = TRUE /\ sentHash' = Current
       /\ UNCHANGED <<st, approvedHash, deliveries, by, leaked, edits>>

\* deliver: with LogFirst only after the log, and only once per disclosure id
Deliver == /\ st = "approved"
           /\ IF LogFirst THEN logged /\ deliveries = 0 ELSE deliveries < 2
           /\ deliveries' = deliveries + 1
           /\ sentHash' = IF LogFirst THEN sentHash ELSE Current
           /\ leaked' = (leaked \/ ~Filter)
           /\ UNCHANGED <<st, approvedHash, logged, by, edits>>

\* crash: in-memory progress is lost; logged and deliveries are durable
Crash == /\ st = "approved" /\ UNCHANGED vars

LogAfter == /\ ~LogFirst /\ st = "approved" /\ deliveries > 0 /\ ~logged
            /\ logged' = TRUE
            /\ UNCHANGED <<st, approvedHash, sentHash, deliveries, by, leaked, edits>>

Done == /\ st = "approved" /\ logged /\ deliveries > 0 /\ st' = "sent"
        /\ UNCHANGED <<approvedHash, sentHash, logged, deliveries, by, leaked, edits>>

Next == \/ \E a \in {"person", "agent"} : Approve(a)
        \/ RecordChanges \/ Log \/ Deliver \/ LogAfter \/ Done

Spec == Init /\ [][Next]_vars

OnlyPersonApproves == st # "drafted" => by = "person"
SentOnce           == deliveries <= 1
NeverUnlogged      == deliveries > 0 => logged
SentIsApproved     == sentHash # "none" => sentHash = approvedHash
NothingWithheldLeaks == ~leaked
====
