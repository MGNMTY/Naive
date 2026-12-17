---- MODULE Bitemporal ----
\* Two time axes on every timeline line: record time (when the door admitted it, set by the door)
\* and valid time (when the fact holds in the world, stated by the actor). A correction is a new
\* line with an earlier valid time. An as-of read (record time r, valid time t) reads only lines
\* admitted at or before r. Rule: an answer about a closed past never changes.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS Vals, MaxNow, InPlaceCorrection, CallerSetsRecordTime
VARIABLES now, ev, seen
vars == <<now, ev, seen>>
T == 0..MaxNow
Init == now = 0 /\ ev = <<>> /\ seen = {}
Tick == now < MaxNow /\ now' = now + 1 /\ UNCHANGED <<ev, seen>>
\* The latest line visible at record time r for valid time t: highest valid time, then latest line.
Vis(r, t) == {i \in 1..Len(ev): ev[i].rt <= r /\ ev[i].vf <= t}
Ans(r, t) == IF Vis(r, t) = {} THEN "none"
             ELSE LET best == CHOOSE i \in Vis(r, t): \A j \in Vis(r, t):
                                 ev[j].vf < ev[i].vf \/ (ev[j].vf = ev[i].vf /\ j <= i)
                  IN ev[best].v
\* An act states value v as holding from valid time vf.
Assert(v, vf, rt) ==
    /\ Len(ev) < 3
    /\ rt = now \/ (CallerSetsRecordTime /\ rt < now)
    /\ IF InPlaceCorrection /\ \E i \in 1..Len(ev): ev[i].vf = vf
         THEN ev' = [i \in 1..Len(ev) |-> IF ev[i].vf = vf THEN [ev[i] EXCEPT !.v = v] ELSE ev[i]]
         ELSE ev' = Append(ev, [v |-> v, vf |-> vf, rt |-> rt])
    /\ UNCHANGED <<now, seen>>
\* Someone reads the box as of a closed record time and keeps the answer (a sent report, a filing).
Read(r, t) == r < now /\ seen' = seen \cup {[r |-> r, t |-> t, a |-> Ans(r, t)]} /\ UNCHANGED <<now, ev>>
Done == now = MaxNow /\ Len(ev) = 3 /\ UNCHANGED vars
Next == Tick \/ Done \/ \E v \in Vals, vf \in T, rt \in T: Assert(v, vf, rt) \/ \E r \in T, t \in T: Read(r, t)
PastAnswersStable == \A s \in seen: Ans(s.r, s.t) = s.a
====
