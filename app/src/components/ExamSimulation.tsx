import { useCallback, useEffect, useRef, useState } from 'react'
import { readingSet, listeningSet } from '../data/mcqSets'
import type { MCQSet, MCQQuestion } from '../data/parseMCQ'

// ─── Types ────────────────────────────────────────────────────────────────────

type Phase =
  | 'intro'
  | 'reading'
  | 'break'
  | 'listening'
  | 'email'
  | 'essay-sources'
  | 'essay-writing'
  | 'conversation'
  | 'culture'
  | 'results'

interface SectionResult {
  label: string
  score: number | null // null = not yet scored
  max: number
  response?: string
}

// ─── Prompts (from lessons 243 / 244) ────────────────────────────────────────

const EMAIL_PROMPT = `**De:** licenciada.gomez@institutobernal.edu.mx
**Asunto:** Solicitud de participación — Mesa redonda estudiantil

Estimado/a estudiante:

Le invitamos a participar en nuestra mesa redonda estudiantil anual sobre *"La tecnología y el futuro del trabajo en América Latina"*, el próximo 15 de octubre, de 10:00 a 13:00 horas, en formato híbrido (presencial en Ciudad de México o por videoconferencia).

Le agradeceríamos que nos indicara:
1. ¿Estaría disponible para participar en dicha fecha?
2. ¿Preferiría la modalidad presencial o virtual?
3. ¿Cuál sería su perspectiva o argumento principal sobre el tema?

Atentamente,
Lic. Patricia Gómez — Coordinadora Académica, Instituto Bernal`

const ESSAY_SOURCES = {
  source1: {
    title: 'Fuente 1 — Artículo: "La IA en el aula: promesas y peligros"',
    body: `La inteligencia artificial ha comenzado a integrarse en los sistemas educativos de América Latina: plataformas de tutoría personalizada, sistemas de evaluación automatizada, herramientas de generación de contenido. Los defensores señalan que la IA puede democratizar el acceso a educación de calidad, especialmente en zonas rurales donde los docentes son escasos.

Sin embargo, los críticos advierten que la IA en educación reproduce y amplifica sesgos existentes. Los sistemas de IA son entrenados con datos que reflejan desigualdades históricas — si un sistema de evaluación fue entrenado principalmente con estudiantes de centros urbanos de clase media, puede desempeñarse peor con estudiantes de contextos distintos.

La pregunta central no es si la IA debe usarse en educación, sino cómo regularla para que sus beneficios sean equitativos.`,
  },
  source2: {
    title: 'Fuente 2 — Tabla: Uso de IA en educación (BID, 2023)',
    body: `| País | Escuelas primarias | Escuelas secundarias | Universidades |
|---|---|---|---|
| Chile | 12% | 31% | 68% |
| Brasil | 8% | 19% | 54% |
| Colombia | 5% | 14% | 47% |
| México | 7% | 22% | 61% |
| Perú | 3% | 9% | 38% |
| Argentina | 9% | 24% | 59% |`,
  },
  source3: {
    title: 'Fuente 3 — Audio: Podcast "Aula Abierta" (Santiago de Chile)',
    body: `[Dra. Mónica Veas, experta en tecnología educativa]:

"Los gobiernos de la región quieren adoptar IA para modernizar sus sistemas educativos, pero muy pocos tienen marcos regulatorios claros. La mayoría adopta primero y regula después — y para cuando llega la regulación, el daño puede estar hecho.

Piense en los sistemas de evaluación automatizada que deciden si un estudiante avanza de grado. Si ese sistema tiene sesgos — y los tiene — puede perjudicar sistemáticamente a estudiantes de comunidades indígenas, de zonas rurales, o de familias de bajos ingresos. Sin supervisión humana y sin regulación, esos errores se vuelven invisibles porque 'el algoritmo lo dijo'.

Mi recomendación: que ningún sistema de IA en educación opere sin supervisión humana, y que los países latinoamericanos desarrollen sus propios marcos regulatorios — no copias de regulaciones europeas."`,
  },
  prompt: '¿Debe regularse el uso de la inteligencia artificial en los sistemas educativos latinoamericanos?',
}

const CONVERSATION_TURNS = [
  {
    speaker: 'Daniela Sánchez',
    role: 'Coordinadora, Centro Cultural Latinoamericano',
    text: 'Hola, ¿hablo con el/la estudiante de español? Mira, te llamo porque me dijeron que eres muy activo/a en actividades culturales. Cuéntame un poco sobre ti — ¿qué tipo de actividades culturales te interesan?',
    instruction: 'Saluda. Menciona 1–2 intereses culturales y una razón breve.',
  },
  {
    speaker: 'Daniela',
    text: '¡Qué interesante! Estamos organizando un festival cultural con música, arte visual y gastronomía de varios países latinoamericanos. ¿Crees que podrías colaborar? ¿Qué habilidades podrías aportar?',
    instruction: 'Confirma interés. Menciona 2 habilidades específicas con un ejemplo concreto.',
  },
  {
    speaker: 'Daniela',
    text: 'Me alegra mucho tu disposición. Pero hay un problema: el festival es el fin de semana del 20 de noviembre — el mismo fin de semana de los exámenes finales en muchas universidades. ¿Cómo manejarías esa situación?',
    instruction: 'Reconoce el conflicto. Propone una solución realista y muestra flexibilidad.',
  },
  {
    speaker: 'Daniela',
    text: '¡Perfecto! Una última cosa: queremos que el festival tenga algo diferente, algo que lo haga memorable. ¿Tienes alguna idea creativa que podamos considerar?',
    instruction: 'Propón una idea específica. Explica por qué funcionaría.',
  },
  {
    speaker: 'Daniela',
    text: 'Me encanta esa idea. Creo que eres la persona indicada. ¿Hay algo más que quieras preguntarme o decirme antes de que nos despidamos?',
    instruction: 'Expresa entusiasmo genuino. Haz una pregunta relevante. Despídete cálidamente.',
  },
]

const CULTURE_PROMPT = {
  tema: 'La música como expresión de identidad cultural y comunitaria.',
  instrucciones:
    'Compara una práctica cultural de tu propia comunidad con una del mundo hispanohablante. Puedes comparar prácticas, productos o perspectivas relacionados con el tema. Tienes 2 minutos.',
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function useCountdown(seconds: number, running: boolean, onDone?: () => void) {
  const [rem, setRem] = useState(seconds)
  const doneRef = useRef(false)
  useEffect(() => {
    setRem(seconds)
    doneRef.current = false
  }, [seconds])
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setRem((s) => {
        const next = Math.max(0, s - 1)
        if (next === 0 && !doneRef.current) {
          doneRef.current = true
          onDone?.()
        }
        return next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, onDone])
  const mm = String(Math.floor(rem / 60)).padStart(2, '0')
  const ss = String(rem % 60).padStart(2, '0')
  return { remaining: rem, formatted: `${mm}:${ss}` }
}

// ─── Shared components ────────────────────────────────────────────────────────

function SectionHeader({ label, timer, low }: { label: string; timer: string; low: boolean }) {
  return (
    <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur px-6 py-3 flex items-center justify-between">
      <span className="text-xs uppercase tracking-widest text-zinc-500">{label}</span>
      <span className={`text-lg font-mono font-bold tabular-nums ${low ? 'text-red-400 animate-pulse' : 'text-zinc-300'}`}>
        {timer}
      </span>
    </div>
  )
}

function SelfScoreModal({
  label,
  max,
  onScore,
}: {
  label: string
  max: number
  onScore: (score: number) => void
}) {
  const scores = Array.from({ length: max + 1 }, (_, i) => i)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-6">
      <div className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-8">
        <h2 className="text-lg font-bold text-zinc-100 mb-2">Time's up — self-score</h2>
        <p className="text-sm text-zinc-400 mb-6">{label}</p>
        <div className="flex gap-2 justify-center flex-wrap">
          {scores.map((s) => (
            <button
              key={s}
              onClick={() => onScore(s)}
              className="w-12 h-12 rounded-xl border border-zinc-700 hover:border-brand-500 text-lg font-bold text-zinc-300 hover:text-brand-300 transition"
            >
              {s}
            </button>
          ))}
        </div>
        <p className="text-xs text-zinc-600 mt-4 text-center">
          0 = no response · {Math.ceil(max * 0.8)} = good · {max} = strong
        </p>
      </div>
    </div>
  )
}

// ─── Section: MCQ ─────────────────────────────────────────────────────────────

function MCQSection({
  set,
  label,
  onDone,
}: {
  set: MCQSet
  label: string
  onDone: (score: number) => void
}) {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const submit = useCallback(() => {
    if (submitted) return
    setSubmitted(true)
    const score = set.questions.filter((q, i) => answers[i] === q.answer).length
    onDone(score)
  }, [submitted, set.questions, answers, onDone])

  const { formatted, remaining } = useCountdown(set.timeLimitSeconds, !submitted, submit)
  const q: MCQQuestion = set.questions[current]
  const total = set.questions.length
  const answered = Object.keys(answers).length

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <SectionHeader label={label} timer={formatted} low={remaining < 300} />
      <div className="flex-1 mx-auto max-w-2xl w-full px-6 py-8">
        <div className="mb-1 flex justify-between text-xs text-zinc-600">
          <span>Q {q.number} of {total} · {answered} answered</span>
        </div>
        <p className="text-base font-medium text-zinc-100 mb-8 leading-7">{q.text}</p>
        <div className="space-y-3">
          {q.choices.map((c) => {
            const sel = answers[current] === c.letter
            return (
              <button
                key={c.letter}
                onClick={() => setAnswers((p) => ({ ...p, [current]: c.letter }))}
                className={`w-full flex items-start gap-4 px-5 py-4 rounded-xl border text-left transition ${
                  sel ? 'border-brand-500 bg-brand-950/40 text-zinc-100' : 'border-zinc-800 hover:border-zinc-600 text-zinc-300'
                }`}
              >
                <span className={`font-mono text-sm shrink-0 mt-0.5 ${sel ? 'text-brand-400' : 'text-zinc-600'}`}>{c.letter})</span>
                <span className="text-sm leading-6">{c.text}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="border-t border-zinc-800 px-6 py-4">
        <div className="mx-auto max-w-2xl flex justify-between">
          <button onClick={() => setCurrent((i) => Math.max(0, i - 1))} disabled={current === 0}
            className="px-4 py-2 rounded-lg border border-zinc-800 text-zinc-500 disabled:opacity-30 text-sm transition hover:text-zinc-300">← Prev</button>
          {current === total - 1 ? (
            <button onClick={submit}
              className="px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
              Submit ({answered}/{total})
            </button>
          ) : (
            <button onClick={() => setCurrent((i) => Math.min(total - 1, i + 1))}
              className="px-4 py-2 rounded-lg border border-zinc-800 text-zinc-500 text-sm transition hover:text-zinc-300">Next →</button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Section: Writing (email / essay) ─────────────────────────────────────────

function WritingSection({
  label,
  timeSeconds,
  prompt,
  placeholder,
  scoreMax,
  scoreLabel,
  onDone,
}: {
  label: string
  timeSeconds: number
  prompt: React.ReactNode
  placeholder: string
  scoreMax: number
  scoreLabel: string
  onDone: (score: number, response: string) => void
}) {
  const [text, setText] = useState('')
  const [timesUp, setTimesUp] = useState(false)
  const { formatted, remaining } = useCountdown(timeSeconds, !timesUp, () => setTimesUp(true))

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <SectionHeader label={label} timer={formatted} low={remaining < 120} />
      {timesUp && (
        <SelfScoreModal
          label={scoreLabel}
          max={scoreMax}
          onScore={(s) => onDone(s, text)}
        />
      )}
      <div className="flex-1 flex flex-col lg:flex-row gap-0 overflow-hidden">
        {/* Prompt */}
        <div className="lg:w-2/5 border-b lg:border-b-0 lg:border-r border-zinc-800 p-6 overflow-y-auto">
          <div className="prose prose-invert prose-sm prose-zinc max-w-none
            prose-headings:text-zinc-200 prose-p:text-zinc-400 prose-strong:text-zinc-200
            prose-table:text-xs prose-th:text-zinc-300 prose-th:bg-zinc-900 prose-th:px-2 prose-th:py-1
            prose-td:text-zinc-400 prose-td:px-2 prose-td:py-1 prose-tr:border-zinc-800
            prose-code:text-brand-300 prose-code:before:content-none prose-code:after:content-none
            prose-li:text-zinc-400">
            {prompt}
          </div>
        </div>
        {/* Writing area */}
        <div className="flex-1 flex flex-col p-6">
          <div className="flex justify-between text-xs text-zinc-600 mb-2">
            <span>{text.split(/\s+/).filter(Boolean).length} words</span>
            <span>{remaining > 0 ? 'Writing…' : "Time's up"}</span>
          </div>
          <textarea
            className="flex-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-brand-500/30 resize-none leading-7"
            placeholder={placeholder}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {!timesUp && (
            <button
              onClick={() => setTimesUp(true)}
              className="mt-4 self-end px-4 py-2 rounded-lg border border-zinc-700 text-zinc-500 hover:text-zinc-300 text-sm transition"
            >
              Submit early
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Section: Essay (sources phase + writing phase) ───────────────────────────

function EssaySection({ onDone }: { onDone: (score: number, response: string) => void }) {
  const [phase, setPhase] = useState<'sources' | 'writing'>('sources')
  const [playCount, setPlayCount] = useState(0)
  const { formatted: srcTimer, remaining: srcRem } = useCountdown(
    15 * 60, phase === 'sources', () => setPhase('writing'))

  if (phase === 'sources') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <SectionHeader label="Section 2B — Essay: Source Review (15 min)" timer={srcTimer} low={srcRem < 60} />
        <div className="mx-auto max-w-3xl px-6 py-8 space-y-6">
          <div className="rounded-xl border border-brand-800/40 bg-brand-950/20 p-4 text-sm text-brand-300">
            <strong>Tema del ensayo:</strong> {ESSAY_SOURCES.prompt}
            <p className="text-xs mt-1 text-brand-400/70">Read all three sources. Audio plays twice — read Source 3 aloud twice to simulate the audio.</p>
          </div>
          {[ESSAY_SOURCES.source1, ESSAY_SOURCES.source2, ESSAY_SOURCES.source3].map((s, i) => (
            <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
              <h3 className="text-sm font-semibold text-zinc-200 mb-3">{s.title}</h3>
              <div className="text-sm text-zinc-400 leading-7 whitespace-pre-wrap">{s.body}</div>
              {i === 2 && (
                <button
                  onClick={() => setPlayCount((n) => n + 1)}
                  className="mt-3 text-xs text-brand-400 hover:text-brand-300 transition"
                >
                  ▶ Read aloud (play {playCount}/2)
                </button>
              )}
            </div>
          ))}
          <button onClick={() => setPhase('writing')}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition">
            Begin writing (40 min) →
          </button>
        </div>
      </div>
    )
  }

  return (
    <WritingSection
      label="Section 2B — Argumentative Essay (40 min)"
      timeSeconds={40 * 60}
      prompt={
        <div>
          <p className="font-semibold text-zinc-200 mb-3">{ESSAY_SOURCES.prompt}</p>
          <p className="text-xs text-zinc-500 mb-4">Use all three sources as evidence. Cite them explicitly (Fuente 1, Fuente 2, Fuente 3). Write 200–400 words.</p>
          <details className="text-xs">
            <summary className="text-zinc-500 cursor-pointer hover:text-zinc-300 mb-2">View sources</summary>
            {[ESSAY_SOURCES.source1, ESSAY_SOURCES.source2, ESSAY_SOURCES.source3].map((s, i) => (
              <div key={i} className="mb-3">
                <p className="font-semibold text-zinc-400">{s.title}</p>
                <p className="text-zinc-600 whitespace-pre-wrap mt-1">{s.body}</p>
              </div>
            ))}
          </details>
        </div>
      }
      placeholder="Escribe tu ensayo argumentativo aquí. Recuerda: tesis clara, tres fuentes integradas, conectores de ensayo, registro formal."
      scoreMax={5}
      scoreLabel="Rate your essay 0–5 using the official AP rubric. Score 5 = integrates all 3 sources, clear arguable thesis, organized, few errors."
      onDone={onDone}
    />
  )
}

// ─── Section: Conversation ────────────────────────────────────────────────────

function ConversationSection({ onDone }: { onDone: (score: number) => void }) {
  const [turn, setTurn] = useState(0)
  const [responding, setResponding] = useState(false)
  const [done, setDone] = useState(false)
  const [showScore, setShowScore] = useState(false)

  const onTimerDone = useCallback(() => {
    setResponding(false)
    if (turn + 1 >= CONVERSATION_TURNS.length) {
      setDone(true)
      setShowScore(true)
    } else {
      setTurn((t) => t + 1)
    }
  }, [turn])

  const { formatted, remaining } = useCountdown(20, responding, onTimerDone)

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur px-6 py-3 flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-zinc-500">
          Section 2C — Simulated Conversation · Turn {Math.min(turn + 1, 5)}/5
        </span>
        {responding && (
          <span className={`text-lg font-mono font-bold tabular-nums ${remaining <= 5 ? 'text-red-400 animate-pulse' : 'text-zinc-300'}`}>
            {formatted}
          </span>
        )}
      </div>

      {showScore && (
        <SelfScoreModal
          label="Rate your conversation 0–5. Score 5 = clearly appropriate, varied vocabulary, all 20 seconds used, elaborated responses across 4+ of 5 turns."
          max={5}
          onScore={onDone}
        />
      )}

      <div className="mx-auto max-w-2xl w-full px-6 py-10">
        {!done && (
          <>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
              <p className="text-xs text-zinc-500 mb-1">
                {CONVERSATION_TURNS[turn].speaker} says:
              </p>
              <p className="text-base text-zinc-200 leading-7 italic">
                "{CONVERSATION_TURNS[turn].text}"
              </p>
            </div>

            <div className="rounded-xl border border-brand-800/30 bg-brand-950/20 px-5 py-3 mb-8 text-sm text-brand-300">
              <strong>Your goal:</strong> {CONVERSATION_TURNS[turn].instruction}
            </div>

            {responding ? (
              <div className="text-center">
                <div className={`text-6xl font-bold tabular-nums mb-4 ${remaining <= 5 ? 'text-red-400' : 'text-brand-400'}`}>
                  {remaining}
                </div>
                <p className="text-zinc-500 text-sm">Speak now — respond out loud</p>
              </div>
            ) : (
              <div className="text-center">
                <button
                  onClick={() => setResponding(true)}
                  className="px-8 py-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition text-lg"
                >
                  ▶ Start 20-second response
                </button>
                <p className="text-xs text-zinc-600 mt-3">
                  Read Daniela's prompt, then press to begin your timed response.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ─── Section: Cultural Comparison ─────────────────────────────────────────────

function CultureSection({ onDone }: { onDone: (score: number) => void }) {
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState(false)

  const onTimerDone = useCallback(() => setDone(true), [])
  const { formatted, remaining } = useCountdown(2 * 60, started && !done, onTimerDone)

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur px-6 py-3 flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-zinc-500">Section 2D — Cultural Comparison (2 min)</span>
        {started && (
          <span className={`text-lg font-mono font-bold tabular-nums ${remaining < 30 ? 'text-red-400 animate-pulse' : 'text-zinc-300'}`}>
            {formatted}
          </span>
        )}
      </div>

      {done && (
        <SelfScoreModal
          label="Rate your cultural comparison 0–5. Score 5 = explicitly compares (required for 5), names a specific Spanish-speaking practice, uses comparison language, reaches 2 min, explains why practices differ."
          max={5}
          onScore={onDone}
        />
      )}

      <div className="mx-auto max-w-2xl w-full px-6 py-10">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 mb-6">
          <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">Tema</p>
          <p className="text-lg font-medium text-zinc-100">{CULTURE_PROMPT.tema}</p>
        </div>
        <div className="rounded-xl border border-brand-800/30 bg-brand-950/20 px-5 py-4 mb-8 text-sm text-brand-300 leading-6">
          {CULTURE_PROMPT.instrucciones}
        </div>

        {!started ? (
          <div className="text-center">
            <p className="text-zinc-500 text-sm mb-6">
              Prepare mentally: name a specific Spanish-speaking country and practice before starting.
            </p>
            <button
              onClick={() => setStarted(true)}
              className="px-8 py-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition text-lg"
            >
              ▶ Start 2-minute presentation
            </button>
          </div>
        ) : !done ? (
          <div className="text-center">
            <div className={`text-8xl font-bold tabular-nums mb-4 ${remaining < 30 ? 'text-red-400' : 'text-brand-400'}`}>
              {formatted}
            </div>
            <p className="text-zinc-500 text-sm">Speak out loud — compare your community with a Spanish-speaking community</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

// ─── Break screen ─────────────────────────────────────────────────────────────

function BreakScreen({ next, label, onContinue }: { next: string; label: string; onContinue: () => void }) {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="text-4xl mb-4">✓</div>
        <h2 className="text-xl font-bold text-zinc-100 mb-2">{label} complete</h2>
        <p className="text-zinc-500 mb-8">Next up: {next}</p>
        <button onClick={onContinue}
          className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition">
          Continue →
        </button>
      </div>
    </div>
  )
}

// ─── Results ──────────────────────────────────────────────────────────────────

function Results({ results, onDone }: { results: SectionResult[]; onDone: () => void }) {
  const scored = results.filter((r) => r.score !== null)
  const total = scored.reduce((s, r) => s + (r.score ?? 0), 0)
  const maxTotal = results.reduce((s, r) => s + r.max, 0)
  const apEst = total >= 73 ? 5 : total >= 60 ? 4 : total >= 45 ? 3 : total >= 30 ? 2 : 1

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-2xl font-bold mb-2">Exam Complete</h1>
        <p className="text-zinc-500 mb-10">Here are your self-assessed results.</p>

        <div className="rounded-xl border border-brand-800/40 bg-brand-950/20 p-6 mb-8 text-center">
          <p className="text-xs uppercase tracking-widest text-brand-400 mb-2">Estimated AP Score</p>
          <div className="text-6xl font-bold text-brand-400 mb-1">{apEst}</div>
          <p className="text-zinc-500 text-sm">{total}/{maxTotal} total points</p>
        </div>

        <div className="space-y-3 mb-10">
          {results.map((r, i) => (
            <div key={i} className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 flex items-center justify-between">
              <span className="text-sm text-zinc-300">{r.label}</span>
              <span className="font-bold">
                {r.score !== null ? (
                  <><span className="text-brand-400">{r.score}</span><span className="text-zinc-600">/{r.max}</span></>
                ) : (
                  <span className="text-zinc-600">—</span>
                )}
              </span>
            </div>
          ))}
        </div>

        <button onClick={onDone}
          className="w-full py-3 rounded-xl border border-zinc-700 text-zinc-400 hover:text-zinc-200 text-sm transition">
          ← Back to home
        </button>
      </div>
    </div>
  )
}

// ─── Orchestrator ─────────────────────────────────────────────────────────────

interface Props {
  onBack: () => void
}

type BreakTarget = { next: string; label: string; phase: Phase }

export function ExamSimulation({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [breakTarget, setBreakTarget] = useState<BreakTarget | null>(null)
  const [results, setResults] = useState<SectionResult[]>([
    { label: 'Section 1A — Reading (30Q)', score: null, max: 30 },
    { label: 'Section 1B — Listening (35Q)', score: null, max: 35 },
    { label: 'Section 2A — Email Reply', score: null, max: 5 },
    { label: 'Section 2B — Argumentative Essay', score: null, max: 5 },
    { label: 'Section 2C — Simulated Conversation', score: null, max: 5 },
    { label: 'Section 2D — Cultural Comparison', score: null, max: 5 },
  ])

  function setScore(index: number, score: number) {
    setResults((r) => r.map((item, i) => (i === index ? { ...item, score } : item)))
  }

  function goBreak(target: BreakTarget) {
    setBreakTarget(target)
    setPhase('break')
  }

  if (phase === 'intro') {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-6">
        <div className="max-w-lg w-full">
          <div className="mb-2 text-xs uppercase tracking-widest text-brand-400 text-center">Full Exam Simulation</div>
          <h1 className="text-2xl font-bold text-zinc-100 text-center mb-3">AP Spanish — Complete Exam</h1>
          <p className="text-zinc-500 text-sm text-center mb-8">~3 hours · all 4 task types · self-scored</p>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 mb-8 space-y-2 text-sm text-zinc-400">
            {[
              ['1A', 'Reading MCQ', '18 Qs · 40 min'],
              ['1B', 'Listening MCQ', '18 Qs · 55 min'],
              ['2A', 'Email Reply', '15 min'],
              ['2B', 'Argumentative Essay', '55 min (15 source + 40 writing)'],
              ['2C', 'Simulated Conversation', '5 turns · 20 sec each'],
              ['2D', 'Cultural Comparison', '2 min'],
            ].map(([code, name, time]) => (
              <div key={code} className="flex items-center gap-3">
                <span className="font-mono text-xs text-zinc-600 w-6">{code}</span>
                <span className="flex-1">{name}</span>
                <span className="text-zinc-600 text-xs">{time}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={onBack}
              className="flex-1 py-3 rounded-xl border border-zinc-700 text-zinc-400 hover:text-zinc-200 text-sm transition">
              Back
            </button>
            <button onClick={() => setPhase('reading')}
              className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition">
              Begin exam →
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'reading') {
    return (
      <MCQSection
        set={{ ...readingSet, timeLimitSeconds: 40 * 60 }}
        label="Section 1A — Interpretive Reading · 40 min"
        onDone={(score) => {
          setScore(0, score)
          goBreak({ label: 'Section 1A', next: 'Section 1B — Interpretive Listening (55 min)', phase: 'listening' })
        }}
      />
    )
  }

  if (phase === 'listening') {
    return (
      <MCQSection
        set={{ ...listeningSet, timeLimitSeconds: 55 * 60 }}
        label="Section 1B — Interpretive Listening · 55 min"
        onDone={(score) => {
          setScore(1, score)
          goBreak({ label: 'Section 1B', next: 'Section 2A — Email Reply (15 min)', phase: 'email' })
        }}
      />
    )
  }

  if (phase === 'email') {
    return (
      <WritingSection
        label="Section 2A — Email Reply (15 min)"
        timeSeconds={15 * 60}
        prompt={
          <div>
            <p className="text-xs text-zinc-500 mb-3 uppercase tracking-wider">Email Prompt</p>
            <div className="whitespace-pre-wrap text-zinc-300">{EMAIL_PROMPT}</div>
            <div className="mt-4 pt-4 border-t border-zinc-800 text-xs text-zinc-500 space-y-1">
              <p>• Use <em>usted</em> throughout</p>
              <p>• Answer all 3 questions</p>
              <p>• Formal opening + closing</p>
              <p>• 80–120 words target</p>
            </div>
          </div>
        }
        placeholder="Estimada licenciada Gómez,&#10;&#10;Agradezco la invitación…"
        scoreMax={5}
        scoreLabel="Rate your email 0–5. Score 5 = usted consistent, all 3 questions answered, formal conventions, concrete perspective with reason and detail."
        onDone={(score) => {
          setScore(2, score)
          goBreak({ label: 'Section 2A', next: 'Section 2B — Argumentative Essay (55 min)', phase: 'essay-sources' })
        }}
      />
    )
  }

  if (phase === 'essay-sources' || phase === 'essay-writing') {
    return (
      <EssaySection
        onDone={(score) => {
          setScore(3, score)
          goBreak({ label: 'Section 2B', next: 'Section 2C — Simulated Conversation', phase: 'conversation' })
        }}
      />
    )
  }

  if (phase === 'conversation') {
    return (
      <ConversationSection
        onDone={(score) => {
          setScore(4, score)
          goBreak({ label: 'Section 2C', next: 'Section 2D — Cultural Comparison (2 min)', phase: 'culture' })
        }}
      />
    )
  }

  if (phase === 'culture') {
    return (
      <CultureSection
        onDone={(score) => {
          setScore(5, score)
          setPhase('results')
        }}
      />
    )
  }

  if (phase === 'break' && breakTarget) {
    return (
      <BreakScreen
        label={breakTarget.label}
        next={breakTarget.next}
        onContinue={() => setPhase(breakTarget.phase)}
      />
    )
  }

  if (phase === 'results') {
    return <Results results={results} onDone={onBack} />
  }

  return null
}
