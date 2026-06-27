const STORAGE_KEY = 'quattro_progress'

export interface MockExamScores {
  reading: number | null   // /30
  listening: number | null // /35
  email: number | null     // /5
  essay: number | null     // /5
  conversation: number | null // /5
  culture: number | null   // /5
}

export interface SkillRating {
  [skill: string]: 1 | 2 | 3 | 4 | null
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
