import { useState } from 'react'
import {
  loadProgress,
  saveProgress,
  totalScore,
  apScoreEstimate,
  getDueCount,
  getDomainAccuracy,
  addVocabWord,
  removeVocabWord,
  type ProgressData,
  type MockExamScores,
} from '../data/progress'

const EXAM_MAXES = { reading: 30, listening: 35, email: 5, essay: 5, conversation: 5, culture: 5 }
const EXAM_LABELS: Record<keyof MockExamScores, string> = {
  reading: '1A Reading /30',
  listening: '1B Listening /35',
  email: 'Email /5',
  essay: 'Essay /5',
  conversation: 'Conversation /5',
  culture: 'Culture /5',
}

const SKILL_SECTIONS = [
  {
    key: 'grammar',
    label: 'Grammar',
    skills: [
      'Present / preterite / imperfect',
      'Subjunctive (adjectival + adverbial)',
      'Conditional and si clauses',
      'Ser vs. estar',
      'Formal commands',
      'Register-appropriate vocabulary',
    ],
  },
  {
    key: 'reading',
    label: 'Interpretive Reading',
    skills: [
      'Main idea / author purpose',
      'Vocabulary in context',
      'Inference and implied meaning',
      'Tone and attitude',
      'Cross-source synthesis',
      'Infographic / data interpretation',
    ],
  },
  {
    key: 'listening',
    label: 'Interpretive Listening',
    skills: [
      'Standard Latin American accents',
      'Accent variation (Caribbean, Rioplatense, Castilian)',
      'Detail retention (numbers, names, dates)',
      'Speaker attitude / position tracking',
      'Real-time note-taking',
    ],
  },
  {
    key: 'email',
    label: 'Email Reply',
    skills: [
      'Consistent formal register (usted)',
      'Answering all questions',
      'Formal opening and closing',
      'Concrete specific content',
      '80–120 word target',
    ],
  },
  {
    key: 'essay',
    label: 'Argumentative Essay',
    skills: [
      'Arguable thesis',
      'All three sources cited and integrated',
      'Analysis connecting evidence to thesis',
      'Essay connectors and transitions',
      'Thesis restated in conclusion',
    ],
  },
  {
    key: 'conversation',
    label: 'Simulated Conversation',
    skills: [
      'Starting immediately',
      'Acknowledge + answer + extend',
      'Varied vocabulary across turns',
      'Pronunciation and fluency',
      'Using all 20 seconds',
    ],
  },
  {
    key: 'culture',
    label: 'Cultural Comparison',
    skills: [
      'Naming a specific Spanish-speaking practice',
      'Explicit comparison language',
      'Analytical contrast',
      'Reaching full 2 minutes',
      'Perspectives dimension (why, not just what)',
    ],
  },
]

const RATING_LABELS: Record<number, string> = { 1: 'Weak', 2: 'Inconsistent', 3: 'Usually', 4: 'Consistent' }

interface Props {
  onBack: () => void
}

export function Dashboard({ onBack }: Props) {
  const [data, setData] = useState<ProgressData>(() => loadProgress())
  const [activeTab, setActiveTab] = useState<'scores' | 'skills' | 'history' | 'vocab'>('scores')
  const [vocabInput, setVocabInput] = useState('')

  function updateExamField(examIdx: number, field: keyof MockExamScores, raw: string) {
    const max = EXAM_MAXES[field]
    const val = raw === '' ? null : Math.min(max, Math.max(0, parseInt(raw, 10)))
    const updated: ProgressData = {
      ...data,
      mockExams: data.mockExams.map((e, i) =>
        i === examIdx ? { ...e, [field]: isNaN(val as number) ? null : val } : e,
      ) as ProgressData['mockExams'],
    }
    setData(updated)
    saveProgress(updated)
  }

  function handleAddVocab(e: React.FormEvent) {
    e.preventDefault()
    if (!vocabInput.trim()) return
    const updated = addVocabWord(data, vocabInput)
    setData(updated)
    saveProgress(updated)
    setVocabInput('')
  }

  function handleRemoveVocab(word: string) {
    const updated = removeVocabWord(data, word)
    setData(updated)
    saveProgress(updated)
  }

  function updateSkill(section: string, skill: string, rating: 1 | 2 | 3 | 4 | null) {
    const updated: ProgressData = {
      ...data,
      skillRatings: {
        ...data.skillRatings,
        [section]: { ...data.skillRatings[section as keyof typeof data.skillRatings], [skill]: rating },
      },
    }
    setData(updated)
    saveProgress(updated)
  }

  const totals = data.mockExams.map(totalScore)
  const estimates = totals.map((t) => (t !== null ? apScoreEstimate(t) : null))
  const avgTotal =
    totals.filter((t): t is number => t !== null).reduce((s, t) => s + t, 0) /
    (totals.filter((t) => t !== null).length || 1)
  const hasAny = totals.some((t) => t !== null)

  const readingDue = getDueCount('1A', data.questionHistory)
  const listeningDue = getDueCount('1B', data.questionHistory)
  const readingAcc = getDomainAccuracy('1A', data.questionHistory)
  const listeningAcc = getDomainAccuracy('1B', data.questionHistory)

  // Readiness calculation
  const EXAM_DATE = new Date('2027-05-11T08:00:00')
  const daysLeft = Math.max(0, Math.ceil((EXAM_DATE.getTime() - Date.now()) / 86_400_000))
  const sessionCount = data.mcqHistory.length + data.dailyStreak.totalCompleted
  const overallAcc = (() => {
    const records = Object.values(data.questionHistory)
    if (records.length === 0) return null
    const right = records.reduce((s, r) => s + r.rightCount, 0)
    const total = records.reduce((s, r) => s + r.rightCount + r.wrongCount, 0)
    return total > 0 ? right / total : null
  })()
  const estimatedAPScore = hasAny ? apScoreEstimate(Math.round(avgTotal)) : null
  const readinessVerdict = (() => {
    if (sessionCount === 0) return { label: 'Not started', color: 'text-zinc-500', tip: 'Complete daily warm-ups every day to build a foundation. Even 5 minutes a day compounds rapidly over 317 days.' }
    if (overallAcc === null) return { label: 'No data yet', color: 'text-zinc-500', tip: 'Keep practicing — accuracy data will appear after a few sessions.' }
    if (overallAcc >= 0.80 && (estimatedAPScore ?? 0) >= 4) return { label: 'On track for a 4–5', color: 'text-green-400', tip: 'Strong accuracy. Focus on FRQ sections (email, essay, speaking) which are hardest to self-study.' }
    if (overallAcc >= 0.70) return { label: 'On track for a 3', color: 'text-yellow-400', tip: `Push MCQ accuracy above 80% for a reliable 4. Focus on the question types you miss most.` }
    if (overallAcc >= 0.55) return { label: 'Below target pace', color: 'text-orange-400', tip: 'Accuracy needs work. Drill daily warm-ups, review explanations carefully, and use the lesson library for weaker grammar areas.' }
    return { label: 'Needs significant work', color: 'text-red-400', tip: 'Start from Lesson 1 and work through Foundation lessons before attempting practice exams. The lessons build on each other.' }
  })()

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur px-6 py-3 flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition">
          ← Home
        </button>
        <span className="text-sm font-semibold text-zinc-200">Progress Dashboard</span>
        <div className="flex gap-1">
          {(['scores', 'skills', 'vocab', 'history'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded-lg text-xs capitalize transition ${
                activeTab === tab
                  ? 'bg-brand-600/30 text-brand-300'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-10">
        {activeTab === 'scores' && (
          <div className="space-y-8">

            {/* Readiness card — always shown */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm uppercase tracking-widest text-zinc-500">Exam Readiness</h2>
                <span className="text-xs text-zinc-600">{daysLeft} days left</span>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-xl font-bold ${readinessVerdict.color}`}>{readinessVerdict.label}</span>
                {overallAcc !== null && (
                  <span className="text-xs text-zinc-600">· {Math.round(overallAcc * 100)}% overall accuracy</span>
                )}
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed mb-4">{readinessVerdict.tip}</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-zinc-900 p-3">
                  <div className="text-xl font-bold text-zinc-200">{data.dailyStreak.totalCompleted}</div>
                  <div className="text-xs text-zinc-600 mt-0.5">warm-ups done</div>
                </div>
                <div className="rounded-lg bg-zinc-900 p-3">
                  <div className="text-xl font-bold text-zinc-200">{data.mcqHistory.length}</div>
                  <div className="text-xs text-zinc-600 mt-0.5">practice sessions</div>
                </div>
                <div className="rounded-lg bg-zinc-900 p-3">
                  <div className={`text-xl font-bold ${estimatedAPScore ? 'text-brand-400' : 'text-zinc-600'}`}>
                    {estimatedAPScore ?? '—'}
                  </div>
                  <div className="text-xs text-zinc-600 mt-0.5">estimated AP score</div>
                </div>
              </div>
            </div>

            {/* AP readiness banner */}
            {hasAny && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm uppercase tracking-widest text-zinc-500">
                    AP Score Estimate
                  </h2>
                  <span className="text-xs text-zinc-600">avg across entered exams</span>
                </div>
                <div className="flex items-baseline gap-4">
                  <span className="text-5xl font-bold text-brand-400">
                    {hasAny ? apScoreEstimate(Math.round(avgTotal)) : '—'}
                  </span>
                  <span className="text-zinc-500 text-sm">
                    avg {Math.round(avgTotal)}/85 points
                  </span>
                </div>
                <div className="mt-4 h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-400 transition-all"
                    style={{ width: `${Math.min(100, (avgTotal / 85) * 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-zinc-700 mt-1">
                  <span>0</span>
                  <span>30 (score 2)</span>
                  <span>45 (score 3)</span>
                  <span>60 (score 4)</span>
                  <span>73 (score 5)</span>
                </div>
              </div>
            )}

            {/* Mock exam score tables */}
            {data.mockExams.map((exam, i) => {
              const total = totalScore(exam)
              return (
                <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-zinc-200">Mock Exam {i + 1}</h3>
                    <div className="text-right">
                      {total !== null && (
                        <>
                          <span className="text-brand-400 font-bold">{total}</span>
                          <span className="text-zinc-600">/85</span>
                          <span className="ml-3 text-xs rounded-full bg-brand-900/40 text-brand-300 px-2 py-0.5">
                            ≈ {estimates[i]}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                    {(Object.keys(EXAM_LABELS) as (keyof MockExamScores)[]).map((field) => (
                      <div key={field} className="flex flex-col gap-1">
                        <label className="text-xs text-zinc-600">{EXAM_LABELS[field]}</label>
                        <input
                          type="number"
                          min={0}
                          max={EXAM_MAXES[field]}
                          value={exam[field] ?? ''}
                          onChange={(e) => updateExamField(i, field, e.target.value)}
                          placeholder="—"
                          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-200 text-center placeholder:text-zinc-700 focus:outline-none focus:border-brand-500/50 transition"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-6">
            <p className="text-sm text-zinc-500">
              Rate yourself 1–4 for each skill. 4 = consistent under timed conditions.
            </p>
            {SKILL_SECTIONS.map((section) => {
              const acc =
                section.key === 'reading'
                  ? readingAcc
                  : section.key === 'listening'
                  ? listeningAcc
                  : null
              return (
              <div key={section.key} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-zinc-200">{section.label}</h3>
                  {acc !== null && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      acc >= 0.85 ? 'bg-green-900/40 text-green-300' :
                      acc >= 0.70 ? 'bg-yellow-900/40 text-yellow-300' :
                      'bg-red-900/40 text-red-300'
                    }`}>
                      {Math.round(acc * 100)}% lifetime accuracy
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  {section.skills.map((skill) => {
                    const current =
                      data.skillRatings[section.key as keyof typeof data.skillRatings]?.[skill] ??
                      null
                    return (
                      <div key={skill} className="flex items-center justify-between gap-4">
                        <span className="text-sm text-zinc-400 flex-1">{skill}</span>
                        <div className="flex gap-1.5 shrink-0">
                          {([1, 2, 3, 4] as const).map((r) => (
                            <button
                              key={r}
                              onClick={() =>
                                updateSkill(section.key, skill, current === r ? null : r)
                              }
                              title={RATING_LABELS[r]}
                              className={`w-7 h-7 rounded text-xs font-bold transition ${
                                current === r
                                  ? r <= 2
                                    ? 'bg-red-900/60 text-red-300'
                                    : r === 3
                                    ? 'bg-yellow-900/60 text-yellow-300'
                                    : 'bg-green-900/60 text-green-300'
                                  : 'bg-zinc-800 text-zinc-600 hover:text-zinc-300'
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
              )
            })}
          </div>
        )}

        {activeTab === 'history' && (
          <div>
            <h2 className="text-sm uppercase tracking-widest text-zinc-500 mb-6">MCQ Practice History</h2>

            {(readingDue > 0 || listeningDue > 0) && (
              <div className="mb-6 rounded-xl border border-amber-800/40 bg-amber-950/20 p-4 space-y-1">
                <p className="text-sm font-semibold text-amber-300">Due for review</p>
                {readingDue > 0 && (
                  <p className="text-xs text-amber-400/80">
                    Reading: {readingDue} question{readingDue > 1 ? 's' : ''} missed 3+ days ago — will appear first in your next Reading session
                  </p>
                )}
                {listeningDue > 0 && (
                  <p className="text-xs text-amber-400/80">
                    Listening: {listeningDue} question{listeningDue > 1 ? 's' : ''} missed 3+ days ago — will appear first in your next Listening session
                  </p>
                )}
              </div>
            )}

            {data.mcqHistory.length === 0 ? (
              <p className="text-zinc-600 text-sm">No practice sessions yet. Complete a reading or listening session to see results here.</p>
            ) : (
              <div className="space-y-3">
                {[...data.mcqHistory].reverse().map((h, i) => {
                  const pct = Math.round((h.score / h.total) * 100)
                  return (
                    <div
                      key={i}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-sm font-medium text-zinc-200">
                          Section {h.section} — {h.section === '1A' ? 'Reading' : 'Listening'}
                        </span>
                        <p className="text-xs text-zinc-600 mt-0.5">
                          {new Date(h.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`text-lg font-bold ${pct >= 70 ? 'text-green-400' : pct >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {h.score}/{h.total}
                        </span>
                        <p className="text-xs text-zinc-600">{pct}%</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'vocab' && (
          <div className="space-y-6">
            <div>
              <p className="text-sm text-zinc-500 mb-4">
                Add Spanish words you keep forgetting. They'll appear as flashcards in your daily warm-up, prioritized by how often you miss them.
              </p>
              <form onSubmit={handleAddVocab} className="flex gap-2">
                <input
                  type="text"
                  value={vocabInput}
                  onChange={(e) => setVocabInput(e.target.value)}
                  placeholder="e.g. también, aunque, sin embargo…"
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-brand-500/50 transition"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition"
                >
                  Add
                </button>
              </form>
            </div>

            {data.vocabWeaknesses.length === 0 ? (
              <p className="text-zinc-600 text-sm">No vocab words tracked yet. Add words above to start drilling them.</p>
            ) : (
              <div className="space-y-2">
                {[...data.vocabWeaknesses]
                  .sort((a, b) => b.unknownCount - a.unknownCount)
                  .map((v) => {
                    const total = v.knownCount + v.unknownCount
                    const pct = total > 0 ? Math.round((v.knownCount / total) * 100) : null
                    return (
                      <div
                        key={v.word}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-3 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-zinc-100 font-medium">{v.word}</span>
                          {v.unknownCount > 0 && (
                            <span className="text-xs text-red-400/80">✗ {v.unknownCount}×</span>
                          )}
                          {v.knownCount > 0 && (
                            <span className="text-xs text-green-400/80">✓ {v.knownCount}×</span>
                          )}
                          {pct !== null && (
                            <span className={`text-xs ${pct >= 70 ? 'text-green-400' : 'text-amber-400'}`}>
                              {pct}%
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveVocab(v.word)}
                          className="text-xs text-zinc-700 hover:text-red-400 transition"
                        >
                          remove
                        </button>
                      </div>
                    )
                  })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
