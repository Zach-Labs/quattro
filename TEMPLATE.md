# Lesson Template — required structure

Every lesson file in `lessons/` MUST follow this exact structure. The
loop reads this file every iteration to keep output consistent across
hundreds of lessons.

**Filename:** `NNN-<kebab-slug>.md` (e.g. `001-alphabet-pronunciation.md`,
`042-preterite-vs-imperfect.md`).

---

## The required structure

```markdown
# Lesson NNN — <Title in English>

**CEFR level:** <A1 | A1+ | A2 | A2+ | B1 | B1+ | B2 | B2+>
**Prerequisites:** Lessons NNN, NNN (or "None" for lesson 001)
**AP themes touched:** <comma-separated list from RESEARCH.md, or "None — foundational">
**Estimated study time:** <15-45 min>

## Objective

<One sentence. What can the learner do after this lesson that they
couldn't before? Use a verb: "conjugate," "distinguish," "construct,"
"recognize," etc.>

## Vocabulary

| Spanish | IPA | English | Example sentence (Spanish — English) |
|---|---|---|---|
| word1 | /ipa1/ | gloss | Sentence in Spanish. — English translation. |
| word2 | /ipa2/ | gloss | Sentence in Spanish. — English translation. |
| ... (10–20 entries) | | | |

## Grammar focus

<Heading: name of the concept (e.g., "Present-tense -ar verb conjugation")>

<2–4 short paragraphs explaining the concept in plain English. Use
**bold** for key terms. Show conjugation tables when relevant.>

**Examples:**
1. Spanish sentence. — English translation. (Note any relevance.)
2. Spanish sentence. — English translation.
3. Spanish sentence. — English translation.

## Cultural context

<Only include this section if the lesson ties to one of the 6 AP themes
OR introduces a culturally-specific word/concept. Otherwise omit
entirely. 1–3 paragraphs. Name specific countries/regions when
possible — vague "Latin American culture" is not useful.>

## Practice

### Part A — Fill in the blank (5 items)

1. ____ (vocab/grammar). _Hint if needed._
2. ____ (vocab/grammar). _Hint if needed._
3. ____ (vocab/grammar). _Hint if needed._
4. ____ (vocab/grammar). _Hint if needed._
5. ____ (vocab/grammar). _Hint if needed._

### Part B — Translation (3 items, English → Spanish)

1. English sentence.
2. English sentence.
3. English sentence.

### Part C — Short writing prompt

<One open prompt requiring 3–5 sentences in Spanish on a topic that
uses the lesson's vocabulary + grammar.>

## Answer key

### Part A
1. answer — brief explanation
2. answer — brief explanation
3. answer — brief explanation
4. answer — brief explanation
5. answer — brief explanation

### Part B
1. Spanish answer. — note on tricky bits.
2. Spanish answer. — note on tricky bits.
3. Spanish answer. — note on tricky bits.

### Part C
<Sample strong response in Spanish, 3–5 sentences. Mention what makes
it score well (uses the target grammar, varied vocab, etc.). No answer
key needed for the open prompt itself — just the model response.>

## Audio script (record later)

<Plain Spanish text the learner will eventually record / hear read
aloud. Should be ~30–90 seconds when read at natural pace. Reinforces
this lesson's vocabulary + grammar. Mark **slow** vs **natural** pace
sections with `[slow]` and `[natural]` headers if useful.>

## Notes for next lesson

<Optional. If this lesson sets up a concept for a future lesson,
mention it here. Keeps the curriculum coherent.>
```

---

## Quality rules (the loop must follow these)

1. **All Spanish must be accurate.** Standard Latin American Spanish
   by default. If using regional forms (vos, vosotros), mark them
   explicitly with the region.
2. **IPA for every vocab entry.** Use standard IPA, not approximate
   English phonetics.
3. **Examples must be original, simple, and reinforce the lesson.**
   No idioms learners haven't seen yet; no grammar from future lessons
   sneaking in.
4. **Practice items must have an unambiguous answer** (Part A & B).
   No "well, it could also be X" — pick a clear correct answer.
5. **No anglicisms.** Verify each Spanish sentence reads naturally.
6. **Cultural context must name specific countries/regions** when
   present. "In Mexico" beats "In Latin America."
7. **For lessons 151+ (AP-tailored), tie every section to one of the
   6 AP themes** explicitly in the cultural-context paragraph.
8. **Mark uncertainty.** If unsure about a fact, conjugation, or
   cultural detail, write `<!-- TODO: human review — <reason> -->`
   inline and continue. Don't fabricate confidently.
