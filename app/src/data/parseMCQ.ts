export interface MCQChoice {
  letter: 'A' | 'B' | 'C' | 'D'
  text: string
}

export interface MCQQuestion {
  number: number
  text: string
  choices: MCQChoice[]
  answer: 'A' | 'B' | 'C' | 'D'
  explanation: string
}

export interface AudioSource {
  sourceNumber: number
  title: string
  description: string
  script: string
  questionStart: number
  questionEnd: number
}

export interface MCQSet {
  lessonNumber: number
  title: string
  section: '1A' | '1B'
  timeLimitSeconds: number
  questions: MCQQuestion[]
  audioSources?: AudioSource[]
}

function parseAnswerKey(raw: string): Map<number, { answer: string; explanation: string }> {
  const map = new Map<number, { answer: string; explanation: string }>()
  // Match: **N. Answer: X** followed by explanation lines
  const re = /\*\*(\d+)\.\s*Answer:\s*([ABCD])\*\*\s*\n([\s\S]*?)(?=\n\*\*\d+\.\s*Answer:|$)/g
  let m
  while ((m = re.exec(raw)) !== null) {
    const num = parseInt(m[1], 10)
    const answer = m[2]
    const explanation = m[3].trim()
    map.set(num, { answer, explanation })
  }
  return map
}

function parseQuestions(raw: string, answerKey: Map<number, { answer: string; explanation: string }>): MCQQuestion[] {
  const questions: MCQQuestion[] = []

  // Match question blocks: **N.** text\n- A) ...\n- B) ...\n- C) ...\n- D) ...
  const re = /\*\*(\d+)\.\*\*\s+([\s\S]+?)(?=\n\n|\*\*\d+\.\*\*|^##\s|^---)/gm
  let m
  while ((m = re.exec(raw)) !== null) {
    const num = parseInt(m[1], 10)
    const block = m[2]

    // Split question text from choices
    const lines = block.split('\n')
    const questionLines: string[] = []
    const choiceLines: string[] = []

    for (const line of lines) {
      if (/^-\s*[ABCD]\)/.test(line)) {
        choiceLines.push(line)
      } else if (choiceLines.length === 0) {
        questionLines.push(line)
      }
    }

    const text = questionLines.join(' ').trim()
    if (!text || choiceLines.length < 2) continue

    const choices: MCQChoice[] = choiceLines.map((line) => {
      const cm = line.match(/^-\s*([ABCD])\)\s*(.+)/)
      if (!cm) return null
      return { letter: cm[1] as 'A' | 'B' | 'C' | 'D', text: cm[2].trim() }
    }).filter((c): c is MCQChoice => c !== null)

    if (choices.length < 2) continue

    const keyEntry = answerKey.get(num)
    if (!keyEntry) continue

    questions.push({
      number: num,
      text,
      choices,
      answer: keyEntry.answer as 'A' | 'B' | 'C' | 'D',
      explanation: keyEntry.explanation,
    })
  }

  return questions.sort((a, b) => a.number - b.number)
}

export function parseMCQLesson(
  lessonNumber: number,
  title: string,
  section: '1A' | '1B',
  timeLimitSeconds: number,
  raw: string,
): MCQSet {
  // Only parse the section above "## Answer key"
  const keyIndex = raw.indexOf('## Answer key')
  const questionSection = keyIndex > 0 ? raw.slice(0, keyIndex) : raw
  const answerSection = keyIndex > 0 ? raw.slice(keyIndex) : ''

  const answerKey = parseAnswerKey(answerSection)
  const questions = parseQuestions(questionSection, answerKey)

  return { lessonNumber, title, section, timeLimitSeconds, questions }
}
