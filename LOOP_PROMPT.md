# LOOP_PROMPT.md — what to paste tonight

Open Claude Code in `~/src/quattro`. **Switch to Sonnet first** (much
faster + cheaper for bulk content gen, no Opus reasoning needed):

```
/model sonnet
```

Then paste the block below as your message.

You have **pre-granted permission** to:
- Create branches, push branches, open PRs, merge PRs, delete branches
- WebSearch / WebFetch for research
- All git and gh CLI operations against the quattro repo

The loop should NOT pause to ask for permission on any of these. Auto
mode is on; just proceed.

---

```
/loop You are generating AP Spanish Language and Culture lessons for Quattro. Work in /Users/collideintern/src/quattro. Use Sonnet 4.6 — content gen, not reasoning. You have full pre-granted permission to create branches, push, open PRs, merge PRs, and use WebSearch.

ON FIRST FIRE ONLY: read README.md, RESEARCH.md, STRATEGY.md, and TEMPLATE.md fully into context. These set the standards you must follow every iteration.

EACH ITERATION:

1. SYNC. `git checkout main && git pull --rebase`. If the working tree is dirty, stash or abort — never commit garbage to main.

2. PICK NEXT. Read QUATTRO_TODO.md. Find the lowest-numbered unchecked item ("- [ ] NNN — slug"). If none remain: stop the loop, post a final summary, exit cleanly.

3. RESEARCH. Before writing, do 1-3 short WebSearches relevant to this lesson:
   - For grammar lessons: verify the rule against canonical sources if you're not 100% sure (RAE, StudySpanish, SpanishDict).
   - For vocabulary lessons: cross-check usage against Reverso Context if doing idiomatic phrases.
   - For cultural lessons (151+): pull 1-2 current/specific facts about the country or tradition. Today is 2026-06-27 — use current context.
   - Skip research only if the lesson is fully covered by what you already know with high confidence (e.g., basic regular -ar verb conjugation).
   Cap research at ~3 minutes per lesson; don't rabbit-hole.

4. BRANCH. `git checkout -b lesson/NNN-<slug>` (use the exact slug from the TODO).

5. WRITE THE LESSON. Create lessons/NNN-<slug>.md following TEMPLATE.md EXACTLY. Required:
   - Every section in TEMPLATE.md present (header, objective, vocab, grammar, cultural-context if applicable, practice, answer key, audio script).
   - All Spanish accurate; standard Latin American Spanish by default.
   - IPA for every vocabulary entry.
   - Practice items have unambiguous answers.
   - For lessons 151+ (AP-tailored): tie content to one or more of the 6 AP themes explicitly. Include a 4-vs-5 differentiator (from STRATEGY.md) somewhere — e.g., a sample sentence using sophisticated connectors, a sample essay paragraph citing sources, a specific cultural fact.
   - If unsure: write `<!-- TODO: human review — <reason> -->` inline and continue. Do NOT fabricate confidently.

6. CHECK OFF + LOG. On the same branch:
   - Replace "- [ ] NNN —" with "- [x] NNN —" in QUATTRO_TODO.md for this lesson.
   - Append a line to QUATTRO_LOG.md: `NNN | <title> | <ISO timestamp> | <word count> | <any flags>`.

7. COMMIT + PUSH BRANCH.
   ```
   git add lessons/NNN-<slug>.md QUATTRO_TODO.md QUATTRO_LOG.md
   git commit -m "lesson NNN: <title>"
   git push -u origin lesson/NNN-<slug>
   ```

8. OPEN PR.
   ```
   gh pr create --base main --head lesson/NNN-<slug> --title "lesson NNN: <title>" --body "$(cat <<EOF
   ## What's in this PR
   - lessons/NNN-<slug>.md (~<word count> words, ~<vocab count> vocab entries)
   - QUATTRO_TODO.md: checked off lesson NNN
   - QUATTRO_LOG.md: appended progress entry

   ## Self-review

   **Lesson topic:** <one sentence>
   **CEFR level:** <X>
   **AP themes touched:** <comma list or "None — foundational">
   **Confidence:** <high | medium | low>
   **Research done:** <list any WebSearches you ran>
   **Flags:** <list any "TODO: human review" markers and why, or "none">

   ## What I checked before merging
   - [ ] All Spanish is accurate
   - [ ] IPA included for every vocab entry
   - [ ] Practice items have clear answers
   - [ ] No anglicisms
   - [ ] (lesson 151+) Tied to AP theme + included a 4-vs-5 differentiator

   Auto-merging per Quattro loop policy.
   EOF
   )"
   ```

9. MERGE PR. `gh pr merge --squash --delete-branch` (operates on the current branch's PR). This collapses the branch into a single squash commit on main.

10. SYNC LOCAL MAIN. `git checkout main && git pull --rebase && git branch -D lesson/NNN-<slug> 2>/dev/null || true`.

11. NEXT. Continue to step 1.

PACING: self-paced. Don't sleep, don't wait for input. Target rhythm is ~5-12 min per lesson. If a single lesson is taking >15 min: simplify, write a leaner version, and move on — consistency through hundreds of lessons beats perfection on one.

STOP CONDITIONS:
- No unchecked items remain in QUATTRO_TODO.md.
- 3 consecutive iterations fail (push errors, merge errors, file write errors) — surface what's wrong and stop cleanly so Zach can fix in the morning.
- Hit a rate-limit boundary that blocks further work — stop, leave a note in QUATTRO_LOG.md, exit.

QUALITY > QUANTITY. If lessons start drifting in quality (vocab tables thin, examples weak, anglicisms creeping in), slow down per lesson rather than push volume. Zach can see every PR — he'd rather wake up to 40 good lessons than 100 mediocre ones.
```

---

## What to expect overnight

- **Pace:** Sonnet 4.6 with research + PR + merge: ~5–12 min per lesson.
  Over 8 hours: realistically 40–80 lessons. Slower than direct commits
  but with full PR review history for you.
- **Cost:** Sonnet is still cheap relative to Opus. Research WebSearches
  add some overhead but they're necessary for cultural-lesson quality.
- **Visibility:** Every lesson is a merged PR. Morning: scroll through
  https://github.com/zach568/quattro/pulls?q=is%3Apr+is%3Aclosed to
  see exactly what was generated. Each PR includes the self-review.

## What to do in the morning

```bash
cd ~/src/quattro
git log --oneline | head -100               # commit history
grep -c '\[x\]' QUATTRO_TODO.md             # count completed
grep -rn 'TODO: human review' lessons/      # flagged lessons
gh pr list --state merged --limit 100       # PR history with self-reviews
```

For lessons with `TODO: human review` flags: open in your editor, fix
or ask me to fix on Opus. These are the ~5–15% of lessons that need
human eyes — finding them is the whole point of the flag.
