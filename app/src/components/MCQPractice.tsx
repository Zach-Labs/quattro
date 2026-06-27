import { useEffect, useRef, useState } from 'react'
import type { MCQSet, MCQQuestion } from '../data/parseMCQ'

interface Props {
  set: MCQSet
  onBack: () => void
  onComplete: (score: number, total: number, section: '1A' | '1B') => void
}

function useTimer(initialSeconds: number, running: boolean) {
  const [remaining, setRemaining] = useState(initialSeconds)
  const ref = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!running) return
    ref.current = setInterval(() => {
      setRemaining((s) => Math.max(0, s - 1))
    }, 1000)
    return () => {
      if (ref.current) clearInterval(ref.current)
    }
  }, [running])

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')
  return { remaining, formatted: `${mm}:${ss}` }
}

type Phase = 'intro' | 'active' | 'review'

export function MCQPractice({ set, onBack, onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const { remaining, formatted } = useTimer(set.timeLimitSeconds, phase === 'active')

  const q: MCQQuestion | undefined = set.questions[current]

  // Auto-submit when time runs out
  useEffect(() => {
    if (phase === 'active' && remaining === 0) handleSubmit()
  }, [remaining, phase])

  function handleAnswer(letter: string) {
    setAnswers((prev) => ({ ...prev, [current]: letter }))
  }

  function toggleFlag() {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(current)) next.delete(current)
      else next.add(current)
      return next
    })
  }

  function handleSubmit() {
    let score = 0
    set.questions.forEach((q, i) => {
      if (answers[i] === q.answer) score++
    })
    onComplete(score, set.questions.length, set.section)
    setPhase('review')
  }

  const answered = Object.keys(answers).length
  const total = set.questions.length

  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
        <div className="max-w-lg w-full text-center">
          <div className="mb-2 text-xs uppercase tracking-widest text-brand-400">
            Section {set.section}
          </div>
          <h1 className="text-2xl font-bold text-zinc-100 mb-3">{set.title}</h1>
          <p className="text-zinc-500 mb-8">
            {total} questions · {Math.round(set.timeLimitSeconds / 60)} minutes ·{' '}
            {(set.timeLimitSeconds / total).toFixed(0)}s per question
          </p>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 text-left text-sm text-zinc-400 mb-8 space-y-2">
            <p>• Read each question and all choices before selecting.</p>
            <p>• Use the flag button to mark questions to revisit.</p>
            <p>• The timer counts down automatically — answers save as you go.</p>
            <p>• You can review all answers and see explanations after submitting.</p>
          </div>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl border border-zinc-700 text-zinc-400 hover:text-zinc-200 text-sm transition"
            >
              Back
            </button>
            <button
              onClick={() => setPhase('active')}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition"
            >
              Start →
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'review') {
    const score = set.questions.filter((q, i) => answers[i] === q.answer).length
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur px-6 py-3 flex justify-between items-center">
          <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition">
            ← Back
          </button>
          <div className="text-sm font-semibold text-zinc-200">
            Score: <span className="text-brand-400">{score}</span>/{total} ·{' '}
            {Math.round((score / total) * 100)}%
          </div>
        </div>
        <div className="mx-auto max-w-2xl px-6 py-10 space-y-8">
          <h2 className="text-xl font-bold">Review</h2>
          {set.questions.map((q, i) => {
            const selected = answers[i]
            const correct = q.answer
            const isRight = selected === correct
            return (
              <div
                key={i}
                className={`rounded-xl border p-5 ${isRight ? 'border-green-800/50 bg-green-950/20' : 'border-red-800/50 bg-red-950/20'}`}
              >
                <div className="flex items-start gap-2 mb-3">
                  <span className={`text-xs mt-0.5 font-bold ${isRight ? 'text-green-400' : 'text-red-400'}`}>
                    {isRight ? '✓' : '✗'}
                  </span>
                  <p className="text-sm text-zinc-200 font-medium">
                    {q.number}. {q.text}
                  </p>
                </div>
                <div className="space-y-1.5 mb-3 ml-4">
                  {q.choices.map((c) => {
                    const isCorrect = c.letter === correct
                    const isSelected = c.letter === selected
                    return (
                      <div
                        key={c.letter}
                        className={`text-sm px-3 py-1.5 rounded-lg ${
                          isCorrect
                            ? 'bg-green-900/40 text-green-300'
                            : isSelected
                            ? 'bg-red-900/40 text-red-300'
                            : 'text-zinc-500'
                        }`}
                      >
                        <span className="font-mono mr-2">{c.letter})</span>
                        {c.text}
                      </div>
                    )
                  })}
                </div>
                {q.explanation && (
                  <p className="text-xs text-zinc-500 ml-4 leading-relaxed">{q.explanation}</p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (!q) return null

  const timeIsLow = remaining < 300 // < 5 minutes

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Timer bar */}
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto max-w-2xl px-6 py-3 flex items-center justify-between gap-4">
          <button onClick={onBack} className="text-sm text-zinc-600 hover:text-zinc-400 transition">
            ✕
          </button>
          {/* Progress dots */}
          <div className="flex gap-1 flex-wrap max-w-xs">
            {set.questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2.5 h-2.5 rounded-full transition ${
                  i === current
                    ? 'bg-brand-400'
                    : answers[i]
                    ? flagged.has(i)
                      ? 'bg-yellow-500'
                      : 'bg-zinc-500'
                    : 'bg-zinc-800'
                }`}
              />
            ))}
          </div>
          <div className={`text-lg font-mono font-bold tabular-nums ${timeIsLow ? 'text-red-400' : 'text-zinc-300'}`}>
            {formatted}
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 mx-auto max-w-2xl w-full px-6 py-10">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs text-zinc-600 font-mono">
            Q {q.number} of {total} · {answered} answered
          </span>
          <button
            onClick={toggleFlag}
            className={`text-xs px-2 py-1 rounded transition ${
              flagged.has(current)
                ? 'text-yellow-400 bg-yellow-900/30'
                : 'text-zinc-600 hover:text-zinc-400'
            }`}
          >
            {flagged.has(current) ? '⚑ Flagged' : '⚐ Flag'}
          </button>
        </div>

        <p className="text-base text-zinc-100 font-medium mb-8 leading-7">{q.text}</p>

        <div className="space-y-3">
          {q.choices.map((c) => {
            const selected = answers[current] === c.letter
            return (
              <button
                key={c.letter}
                onClick={() => handleAnswer(c.letter)}
                className={`w-full flex items-start gap-4 px-5 py-4 rounded-xl border text-left transition ${
                  selected
                    ? 'border-brand-500 bg-brand-950/40 text-zinc-100'
                    : 'border-zinc-800 hover:border-zinc-600 text-zinc-300'
                }`}
              >
                <span className={`font-mono text-sm shrink-0 mt-0.5 ${selected ? 'text-brand-400' : 'text-zinc-600'}`}>
                  {c.letter})
                </span>
                <span className="text-sm leading-6">{c.text}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Bottom nav */}
      <div className="border-t border-zinc-800 px-6 py-4">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <button
            onClick={() => setCurrent((i) => Math.max(0, i - 1))}
            disabled={current === 0}
            className="px-4 py-2 rounded-lg border border-zinc-800 text-zinc-500 hover:text-zinc-300 text-sm disabled:opacity-30 transition"
          >
            ← Prev
          </button>
          {current === total - 1 ? (
            <button
              onClick={handleSubmit}
              className="px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition"
            >
              Submit ({answered}/{total} answered)
            </button>
          ) : (
            <button
              onClick={() => setCurrent((i) => Math.min(total - 1, i + 1))}
              className="px-4 py-2 rounded-lg border border-zinc-800 text-zinc-500 hover:text-zinc-300 text-sm transition"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
