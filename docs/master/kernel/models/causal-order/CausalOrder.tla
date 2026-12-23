---- MODULE CausalOrder ----
\* Messages between executable models. There is no clock shared across them, so the kernel
\* promises no total order across senders: the receiver's timeline order is its admission order. It
\* promises two things. (1) Each sender's messages are decided in that sender's order to this receiver
\* (each names `prev`). (2) Causal order: a message carries `after`, the (model, sequence) of messages it
\* was caused by that also go to the receiver, and the receiver holds it until those are decided there.
\* A message is decided when the receiver's timeline has a line for it: admitted, or refused (a line that
\* moves no state). C sends c1 to B and to A. A, having admitted c1, sends a1 to B with after = {c1}.
\* The network delivers in any order. AFTER = FALSE: a1 carries no `after`. REFUSAL: B's guard may refuse c1.
\* REFUSEDLINE = FALSE: a refusal leaves no line at B.
EXTENDS Naturals, Sequences
CONSTANTS AFTER, REFUSAL, REFUSEDLINE
VARIABLES logA, logB, wire
vars == <<logA, logB, wire>>
Init == logA = <<>> /\ logB = <<>> /\ wire = {[m |-> "c1", to |-> "A", after |-> {}], [m |-> "c1", to |-> "B", after |-> {}]}
Has(l, e) == \E i \in 1..Len(l) : l[i] = e
Decided(m) == Has(logB, [m |-> m, how |-> "admitted"]) \/ Has(logB, [m |-> m, how |-> "refused"])
DeliverA(w) == w \in wire /\ w.to = "A" /\ logA' = Append(logA, w.m)
  /\ wire' = (wire \ {w}) \cup {[m |-> "a1", to |-> "B", after |-> (IF AFTER THEN {"c1"} ELSE {})]}
  /\ UNCHANGED logB
\* B decides a message only when every message in its `after` is decided on B's timeline.
DeliverB(w) == w \in wire /\ w.to = "B" /\ (\A d \in w.after : Decided(d))
  /\ logB' = Append(logB, [m |-> w.m, how |-> "admitted"]) /\ wire' = wire \ {w} /\ UNCHANGED logA
RefuseB(w) == REFUSAL /\ w \in wire /\ w.to = "B" /\ w.m = "c1"
  /\ logB' = (IF REFUSEDLINE THEN Append(logB, [m |-> w.m, how |-> "refused"]) ELSE logB)
  /\ wire' = wire \ {w} /\ UNCHANGED logA
Move == \E w \in wire : DeliverA(w) \/ DeliverB(w) \/ RefuseB(w)
Idle == ~ENABLED Move /\ UNCHANGED vars
Next == Move \/ Idle
\* Rule: B never decides a1 before c1, the message that caused it.
Causal == \A i \in 1..Len(logB) : logB[i].m = "a1" => \E j \in 1..(i - 1) : logB[j].m = "c1"
\* Rule: every message is eventually decided (none waits forever on a cause that never lands).
AllDecided == <>(Decided("c1") /\ Decided("a1"))
Spec == Init /\ [][Next]_vars /\ WF_vars(Move)
====
