---- MODULE Quotes ----
\* A verdict that waits for the quotes (EE-661). Two workflows run side by side on one head of a pull request: the
\* verifier agent posts its verdict, and the comment of a second Claude posts the `quotes` status.
\* Each writes its own status and then settles: read both, write the verdict they give, and read again until nothing moves.
\* GitHub's list shows a write some time after it was made, to the job that wrote it as well: shownV and shownQ are the list.
\* WRITEFIRST: the agent writes that it waits before it looks at the quotes. RECHECK: settling reads again after it writes.
\* WAITOUT: settling goes on looking for longer than a write takes to show, so it ends on a list that is up to date.
EXTENDS Naturals, Sequences
CONSTANTS WRITEFIRST, RECHECK, WAITOUT
VARIABLES verifier, quotes, shownV, shownQ, comments, pc, read
vars == <<verifier, quotes, shownV, shownQ, comments, pc, read>>
Procs == {"agent", "comment"}

Init == /\ verifier = "reading" /\ quotes = "none"
        /\ shownV = "reading" /\ shownQ = "none"
        /\ comments \in {<<"PASS">>, <<"FAIL">>, <<"FAIL", "PASS">>, <<"PASS", "FAIL">>}
        /\ pc = [agent |-> "answer", comment |-> "post"]
        /\ read = [p \in Procs |-> "none"]

\* A write shows in the list, each status in its own time.
ShowV == shownV # verifier /\ shownV' = verifier /\ UNCHANGED <<verifier, quotes, shownQ, comments, pc, read>>
ShowQ == shownQ # quotes /\ shownQ' = quotes /\ UNCHANGED <<verifier, quotes, shownV, comments, pc, read>>

\* The agent found nothing wrong but quotes it cannot open.
Answer == /\ pc["agent"] = "answer"
          /\ IF WRITEFIRST
             THEN /\ verifier' = "waits" /\ pc' = [pc EXCEPT !["agent"] = "look"] /\ UNCHANGED read
             ELSE /\ read' = [read EXCEPT !["agent"] = shownQ] /\ pc' = [pc EXCEPT !["agent"] = "late"] /\ UNCHANGED verifier
          /\ UNCHANGED <<quotes, shownV, shownQ, comments>>
\* The mistake: it looked first, and says now that it waits.
Late == /\ pc["agent"] = "late"
        /\ verifier' = IF read["agent"] = "none" THEN "waits" ELSE read["agent"]
        /\ pc' = [pc EXCEPT !["agent"] = "done"]
        /\ UNCHANGED <<quotes, shownV, shownQ, comments, read>>

\* The second Claude's comment becomes the quotes status. Comments run one at a time.
Post == /\ pc["comment"] = "post" /\ comments # <<>>
        /\ quotes' = Head(comments) /\ comments' = Tail(comments)
        /\ pc' = [pc EXCEPT !["comment"] = "look"]
        /\ UNCHANGED <<verifier, shownV, shownQ, read>>

End(p) == IF p = "comment" THEN "post" ELSE "done"
\* It leaves a verdict alone that the verifier has not given yet: the agent will look for itself.
Moves == shownV # "reading" /\ shownQ # "none" /\ shownV # shownQ
UpToDate == shownV = verifier /\ shownQ = quotes
Look(p) == /\ pc[p] = "look"
           /\ IF Moves
              THEN pc' = [pc EXCEPT ![p] = "write"] /\ read' = [read EXCEPT ![p] = shownQ]
              ELSE (WAITOUT => UpToDate) /\ pc' = [pc EXCEPT ![p] = End(p)] /\ UNCHANGED read
           /\ UNCHANGED <<verifier, quotes, shownV, shownQ, comments>>
Write(p) == /\ pc[p] = "write"
            /\ verifier' = read[p]
            /\ pc' = [pc EXCEPT ![p] = IF RECHECK THEN "look" ELSE End(p)]
            /\ UNCHANGED <<quotes, shownV, shownQ, comments, read>>

Finished == pc["agent"] = "done" /\ pc["comment"] = "post" /\ comments = <<>>
Next == Answer \/ Late \/ Post \/ ShowV \/ ShowQ \/ (\E p \in Procs: Look(p) \/ Write(p)) \/ (Finished /\ UNCHANGED vars)

\* A verdict never passes on quotes nobody compared.
NeverPassesUnread == verifier = "PASS" => quotes # "none"
\* When both are done, the verdict is what the last comparison said: it neither waits for ever nor passes on a refused quote.
EndsWithTheQuotes == Finished => verifier = quotes
====
