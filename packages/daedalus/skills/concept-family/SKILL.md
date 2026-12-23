---
name: concept-family
description: "Use when Torian asks what category something belongs to or whether a term is official, and before designing or auditing anything: place it in its family, research how it is best built, and check our code."
---

# Concept family

Extends pstack's `principle-model-the-domain`.

A method for placing one concept in its family, using established standards before coining anything (EE-014), and then using that family to research how the concept is best implemented and to find flaws in how we implement it now. Naming the family is the start of the work, not the result.

## Steps
1. **Name the concept and the claim.** One line: what it is said to be.
2. **Official term check.** Search the standards that own the field (ISO/IEC/IEEE, OMG, Open Group, W3C, IETF, INCOSE). Say whether our word is the official term, a near term, or ours alone. Quote the standard's own name and cite it. If our name differs, say which reading the standard gives.
3. **Parent.** The category it is one member of. Then that category's parent (grandparent).
4. **Siblings.** Every other member of the parent category, each with one line on how it differs.
5. **Children.** The kinds or parts below it.
6. **Where we stand.** For every node in the family: have it (cite file or decision), partial, or missing.
7. **How it is best implemented.** Read the family's standards and at least two mature systems that implement the concept, from their own documentation. Write each practice as a rule that our code either keeps or breaks. Say which sources were read directly and which were second hand, paid or unreachable.
8. **Audit ours against it.** Write each practice as a `Practice` in a `*.practices.ts` module beside the code, whose `ours` runs our code (packages/daedalus/src/research/practice.ts); the view's table is printed from it. For each rule, read our real code and any open design or pull request on the topic (cite file and line, and the commit). Where the rule looks broken, reproduce it by running our code, and show the actual output. Mark each finding: broken on main, already fixed in an open design, or not covered anywhere. A difference that is deliberate is named with its reason.
9. **Not a member.** Name look-alikes that are not members and why (e.g. gray box is a test technique, not a view).
10. **Generality.** Mark each node general (any system), information-only, or physical-binding.
11. **Recommendation.** What to fix first, what to adopt, what to add only on need, and the one thing that would change our design.

## Output
Lead with the flaws found in our implementation, each with its rule, source and reproduced result. Then a tree (code block), a have/partial/missing list, and the recommendations. Tell the thread that owns the affected code or design about each flaw. Ask every open choice at once, numbered, each with a recommendation. Never invent a term when a standard one exists. Refer to master-design views by proper name, not code.
