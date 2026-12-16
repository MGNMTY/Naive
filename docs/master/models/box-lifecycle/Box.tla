---- MODULE Box ----
\* One business's box on the hosted Naive platform on Cloudflare (EE-344).
\* This model is the box kind (D13 section 10.1): one node per business id, kept by the Naive platform outside the
\* box, because a box cannot record that it does not exist. It checks the kind's own rules: who sends each event, the grace
\* period after a close, and an archive that holds every act before a delete. It takes two other models' facts as one
\* step each and does not restate them. BoxLifecycleDO.tla owns what a delete does to storage (point-in-time recovery,
\* the key store, crypto-shredding: DeletedIsUnreadable). FolderImport.tla owns what a replay does to each record
\* (ApprovedIsSigned, NoIllegalState, NoRecordWithoutBox). Here an import either succeeds or is refused.
EXTENDS Naturals
CONSTANTS GuardSender,  \* an event fires only for the sender the kind names: a person, the door's code, the cleanup singleton
          GuardGrace,   \* a delete waits until the grace period after the close is over
          FinalArchive  \* a delete waits for the archive written after the close; an earlier export does not count
VARIABLES box,       \* the node's state; "none" is no node: the business has no box
          folder,    \* the founding act carried a business folder
          graceLeft, \* clock ticks left in the grace period (30 days in the code)
          archived,  \* the archive the delete guard reads is written
          fresh,     \* the owner's latest archive or export holds every act the box took
          last       \* the last step and who sent it, so a rule can name the sender
vars == <<box, folder, graceLeft, archived, fresh, last>>

Grace == 2
\* "agent" stands for a model, an agent or a worker acting for one.
Senders == {"person", "agent", "door", "cleanup"}
PersonEvents == {"found", "suspend", "resume", "close", "cancel"}
DoorEvents == {"provisioned", "imported", "import-refused", "archived"}
Owner(e) == IF e \in PersonEvents THEN "person" ELSE IF e \in DoorEvents THEN "door" ELSE "cleanup"
May(s, e) == ~GuardSender \/ s = Owner(e)
Sent(e, s) == last' = [ev |-> e, by |-> s]

Init == /\ box = "none" /\ folder = FALSE /\ graceLeft = 0 /\ archived = FALSE /\ fresh = TRUE
        /\ last = [ev |-> "start", by |-> "none"]

\* The founding person's first signed act, with or without a business folder.
Found(s) == /\ box = "none" /\ May(s, "found")
            /\ \E f \in BOOLEAN : folder' = f
            /\ box' = "provisioning" /\ graceLeft' = 0 /\ archived' = FALSE /\ fresh' = TRUE
            /\ Sent("found", s)
\* The door's code made the box's Durable Object and its key: a folder is replayed next, else the box serves acts.
Provisioned(s) == /\ box = "provisioning" /\ May(s, "provisioned")
                  /\ box' = IF folder THEN "importing" ELSE "active"
                  /\ UNCHANGED <<folder, graceLeft, archived, fresh>> /\ Sent("provisioned", s)
\* The replay of FolderImport.tla succeeded: the box holds the folder's records.
Imported(s) == /\ box = "importing" /\ May(s, "imported")
               /\ box' = "active" /\ fresh' = FALSE
               /\ UNCHANGED <<folder, graceLeft, archived>> /\ Sent("imported", s)
\* The replay was refused: nothing is founded, so there is no node.
ImportRefused(s) == /\ box = "importing" /\ May(s, "import-refused")
                    /\ box' = "none" /\ folder' = FALSE /\ fresh' = TRUE
                    /\ UNCHANGED <<graceLeft, archived>> /\ Sent("import-refused", s)
Suspend(s) == /\ box = "active" /\ May(s, "suspend") /\ box' = "suspended"
              /\ UNCHANGED <<folder, graceLeft, archived, fresh>> /\ Sent("suspend", s)
Resume(s) == /\ box = "suspended" /\ May(s, "resume") /\ box' = "active"
             /\ UNCHANGED <<folder, graceLeft, archived, fresh>> /\ Sent("resume", s)
\* A close starts the grace period. With FinalArchive, only an archive written after it counts.
Close(s) == /\ box \in {"active", "suspended"} /\ May(s, "close")
            /\ box' = "closing" /\ graceLeft' = Grace
            /\ archived' = IF FinalArchive THEN FALSE ELSE archived
            /\ UNCHANGED <<folder, fresh>> /\ Sent("close", s)
\* The door's code writes the final signed archive to the owner.
Archived(s) == /\ box = "closing" /\ May(s, "archived")
               /\ archived' = TRUE /\ fresh' = TRUE
               /\ UNCHANGED <<box, folder, graceLeft>> /\ Sent("archived", s)
Cancel(s) == /\ box = "closing" /\ May(s, "cancel")
             /\ box' = "active" /\ graceLeft' = 0
             /\ UNCHANGED <<folder, archived, fresh>> /\ Sent("cancel", s)
\* The cleanup singleton deletes. What that does to storage is BoxLifecycleDO.tla's Delete.
Delete(s) == /\ box = "closing" /\ May(s, "delete")
             /\ (GuardGrace => graceLeft = 0)
             /\ archived
             /\ box' = "deleted"
             /\ UNCHANGED <<folder, graceLeft, archived, fresh>> /\ Sent("delete", s)

\* Not events of this kind. An act inside the box, which only an active box serves.
Act == /\ box = "active" /\ fresh' = FALSE
       /\ UNCHANGED <<box, folder, graceLeft, archived>> /\ last' = [ev |-> "act", by |-> "person"]
\* A person exports the box whole, which they may do at any time (D13 section 4).
Export == /\ box \in {"active", "suspended", "closing"} /\ fresh' = TRUE
          /\ archived' = IF FinalArchive THEN archived ELSE TRUE
          /\ UNCHANGED <<box, folder, graceLeft>> /\ last' = [ev |-> "export", by |-> "person"]
\* A day of the grace period passes.
Tick == /\ box = "closing" /\ graceLeft > 0 /\ graceLeft' = graceLeft - 1
        /\ UNCHANGED <<box, folder, archived, fresh>> /\ last' = [ev |-> "tick", by |-> "clock"]
\* Deleted is the end: nothing leaves it.
Gone == box = "deleted" /\ UNCHANGED vars

Next == \/ \E s \in Senders : \/ Found(s) \/ Provisioned(s) \/ Imported(s) \/ ImportRefused(s)
                              \/ Suspend(s) \/ Resume(s) \/ Close(s) \/ Archived(s) \/ Cancel(s) \/ Delete(s)
        \/ Act \/ Export \/ Tick \/ Gone
Spec == Init /\ [][Next]_vars

TypeOK == /\ box \in {"none", "provisioning", "importing", "active", "suspended", "closing", "deleted"}
          /\ folder \in BOOLEAN /\ graceLeft \in 0..Grace /\ archived \in BOOLEAN /\ fresh \in BOOLEAN
\* found, suspend, resume, close and cancel are a person's acts: a model or an agent never sends one.
PersonActsArePersons == last.ev \in PersonEvents => last.by = "person"
\* Only the door's code reports provisioning, the import's end and the final archive.
DoorReportsImport == last.ev \in DoorEvents => last.by = "door"
\* Only the cleanup singleton deletes a box.
OnlyCleanupDeletes == last.ev = "delete" => last.by = "cleanup"
\* A box is deleted only once its grace period is over.
DeletedAfterGrace == box = "deleted" => graceLeft = 0
\* The owner of a deleted box holds an archive with every act the box took.
FinalArchiveBeforeDelete == box = "deleted" => fresh
\* A refused import founds nothing: the business has no box.
RefusedFoundsNothing == last.ev = "import-refused" => box = "none"
====
