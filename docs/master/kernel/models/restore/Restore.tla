---- MODULE Restore ----
\* One executable model on a host that may be restored to an earlier point. A line is admitted on the host, shipped to
\* storage outside the host, and only then does anything about it leave: its receipt, its message, a read that shows it.
\* The receiver admits a message once by its id, which is the line's sequence.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS SHIPFIRST,   \* nothing about a line leaves before the line is shipped
          FROMSHIPPED  \* a restore replays the shipped lines, not only the host's last backup
VARIABLES tl, shipped, backup, left, got, dropped, acts, restores
vars == <<tl, shipped, backup, left, got, dropped, acts, restores>>
MaxActs == 3
MaxRestores == 2
Init == tl = <<>> /\ shipped = <<>> /\ backup = <<>> /\ left = {} /\ got = {} /\ dropped = {} /\ acts = 0 /\ restores = 0
Admit == /\ acts < MaxActs /\ acts' = acts + 1 /\ tl' = tl \o <<acts>>
         /\ UNCHANGED <<shipped, backup, left, got, dropped, restores>>
\* lines ship in order, one at a time
Ship == /\ Len(shipped) < Len(tl) /\ shipped' = shipped \o <<tl[Len(shipped) + 1]>>
        /\ UNCHANGED <<tl, backup, left, got, dropped, acts, restores>>
Backup == /\ backup # tl /\ backup' = tl /\ UNCHANGED <<tl, shipped, left, got, dropped, acts, restores>>
\* line i's receipt returns and its message is sent; the receiver drops an id it already admitted for another act
Leave == \E i \in 1..Len(tl) :
         /\ (SHIPFIRST => i <= Len(shipped))
         /\ tl[i] \notin left /\ left' = left \cup {tl[i]}
         /\ IF \E g \in got : g[1] = i THEN dropped' = dropped \cup {tl[i]} /\ UNCHANGED got
            ELSE got' = got \cup {<<i, tl[i]>>} /\ UNCHANGED dropped
         /\ UNCHANGED <<tl, shipped, backup, acts, restores>>
Prefix(s, n) == SubSeq(s, 1, IF Len(s) < n THEN Len(s) ELSE n)
Restore == /\ restores < MaxRestores /\ restores' = restores + 1
           /\ tl' = (IF FROMSHIPPED THEN shipped ELSE backup)
           /\ shipped' = (IF FROMSHIPPED THEN shipped ELSE Prefix(shipped, Len(backup)))
           /\ UNCHANGED <<backup, left, got, dropped, acts>>
Next == Admit \/ Ship \/ Backup \/ Leave \/ Restore
Spec == Init /\ [][Next]_vars
\* a new message is never dropped as a copy of an old one
NoMessageDropped == dropped = {}
\* whatever a caller was told is still on the timeline
ToldIsKept == \A a \in left : \E i \in 1..Len(tl) : tl[i] = a
====
