---- MODULE AnswerAgain ----
\* A person changes an answer a process already took. The process asks the same question again.
\* `ans` counts the answers that were live (0 is none), `built` is the answer the rest of the process
\* was last worked out from, and `run` is the one open run of the process.
EXTENDS Naturals
CONSTANTS OldStands,   \* the earlier answer stays live until a new one is taken
          SameRun,     \* the run that asked again goes on with the rest of the process itself
          MaxAnswers
VARIABLES ans, live, built, run
vars == <<ans, live, built, run>>

Init == ans = 1 /\ live = TRUE /\ built = 1 /\ run = "none"

\* A person asks for the question again. Only while nothing of the process is open.
AskAgain == /\ run = "none" /\ ans < MaxAnswers
            /\ run' = "asking" /\ live' = OldStands
            /\ UNCHANGED <<ans, built>>
\* They answer: a yes with new words, or a no that takes the old answer back. Either is a new answer.
Answers == /\ run = "asking" /\ ans' = ans + 1 /\ live' = TRUE
           /\ run' = IF SameRun THEN "working" ELSE "none"
           /\ UNCHANGED built
\* They leave it as it was, by ending the question.
Leaves == /\ run = "asking" /\ run' = "none" /\ UNCHANGED <<ans, live, built>>
\* The rest of the process is worked out from the answer. A run that a crash stopped is picked up here.
Works == /\ run = "working" /\ built' = ans /\ run' = "none" /\ UNCHANGED <<ans, live>>
\* Without SameRun a second run does the rest, and a crash before it starts loses it.
SecondRun == /\ ~SameRun /\ run = "none" /\ built # ans /\ run' = "working" /\ UNCHANGED <<ans, live, built>>

Next == AskAgain \/ Answers \/ Leaves \/ Works \/ SecondRun
Spec == Init /\ [][Next]_vars /\ WF_vars(Works)

\* There is always an answer in force, so nothing that rests on it is left without one.
AlwaysInForce == live
\* A process with nothing open has worked the rest out from the answer that is live.
NothingLeftBehind == run = "none" => built = ans
\* A changed answer reaches the rest of the process in the end.
Reaches == [](run = "working" => <>(built = ans))
====
