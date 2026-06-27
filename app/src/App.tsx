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
} from './data/progress'
import { LessonIndex } from './components/LessonIndex'
import { LessonReader } from './components/LessonReader'
import { MCQPractice } from './components/MCQPractice'
import { Dashboard } from './components/Dashboard'
import { ExamSimulation } from './components/ExamSimulation'

const EXAM_DATE = new Date('2027-05-11T08:00:00')
const TARGET_SCORE = 4

type View =
  | { kind: 'home' }
  | { kind: 'lesson-index' }
  | { kind: 'lesson'; number: number }
  | { kind: 'mcq-reading' }
  | { kind: 'mcq-listening' }
  | { kind: 'dashboard' }
  | { kind: 'exam' }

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
  return { days, hours, minutes }
}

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
    subtitle: 'Interpersonal Writing · 15 min',
    status: 'coming soon',
    view: null,
  },
  {
    id: 'essay',
    title: 'Argumentative Essay',
    subtitle: 'Presentational Writing · 55 min · 3 sources',
    status: 'coming soon',
    view: null,
  },
  {
    id: 'conversation',
    title: 'Simulated Conversation',
    subtitle: 'Interpersonal Speaking · 5 turns · 20 sec each',
    status: 'coming soon',
    view: null,
  },
  {
    id: 'culture',
    title: 'Cultural Comparison',
    subtitle: 'Presentational Speaking · 2 min',
    status: 'coming soon',
    view: null,
  },
  {
    id: 'exam',
    title: 'Full Exam Simulation',
    subtitle: 'All sections · ~3 hours · Scored /85',
    status: 'ready',
    view: { kind: 'exam' } as View,
  },
]

function Home({ onNavigate }: { onNavigate: (v: View) => void }) {
  const { days, hours, minutes } = useCountdown(EXAM_DATE)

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
          <p className="text-zinc-500 text-sm uppercase tracking-widest mb-3">
            Time until exam
          </p>
          <div className="flex items-baseline gap-6">
            <div>
              <div className="text-7xl font-bold tabular-nums text-zinc-50">{days}</div>
              <div className="text-zinc-500 text-sm mt-1">days</div>
            </div>
            <div className="text-3xl tabular-nums text-zinc-400">
              {String(hours).padStart(2, '0')}<span className="text-zinc-600">h</span>{' '}
              {String(minutes).padStart(2, '0')}<span className="text-zinc-600">m</span>
            </div>
          </div>
          <p className="mt-4 text-zinc-500 text-sm">
            Exam: {EXAM_DATE.toLocaleDateString(undefined, { dateStyle: 'long' })}
            <span className="text-zinc-700 mx-2">·</span>
            <em>verify date with College Board</em>
          </p>
        </section>

        <section>
          <h2 className="text-sm uppercase tracking-widest text-zinc-500 mb-6">
            Practice modules
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {practiceModules.map((m) => (
              <button
                key={m.id}
                onClick={() => m.view && onNavigate(m.view)}
                disabled={!m.view}
                className={`group rounded-xl border p-5 text-left transition ${
                  m.view
                    ? 'border-zinc-700 bg-zinc-900/40 hover:border-brand-400/50 hover:bg-zinc-900/70 cursor-pointer'
                    : 'border-zinc-800 bg-zinc-900/20 cursor-not-allowed opacity-60'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className={`font-semibold ${m.view ? 'text-zinc-100' : 'text-zinc-400'}`}>
                      {m.title}
                    </h3>
                    <p className="text-sm text-zinc-500 mt-1">{m.subtitle}</p>
                  </div>
                  <span
                    className={`text-xs uppercase tracking-wider ${
                      m.status === 'ready' ? 'text-brand-400' : 'text-zinc-600'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              </button>
            ))}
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

  if (view.kind === 'dashboard') {
    return <Dashboard onBack={() => setView({ kind: 'home' })} />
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

  return <Home onNavigate={setView} />
}
