import { useState } from 'react'
import { lessons } from '../data/lessons'
import type { LessonCompletion } from '../data/progress'

const TIER_LABELS: Record<string, string> = {
  '001-050': 'Foundation',
  '051-100': 'Expansion',
  '101-150': 'Fluency',
  '151-170': 'AP Themes — Identity & Contemporary Life',
  '171-190': 'AP Themes — Family, Community & Science',
  '191-210': 'AP Themes — Aesthetics & Global Challenges',
  '211-240': 'AP Skills — Interpretive & Speaking',
  '241-250': 'AP Exam Prep — Mock Exams & Strategy',
}

function getTier(n: number): string {
  if (n <= 50) return '001-050'
  if (n <= 100) return '051-100'
  if (n <= 150) return '101-150'
  if (n <= 170) return '151-170'
  if (n <= 190) return '171-190'
  if (n <= 210) return '191-210'
  if (n <= 240) return '211-240'
  return '241-250'
}

interface Props {
  onSelect: (lessonNumber: number) => void
  onBack: () => void
  completion: Record<number, LessonCompletion>
}

export function LessonIndex({ onSelect, onBack, completion }: Props) {
  const [search, setSearch] = useState('')
  const [expandedTier, setExpandedTier] = useState<string | null>('001-050')

  const filtered = search.trim()
    ? lessons.filter(
        (l) =>
          l.title.toLowerCase().includes(search.toLowerCase()) ||
          String(l.number).includes(search.trim()),
      )
    : null

  const grouped = Object.entries(TIER_LABELS).map(([key, label]) => {
    const group = lessons.filter((l) => getTier(l.number) === key)
    const doneCount = group.filter((l) => completion[l.number]?.done).length
    return { key, label, lessons: group, doneCount }
  })

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <header className="mb-8">
          {/* Back top-left */}
          <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition mb-4 flex items-center gap-1">← Home</button>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl font-bold tracking-tight bg-gradient-to-r from-brand-400 to-brand-200 bg-clip-text text-transparent">
              quattro
            </span>
            <span className="text-zinc-500 text-lg">/ lessons</span>
          </div>
          <p className="text-zinc-500">{lessons.length} lessons · Foundation through AP Exam Prep</p>
        </header>

        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search lessons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-brand-500/50 transition"
          />
        </div>

        {filtered ? (
          <div className="space-y-2">
            {filtered.length === 0 && (
              <p className="text-zinc-600 text-sm py-4">No lessons match "{search}"</p>
            )}
            {filtered.map((l) => (
              <LessonRow key={l.number} lesson={l} onSelect={onSelect} comp={completion[l.number]} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {grouped.map(({ key, label, lessons: group, doneCount }) => (
              <div key={key} className="rounded-xl border border-zinc-800 overflow-hidden">
                <button
                  onClick={() => setExpandedTier(expandedTier === key ? null : key)}
                  className="w-full flex items-center justify-between px-5 py-4 bg-zinc-900/50 hover:bg-zinc-900/80 transition text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-600 font-mono">
                      {key.replace('-', '–')}
                    </span>
                    <span className="text-sm font-medium text-zinc-200">{label}</span>
                    {doneCount === group.length && group.length > 0 && (
                      <span className="text-xs text-green-400">✓ Complete</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-600 tabular-nums">{doneCount}/{group.length}</span>
                    <span className="text-zinc-600 text-xs">{expandedTier === key ? '▲' : '▼'}</span>
                  </div>
                </button>
                {expandedTier === key && (
                  <div className="divide-y divide-zinc-800/50">
                    {group.map((l) => (
                      <LessonRow key={l.number} lesson={l} onSelect={onSelect} comp={completion[l.number]} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function LessonRow({
  lesson,
  onSelect,
  comp,
}: {
  lesson: { number: number; title: string }
  onSelect: (n: number) => void
  comp: LessonCompletion | undefined
}) {
  const done = comp?.done ?? false
  const pct = comp?.scrollPct ?? 0

  return (
    <button
      onClick={() => onSelect(lesson.number)}
      className="w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-zinc-900/60 transition group relative overflow-hidden"
    >
      {/* Scroll progress underlay */}
      {!done && pct > 0 && (
        <div
          className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-brand-700 to-brand-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      )}

      <span className="text-xs text-zinc-600 font-mono w-8 shrink-0 tabular-nums">
        {String(lesson.number).padStart(3, '0')}
      </span>
      <span className="text-sm text-zinc-300 group-hover:text-zinc-100 transition flex-1">
        {lesson.title}
      </span>

      {done ? (
        <span className="text-green-400 text-sm shrink-0">✓</span>
      ) : pct > 0 ? (
        <span className="text-xs text-zinc-600 tabular-nums shrink-0">{pct}%</span>
      ) : (
        <span className="text-zinc-700 group-hover:text-zinc-500 transition text-xs shrink-0">→</span>
      )}
    </button>
  )
}
