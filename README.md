# Quattro

Personal AP Spanish Language and Culture self-study curriculum, built
for me (Zach), starting from zero Spanish, targeting a 5 on the exam.

## Why "Quattro"

Four core competencies of the exam: reading, listening, writing, speaking.
Also a nice name.

## What's here

```
quattro/
├── README.md           # this file
├── RESEARCH.md         # AP exam framework — themes, modes, scoring
├── STRATEGY.md         # how-to-learn methodology + exam-day tactics + supplements
├── TEMPLATE.md         # the per-lesson structure (loop reads this every iteration)
├── QUATTRO_TODO.md     # 250 numbered lessons; the loop's queue
├── QUATTRO_LOG.md      # append-only log of what the loop generated
├── LOOP_PROMPT.md      # what to paste into Claude Code to start the loop
├── lessons/            # the actual lessons (NNN-<slug>.md)
└── references/         # optionally: cloned reference repos for context
```

## How it works

1. The **TODO** is a checklist of every lesson, ordered by difficulty.
2. The **template** locks the structure of every lesson — vocab, grammar,
   cultural context, practice, answer key, audio script.
3. The **strategy doc** captures research-backed study methodology so
   lessons are written with the right techniques baked in.
4. The **loop** (started via `/loop` in Claude Code) reads the TODO,
   picks the next unchecked lesson, does WebSearch research on it,
   generates it on a branch following the template, opens a PR,
   self-reviews, merges, and moves on.
5. Use Sonnet for the loop — much cheaper/faster than Opus, no
   reasoning needed for content gen.

Every lesson lands as its own merged PR. Morning review: scroll
through GitHub's PR list to see exactly what got built and revert
any individual lesson if needed.

## Start the loop

Open Claude Code in this directory, then follow `LOOP_PROMPT.md`.
