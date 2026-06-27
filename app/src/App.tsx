import { useEffect, useState } from 'react'

const EXAM_DATE = new Date('2027-05-11T08:00:00')
const TARGET_SCORE = 4

const sections = [
  {
    id: 'reading',
    title: 'Interpretive Reading',
    subtitle: 'Print MCQs · 30 questions · 40 min',
    status: 'planned',
  },
  {
    id: 'listening',
    title: 'Interpretive Listening',
    subtitle: 'Audio + Audio/Print MCQs · 35 questions · 55 min',
    status: 'planned',
  },
  {
    id: 'email',
    title: 'Email Reply',
    subtitle: 'Interpersonal Writing · 15 min',
    status: 'planned',
  },
  {
    id: 'essay',
    title: 'Argumentative Essay',
    subtitle: 'Presentational Writing · 55 min · 3 sources',
    status: 'planned',
  },
  {
    id: 'conversation',
    title: 'Simulated Conversation',
    subtitle: 'Interpersonal Speaking · 5 min',
    status: 'planned',
  },
  {
    id: 'culture',
    title: 'Cultural Comparison',
    subtitle: 'Presentational Speaking · 4 min',
    status: 'planned',
  },
]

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

function App() {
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
            {sections.map((s) => (
              <div
                key={s.id}
                className="group rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 hover:border-brand-400/40 hover:bg-zinc-900/60 transition cursor-not-allowed"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-zinc-100">{s.title}</h3>
                    <p className="text-sm text-zinc-500 mt-1">{s.subtitle}</p>
                  </div>
                  <span className="text-xs uppercase tracking-wider text-zinc-600">
                    {s.status}
                  </span>
                </div>
              </div>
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

export default App
