---- MODULE CausalOrder ----
\* Messages between executable models (boxes). There is no clock shared across boxes, so the kernel
\* promises no total order across senders: the receiver's timeline order is its admission order. It
\* promises two things. (1) Each sender's messages are admitted in that sender's sequence. (2) Causal
\* order: a message carries `after`, the (box, sequence) of messages it was caused by that also go to
\* the receiver, and the receiver holds it (refuses with retry) until those are on its timeline.
\* C sends c1 to B and to A. A, having admitted c1, sends a1 to B with after = {c1}. The network
\* delivers in any order. AFTER = FALSE: a1 carries no `after`.
EXTENDS Naturals, Sequences
CONSTANTS AFTER
VARIABLES logA, logB, wire
vars == <<logA, logB, wire>>
Init == logA = <<>> /\ logB = <<>> /\ wire = {[m |-> "c1", to |-> "A", after |-> {}], [m |-> "c1", to |-> "B", after |-> {}]}
OnB(m) == \E i \in 1..Len(logB) : logB[i] = m
OnA(m) == \E i \in 1..Len(logA) : logA[i] = m
DeliverA(w) == w \in wire /\ w.to = "A" /\ logA' = Append(logA, w.m)
  /\ wire' = (wire \ {w}) \cup {[m |-> "a1", to |-> "B", after |-> (IF AFTER THEN {"c1"} ELSE {})]}
  /\ UNCHANGED logB
\* B admits a message only when every message in its `after` is already on B's timeline; otherwise it stays on the wire.
DeliverB(w) == w \in wire /\ w.to = "B" /\ (\A d \in w.after : OnB(d))
  /\ logB' = Append(logB, w.m) /\ wire' = wire \ {w} /\ UNCHANGED logA
Done == wire = {} /\ UNCHANGED vars
Next == Done \/ (\E w \in wire : DeliverA(w) \/ DeliverB(w))
\* Rule: B never admits a1 before c1, the message that caused it.
Causal == \A i \in 1..Len(logB) : logB[i] = "a1" => \E j \in 1..(i - 1) : logB[j] = "c1"
\* Rule: every message is eventually admitted (no message waits forever on a cause that never comes).
AllAdmitted == <>(OnB("c1") /\ OnB("a1"))
Spec == Init /\ [][Next]_vars /\ WF_vars(\E w \in wire : DeliverA(w) \/ DeliverB(w))
====
