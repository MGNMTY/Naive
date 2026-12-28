---- MODULE Quotes ----
\* A verdict that waits for the quotes (EE-661). Two workflows run side by side on one head of a pull request: the
\* verifier agent posts its verdict, and the comment of a second Claude posts the `quotes` status.
\* Each writes its own status and then settles: read the quotes, write the verdict they give, and read again until nothing moved.
\* WRITEFIRST: the agent writes that it waits before it looks at the quotes. RECHECK: settling reads the quotes again after it writes.
EXTENDS Naturals, Sequences
CONSTANTS WRITEFIRST, RECHECK
VARIABLES verifier, quotes, comments, pc, read
vars == <<verifier, quotes, comments, pc, read>>
Procs == {"agent", "comment"}

Init == /\ verifier = "reading" /\ quotes = "none"
        /\ comments \in {<<"PASS">>, <<"FAIL">>, <<"FAIL", "PASS">>, <<"PASS", "FAIL">>}
        /\ pc = [agent |-> "answer", comment |-> "post"]
        /\ read = [p \in Procs |-> "none"]

\* The agent found nothing wrong but quotes it cannot open.
Answer == /\ pc["agent"] = "answer"
          /\ IF WRITEFIRST
             THEN /\ verifier' = "waits" /\ pc' = [pc EXCEPT !["agent"] = "look"] /\ UNCHANGED read
             ELSE /\ read' = [read EXCEPT !["agent"] = quotes] /\ pc' = [pc EXCEPT !["agent"] = "late"] /\ UNCHANGED verifier
          /\ UNCHANGED <<quotes, comments>>
\* The mistake: it looked first, and says now that it waits.
Late == /\ pc["agent"] = "late"
        /\ verifier' = IF read["agent"] = "none" THEN "waits" ELSE read["agent"]
        /\ pc' = [pc EXCEPT !["agent"] = "done"]
        /\ UNCHANGED <<quotes, comments, read>>

\* The second Claude's comment becomes the quotes status. Comments run one at a time.
Post == /\ pc["comment"] = "post" /\ comments # <<>>
        /\ quotes' = Head(comments) /\ comments' = Tail(comments)
        /\ pc' = [pc EXCEPT !["comment"] = "check"]
        /\ read' = [read EXCEPT !["comment"] = "none"]
        /\ UNCHANGED verifier
\* It leaves a verdict alone that the verifier has not given yet: the agent will look for itself.
Check == /\ pc["comment"] = "check"
         /\ pc' = [pc EXCEPT !["comment"] = IF verifier = "reading" THEN "post" ELSE "look"]
         /\ UNCHANGED <<verifier, quotes, comments, read>>

Next1(p) == IF p = "comment" THEN "post" ELSE "done"
Look(p) == /\ pc[p] = "look"
           /\ IF quotes = read[p]
              THEN pc' = [pc EXCEPT ![p] = Next1(p)] /\ UNCHANGED read
              ELSE pc' = [pc EXCEPT ![p] = "write"] /\ read' = [read EXCEPT ![p] = quotes]
           /\ UNCHANGED <<verifier, quotes, comments>>
Write(p) == /\ pc[p] = "write"
            /\ verifier' = read[p]
            /\ pc' = [pc EXCEPT ![p] = IF RECHECK THEN "look" ELSE Next1(p)]
            /\ UNCHANGED <<quotes, comments, read>>

Finished == pc["agent"] = "done" /\ pc["comment"] = "post" /\ comments = <<>>
Next == Answer \/ Late \/ Post \/ Check \/ (\E p \in Procs: Look(p) \/ Write(p)) \/ (Finished /\ UNCHANGED vars)

\* A verdict never passes on quotes nobody compared.
NeverPassesUnread == verifier = "PASS" => quotes # "none"
\* When both are done, the verdict is what the last comparison said: it neither waits for ever nor passes on a refused quote.
EndsWithTheQuotes == Finished => verifier = quotes
====
