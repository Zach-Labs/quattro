import { useEffect, useRef, useState } from 'react'
import type { MCQSet, MCQQuestion, AudioSource } from '../data/parseMCQ'
import { sortAdaptive, type QuestionHistory } from '../data/progress'

export interface QuestionResult {
  questionNumber: number
  correct: boolean
}

interface Props {
  set: MCQSet
  questionHistory: QuestionHistory
  onBack: () => void
  onComplete: (score: number, total: number, section: '1A' | '1B', results: QuestionResult[]) => void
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

function AudioPanel({ source }: { source: AudioSource }) {
  const [expanded, setExpanded] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  function speak() {
    if (!('speechSynthesis' in window)) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utt = new SpeechSynthesisUtterance(source.script)
    utt.lang = 'es-MX'
    utt.rate = 0.9
    utt.onend = () => setSpeaking(false)
    utt.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utt)
    setSpeaking(true)
  }

  useEffect(() => {
    return () => { window.speechSynthesis?.cancel() }
  }, [source])

  return (
    <div className="mb-6 rounded-xl border border-zinc-700 bg-zinc-900/60">
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-brand-300 uppercase tracking-wider">{source.title}</p>
          <p className="text-xs text-zinc-500 mt-0.5 truncate">{source.description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={speak}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              speaking
                ? 'bg-brand-700 text-white'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
            }`}
          >
            {speaking ? '⏹ Stop' : '▶ Play'}
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-300 bg-zinc-800 hover:bg-zinc-700 transition"
          >
            {expanded ? 'Hide transcript' : 'Show transcript'}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="border-t border-zinc-700 px-4 py-4">
          <pre className="text-xs text-zinc-400 whitespace-pre-wrap leading-relaxed font-sans">{source.script}</pre>
        </div>
      )}
    </div>
  )
}

type Phase = 'intro' | 'active' | 'review'

export function MCQPractice({ set, questionHistory, onBack, onComplete }: Props) {
  const [questions] = useState<MCQQuestion[]>(() =>
    sortAdaptive(set.questions, set.section, questionHistory),
  )
  const [phase, setPhase] = useState<Phase>('intro')
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const { remaining, formatted } = useTimer(set.timeLimitSeconds, phase === 'active')

  const q: MCQQuestion | undefined = questions[current]
  const total = questions.length

  useEffect(() => {
    if (phase === 'active' && remaining === 0) handleSubmit()
  }, [remaining, phase])

  function handleAnswer(letter: string) {
    if (!q) return
    setAnswers((prev) => ({ ...prev, [q.number]: letter }))
  }

  function toggleFlag() {
    if (!q) return
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(q.number)) next.delete(q.number)
      else next.add(q.number)
      return next
    })
  }

  function handleSubmit() {
    const results: QuestionResult[] = questions.map((question) => ({
      questionNumber: question.number,
      correct: answers[question.number] === question.answer,
    }))
    const score = results.filter((r) => r.correct).length
    onComplete(score, total, set.section, results)
    setPhase('review')
  }

  function getAudioSource(questionNumber: number): AudioSource | undefined {
    return set.audioSources?.find(
      (s) => questionNumber >= s.questionStart && questionNumber <= s.questionEnd,
    )
  }

  const answered = Object.keys(answers).length

  // ─── Intro ────────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    const dueCount = questions.filter((question) => {
      const rec = questionHistory[`${set.section}-${question.number}`]
      return rec && rec.wrongCount > 0
    }).length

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
          {dueCount > 0 && (
            <div className="mb-6 rounded-xl border border-amber-800/50 bg-amber-950/20 px-5 py-3 text-sm text-amber-300">
              {dueCount} previously missed question{dueCount > 1 ? 's' : ''} prioritized first
            </div>
          )}
          {set.section === '1B' && (
            <div className="mb-6 rounded-xl border border-brand-800/50 bg-brand-950/20 px-5 py-3 text-sm text-brand-300 text-left">
              <p className="font-semibold mb-1">Listening section</p>
              <p>Each group of questions has an audio passage. Use the <strong>▶ Play</strong> button to hear the passage, or <strong>Show transcript</strong> to read along.</p>
            </div>
          )}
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

  // ─── Review ───────────────────────────────────────────────────────────────
  if (phase === 'review') {
    const score = questions.filter((question) => answers[question.number] === question.answer).length
    const reviewOrder = [...questions].sort((a, b) => {
      const aRight = answers[a.number] === a.answer
      const bRight = answers[b.number] === b.answer
      if (aRight === bRight) return 0
      return aRight ? 1 : -1
    })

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
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Review</h2>
            <span className="text-xs text-zinc-600">Wrong answers shown first</span>
          </div>
          {reviewOrder.map((question) => {
            const selected = answers[question.number]
            const correct = question.answer
            const isRight = selected === correct
            const rec = questionHistory[`${set.section}-${question.number}`]
            const audioSrc = getAudioSource(question.number)
            return (
              <div
                key={question.number}
                className={`rounded-xl border p-5 ${isRight ? 'border-green-800/50 bg-green-950/20' : 'border-red-800/50 bg-red-950/20'}`}
              >
                {audioSrc && (
                  <p className="text-xs text-zinc-600 mb-2">{audioSrc.title}</p>
                )}
                <div className="flex items-start gap-2 mb-3">
                  <span className={`text-xs mt-0.5 font-bold ${isRight ? 'text-green-400' : 'text-red-400'}`}>
                    {isRight ? '✓' : '✗'}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-zinc-200 font-medium">
                      {question.number}. {question.text}
                    </p>
                    {!isRight && rec && rec.wrongCount > 1 && (
                      <p className="text-xs text-red-400/70 mt-0.5">
                        Missed {rec.wrongCount}× total — keep drilling this one
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5 mb-3 ml-4">
                  {question.choices.map((c) => {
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
                {question.explanation && (
                  <p className="text-xs text-zinc-500 ml-4 leading-relaxed">{question.explanation}</p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // ─── Active ───────────────────────────────────────────────────────────────
  if (!q) return null

  const timeIsLow = remaining < 300
  const rec = questionHistory[`${set.section}-${q.number}`]
  const audioSource = getAudioSource(q.number)

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto max-w-2xl px-6 py-3 flex items-center justify-between gap-4">
          <button onClick={onBack} className="text-sm text-zinc-600 hover:text-zinc-400 transition">
            ✕
          </button>
          <div className="flex gap-1 flex-wrap max-w-xs">
            {questions.map((dotQ, i) => (
              <button
                key={dotQ.number}
                onClick={() => setCurrent(i)}
                className={`w-2.5 h-2.5 rounded-full transition ${
                  i === current
                    ? 'bg-brand-400'
                    : answers[dotQ.number]
                    ? flagged.has(dotQ.number)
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

      <div className="flex-1 mx-auto max-w-2xl w-full px-6 py-10">
        {audioSource && <AudioPanel source={audioSource} />}

        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-600 font-mono">
              Q {current + 1}/{total} · {answered} answered
            </span>
            {rec && rec.wrongCount > 0 && (
              <span className="text-xs text-amber-500/80 bg-amber-950/30 px-2 py-0.5 rounded-full">
                Missed {rec.wrongCount}× before
              </span>
            )}
          </div>
          <button
            onClick={toggleFlag}
            className={`text-xs px-2 py-1 rounded transition ${
              flagged.has(q.number)
                ? 'text-yellow-400 bg-yellow-900/30'
                : 'text-zinc-600 hover:text-zinc-400'
            }`}
          >
            {flagged.has(q.number) ? '⚑ Flagged' : '⚐ Flag'}
          </button>
        </div>

        <p className="text-base text-zinc-100 font-medium mb-8 leading-7">{q.text}</p>

        <div className="space-y-3">
          {q.choices.map((c) => {
            const selected = answers[q.number] === c.letter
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
