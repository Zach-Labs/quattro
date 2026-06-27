const rawModules = import.meta.glob('../../../lessons/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export interface Lesson {
  number: number
  slug: string
  title: string
  raw: string
  filename: string
}

function parseTitle(raw: string): string {
  const match = raw.match(/^#\s+(.+)$/m)
  return match ? match[1].replace(/^Lesson \d+\s*[—–-]\s*/, '') : 'Untitled'
}

export const lessons: Lesson[] = Object.entries(rawModules)
  .map(([path, raw]) => {
    const filename = path.split('/').pop()!
    const numMatch = filename.match(/^(\d+)-(.+)\.md$/)
    if (!numMatch) return null
    const number = parseInt(numMatch[1], 10)
    const slug = numMatch[2]
    return { number, slug, title: parseTitle(raw), raw, filename }
  })
  .filter((l): l is Lesson => l !== null)
  .sort((a, b) => a.number - b.number)

export function getLessonByNumber(n: number): Lesson | undefined {
  return lessons.find((l) => l.number === n)
}
