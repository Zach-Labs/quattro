# LOOP_PROMPT.md — what to paste tonight

Open Claude Code in `~/src/quattro`. **Switch to Sonnet first** (much
faster + cheaper for bulk content gen, no Opus reasoning needed here):

```
/model sonnet
```

Then paste this:

---

```
/loop You are generating AP Spanish Language and Culture lessons for the Quattro curriculum. Use Sonnet 4.6 throughout (not Opus) — content generation, not reasoning. Work in /Users/collideintern/src/quattro.

Each iteration:
1. Read QUATTRO_TODO.md. Find the lowest-numbered unchecked item (line starting with "- [ ] NNN — slug").
2. If no unchecked items remain, stop the loop and report total lessons generated.
3. Read TEMPLATE.md (lesson structure) and RESEARCH.md (exam framework) into context.
4. Generate the full lesson and write it to lessons/NNN-<slug>.md following TEMPLATE.md EXACTLY. Every required section must be present.
5. Quality check before writing:
   - All Spanish accurate, standard Latin American by default.
   - IPA included for every vocabulary entry.
   - Practice items have unambiguous answers.
   - No anglicisms.
   - For lessons 151+, tie content to the 6 AP themes explicitly in the cultural-context section.
   - If unsure of a fact/conjugation/cultural detail, write `<!-- TODO: human review — <reason> -->` inline and continue. Do NOT fabricate confidently.
6. Append a line to QUATTRO_LOG.md: `NNN | <title> | <ISO timestamp> | <word count of lesson>`. Create the log file if it doesn't exist.
7. Run: git add lessons/NNN-<slug>.md QUATTRO_TODO.md QUATTRO_LOG.md && git commit -m "lesson NNN: <title>" && git push
8. ONLY AFTER the commit succeeds, replace `- [ ] NNN —` with `- [x] NNN —` for this item in QUATTRO_TODO.md and amend the commit (or commit again — either fine).
9. Continue to the next iteration.

Self-pace. Do not wait for user input. Goal is volume + consistency. If a single lesson is taking >15 min, simplify and move on — quality through the template is more important than perfection on any one lesson.

Stop the loop if:
- No unchecked items remain.
- Three consecutive iterations fail (git push errors, file write errors, etc.) — surface the error and stop so Zach can fix in the morning.
```

---

## What to expect overnight

- **Pace:** Sonnet 4.6 generates a lesson in ~3–8 minutes. Over 8 hours,
  expect 60–120 lessons completed. The TODO has 250; the loop will work
  through them in numeric order so you finish foundations + building
  tiers and dig into intermediate by morning.
- **Cost:** Sonnet rate-limits separately from Opus and is dramatically
  cheaper per lesson. Should be a much smaller dent in 📅 than running
  Opus would be.
- **Crash recovery:** Each lesson is its own commit + push. If something
  dies, `git log --oneline` shows exactly where it stopped. Re-fire the
  same loop prompt in the morning to resume from the next unchecked item.
- **Quality variance:** Sonnet on Spanish is good, not native. Expect
  ~5–15% of lessons to have a `<!-- TODO: human review -->` flag.
  These are gold — they're the lessons that genuinely need a human
  (or a quick Opus review pass). Don't fix them mid-loop, just batch
  them in the morning.

## What to do in the morning

```bash
cd ~/src/quattro
git log --oneline | head -50            # see what got built
grep -c '\[x\]' QUATTRO_TODO.md         # count completed lessons
grep -rn 'TODO: human review' lessons/  # see lessons needing human eyes
```

Then either keep running the loop on Sonnet for the rest of the queue,
or switch to Opus for a review/upgrade pass on the flagged lessons.
