import { useMemo, useState } from 'react'
import type { VocabEntry } from '../data/progress'
import type { WarmupQuestion } from '../data/warmupQuestions'
import { getWarmupTier } from '../data/warmupQuestions'

interface ShuffledQuestion {
  original: WarmupQuestion
  choices: { letter: 'A' | 'B' | 'C' | 'D'; text: string }[]
  answer: 'A' | 'B' | 'C' | 'D'
}

function shuffleQuestion(q: WarmupQuestion): ShuffledQuestion {
  const correctText = q.choices.find((c) => c.letter === q.answer)!.text
  const texts = [...q.choices.map((c) => c.text)]
  // Fisher-Yates shuffle
  for (let i = texts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[texts[i], texts[j]] = [texts[j], texts[i]]
  }
  const letters = (['A', 'B', 'C', 'D'] as const).slice(0, texts.length)
  const choices = letters.map((letter, i) => ({ letter, text: texts[i] }))
  const answer = choices.find((c) => c.text === correctText)!.letter
  return { original: q, choices, answer }
}

interface Props {
  questions: WarmupQuestion[]
  vocabItems: VocabEntry[]
  pendingCount: number
  totalCompleted: number
  modeLabel?: string  // shown in intro when mode != gate
  onComplete: (vocabResults: { word: string; known: boolean }[]) => void
  onExit: () => void
}

type Phase = 'intro' | 'question' | 'vocab' | 'summary'

export function DailyLesson({ questions, vocabItems, pendingCount, totalCompleted, modeLabel, onComplete, onExit }: Props) {
  // Shuffle all questions once on mount so answer positions are randomized
  const shuffled = useMemo(() => questions.map(shuffleQuestion), [questions])

  const [phase, setPhase] = useState<Phase>('intro')
  const [qIndex, setQIndex] = useState(0)
  const [vocabIndex, setVocabIndex] = useState(0)
  const [selected, setSelected] = useState<'A' | 'B' | 'C' | 'D' | null>(null)
  const [vocabFlipped, setVocabFlipped] = useState(false)
  const [score, setScore] = useState(0)
  const [vocabResults, setVocabResults] = useState<{ word: string; known: boolean }[]>([])

  const tier = getWarmupTier(totalCompleted)
  const tierLabel = tier === 1 ? 'Beginner' : tier === 2 ? 'Novice' : 'Intermediate'
  const totalItems = shuffled.length + vocabItems.length
  const progressDone =
    phase === 'intro' ? 0
    : phase === 'question' ? qIndex
    : phase === 'vocab' ? shuffled.length + vocabIndex
    : totalItems

  // ── Intro ────────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex justify-end">
          <button onClick={onExit} className="text-sm text-zinc-600 hover:text-zinc-400 transition">✕ Exit</button>
        </div>
        <div className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center">
          <div className="text-xs uppercase tracking-widest text-brand-400 mb-3">Daily Warm-up</div>
          <h1 className="text-3xl font-bold text-zinc-100 mb-2">
            {pendingCount > 1 ? `${pendingCount} sessions owed` : "Time to warm up"}
          </h1>
          <p className="text-zinc-500 mb-1">
            {shuffled.length} question{shuffled.length !== 1 ? 's' : ''}
            {vocabItems.length > 0 ? ` + ${vocabItems.length} vocab` : ''} · no timer · instant feedback
          </p>
          <p className="text-xs text-zinc-600 mb-2">Level: {tierLabel}</p>
          {modeLabel && (
            <p className="text-xs text-brand-400/70 mb-6">{modeLabel}</p>
          )}
          {pendingCount > 1 && (
            <p className="text-xs text-amber-400/70 mb-4">
              This counts as 1 of {pendingCount} owed sessions
            </p>
          )}
          {vocabItems.length > 0 && (
            <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-left">
              <p className="text-xs text-zinc-500 mb-2">Vocab on deck:</p>
              <div className="flex flex-wrap gap-2">
                {vocabItems.map((v) => (
                  <span key={v.word} className="text-xs bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full">
                    {v.word}
                    {v.unknownCount > 0 && <span className="text-red-400 ml-1">✗{v.unknownCount}</span>}
                  </span>
                ))}
              </div>
            </div>
          )}
          <button
            onClick={() => setPhase(shuffled.length > 0 ? 'question' : vocabItems.length > 0 ? 'vocab' : 'summary')}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition"
          >
            Start →
          </button>
        </div>
        </div>
      </div>
    )
  }

  // ── Question phase ────────────────────────────────────────────────────────
  if (phase === 'question') {
    const sq = shuffled[qIndex]
    if (!sq) return null
    const revealed = selected !== null
    const isCorrect = selected === sq.answer

    function pick(letter: 'A' | 'B' | 'C' | 'D') {
      if (revealed) return
      setSelected(letter)
      if (letter === sq.answer) setScore((s) => s + 1)
    }

    function advance() {
      setSelected(null)
      const next = qIndex + 1
      if (next < shuffled.length) {
        setQIndex(next)
      } else if (vocabItems.length > 0) {
        setPhase('vocab')
      } else {
        setPhase('summary')
      }
    }

    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center gap-4">
          <button onClick={onExit} className="text-sm text-zinc-600 hover:text-zinc-400 transition shrink-0">✕</button>
          <span className="text-xs text-zinc-600 uppercase tracking-wider shrink-0">Daily Warm-up · {tierLabel}</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-300"
              style={{ width: `${(progressDone / totalItems) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-600 tabular-nums">{qIndex + 1}/{totalItems}</span>
        </div>

        <div className="flex-1 mx-auto max-w-xl w-full px-6 py-10">
          <p className="text-lg font-semibold text-zinc-100 leading-7 mb-8">{sq.original.question}</p>

          <div className="space-y-3">
            {sq.choices.map((c) => {
              let cls = 'border-zinc-800 hover:border-zinc-600 text-zinc-300 cursor-pointer'
              if (revealed) {
                if (c.letter === sq.answer) cls = 'border-green-600 bg-green-950/30 text-green-200 cursor-default'
                else if (c.letter === selected) cls = 'border-red-600 bg-red-950/30 text-red-300 cursor-default'
                else cls = 'border-zinc-800 text-zinc-600 cursor-default'
              }
              return (
                <button
                  key={c.letter}
                  onClick={() => pick(c.letter)}
                  disabled={revealed}
                  className={`w-full flex items-start gap-4 px-5 py-4 rounded-xl border text-left transition ${cls}`}
                >
                  <span className="font-mono text-sm shrink-0 mt-0.5">{c.letter})</span>
                  <span className="text-sm leading-6">{c.text}</span>
                </button>
              )
            })}
          </div>

          {revealed && (
            <div className={`mt-6 rounded-xl p-5 ${isCorrect ? 'bg-green-950/30 border border-green-800/40' : 'bg-red-950/20 border border-red-800/40'}`}>
              <p className={`text-sm font-semibold mb-2 ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                {isCorrect ? '✓ Correct!' : `✗ The answer is ${sq.answer}`}
              </p>
              <p className="text-sm text-zinc-400 leading-relaxed">{sq.original.explanation}</p>
              <button
                onClick={advance}
                className="mt-4 w-full py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition"
              >
                {qIndex + 1 < shuffled.length || vocabItems.length > 0 ? 'Next →' : 'See results →'}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Vocab phase ───────────────────────────────────────────────────────────
  if (phase === 'vocab') {
    const entry = vocabItems[vocabIndex]
    if (!entry) return null

    function markKnown(known: boolean) {
      setVocabResults((prev) => [...prev, { word: entry.word, known }])
      setVocabFlipped(false)
      const next = vocabIndex + 1
      if (next < vocabItems.length) {
        setVocabIndex(next)
      } else {
        setPhase('summary')
      }
    }

    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center gap-4">
          <button onClick={onExit} className="text-sm text-zinc-600 hover:text-zinc-400 transition shrink-0">✕</button>
          <span className="text-xs text-zinc-600 uppercase tracking-wider shrink-0">Vocab Flashcard</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all duration-300"
              style={{ width: `${(progressDone / totalItems) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-600 tabular-nums">{progressDone + 1}/{totalItems}</span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <p className="text-xs text-zinc-600 uppercase tracking-wider mb-6">What does this mean?</p>
          <div
            className="w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900/60 p-10 text-center cursor-pointer select-none hover:border-zinc-500 transition"
            onClick={() => setVocabFlipped(true)}
          >
            <p className="text-4xl font-bold text-zinc-100 mb-3">{entry.word}</p>
            {!vocabFlipped
              ? <p className="text-sm text-zinc-600">Tap to reveal — think first</p>
              : <p className="text-sm text-zinc-400 italic">How did you do? Check your lessons for context.</p>
            }
            {entry.unknownCount > 1 && (
              <p className="text-xs text-amber-500/70 mt-3">Missed {entry.unknownCount}× before</p>
            )}
          </div>

          {vocabFlipped && (
            <div className="flex gap-4 mt-8 w-full max-w-sm">
              <button
                onClick={() => markKnown(false)}
                className="flex-1 py-3 rounded-xl border border-red-800/60 bg-red-950/20 text-red-300 text-sm font-semibold hover:bg-red-950/40 transition"
              >
                ✗ Didn't know it
              </button>
              <button
                onClick={() => markKnown(true)}
                className="flex-1 py-3 rounded-xl border border-green-800/60 bg-green-950/20 text-green-300 text-sm font-semibold hover:bg-green-950/40 transition"
              >
                ✓ Got it
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  const remaining = Math.max(0, pendingCount - 1)
  const pct = shuffled.length > 0 ? Math.round((score / shuffled.length) * 100) : null

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="text-5xl mb-4">
          {remaining === 0 ? '✅' : pct !== null && pct === 100 ? '🎯' : '📚'}
        </div>
        <h1 className="text-2xl font-bold text-zinc-100 mb-4">Warm-up complete</h1>

        {pct !== null && (
          <div className="mb-2">
            <span className={`text-4xl font-bold ${pct >= 80 ? 'text-green-400' : pct >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
              {score}/{shuffled.length}
            </span>
            <span className="text-zinc-500 text-sm ml-2">correct ({pct}%)</span>
          </div>
        )}
        {vocabItems.length > 0 && (
          <p className="text-zinc-500 text-sm mb-2">
            Vocab: {vocabResults.filter((r) => r.known).length}/{vocabItems.length} known
          </p>
        )}

        <p className="text-zinc-600 text-sm mt-3 mb-8">
          {remaining > 0
            ? `${remaining} more session${remaining > 1 ? 's' : ''} to fully unlock · keep going`
            : `All modules unlocked · session ${totalCompleted + 1} done`}
        </p>

        <button
          onClick={() => onComplete(vocabResults)}
          className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition"
        >
          {remaining > 0 ? 'Next session →' : 'Go to dashboard →'}
        </button>
      </div>
    </div>
  )
}
