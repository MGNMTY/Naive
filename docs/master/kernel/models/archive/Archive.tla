---- MODULE Archive ----
\* A timeline grows past what one host object holds. Old lines are sealed into a segment: the segment's
\* last sequence, its Merkle root, and a checkpoint (the state folded over every line up to and including
\* that sequence) are written together; then the segment's lines move to the archive store. Replay
\* starts from the newest checkpoint and folds only the live tail. An as-of read before the checkpoint
\* fetches the archived segment, checks it against its root, and folds it.
\* State here is a sum, so a lost or doubled line shows as a wrong total.
\* SEALED = FALSE: the checkpoint is taken before the last line of the segment is folded (off by one).
EXTENDS Naturals, Sequences
CONSTANTS SEALED, N
VARIABLES log, live, cut, check, archived
vars == <<log, live, cut, check, archived>>
Sum(s) == LET F[i \in 0..Len(s)] == IF i = 0 THEN 0 ELSE F[i - 1] + s[i] IN F[Len(s)]
Init == log = <<>> /\ live = <<>> /\ cut = 0 /\ check = 0 /\ archived = <<>>
Append1(v) == Len(log) < N /\ log' = Append(log, v) /\ live' = Append(live, v) /\ UNCHANGED <<cut, check, archived>>
\* Seal the first k live lines into a segment and archive them.
Seal(k) == k \in 1..Len(live)
  /\ check' = check + Sum(SubSeq(live, 1, IF SEALED THEN k ELSE k - 1))
  /\ archived' = archived \o SubSeq(live, 1, k)
  /\ live' = SubSeq(live, k + 1, Len(live)) /\ cut' = cut + k /\ UNCHANGED log
Done == Len(log) = N /\ UNCHANGED vars
Next == Done \/ (\E v \in {1, 2} : Append1(v)) \/ (\E k \in 1..N : Seal(k))
\* Rule 1: replay from the checkpoint and the live tail gives what replay of every line gives.
SameState == check + Sum(live) = Sum(log)
\* Rule 2: nothing is lost: the archive and the live tail together are the whole timeline, in order.
NothingLost == archived \o live = log
====
