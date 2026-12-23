---
name: scholastic-disputation
description: "Use when a design question has two or more positions that survive a standards survey: run a disputed question (objections, sed contra, respondeo, replies)."
---

# Scholastic disputation

Extends pstack's `principle-attack-the-premise`.

The disputed question (quaestio disputata) as a design method. It is the Decisions view's rationale layer in written form.

## Gate first (method selection, agreed 2026-12-17 09:04Z)
The type of question picks the method:
- selection (which standard or vendor fits a slot): run a standards survey, one choice per layer; no disputation.
- gaps (what is missing): run gap-hunt.
- contested (two or more positions survive the survey): run this skill.
Start by checking the question really is contested. If a survey answers it, say so and stop.

## Each article
1. **Question**: "Whether X", one per article.
2. **Objections**: the strongest case for the other side, each numbered, each citing evidence.
3. **Sed contra**: one cited authority (a standard's own text, a real system, a decided EE record), checked against the source, not a summary.
4. **Respondeo**: the determination, with reasons, naming the graph nodes and states it touches.
5. **Replies**: one reply to every objection, conceding what is true in it.

Settled articles get a short respondeo citing the decision, no full objections.

## State logic
Any article that changes a lifecycle or loop gets a TLA+ model with pstack's statechart skill, and a bug config that breaks; the bug path becomes the failure scenario.

## Output
QUAESTIO.md with numbered articles shaped to load later as argument nodes (supports, objects-to, replies-to). Then one decision card per proposed convention, with a recommendation. Only a person determines; the draft is never the decision. Write nothing into the master design before the cards are answered.
