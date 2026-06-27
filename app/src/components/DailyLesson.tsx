import { useState } from 'react'
import type { DailyMCQItem, VocabEntry } from '../data/progress'

interface Props {
  mcqItems: DailyMCQItem[]
  vocabItems: VocabEntry[]           // weak vocab to drill (shown after MCQ)
  pendingCount: number               // total still owed before this session
  totalCompleted: number
  onComplete: (
    mcqResults: { section: '1A' | '1B'; questionNumber: number; correct: boolean }[],
    vocabResults: { word: string; known: boolean }[],
  ) => void
}

type Phase = 'intro' | 'mcq' | 'vocab' | 'summary'

export function DailyLesson({ mcqItems, vocabItems, pendingCount, totalCompleted, onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [mcqIndex, setMcqIndex] = useState(0)
  const [vocabIndex, setVocabIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [vocabFlipped, setVocabFlipped] = useState(false)

  const [mcqResults, setMcqResults] = useState<
    { section: '1A' | '1B'; questionNumber: number; correct: boolean }[]
  >([])
  const [vocabResults, setVocabResults] = useState<{ word: string; known: boolean }[]>([])

  const totalItems = mcqItems.length + vocabItems.length
  const progressDone =
    phase === 'intro' ? 0 :
    phase === 'mcq' ? mcqIndex :
    phase === 'vocab' ? mcqItems.length + vocabIndex :
    totalItems

  // ─── Intro ────────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center">
          <div className="text-xs uppercase tracking-widest text-brand-400 mb-3">Daily Warm-up</div>
          <h1 className="text-3xl font-bold text-zinc-100 mb-2">
            {pendingCount > 1 ? `${pendingCount} sessions owed` : "Today's lesson"}
          </h1>
          <p className="text-zinc-500 mb-2">
            {totalItems} item{totalItems !== 1 ? 's' : ''} · no timer · instant feedback
          </p>
          {pendingCount > 1 && (
            <p className="text-xs text-amber-400/80 mb-6">
              Complete this to reduce your backlog to {pendingCount - 1}
            </p>
          )}
          {vocabItems.length > 0 && (
            <div className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-left">
              <p className="text-xs text-zinc-500 mb-2">Today includes vocab you're drilling:</p>
              <div className="flex flex-wrap gap-2">
                {vocabItems.map((v) => (
                  <span key={v.word} className="text-xs bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-full">
                    {v.word}
                    {v.unknownCount > 0 && (
                      <span className="text-red-400 ml-1">✗{v.unknownCount}</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
          <button
            onClick={() => {
              if (mcqItems.length > 0) setPhase('mcq')
              else if (vocabItems.length > 0) setPhase('vocab')
              else setPhase('summary')
            }}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition"
          >
            Start warm-up →
          </button>
        </div>
      </div>
    )
  }

  // ─── MCQ phase ────────────────────────────────────────────────────────────
  if (phase === 'mcq') {
    const item = mcqItems[mcqIndex]
    if (!item) return null
    const { question, section } = item
    const revealed = selected !== null
    const isCorrect = selected === question.answer

    function pickAnswer(letter: string) {
      if (revealed) return
      setSelected(letter)
      const correct = letter === question.answer
      setMcqResults((prev) => [...prev, { section, questionNumber: question.number, correct }])
    }

    function advance() {
      setSelected(null)
      const next = mcqIndex + 1
      if (next < mcqItems.length) {
        setMcqIndex(next)
      } else if (vocabItems.length > 0) {
        setPhase('vocab')
      } else {
        setPhase('summary')
      }
    }

    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        {/* Header */}
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center gap-4">
          <span className="text-xs text-zinc-600 uppercase tracking-wider">Daily Warm-up</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all"
              style={{ width: `${(progressDone / totalItems) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-600 tabular-nums">{progressDone + 1}/{totalItems}</span>
        </div>

        {/* Question */}
        <div className="flex-1 mx-auto max-w-xl w-full px-6 py-10">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-xs text-zinc-600 font-mono">Section {section}</span>
            {question.number && (() => {
              // Show weak history badge if this question has prior misses
              return null // history not passed here; badge shown in MCQPractice
            })()}
          </div>
          <p className="text-base font-medium text-zinc-100 leading-7 mb-8">{question.text}</p>

          <div className="space-y-3">
            {question.choices.map((c) => {
              let cls = 'border-zinc-800 hover:border-zinc-600 text-zinc-300'
              if (revealed) {
                if (c.letter === question.answer) cls = 'border-green-600 bg-green-950/30 text-green-200'
                else if (c.letter === selected) cls = 'border-red-600 bg-red-950/30 text-red-300'
                else cls = 'border-zinc-800 text-zinc-600'
              } else if (selected === c.letter) {
                cls = 'border-brand-500 bg-brand-950/40 text-zinc-100'
              }

              return (
                <button
                  key={c.letter}
                  onClick={() => pickAnswer(c.letter)}
                  disabled={revealed}
                  className={`w-full flex items-start gap-4 px-5 py-4 rounded-xl border text-left transition ${cls}`}
                >
                  <span className="font-mono text-sm shrink-0 mt-0.5">{c.letter})</span>
                  <span className="text-sm leading-6">{c.text}</span>
                </button>
              )
            })}
          </div>

          {/* Reveal */}
          {revealed && (
            <div className={`mt-6 rounded-xl p-4 ${isCorrect ? 'bg-green-950/30 border border-green-800/40' : 'bg-red-950/20 border border-red-800/40'}`}>
              <p className={`text-sm font-semibold mb-1 ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                {isCorrect ? '✓ Correct' : `✗ The answer is ${question.answer}`}
              </p>
              {question.explanation && (
                <p className="text-xs text-zinc-400 leading-relaxed">{question.explanation}</p>
              )}
              <button
                onClick={advance}
                className="mt-4 w-full py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition"
              >
                {mcqIndex + 1 < mcqItems.length || vocabItems.length > 0 ? 'Next →' : 'See results →'}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // ─── Vocab flashcard phase ─────────────────────────────────────────────────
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
          <span className="text-xs text-zinc-600 uppercase tracking-wider">Vocab Flashcard</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-brand-500 rounded-full transition-all"
              style={{ width: `${(progressDone / totalItems) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-600 tabular-nums">{progressDone + 1}/{totalItems}</span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <p className="text-xs text-zinc-600 uppercase tracking-wider mb-6">What does this mean?</p>

          <div
            className="w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900/60 p-10 text-center cursor-pointer select-none transition hover:border-zinc-500"
            onClick={() => setVocabFlipped(true)}
          >
            <p className="text-4xl font-bold text-zinc-100 mb-3">{entry.word}</p>
            {!vocabFlipped ? (
              <p className="text-sm text-zinc-600">Tap to reveal — try to recall first</p>
            ) : (
              <p className="text-sm text-zinc-400 italic mt-2">
                Check your textbook or lesson notes for the definition
              </p>
            )}
            {entry.unknownCount > 1 && (
              <p className="text-xs text-amber-500/70 mt-3">You've missed this {entry.unknownCount}× before</p>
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

  // ─── Summary ──────────────────────────────────────────────────────────────
  const mcqCorrect = mcqResults.filter((r) => r.correct).length
  const vocabKnown = vocabResults.filter((r) => r.known).length
  const remaining = Math.max(0, pendingCount - 1)

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="text-5xl mb-4">{mcqCorrect === mcqItems.length && vocabItems.length === 0 ? '🎯' : remaining === 0 ? '✅' : '📚'}</div>
        <h1 className="text-2xl font-bold text-zinc-100 mb-2">Warm-up complete</h1>

        {mcqItems.length > 0 && (
          <p className="text-zinc-400 mb-1">
            MCQ: <span className={mcqCorrect === mcqItems.length ? 'text-green-400' : 'text-brand-400'}>{mcqCorrect}/{mcqItems.length}</span> correct
          </p>
        )}
        {vocabItems.length > 0 && (
          <p className="text-zinc-400 mb-1">
            Vocab: <span className="text-brand-400">{vocabKnown}/{vocabItems.length}</span> known
          </p>
        )}

        <p className="text-zinc-600 text-sm mt-2 mb-8">
          {remaining > 0
            ? `${remaining} session${remaining > 1 ? 's' : ''} still owed — complete to fully unlock`
            : `Dashboard unlocked · streak: ${totalCompleted + 1} total`}
        </p>

        <button
          onClick={() => onComplete(mcqResults, vocabResults)}
          className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition"
        >
          {remaining > 0 ? 'Continue to next session →' : 'Go to dashboard →'}
        </button>
      </div>
    </div>
  )
}
