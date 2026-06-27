import { parseMCQLesson, type MCQSet } from './parseMCQ'

const rawModules = import.meta.glob('../../../lessons/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function getRaw(slug: string): string {
  const key = Object.keys(rawModules).find((k) => k.includes(`/${slug}.md`))
  return key ? rawModules[key] : ''
}

export const readingSet: MCQSet = parseMCQLesson(
  241,
  'Interpretive Reading Practice',
  '1A',
  40 * 60,
  getRaw('241-mock-exam-section-1-multiple-choice-set-1'),
)

export const listeningSet: MCQSet = parseMCQLesson(
  242,
  'Interpretive Listening Practice',
  '1B',
  55 * 60,
  getRaw('242-mock-exam-section-1-multiple-choice-set-2'),
)

export const mcqSets: MCQSet[] = [readingSet, listeningSet]
