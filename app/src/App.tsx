import { useEffect, useState } from 'react'
import { lessons, getLessonByNumber } from './data/lessons'
import { readingSet, listeningSet } from './data/mcqSets'
import {
  loadProgress,
  saveProgress,
  addMCQResult,
  recordQuestionResult,
  getDomainAccuracy,
  accuracyToRating,
  syncDailyStreak,
  completeDailyLesson,
  bankDailySession,
  reviewDailySession,
  markVocabResult,
  type LessonCompletion,
} from './data/progress'
import { getWarmupQuestions } from './data/warmupQuestions'
import { LessonIndex } from './components/LessonIndex'
import { LessonReader } from './components/LessonReader'
import { MCQPractice } from './components/MCQPractice'
import { Dashboard } from './components/Dashboard'
import { ExamSimulation } from './components/ExamSimulation'
import { DailyLesson } from './components/DailyLesson'
import { EmailReply } from './components/EmailReply'
import { SimulatedConversation } from './components/SimulatedConversation'

const EXAM_DATE = new Date('2027-05-11T08:00:00')
const TARGET_SCORE = 4

type DailyMode = 'gate' | 'review' | 'bank'

type View =
  | { kind: 'home' }
  | { kind: 'daily-lesson'; mode: DailyMode }
  | { kind: 'lesson-index' }
  | { kind: 'lesson'; number: number }
  | { kind: 'mcq-reading' }
  | { kind: 'mcq-listening' }
  | { kind: 'dashboard' }
  | { kind: 'exam' }
  | { kind: 'email-reply' }
  | { kind: 'conversation' }

function useCountdown(target: Date) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  const ms = target.getTime() - now.getTime()
  const days = Math.max(0, Math.floor(ms / 86_400_000))
  const hours = Math.max(0, Math.floor((ms % 86_400_000) / 3_600_000))
  const minutes = Math.max(0, Math.floor((ms % 3_600_000) / 60_000))
  const seconds = Math.max(0, Math.floor((ms % 60_000) / 1_000))
  return { days, hours, minutes, seconds }
}

const GATED_IDS = new Set(['dashboard', 'reading', 'listening', 'exam', 'lessons', 'email', 'conversation'])

interface HomeProps {
  onNavigate: (v: View) => void
  pendingCount: number
  bankedSessions: number
}

function Home({ onNavigate, pendingCount, bankedSessions }: HomeProps) {
  const { days, hours, minutes, seconds } = useCountdown(EXAM_DATE)
  const isLocked = pendingCount > 0

  const practiceModules = [
    {
      id: 'dashboard',
      title: 'Progress Dashboard',
      subtitle: 'Mock exam scores · skill ratings · AP estimate',
      status: 'ready',
      view: { kind: 'dashboard' } as View,
    },
    {
      id: 'lessons',
      title: 'Lesson Library',
      subtitle: `${lessons.length} lessons · Foundation through AP Exam Prep`,
      status: 'ready',
      view: { kind: 'lesson-index' } as View,
    },
    {
      id: 'reading',
      title: 'Interpretive Reading',
      subtitle: `${readingSet.questions.length} questions · 40 min`,
      status: 'ready',
      view: { kind: 'mcq-reading' } as View,
    },
    {
      id: 'listening',
      title: 'Interpretive Listening',
      subtitle: `${listeningSet.questions.length} questions · 55 min`,
      status: 'ready',
      view: { kind: 'mcq-listening' } as View,
    },
    {
      id: 'email',
      title: 'Email Reply',
      subtitle: 'Interpersonal Writing · 15 min · 3 prompts',
      status: 'ready',
      view: { kind: 'email-reply' } as View,
    },
    {
      id: 'conversation',
      title: 'Simulated Conversation',
      subtitle: 'Interpersonal Speaking · 5 turns · 20 sec each',
      status: 'ready',
      view: { kind: 'conversation' } as View,
    },
    { id: 'essay', title: 'Argumentative Essay', subtitle: 'Presentational Writing · 55 min · 3 sources', status: 'coming soon', view: null },
    { id: 'culture', title: 'Cultural Comparison', subtitle: 'Presentational Speaking · 2 min', status: 'coming soon', view: null },
    {
      id: 'exam',
      title: 'Full Exam Simulation',
      subtitle: 'All sections · ~3 hours · Scored /85',
      status: 'ready',
      view: { kind: 'exam' } as View,
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-brand-900/30 text-zinc-100">
      <div className="mx-auto max-w-5xl px-6 py-16">
        <header className="mb-16">
          <div className="flex items-center gap-3">
            <span className="text-4xl font-bold tracking-tight bg-gradient-to-r from-brand-400 to-brand-200 bg-clip-text text-transparent">
              quattro
            </span>
            <span className="rounded-full bg-brand-500/10 border border-brand-400/30 px-3 py-1 text-xs uppercase tracking-wider text-brand-300">
              AP Spanish · target {TARGET_SCORE}
            </span>
          </div>
          <p className="mt-3 text-zinc-400 text-lg">
            Bespoke prep for AP Spanish Language and Culture.
          </p>
        </header>

        <section className="mb-16 rounded-2xl border border-zinc-800 bg-zinc-900/40 backdrop-blur p-8">
          <p className="text-zinc-500 text-sm uppercase tracking-widest mb-3">Time until exam</p>
          <div className="flex items-baseline gap-6">
            <div>
              <div className="text-7xl font-bold tabular-nums text-zinc-50">{days}</div>
              <div className="text-zinc-500 text-sm mt-1">days</div>
            </div>
            <div className="flex items-baseline gap-1 text-3xl tabular-nums text-zinc-400">
              <span>{String(hours).padStart(2, '0')}</span>
              <span className="text-zinc-600 text-2xl">h</span>
              <span className="mx-1">{String(minutes).padStart(2, '0')}</span>
              <span className="text-zinc-600 text-2xl">m</span>
              <span
                key={seconds}
                className="mx-1 inline-block"
                style={{ animation: 'countFlip 0.35s ease-out' }}
              >
                {String(seconds).padStart(2, '0')}
              </span>
              <span className="text-zinc-600 text-2xl">s</span>
            </div>
          </div>
          <p className="mt-4 text-zinc-500 text-sm">
            Exam: {EXAM_DATE.toLocaleDateString(undefined, { dateStyle: 'long' })}
            <span className="text-zinc-700 mx-2">·</span>
            <em>verify date with College Board</em>
          </p>
        </section>

        {/* Daily warm-up gate */}
        {isLocked ? (
          <section className="mb-8">
            <button
              onClick={() => onNavigate({ kind: 'daily-lesson', mode: 'gate' })}
              className="w-full rounded-2xl border-2 border-brand-500/60 bg-brand-950/30 p-6 text-left hover:border-brand-400 hover:bg-brand-950/50 transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-brand-300 font-bold text-lg">Daily Warm-up</span>
                    <span className="text-xs bg-brand-900/60 text-brand-300 px-2 py-0.5 rounded-full">
                      {pendingCount} session{pendingCount > 1 ? 's' : ''} owed
                    </span>
                    {bankedSessions > 0 && (
                      <span className="text-xs bg-green-900/40 text-green-300 px-2 py-0.5 rounded-full">
                        {bankedSessions} banked
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-400">
                    5 adaptive questions · complete to unlock all modules
                  </p>
                </div>
                <span className="text-2xl text-brand-300">→</span>
              </div>
            </button>
          </section>
        ) : (
          <section className="mb-8">
            <div className="rounded-2xl border border-green-800/30 bg-green-950/10 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-green-400 text-lg">✓</span>
                <div>
                  <p className="text-sm text-green-300">Today's warm-up done — all modules unlocked</p>
                  {bankedSessions > 0 && (
                    <p className="text-xs text-green-600 mt-0.5">{bankedSessions} future session{bankedSessions > 1 ? 's' : ''} banked</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onNavigate({ kind: 'daily-lesson', mode: 'review' })}
                  className="text-xs px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-500 transition"
                >
                  ↺ Review session
                </button>
                <button
                  onClick={() => onNavigate({ kind: 'daily-lesson', mode: 'bank' })}
                  className="text-xs px-3 py-1.5 rounded-lg border border-brand-700/50 text-brand-400 hover:bg-brand-950/40 transition"
                >
                  + Bank a future session
                </button>
              </div>
            </div>
          </section>
        )}

        <section>
          <h2 className="text-sm uppercase tracking-widest text-zinc-500 mb-6">Practice modules</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {practiceModules.map((m) => {
              const gated = isLocked && m.view && GATED_IDS.has(m.id)
              const clickable = m.view && !gated

              return (
                <button
                  key={m.id}
                  onClick={() => {
                    if (gated) {
                      onNavigate({ kind: 'daily-lesson', mode: 'gate' })
                    } else if (m.view) {
                      onNavigate(m.view)
                    }
                  }}
                  disabled={!m.view && !gated}
                  className={`group rounded-xl border p-5 text-left transition ${
                    clickable
                      ? 'border-zinc-700 bg-zinc-900/40 hover:border-brand-400/50 hover:bg-zinc-900/70 cursor-pointer'
                      : gated
                      ? 'border-zinc-800 bg-zinc-900/20 cursor-pointer opacity-50'
                      : 'border-zinc-800 bg-zinc-900/20 cursor-not-allowed opacity-40'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className={`font-semibold ${clickable ? 'text-zinc-100' : 'text-zinc-500'}`}>
                        {m.title}
                      </h3>
                      <p className="text-sm text-zinc-500 mt-1">{m.subtitle}</p>
                    </div>
                    <span className={`text-xs uppercase tracking-wider ${
                      gated ? 'text-zinc-600' :
                      m.status === 'ready' ? 'text-brand-400' : 'text-zinc-600'
                    }`}>
                      {gated ? 'locked' : m.status}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <footer className="mt-20 pt-8 border-t border-zinc-800 text-sm text-zinc-600">
          Built with Claude Code. ¡Buena suerte, Zach!
        </footer>
      </div>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState<View>({ kind: 'home' })
  const [pendingCount, setPendingCount] = useState(0)
  const [bankedSessions, setBankedSessions] = useState(0)
  const [lessonCompletion, setLessonCompletion] = useState<Record<number, LessonCompletion>>({})

  useEffect(() => {
    const raw = loadProgress()
    const synced = syncDailyStreak(raw)
    if (synced !== raw) saveProgress(synced)
    setPendingCount(synced.dailyStreak.pendingCount)
    setBankedSessions(synced.dailyStreak.bankedSessions ?? 0)
    setLessonCompletion(synced.lessonCompletion ?? {})
  }, [])

  // Reload completion when returning to lesson index
  useEffect(() => {
    if (view.kind === 'lesson-index' || view.kind === 'home') {
      const prog = loadProgress()
      setLessonCompletion(prog.lessonCompletion ?? {})
      setBankedSessions(prog.dailyStreak.bankedSessions ?? 0)
    }
  }, [view.kind])

  if (view.kind === 'daily-lesson') {
    const progress = loadProgress()
    const questions = getWarmupQuestions(progress.dailyStreak.totalCompleted, 5)
    const vocabItems = [...progress.vocabWeaknesses]
      .sort((a, b) => b.unknownCount - a.unknownCount)
      .slice(0, 2)
    const mode = view.mode

    const modeLabel =
      mode === 'review' ? 'Review session (no streak effect)'
      : mode === 'bank' ? 'Bank a future session'
      : undefined

    return (
      <DailyLesson
        questions={questions}
        vocabItems={vocabItems}
        pendingCount={progress.dailyStreak.pendingCount}
        totalCompleted={progress.dailyStreak.totalCompleted}
        modeLabel={modeLabel}
        onExit={() => setView({ kind: 'home' })}
        onComplete={(vocabResults) => {
          let updated = loadProgress()
          vocabResults.forEach(({ word, known }) => {
            updated = markVocabResult(updated, word, known)
          })

          if (mode === 'gate') {
            updated = completeDailyLesson(updated)
          } else if (mode === 'bank') {
            updated = bankDailySession(updated)
          } else {
            updated = reviewDailySession(updated)
          }

          saveProgress(updated)
          const newPending = updated.dailyStreak.pendingCount
          const newBanked = updated.dailyStreak.bankedSessions ?? 0
          setPendingCount(newPending)
          setBankedSessions(newBanked)

          if (mode === 'gate' && newPending > 0) {
            setView({ kind: 'daily-lesson', mode: 'gate' })
          } else {
            setView({ kind: 'home' })
          }
        }}
      />
    )
  }

  if (view.kind === 'dashboard') {
    return <Dashboard onBack={() => setView({ kind: 'home' })} />
  }

  if (view.kind === 'email-reply') {
    return <EmailReply onBack={() => setView({ kind: 'home' })} />
  }

  if (view.kind === 'conversation') {
    return <SimulatedConversation onBack={() => setView({ kind: 'home' })} />
  }

  if (view.kind === 'mcq-reading') {
    const progress = loadProgress()
    return (
      <MCQPractice
        set={readingSet}
        questionHistory={progress.questionHistory}
        onBack={() => setView({ kind: 'home' })}
        onComplete={(score, total, section, results) => {
          let updated = addMCQResult(loadProgress(), section, score, total)
          results.forEach(({ questionNumber, correct }) => {
            updated = recordQuestionResult(updated, section, questionNumber, correct)
          })
          const acc = getDomainAccuracy('1A', updated.questionHistory)
          if (acc !== null) {
            updated = { ...updated, autoRating: { ...updated.autoRating, reading: accuracyToRating(acc) } }
          }
          saveProgress(updated)
          setView({ kind: 'dashboard' })
        }}
      />
    )
  }

  if (view.kind === 'mcq-listening') {
    const progress = loadProgress()
    return (
      <MCQPractice
        set={listeningSet}
        questionHistory={progress.questionHistory}
        onBack={() => setView({ kind: 'home' })}
        onComplete={(score, total, section, results) => {
          let updated = addMCQResult(loadProgress(), section, score, total)
          results.forEach(({ questionNumber, correct }) => {
            updated = recordQuestionResult(updated, section, questionNumber, correct)
          })
          const acc = getDomainAccuracy('1B', updated.questionHistory)
          if (acc !== null) {
            updated = { ...updated, autoRating: { ...updated.autoRating, listening: accuracyToRating(acc) } }
          }
          saveProgress(updated)
          setView({ kind: 'dashboard' })
        }}
      />
    )
  }

  if (view.kind === 'exam') {
    return <ExamSimulation onBack={() => setView({ kind: 'home' })} />
  }

  if (view.kind === 'lesson-index') {
    return (
      <LessonIndex
        onSelect={(n) => setView({ kind: 'lesson', number: n })}
        onBack={() => setView({ kind: 'home' })}
        completion={lessonCompletion}
      />
    )
  }

  if (view.kind === 'lesson') {
    const lesson = getLessonByNumber(view.number)
    if (!lesson) return null
    const idx = lessons.indexOf(lesson)
    return (
      <LessonReader
        lesson={lesson}
        onPrev={idx > 0 ? () => setView({ kind: 'lesson', number: lessons[idx - 1].number }) : null}
        onNext={idx < lessons.length - 1 ? () => setView({ kind: 'lesson', number: lessons[idx + 1].number }) : null}
        onBack={() => setView({ kind: 'lesson-index' })}
      />
    )
  }

  return <Home onNavigate={setView} pendingCount={pendingCount} bankedSessions={bankedSessions} />
}
