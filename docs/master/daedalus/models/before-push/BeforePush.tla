---- MODULE BeforePush ----
\* A pull request goes up only after it passed on the author's machine. The author edits a commit and the pull request's
\* text, and another pull request may open meanwhile and ask for an answer. The gates and the reader judge one commit and
\* one text. The push, or the change from draft to ready, is what GitHub's checks and the verifier then judge.
\* BINDCOMMIT: a pass holds for the commit it was given to. BINDTEXT: and for the text. ASKAGAIN: the gates that read
\* GitHub run once more just before the push. HOOK: git refuses a push to a ready pull request that has no pass.
EXTENDS Naturals
CONSTANTS BINDCOMMIT, BINDTEXT, ASKAGAIN, HOOK, MAX
VARIABLES commit, text, others, passed, up, draft
vars == <<commit, text, others, passed, up, draft>>
None == [commit |-> 0, text |-> 0, others |-> 0]

Init == commit = 1 /\ text = 1 /\ others = 0 /\ passed = None /\ up = None /\ draft \in BOOLEAN

EditCommit == commit < MAX /\ commit' = commit + 1 /\ UNCHANGED <<text, others, passed, up, draft>>
EditText == text < MAX /\ text' = text + 1 /\ UNCHANGED <<commit, others, passed, up, draft>>
AnotherOpens == others < 1 /\ others' = others + 1 /\ UNCHANGED <<commit, text, passed, up, draft>>
\* The gates and the reader find nothing wrong with this commit, this text and the pull requests open now.
Pass == passed' = [commit |-> commit, text |-> text, others |-> others] /\ UNCHANGED <<commit, text, others, up, draft>>

Holds == /\ passed # None
         /\ (BINDCOMMIT => passed.commit = commit)
         /\ (BINDTEXT => passed.text = text)
         /\ (ASKAGAIN => passed.others = others)
\* What stands on GitHub remembers what was open when it went up: a pull request that opens later is not the author's miss.
Push == /\ (draft \/ ~HOOK \/ Holds)
        /\ up' = [commit |-> commit, text |-> text, others |-> others]
        /\ UNCHANGED <<commit, text, others, passed, draft>>

Next == EditCommit \/ EditText \/ AnotherOpens \/ Pass \/ Push

\* A ready pull request holds only what passed. The suite and the verifier skip a draft, so it may hold unfinished work.
OnlyWhatPassed == [][(up' # up /\ ~draft) => passed = up']_vars
Spec == Init /\ [][Next]_vars
====
