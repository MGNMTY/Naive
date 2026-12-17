---- MODULE Coverage ----
\* One element of an outside standard (a 15288 process, or a 42010 concept) in Daedalus's coverage index.
\* evidence: how many free sources give its id and title (0, 1, or 2 meaning two or more).
\* text: a person has checked the element against the standard's text.
\* home: "none", "home" (a view or Daedalus element) or "na" (a tailoring reason from the fixed classes).
\* signed: a person signed off the element as covered.
\* RequireText: the design (TRUE) makes sign-off wait for the text read; the bug config sets it FALSE.
EXTENDS Naturals
CONSTANT RequireText
VARIABLES evidence, text, home, signed
vars == <<evidence, text, home, signed>>

Init == evidence = 0 /\ text = FALSE /\ home = "none" /\ signed = FALSE

SourceAgrees == evidence < 2 /\ evidence' = evidence + 1 /\ UNCHANGED <<text, home, signed>>
GiveHome     == evidence >= 1 /\ home = "none" /\ home' = "home" /\ UNCHANGED <<evidence, text, signed>>
Tailor       == evidence >= 1 /\ home = "none" /\ home' = "na" /\ UNCHANGED <<evidence, text, signed>>
ReadText     == evidence >= 1 /\ ~text /\ text' = TRUE /\ UNCHANGED <<evidence, home, signed>>
SignOff      == ~signed /\ home # "none" /\ (RequireText => text) /\ signed' = TRUE /\ UNCHANGED <<evidence, text, home>>
Done         == signed /\ UNCHANGED vars

Next == SourceAgrees \/ GiveHome \/ Tailor \/ ReadText \/ SignOff \/ Done

SignedMeansHomed    == signed => home # "none"
SignedMeansTextRead == signed => text
HomeNeedsEvidence   == home # "none" => evidence >= 1
====
