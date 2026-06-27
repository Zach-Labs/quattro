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
  lastSeen: string // ISO
  lastResult: 'correct' | 'incorrect'
}

export interface QuestionHistory {
  [key: string]: QuestionRecord // `${section}-${questionNumber}`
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
}

const defaultExam = (): MockExamScores => ({
  reading: null,
  listening: null,
  email: null,
  essay: null,
  conversation: null,
  culture: null,
})

const defaultProgress = (): ProgressData => ({
  mockExams: [defaultExam(), defaultExam(), defaultExam()],
  skillRatings: {
    grammar: {},
    reading: {},
    listening: {},
    email: {},
    essay: {},
    conversation: {},
    culture: {},
  },
  mcqHistory: [],
  questionHistory: {},
  autoRating: { reading: null, listening: null },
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
    mcqHistory: [
      ...data.mcqHistory,
      { section, score, total, date: new Date().toISOString() },
    ],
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

// Higher score = higher priority in adaptive queue
function adaptiveScore(record: QuestionRecord | undefined): number {
  if (!record) return 500 // never seen — medium priority
  const daysSince = (Date.now() - new Date(record.lastSeen).getTime()) / 86_400_000
  if (record.lastResult === 'incorrect') {
    return 1000 + record.wrongCount * 100 + daysSince
  }
  return daysSince // correct: older = more urgent to revisit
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

// Questions wrong at least once that haven't been seen in 3+ days
export function getDueCount(section: '1A' | '1B', history: QuestionHistory): number {
  const threeDaysAgo = Date.now() - 3 * 86_400_000
  return Object.entries(history).filter(([key, rec]) => {
    if (!key.startsWith(`${section}-`)) return false
    return rec.wrongCount > 0 && new Date(rec.lastSeen).getTime() < threeDaysAgo
  }).length
}

// Lifetime accuracy for a section across all question history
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
