---- MODULE Statechart ----
\* One node kind as a real statechart: a compound state `open` holding two parallel
\* regions (work: drafting, review, accepted; approval: waiting, signed), a `paused`
\* state that resumes `open` through history, and a done event when both regions finish.
\* EXIT: leaving a compound state exits its children. HISTORY: resume restores the leaves.
\* DONEALL: open's done event needs every region in its final state.
EXTENDS FiniteSets
CONSTANTS EXIT, HISTORY, DONEALL
Work == {"drafting", "review", "accepted"}
Appr == {"waiting", "signed"}
Leaves == Work \cup Appr
VARIABLES cfg, hist, saved, finished
vars == <<cfg, hist, saved, finished>>

Init == cfg = {"idle"} /\ hist = {} /\ saved = {} /\ finished = {}

Leave(c, out, into) == IF EXIT THEN into ELSE (c \ out) \cup into

Start == cfg = {"idle"} /\ cfg' = {"open", "drafting", "waiting"} /\ UNCHANGED <<hist, saved, finished>>
Move(a, b) == "open" \in cfg /\ a \in cfg /\ cfg' = (cfg \ {a}) \cup {b} /\ saved' = {} /\ UNCHANGED hist
Submit == Move("drafting", "review") /\ UNCHANGED finished
Accept == Move("review", "accepted") /\ finished' = finished \cup {"work"}
Sign   == Move("waiting", "signed") /\ finished' = finished \cup {"approval"}
Pause  == "open" \in cfg
  /\ hist' = cfg \cap Leaves
  /\ saved' = cfg \cap Leaves
  /\ cfg' = Leave(cfg, {"open"}, {"paused"})
  /\ UNCHANGED finished
Back == IF HISTORY THEN hist ELSE {"drafting", "waiting"}
Resume == "paused" \in cfg
  /\ cfg' = Leave(cfg, {"paused"}, {"open"} \cup Back)
  /\ UNCHANGED <<hist, saved, finished>>
Cancel == ({"open", "paused"} \cap cfg) # {}
  /\ cfg' = Leave(cfg, {"open", "paused"}, {"gone"})
  /\ UNCHANGED <<hist, saved, finished>>
Ready == IF DONEALL THEN {"accepted", "signed"} \subseteq cfg ELSE ({"accepted", "signed"} \cap cfg) # {}
\* The done event of open: fired by the machine itself, not by an actor.
DoneOpen == "open" \in cfg /\ Ready
  /\ cfg' = Leave(cfg, {"open"}, {"done"})
  /\ UNCHANGED <<hist, saved, finished>>
End == (cfg \cap {"done", "gone"}) # {} /\ UNCHANGED vars

Next == Start \/ Submit \/ Accept \/ Sign \/ Pause \/ Resume \/ Cancel \/ DoneOpen \/ End

\* Rule 1: a legal configuration. Leaves are active exactly when open is, one per region.
Legal == /\ ("open" \in cfg) => (Cardinality(cfg \cap Work) = 1 /\ Cardinality(cfg \cap Appr) = 1)
         /\ ("open" \notin cfg) => (cfg \cap Leaves = {})
         /\ Cardinality(cfg \ Leaves) = 1
\* Rule 2: pausing and resuming loses no work: open comes back with the leaves it left with.
NoLostWork == ("open" \in cfg /\ saved # {}) => saved \subseteq cfg
\* Rule 3: open is done only when both regions finished.
DoneOnlyWhenAllFinal == ("done" \in cfg) => finished = {"work", "approval"}
====
