---- MODULE LiveView ----
\* The web app shows objects from a snapshot, then follows the timeline over SSE.
\* The connection can drop; on reconnect the client resumes.
\* ResumeFromCursor = TRUE: resume after the last seq applied (Last-Event-ID).
\* ResumeFromCursor = FALSE: resume from the server's head at reconnect time.
\* A person's act carries the node state it was built on; the door refuses a stale one.
EXTENDS Integers, FiniteSets
CONSTANTS MaxSeq, ResumeFromCursor
VARIABLES head, applied, cursor, conn, act
vars == <<head, applied, cursor, conn, act>>

Init == head = 0 /\ applied = {} /\ cursor = 0 /\ conn = "down" /\ act = -1

\* Another actor writes through the door: the timeline grows.
Write == head < MaxSeq /\ head' = head + 1 /\ UNCHANGED <<applied, cursor, conn, act>>

\* First load or reconnect.
Connect == conn = "down"
  /\ conn' = "live"
  /\ (IF cursor = 0 \/ ResumeFromCursor
       THEN UNCHANGED <<applied, cursor>>
       ELSE (cursor' = head /\ applied' = applied))   \* skips (cursor, head]
  /\ UNCHANGED <<head, act>>

\* Snapshot on first load: everything up to head, as one read.
Snapshot == conn = "live" /\ cursor = 0 /\ head > 0
  /\ applied' = 1..head /\ cursor' = head /\ UNCHANGED <<head, conn, act>>

\* Deliver the next event after the cursor.
Deliver == conn = "live" /\ cursor < head /\ cursor > 0
  /\ applied' = applied \cup {cursor + 1} /\ cursor' = cursor + 1
  /\ UNCHANGED <<head, conn, act>>

Drop == conn = "live" /\ conn' = "down" /\ UNCHANGED <<head, applied, cursor, act>>

\* A person presses a button generated from what the client shows; the act names the seq it saw.
Press == conn = "live" /\ act = -1 /\ act' = cursor /\ UNCHANGED <<head, applied, cursor, conn>>
\* The door admits only if nothing moved since the seq the act names; otherwise refuses.
Admit == act # -1 /\ act' = -1 /\ UNCHANGED <<head, applied, cursor, conn>>

Next == Write \/ Connect \/ Snapshot \/ Deliver \/ Drop \/ Press \/ Admit
Spec == Init /\ [][Next]_vars

\* The client never believes it is current while it has silently skipped an event.
NoGap == applied = 1..cursor
====
