---- MODULE WebSearch ----
\* One search a task needs, from wanted to a page that is proved or a guess. Only Naive's own search may answer it.
\* ONLY_OURS = TRUE: links a harness hands over are refused.
\* ASKS = TRUE: a search that cannot run is put to a person, with the reason.
\* LIMIT = TRUE: the business's searches of the month are counted before each call.
\* OPEN_SELF = TRUE: a page proves something only when Naive opened it itself.
\* over counts the calls made with no search left.
EXTENDS Naturals
CONSTANTS ONLY_OURS, ASKS, LIMIT, OPEN_SELF
VARIABLES st, service, lapses, left, over, from, site, opened, grade
vars == <<st, service, lapses, left, over, from, site, opened, grade>>
\* Searches a month in the model. The first may be turned down, so two are the fewest that let it go again.
Month == 2

Init == /\ st = "wanted" /\ service \in {"usable", "absent"} /\ lapses = 0
        /\ left \in 0..Month /\ over = 0 /\ from = "nobody"
        /\ site \in {"opens", "refuses"} /\ opened = FALSE /\ grade = "none"

MayCall == service = "usable" /\ (LIMIT => left > 0)
Search == /\ st = "wanted" /\ MayCall /\ st' = "searching" /\ over' = (IF left = 0 THEN over + 1 ELSE over)
          /\ left' = (IF left > 0 THEN left - 1 ELSE 0)
          /\ UNCHANGED <<service, lapses, from, site, opened, grade>>
Finds == /\ st = "searching" /\ st' = "found" /\ from' = "naive"
         /\ UNCHANGED <<service, lapses, left, over, site, opened, grade>>
\* The service turns the call down, once.
Lapses == /\ st = "searching" /\ lapses = 0 /\ lapses' = 1 /\ service' = "absent" /\ st' = "wanted"
          /\ UNCHANGED <<left, over, from, site, opened, grade>>
CannotRun == /\ ASKS /\ st = "wanted" /\ ~MayCall /\ st' = "asking"
             /\ UNCHANGED <<service, lapses, left, over, from, site, opened, grade>>
\* A person settles it: Naive's own staff put the service right, or the founder raises the limit.
Settles == /\ st = "asking" /\ st' = "wanted" /\ service' = "usable" /\ left' = (IF left = 0 THEN 1 ELSE left) 
           /\ UNCHANGED <<lapses, over, from, site, opened, grade>>
\* A harness searched by itself and hands its links over, at any moment.
HarnessHands == /\ ~ONLY_OURS /\ st \in {"wanted", "asking"} /\ st' = "found" /\ from' = "harness"
                /\ UNCHANGED <<service, lapses, left, over, site, opened, grade>>
Open == /\ st = "found" /\ grade = "none" /\ opened' = (site = "opens")
        /\ grade' = (IF site = "opens" THEN "proved" ELSE "guess")
        /\ UNCHANGED <<st, service, lapses, left, over, from, site>>
TakeItsWord == /\ ~OPEN_SELF /\ st = "found" /\ grade = "none" /\ grade' = "proved"
               /\ UNCHANGED <<st, service, lapses, left, over, from, site, opened>>
\* The end, or a search that cannot run and nobody was told.
Done == (grade # "none" \/ (st = "wanted" /\ ~MayCall /\ ~ASKS)) /\ UNCHANGED vars

Next == Search \/ Finds \/ Lapses \/ CannotRun \/ Settles \/ HarnessHands \/ Open \/ TakeItsWord \/ Done
\* The person answers in the end. How long they may take is the person wait's rule, not this model's.
Spec == Init /\ [][Next]_vars /\ WF_vars(Search) /\ WF_vars(Finds) /\ WF_vars(CannotRun) /\ WF_vars(Settles) /\ WF_vars(Open)

OnlyOurs == from # "harness"
WithinLimit == over = 0
ProvedMeansOpened == grade = "proved" => opened
Finishes == <>(grade # "none")
====
