import { useEffect, useState } from 'react'
import { emailPrompts, type EmailPrompt } from '../data/emailPrompts'

interface Props {
  onBack: () => void
}

function useTimer(totalSeconds: number, running: boolean) {
  const [remaining, setRemaining] = useState(totalSeconds)
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  }, [running])
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')
  return { remaining, formatted: `${mm}:${ss}` }
}

type Phase = 'pick' | 'write' | 'review'

export function EmailReply({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('pick')
  const [prompt, setPrompt] = useState<EmailPrompt | null>(null)
  const [response, setResponse] = useState('')

  const { remaining, formatted } = useTimer(prompt?.timeLimitSeconds ?? 0, phase === 'write')
  const timeIsLow = remaining < 120

  useEffect(() => {
    if (phase === 'write' && remaining === 0) setPhase('review')
  }, [remaining, phase])

  // ── Pick ──────────────────────────────────────────────────────────────────
  if (phase === 'pick') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center gap-4">
          <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition">← Back</button>
          <span className="text-xs uppercase tracking-widest text-brand-400">Interpersonal Writing — Email Reply</span>
        </div>
        <div className="flex-1 mx-auto max-w-2xl w-full px-6 py-12">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-100 mb-2">Email Reply</h1>
            <p className="text-zinc-500 text-sm">Section 2, Part A · 15 minutes total (read + write) · Always formal register</p>
            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-sm text-zinc-400 space-y-1.5">
              <p>• Read the incoming email, then write a formal reply in Spanish.</p>
              <p>• Required: formal greeting ("Estimado/a…"), answer <strong className="text-zinc-300">both</strong> bulleted questions, ask <strong className="text-zinc-300">one question back</strong>, formal closing.</p>
              <p>• Always use <strong className="text-zinc-300">usted</strong> — never tú. The sender is always an authority figure.</p>
              <p>• Aim for 150–200 words. Scoring is holistic on a 1–5 scale.</p>
            </div>
          </div>
          <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-4">Choose a prompt</h2>
          <div className="space-y-3">
            {emailPrompts.map((p) => (
              <button
                key={p.id}
                onClick={() => { setPrompt(p); setPhase('write') }}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-brand-400/50 hover:bg-zinc-900/70 p-5 text-left transition"
              >
                <p className="text-xs text-zinc-600 mb-1 uppercase tracking-wider">{p.theme}</p>
                <p className="text-sm font-semibold text-zinc-100 mb-1">{p.subject}</p>
                <p className="text-xs text-zinc-500">{p.senderName}, {p.senderTitle} — {p.senderOrg}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!prompt) return null

  // ── Write (read + write combined, 15 min) ─────────────────────────────────
  if (phase === 'write') {
    const wordCount = response.trim().split(/\s+/).filter(Boolean).length
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between gap-4">
          <button onClick={() => setPhase('pick')} className="text-sm text-zinc-500 hover:text-zinc-300 transition">← Back</button>
          <div className="text-xs text-zinc-600 text-center hidden sm:block">
            {wordCount} words · formal register · usted
          </div>
          <div className="flex items-center gap-3">
            <span className={`font-mono text-sm font-bold ${timeIsLow ? 'text-red-400 animate-pulse' : 'text-zinc-400'}`}>{formatted}</span>
            <button
              onClick={() => setPhase('review')}
              className="px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition"
            >
              Submit →
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Left: incoming email + task */}
          <div className="lg:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-800 overflow-y-auto">
            <div className="px-5 py-4 bg-zinc-900/60">
              <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">{prompt.theme}</p>
              <p className="text-xs text-zinc-500 mb-0.5">De: {prompt.senderName}, {prompt.senderTitle}</p>
              <p className="text-xs text-zinc-500 mb-2">{prompt.senderOrg}</p>
              <p className="text-sm font-semibold text-zinc-200">Asunto: {prompt.subject}</p>
            </div>
            <div className="px-5 py-4 border-t border-zinc-800">
              <p className="text-xs text-zinc-600 italic mb-3">{prompt.introContext}</p>
              <pre className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans mb-4">{prompt.body}</pre>
              <ul className="space-y-2 mb-4">
                {prompt.questions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-zinc-200">
                    <span className="text-brand-400 shrink-0 mt-0.5">•</span>
                    {q}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-zinc-600 italic">Atentamente,<br />{prompt.senderName}</p>
            </div>

            {/* Task checklist */}
            <div className="px-5 py-4 border-t border-zinc-800 bg-amber-950/10">
              <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">Your reply must include:</p>
              <ul className="space-y-1 text-xs text-amber-200/70">
                <li>✓ Formal greeting (Estimado/a + apellido)</li>
                <li>✓ Answer to question 1 — with detail</li>
                <li>✓ Answer to question 2 — with detail</li>
                <li>✓ One question you ask them</li>
                <li>✓ Formal closing (Atentamente,)</li>
              </ul>
            </div>
          </div>

          {/* Right: write area */}
          <div className="flex-1 flex flex-col px-6 py-6">
            <p className="text-xs text-zinc-600 mb-3">Write your reply in Spanish:</p>
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Estimado/a [nombre]:"
              className="flex-1 min-h-72 w-full bg-zinc-900/60 border border-zinc-700 rounded-xl px-4 py-4 text-sm text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-brand-500/50 resize-none leading-relaxed"
              autoFocus
            />
            <p className="text-xs text-zinc-700 mt-2 text-right">{wordCount} / 150+ words recommended</p>
          </div>
        </div>
      </div>
    )
  }

  // ── Review ────────────────────────────────────────────────────────────────
  const wordCount = response.trim().split(/\s+/).filter(Boolean).length
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <div className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition">← Back</button>
        <span className="text-xs uppercase tracking-widest text-brand-400">Review</span>
        <button
          onClick={() => { setPhase('pick'); setPrompt(null); setResponse('') }}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition"
        >
          Try another →
        </button>
      </div>

      <div className="flex-1 mx-auto max-w-3xl w-full px-6 py-10 space-y-8">
        <div>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Your response ({wordCount} words)</h2>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900/40 px-5 py-5">
            <pre className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans">{response || '(no response written)'}</pre>
          </div>
        </div>

        <div className="rounded-xl border border-amber-800/40 bg-amber-950/20 p-5">
          <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wider mb-3">Self-check</h3>
          <ul className="space-y-2">
            {[
              'Saludé formalmente con "Estimado/a" + apellido',
              `Respondí la pregunta 1: "${prompt.questions[0]}"`,
              `Respondí la pregunta 2: "${prompt.questions[1]}"`,
              'Hice UNA pregunta de seguimiento a ellos',
              'Usé "usted" en todo el correo (nunca "tú")',
              'Cerré formalmente ("Atentamente," + mi nombre)',
              'Usé vocabulario variado y estructuras gramaticales complejas',
            ].map((pt, i) => (
              <li key={i} className="text-sm text-amber-200/80 flex items-start gap-3">
                <span className="w-4 h-4 shrink-0 mt-0.5 rounded border border-amber-600/50" />
                {pt}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">AP Scoring tips</h3>
          <ul className="space-y-2">
            {prompt.rubricTips.map((tip, i) => (
              <li key={i} className="text-xs text-zinc-500 flex items-start gap-2">
                <span className="text-brand-500 shrink-0 mt-0.5">→</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-3">Model response (AP score 5)</h3>
          <div className="rounded-xl border border-green-800/30 bg-green-950/10 px-5 py-5">
            <pre className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans">{prompt.modelResponse}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}
