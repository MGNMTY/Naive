---- MODULE WebSearch ----
\* One search a task needs, from wanted to a page that is proved or a guess. Only Naive's own search may answer it.
\* ONLY_OURS = TRUE: links a harness hands over are refused.
\* KEEPS_CHOICE = TRUE: when the service the founder chose cannot run, no other one is called until they say so.
\* ASKS = TRUE: a search that cannot run is put to a person, with the reason.
\* LIMIT = TRUE: the business's searches of the month are counted before each call.
\* OPEN_SELF = TRUE: a page proves something only when Naive opened it itself.
\* over counts the calls made with no search left.
EXTENDS Naturals
CONSTANTS ONLY_OURS, KEEPS_CHOICE, ASKS, LIMIT, OPEN_SELF
VARIABLES st, chosen, ran, service, lapses, left, over, from, site, opened, grade
vars == <<st, chosen, ran, service, lapses, left, over, from, site, opened, grade>>
\* Searches a month in the model. The first may be turned down, so two are the fewest that let it go again.
Month == 2

Init == /\ st = "wanted" /\ chosen \in {"exa", "other"} /\ ran = "nobody" /\ service \in {"usable", "absent"} /\ lapses = 0
        /\ left \in 0..Month /\ over = 0 /\ from = "nobody"
        /\ site \in {"opens", "refuses"} /\ opened = FALSE /\ grade = "none"

MayCall == service = "usable" /\ (LIMIT => left > 0)
Search == /\ st = "wanted" /\ MayCall /\ st' = "searching" /\ ran' = chosen /\ over' = (IF left = 0 THEN over + 1 ELSE over)
          /\ left' = (IF left > 0 THEN left - 1 ELSE 0)
          /\ UNCHANGED <<chosen, service, lapses, from, site, opened, grade>>
Finds == /\ st = "searching" /\ st' = "found" /\ from' = "naive"
         /\ UNCHANGED <<chosen, ran, service, lapses, left, over, site, opened, grade>>
\* The service turns the call down, once.
Lapses == /\ st = "searching" /\ lapses = 0 /\ lapses' = 1 /\ service' = "absent" /\ st' = "wanted"
          /\ UNCHANGED <<chosen, ran, left, over, from, site, opened, grade>>
\* The founder chose another service, it cannot run, and Exa is called without a word to them.
Switches == /\ ~KEEPS_CHOICE /\ st = "wanted" /\ chosen = "other" /\ service = "absent" /\ left > 0
            /\ st' = "searching" /\ ran' = "exa" /\ left' = left - 1
            /\ UNCHANGED <<chosen, service, lapses, over, from, site, opened, grade>>
CannotRun == /\ ASKS /\ st = "wanted" /\ ~MayCall /\ st' = "asking"
             /\ UNCHANGED <<chosen, ran, service, lapses, left, over, from, site, opened, grade>>
\* A person settles it: our staff put our service right, or the founder puts theirs right, goes back to Exa, or raises the limit.
Settles == /\ st = "asking" /\ chosen' \in {chosen, "exa"} /\ st' = "wanted" /\ service' = "usable" /\ left' = (IF left = 0 THEN 1 ELSE left)
           /\ UNCHANGED <<ran, lapses, over, from, site, opened, grade>>
\* A harness searched by itself and hands its links over, at any moment.
HarnessHands == /\ ~ONLY_OURS /\ st \in {"wanted", "asking"} /\ st' = "found" /\ from' = "harness"
                /\ UNCHANGED <<chosen, ran, service, lapses, left, over, site, opened, grade>>
Open == /\ st = "found" /\ grade = "none" /\ opened' = (site = "opens")
        /\ grade' = (IF site = "opens" THEN "proved" ELSE "guess")
        /\ UNCHANGED <<st, chosen, ran, service, lapses, left, over, from, site>>
TakeItsWord == /\ ~OPEN_SELF /\ st = "found" /\ grade = "none" /\ grade' = "proved"
               /\ UNCHANGED <<st, chosen, ran, service, lapses, left, over, from, site, opened>>
\* The end, or a search that cannot run and nobody was told.
Done == (grade # "none" \/ (st = "wanted" /\ ~MayCall /\ ~ASKS)) /\ UNCHANGED vars

Next == Search \/ Switches \/ Finds \/ Lapses \/ CannotRun \/ Settles \/ HarnessHands \/ Open \/ TakeItsWord \/ Done
\* The person answers in the end. How long they may take is the person wait's rule, not this model's.
Spec == Init /\ [][Next]_vars /\ WF_vars(Search) /\ WF_vars(Finds) /\ WF_vars(CannotRun) /\ WF_vars(Settles) /\ WF_vars(Open)

OnlyOurs == from # "harness"
\* While a search runs, it runs on the service the founder chose.
OnlyChosen == st = "searching" => ran = chosen
WithinLimit == over = 0
ProvedMeansOpened == grade = "proved" => opened
Finishes == <>(grade # "none")
====
