import type { MCQQuestion } from './parseMCQ'

const STORAGE_KEY = 'quattro_progress'

export interface MockExamScores {
  reading: number | null
  listening: number | null
  email: number | null
  essay: number | null
  conversation: number | null
  culture: number | null
}

export interface SkillRating {
  [skill: string]: 1 | 2 | 3 | 4 | null
}

export interface QuestionRecord {
  wrongCount: number
  rightCount: number
  lastSeen: string
  lastResult: 'correct' | 'incorrect'
}

export interface QuestionHistory {
  [key: string]: QuestionRecord // `${section}-${questionNumber}`
}

export interface DailyStreak {
  lastAccrualDate: string | null // YYYY-MM-DD — last date we added to the pending count
  pendingCount: number           // lessons currently owed
  lastCompleted: string | null   // YYYY-MM-DD — last date pendingCount reached 0
  totalCompleted: number         // lifetime daily lessons done
  bankedSessions: number         // pre-completed sessions that offset future missed days
}

export interface LessonCompletion {
  done: boolean
  scrollPct: number // 0–100
}

export interface VocabEntry {
  word: string
  addedDate: string     // ISO
  lastReviewed: string | null
  knownCount: number
  unknownCount: number
}

export interface ProgressData {
  mockExams: [MockExamScores, MockExamScores, MockExamScores]
  skillRatings: {
    grammar: SkillRating
    reading: SkillRating
    listening: SkillRating
    email: SkillRating
    essay: SkillRating
    conversation: SkillRating
    culture: SkillRating
  }
  mcqHistory: {
    section: '1A' | '1B'
    score: number
    total: number
    date: string
  }[]
  questionHistory: QuestionHistory
  autoRating: { reading: 1 | 2 | 3 | 4 | null; listening: 1 | 2 | 3 | 4 | null }
  dailyStreak: DailyStreak
  vocabWeaknesses: VocabEntry[]
  lessonCompletion: Record<number, LessonCompletion>
}

const defaultExam = (): MockExamScores => ({
  reading: null, listening: null, email: null,
  essay: null, conversation: null, culture: null,
})

const defaultProgress = (): ProgressData => ({
  mockExams: [defaultExam(), defaultExam(), defaultExam()],
  skillRatings: {
    grammar: {}, reading: {}, listening: {},
    email: {}, essay: {}, conversation: {}, culture: {},
  },
  mcqHistory: [],
  questionHistory: {},
  autoRating: { reading: null, listening: null },
  dailyStreak: {
    lastAccrualDate: null,
    pendingCount: 0,
    lastCompleted: null,
    totalCompleted: 0,
    bankedSessions: 0,
  },
  vocabWeaknesses: [],
  lessonCompletion: {},
})

export function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProgress()
    return { ...defaultProgress(), ...JSON.parse(raw) }
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(data: ProgressData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function totalScore(exam: MockExamScores): number | null {
  const vals = [exam.reading, exam.listening, exam.email, exam.essay, exam.conversation, exam.culture]
  if (vals.every((v) => v === null)) return null
  return vals.reduce<number>((sum, v) => sum + (v ?? 0), 0)
}

export function apScoreEstimate(total: number): 5 | 4 | 3 | 2 | 1 {
  if (total >= 73) return 5
  if (total >= 60) return 4
  if (total >= 45) return 3
  if (total >= 30) return 2
  return 1
}

export function addMCQResult(
  data: ProgressData,
  section: '1A' | '1B',
  score: number,
  total: number,
): ProgressData {
  return {
    ...data,
    mcqHistory: [...data.mcqHistory, { section, score, total, date: new Date().toISOString() }],
  }
}

export function recordQuestionResult(
  data: ProgressData,
  section: '1A' | '1B',
  questionNumber: number,
  correct: boolean,
): ProgressData {
  const key = `${section}-${questionNumber}`
  const existing = data.questionHistory[key]
  return {
    ...data,
    questionHistory: {
      ...data.questionHistory,
      [key]: {
        wrongCount: correct ? (existing?.wrongCount ?? 0) : (existing?.wrongCount ?? 0) + 1,
        rightCount: correct ? (existing?.rightCount ?? 0) + 1 : (existing?.rightCount ?? 0),
        lastSeen: new Date().toISOString(),
        lastResult: correct ? 'correct' : 'incorrect',
      },
    },
  }
}

function adaptiveScore(record: QuestionRecord | undefined): number {
  if (!record) return 500
  const daysSince = (Date.now() - new Date(record.lastSeen).getTime()) / 86_400_000
  if (record.lastResult === 'incorrect') return 1000 + record.wrongCount * 100 + daysSince
  return daysSince
}

export function sortAdaptive(
  questions: MCQQuestion[],
  section: '1A' | '1B',
  history: QuestionHistory,
): MCQQuestion[] {
  return [...questions].sort(
    (a, b) =>
      adaptiveScore(history[`${section}-${b.number}`]) -
      adaptiveScore(history[`${section}-${a.number}`]),
  )
}

export function getDueCount(section: '1A' | '1B', history: QuestionHistory): number {
  const threeDaysAgo = Date.now() - 3 * 86_400_000
  return Object.entries(history).filter(([key, rec]) => {
    if (!key.startsWith(`${section}-`)) return false
    return rec.wrongCount > 0 && new Date(rec.lastSeen).getTime() < threeDaysAgo
  }).length
}

export function getDomainAccuracy(
  section: '1A' | '1B',
  history: QuestionHistory,
): number | null {
  const records = Object.entries(history)
    .filter(([key]) => key.startsWith(`${section}-`))
    .map(([, rec]) => rec)
  if (records.length === 0) return null
  const total = records.reduce((s, r) => s + r.rightCount + r.wrongCount, 0)
  const right = records.reduce((s, r) => s + r.rightCount, 0)
  return total > 0 ? right / total : null
}

export function accuracyToRating(accuracy: number): 1 | 2 | 3 | 4 {
  if (accuracy >= 0.85) return 4
  if (accuracy >= 0.70) return 3
  if (accuracy >= 0.50) return 2
  return 1
}

// ─── Daily streak ─────────────────────────────────────────────────────────────

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10) // YYYY-MM-DD
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000)
}

// Call on every app load to accrue any missed days
export function syncDailyStreak(data: ProgressData): ProgressData {
  const today = toDateStr(new Date())
  const { dailyStreak } = data

  if (dailyStreak.lastAccrualDate === today) return data // already synced today

  const daysDiff = dailyStreak.lastAccrualDate
    ? daysBetween(dailyStreak.lastAccrualDate, today)
    : 1 // first-ever open: owe today's lesson

  const newDebt = Math.max(0, daysDiff)
  const banked = dailyStreak.bankedSessions ?? 0
  const covered = Math.min(banked, newDebt)
  const actualDebt = newDebt - covered
  const newPending = Math.min(7, dailyStreak.pendingCount + actualDebt)
  const newBanked = banked - covered

  return {
    ...data,
    dailyStreak: {
      ...dailyStreak,
      pendingCount: newPending,
      lastAccrualDate: today,
      bankedSessions: newBanked,
    },
  }
}

// Call after completing one daily lesson session
export function completeDailyLesson(data: ProgressData): ProgressData {
  const today = toDateStr(new Date())
  const newPending = Math.max(0, data.dailyStreak.pendingCount - 1)
  return {
    ...data,
    dailyStreak: {
      ...data.dailyStreak,
      pendingCount: newPending,
      lastCompleted: today,
      totalCompleted: data.dailyStreak.totalCompleted + 1,
    },
  }
}

// Bank a future session (does not affect pendingCount; offsets next missed day)
export function bankDailySession(data: ProgressData): ProgressData {
  return {
    ...data,
    dailyStreak: {
      ...data.dailyStreak,
      bankedSessions: (data.dailyStreak.bankedSessions ?? 0) + 1,
      totalCompleted: data.dailyStreak.totalCompleted + 1,
    },
  }
}

// Run a review session: bumps totalCompleted (for tier) but doesn't touch pending
export function reviewDailySession(data: ProgressData): ProgressData {
  return {
    ...data,
    dailyStreak: {
      ...data.dailyStreak,
      totalCompleted: data.dailyStreak.totalCompleted + 1,
    },
  }
}

// ─── Lesson completion ────────────────────────────────────────────────────────

export function markLessonDone(data: ProgressData, lessonNumber: number): ProgressData {
  return {
    ...data,
    lessonCompletion: {
      ...data.lessonCompletion,
      [lessonNumber]: { done: true, scrollPct: 100 },
    },
  }
}

export function updateLessonScroll(data: ProgressData, lessonNumber: number, pct: number): ProgressData {
  if (data.lessonCompletion[lessonNumber]?.done) return data
  return {
    ...data,
    lessonCompletion: {
      ...data.lessonCompletion,
      [lessonNumber]: { done: false, scrollPct: Math.round(pct) },
    },
  }
}

// ─── Vocabulary weakness ──────────────────────────────────────────────────────

export function addVocabWord(data: ProgressData, word: string): ProgressData {
  const trimmed = word.trim().toLowerCase()
  if (!trimmed || data.vocabWeaknesses.some((v) => v.word === trimmed)) return data
  return {
    ...data,
    vocabWeaknesses: [
      ...data.vocabWeaknesses,
      { word: trimmed, addedDate: new Date().toISOString(), lastReviewed: null, knownCount: 0, unknownCount: 0 },
    ],
  }
}

export function removeVocabWord(data: ProgressData, word: string): ProgressData {
  return { ...data, vocabWeaknesses: data.vocabWeaknesses.filter((v) => v.word !== word) }
}

export function markVocabResult(data: ProgressData, word: string, known: boolean): ProgressData {
  return {
    ...data,
    vocabWeaknesses: data.vocabWeaknesses.map((v) =>
      v.word === word
        ? {
            ...v,
            lastReviewed: new Date().toISOString(),
            knownCount: known ? v.knownCount + 1 : v.knownCount,
            unknownCount: known ? v.unknownCount : v.unknownCount + 1,
          }
        : v,
    ),
  }
}

// ─── Daily lesson question selection ─────────────────────────────────────────

export interface DailyMCQItem {
  question: MCQQuestion
  section: '1A' | '1B'
}

// Returns up to `count` questions, interleaving reading + listening, adaptive order
export function getDailyMCQItems(
  readingQs: MCQQuestion[],
  listeningQs: MCQQuestion[],
  history: QuestionHistory,
  count = 5,
): DailyMCQItem[] {
  const reading = sortAdaptive(readingQs, '1A', history).map((q) => ({ question: q, section: '1A' as const }))
  const listening = sortAdaptive(listeningQs, '1B', history).map((q) => ({ question: q, section: '1B' as const }))
  const combined: DailyMCQItem[] = []
  let ri = 0, li = 0
  while (combined.length < count && (ri < reading.length || li < listening.length)) {
    if (ri < reading.length) combined.push(reading[ri++])
    if (combined.length < count && li < listening.length) combined.push(listening[li++])
  }
  return combined
}
