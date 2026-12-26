---- MODULE ChildRun ----
\* A step of one run starts another process and waits for it. The child is a run of its own, which may ask a person, and the
\* two are driven by processes that may each die once. A person may end the parent while the child still works.
EXTENDS Naturals
CONSTANTS Key, EndsChild, ReadsEnd, Wakes, Links
VARIABLES parent, step, child, starts, linked, told, crashed
vars == <<parent, step, child, starts, linked, told, crashed>>

\* parent: running, waiting (on the child), dead (its process died), then finished, failed or ended.
\* step: todo, begun, done, failed.  child: none, running, asks (a person), then finished, failed or ended.
\* starts: how many children the step started.  linked: whether the child's run names its parent and step.
\* told: whether the parent was looked at after its child was over.
Init == parent = "running" /\ step = "todo" /\ child = "none" /\ starts = 0 /\ linked = FALSE /\ told = FALSE /\ crashed = FALSE

Over == {"finished", "failed", "ended"}
\* the step starts its child, or finds the one it started already
TheStepStartsItsChild ==
  /\ parent = "running" /\ step = "todo"
  /\ IF Key /\ child # "none" THEN UNCHANGED <<child, starts, linked>>
     ELSE child' = "running" /\ starts' = starts + 1 /\ linked' = Links
  /\ step' = "begun" /\ UNCHANGED <<parent, told, crashed>>
TheParentWaits == /\ parent = "running" /\ step = "begun" /\ child \in {"running", "asks"} /\ parent' = "waiting"
                  /\ UNCHANGED <<step, child, starts, linked, told, crashed>>
\* the parent forgets a step it had begun and not stored
TheParentsProcessDies == /\ parent = "running" /\ ~crashed /\ parent' = "dead" /\ crashed' = TRUE
                         /\ step' = IF step = "begun" THEN "todo" ELSE step
                         /\ UNCHANGED <<child, starts, linked, told>>
SomebodyPicksItUp == parent = "dead" /\ parent' = "running" /\ UNCHANGED <<step, child, starts, linked, told, crashed>>
TheChildAsksAPerson == child = "running" /\ child' = "asks" /\ UNCHANGED <<parent, step, starts, linked, told, crashed>>
APersonAnswersTheChild == child = "asks" /\ child' = "finished" /\ UNCHANGED <<parent, step, starts, linked, told, crashed>>
TheChildEnds == child = "running" /\ child' \in {"finished", "failed"} /\ UNCHANGED <<parent, step, starts, linked, told, crashed>>
\* the end of a child wakes the run that waits for it
TheParentIsWoken == /\ parent = "waiting" /\ child \in Over /\ Wakes /\ parent' = "running" /\ told' = TRUE
                    /\ UNCHANGED <<step, child, starts, linked, crashed>>
TheParentReadsTheEnd == /\ parent = "running" /\ step = "begun" /\ (child \in Over \/ ~ReadsEnd)
                        /\ step' = IF child = "finished" \/ ~ReadsEnd THEN "done" ELSE "failed"
                        /\ UNCHANGED <<parent, child, starts, linked, told, crashed>>
TheParentCloses == /\ parent = "running" /\ step \in {"done", "failed"} /\ parent' = IF step = "done" THEN "finished" ELSE "failed"
                   /\ UNCHANGED <<step, child, starts, linked, told, crashed>>
APersonEndsTheParent == /\ parent \in {"running", "waiting"} /\ parent' = "ended"
                        /\ child' = IF EndsChild /\ child \in {"running", "asks"} THEN "ended" ELSE child
                        /\ UNCHANGED <<step, starts, linked, told, crashed>>
Rest == parent \in Over /\ child \in Over \cup {"none"} /\ UNCHANGED vars

Next == TheStepStartsItsChild \/ TheParentWaits \/ TheParentsProcessDies \/ SomebodyPicksItUp \/ TheChildAsksAPerson
        \/ APersonAnswersTheChild \/ TheChildEnds \/ TheParentIsWoken \/ TheParentReadsTheEnd \/ TheParentCloses
        \/ APersonEndsTheParent \/ Rest
Spec == Init /\ [][Next]_vars /\ WF_vars(TheStepStartsItsChild) /\ WF_vars(SomebodyPicksItUp) /\ WF_vars(APersonAnswersTheChild)
        /\ WF_vars(TheChildEnds) /\ WF_vars(TheParentIsWoken) /\ WF_vars(TheParentReadsTheEnd) /\ WF_vars(TheParentCloses)

\* a step starts one child, however often it is picked up
OneChildPerStep == starts <= 1
\* no child works on for a parent that is over
NoOrphan == parent \in Over => child \notin {"running", "asks"}
\* a parent finishes only on a child that finished
FinishedMeansChildFinished == parent = "finished" => child = "finished"
\* a child says whose it is
NamesItsParent == child # "none" => linked
\* a parent never waits for ever on a child that is over
ComesBack == (parent = "waiting" /\ child \in Over) ~> (parent \in Over)
====
