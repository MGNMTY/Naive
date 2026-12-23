---- MODULE RunStart ----
\* One program that needs one record, at the kernel's door. A run starts only when the record is live on the graph, and a
\* rerun carries only the steps the run it reruns settled. The write that starts a run may also say these things itself.
\*   MODE "design"   the guards read the record's node and the reran run's node
\*   MODE "claimed"  a start passes when its own payload says the program is ready
\*   MODE "drafts"   a proposed record counts as there
\*   MODE "carried"  a rerun is judged by the steps its own payload calls proven
EXTENDS Naturals
CONSTANTS MODE, Steps
VARIABLES record, first, second, did
vars == <<record, first, second, did>>
None == [s |-> "absent", settled |-> {}]
Init == record = "absent" /\ first = None /\ second = None /\ did = "none"

There == record = "live" \/ (MODE = "drafts" /\ record = "proposed")
\* `says` is what the sender of the start claims.
MayStart(says) == There \/ (MODE = "claimed" /\ says)
Propose == record = "absent" /\ record' = "proposed" /\ did' = "record" /\ UNCHANGED <<first, second>>
Agree == record = "proposed" /\ record' = "live" /\ did' = "record" /\ UNCHANGED <<first, second>>
Retire == record = "live" /\ record' = "retired" /\ did' = "record" /\ UNCHANGED <<first, second>>
Start == \E says \in BOOLEAN : first.s = "absent" /\ MayStart(says) /\ first' = [first EXCEPT !.s = "running"] /\ did' = "start" /\ UNCHANGED <<record, second>>
Settle == \E x \in Steps \ first.settled : first.s = "running" /\ first' = [first EXCEPT !.settled = @ \cup {x}] /\ did' = "step" /\ UNCHANGED <<record, second>>
Fail == first.s = "running" /\ first' = [first EXCEPT !.s = "failed"] /\ did' = "step" /\ UNCHANGED <<record, second>>
\* `carried` is what the sender of the rerun puts in it.
Rerun == \E carried \in SUBSET Steps : first.s = "failed" /\ second.s = "absent" /\ (MODE = "carried" \/ carried \subseteq first.settled)
  /\ second' = [s |-> "running", settled |-> carried] /\ did' = "rerun" /\ UNCHANGED <<record, first>>
Next == Propose \/ Agree \/ Retire \/ Start \/ Settle \/ Fail \/ Rerun \/ UNCHANGED vars

\* A run starts on a record a person stands behind at that moment.
StartsOnWhatIsLive == did = "start" => record = "live"
\* A rerun counts no step as done that the run before it did not settle.
RerunCarriesOnlyProven == did = "rerun" => second.settled \subseteq first.settled
====
