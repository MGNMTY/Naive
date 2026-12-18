---- MODULE Upcast ----
\* EE-391. A line is never rewritten by a migration. Each line keeps the event version it was written at,
\* and the Naive platform reads an old version through upcasters, one pure step from version v to v + 1.
\* A box's pin moves to a new version only when every version in the box has an upcaster chain to it.
EXTENDS Naturals, Sequences
CONSTANTS MaxPin, MaxLen, CheckChain, RewriteOnMove
VARIABLES pin, ups, tl, pub
vars == <<pin, ups, tl, pub>>

Init == pin = 1 /\ ups = {} /\ tl = <<>> /\ pub = <<>>

\* A line is written at the box's current version.
Write == Len(tl) < MaxLen /\ tl' = Append(tl, pin) /\ UNCHANGED <<pin, ups, pub>>
\* A Naive release ships the upcaster from version v to v + 1.
Ship(v) == v < MaxPin /\ v \notin ups /\ ups' = ups \cup {v} /\ UNCHANGED <<pin, tl, pub>>
\* Every version from v up to the pin has an upcaster, so a line written at v reads at the pin.
Chained(v, p) == \A w \in v..(p - 1): w \in ups
\* A person moves the box's pin up one version. With CheckChain the move is refused while a line has no chain.
\* With RewriteOnMove (the bug) the move rewrites every line into the new version.
Move == /\ pin < MaxPin
        /\ (CheckChain => \A i \in 1..Len(tl): Chained(tl[i], pin + 1))
        /\ pin' = pin + 1
        /\ tl' = IF RewriteOnMove THEN [i \in 1..Len(tl) |-> pin + 1] ELSE tl
        /\ UNCHANGED <<ups, pub>>
\* A signed checkpoint of the timeline goes outside the box.
Checkpoint == pub' = tl /\ UNCHANGED <<pin, ups, tl>>
Done == UNCHANGED vars
Next == Write \/ Move \/ Checkpoint \/ Done \/ \E v \in 1..MaxPin: Ship(v)

\* Every line in the box can be read at the box's pin.
EveryLineReads == \A i \in 1..Len(tl): Chained(tl[i], pin)
\* Every checkpoint already published is still a prefix of the timeline.
ChainVerifies == Len(pub) <= Len(tl) /\ SubSeq(tl, 1, Len(pub)) = pub
====
