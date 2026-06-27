import { useEffect, useRef, useState } from 'react'
import { conversationScripts, type ConversationScript } from '../data/conversationScripts'

interface Props {
  onBack: () => void
}

type Phase = 'pick' | 'prepare' | 'turn' | 'model' | 'summary'

function speak(text: string, onEnd: () => void) {
  if (!('speechSynthesis' in window)) { onEnd(); return }
  window.speechSynthesis.cancel()
  const utt = new SpeechSynthesisUtterance(text)
  utt.lang = 'es-MX'
  utt.rate = 0.88
  utt.onend = onEnd
  utt.onerror = onEnd
  window.speechSynthesis.speak(utt)
}

function CountdownRing({ seconds, total }: { seconds: number; total: number }) {
  const pct = seconds / total
  const r = 36
  const circ = 2 * Math.PI * r
  const dash = circ * pct
  const color = seconds <= 5 ? '#f87171' : seconds <= 10 ? '#fbbf24' : '#a855f7'
  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="96" height="96">
        <circle cx="48" cy="48" r={r} fill="none" stroke="#27272a" strokeWidth="6" />
        <circle
          cx="48" cy="48" r={r} fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.5s linear' }}
        />
      </svg>
      <span className="text-3xl font-bold tabular-nums" style={{ color }}>{seconds}</span>
    </div>
  )
}

export function SimulatedConversation({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('pick')
  const [script, setScript] = useState<ConversationScript | null>(null)
  const [turnIndex, setTurnIndex] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [partnerDone, setPartnerDone] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  function clearTimer() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
  }

  useEffect(() => () => { clearTimer(); window.speechSynthesis?.cancel() }, [])

  function startPrepare(s: ConversationScript) {
    setScript(s)
    setTurnIndex(0)
    setPhase('prepare')
    setCountdown(s.preparationSeconds)
  }

  useEffect(() => {
    if (phase !== 'prepare' || !script) return
    clearTimer()
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearTimer(); beginTurn(0); return 0 }
        return c - 1
      })
    }, 1000)
    return clearTimer
  }, [phase, script])

  function beginTurn(idx: number) {
    if (!script) return
    setTurnIndex(idx)
    setPartnerDone(false)
    setPhase('turn')
    speak(script.turns[idx].partnerLine, () => {
      setPartnerDone(true)
      startResponseTimer()
    })
  }

  function startResponseTimer() {
    if (!script) return
    clearTimer()
    setCountdown(script.responseSeconds)
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearTimer(); setPhase('model'); return 0 }
        return c - 1
      })
    }, 1000)
  }

  function nextTurn() {
    if (!script) return
    const next = turnIndex + 1
    if (next < script.turns.length) {
      beginTurn(next)
    } else {
      setPhase('summary')
    }
  }

  // ── Pick ──────────────────────────────────────────────────────────────────
  if (phase === 'pick') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center gap-4">
          <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition">← Back</button>
          <span className="text-xs uppercase tracking-widest text-brand-400">Interpersonal Speaking — Simulated Conversation</span>
        </div>
        <div className="flex-1 mx-auto max-w-2xl w-full px-6 py-12">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-100 mb-2">Simulated Conversation</h1>
            <p className="text-zinc-500 text-sm">Section 3, Part A · 1 min to read outline · 20 sec to respond per turn · 5 turns</p>
            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 text-sm text-zinc-400 space-y-1">
              <p>• You'll have 1 minute to read the conversation outline before it begins.</p>
              <p>• The partner speaks first — listen, then respond when the countdown starts.</p>
              <p>• Speak naturally out loud. You have 20 seconds per turn.</p>
              <p>• After each turn a model response appears so you can compare.</p>
              <p>• Graded on: task completion, language range, communication strategies.</p>
            </div>
          </div>
          <h2 className="text-sm uppercase tracking-wider text-zinc-500 mb-4">Choose a scenario</h2>
          <div className="space-y-3">
            {conversationScripts.map((s) => (
              <button
                key={s.id}
                onClick={() => startPrepare(s)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-brand-400/50 hover:bg-zinc-900/70 p-5 text-left transition"
              >
                <p className="text-sm font-semibold text-zinc-100 mb-1">{s.title}</p>
                <p className="text-xs text-zinc-500">{s.interlocutorName} · {s.interlocutorContext}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!script) return null
  const turn = script.turns[turnIndex]

  // ── Prepare ───────────────────────────────────────────────────────────────
  // AP format: student reads ONLY the scenario intro — individual turns are NOT previewed.
  // The conversation partner's lines play as audio; student responds within 20 seconds.
  if (phase === 'prepare') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between">
          <button onClick={() => { clearTimer(); setPhase('pick') }} className="text-sm text-zinc-500 hover:text-zinc-300 transition">← Back</button>
          <span className="text-xs uppercase tracking-widest text-brand-400">Read the scenario — {countdown}s</span>
          <button
            onClick={() => { clearTimer(); beginTurn(0) }}
            className="px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition"
          >
            Start now →
          </button>
        </div>
        <div className="flex-1 mx-auto max-w-xl w-full px-6 py-10 flex flex-col gap-6">
          <div className="rounded-xl border border-brand-800/30 bg-brand-950/10 px-5 py-5">
            <p className="text-xs uppercase tracking-wider text-brand-400 mb-3">Introducción</p>
            <p className="text-sm text-zinc-200 leading-relaxed">{script.context}</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-4">
            <p className="text-xs text-zinc-500 mb-1">You are speaking with:</p>
            <p className="text-sm font-semibold text-zinc-200">{script.interlocutorName}</p>
            <p className="text-xs text-zinc-500">{script.interlocutorContext}</p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-5 py-4 text-sm text-zinc-400 space-y-1.5">
            <p>• The conversation has <strong className="text-zinc-300">5 turns</strong>. {script.interlocutorName} speaks first each time.</p>
            <p>• You have <strong className="text-zinc-300">20 seconds</strong> to respond after the partner finishes speaking.</p>
            <p>• Speak naturally and out loud — elaborate, give reasons, react.</p>
            <p>• Use <strong className="text-zinc-300">informal register</strong> (tú) — this is a conversation with a peer.</p>
          </div>
        </div>
      </div>
    )
  }

  // ── Turn (partner speaking + countdown) ───────────────────────────────────
  if (phase === 'turn') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between">
          <button onClick={() => { clearTimer(); window.speechSynthesis?.cancel(); setPhase('pick') }} className="text-sm text-zinc-600 hover:text-zinc-400 transition">✕</button>
          <span className="text-xs uppercase tracking-widest text-zinc-500">Turn {turnIndex + 1} of {script.turns.length}</span>
          <div className="w-20" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
          {!partnerDone ? (
            <>
              <div className="text-center">
                <p className="text-xs text-zinc-600 uppercase tracking-wider mb-3">{script.interlocutorName} is speaking…</p>
                <div className="w-16 h-16 rounded-full bg-brand-900/30 border-2 border-brand-600/50 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎙</span>
                </div>
                <p className="text-sm text-zinc-500 italic max-w-sm text-center">{turn.outline}</p>
              </div>
            </>
          ) : (
            <>
              <div className="text-center">
                <p className="text-xs text-brand-400 uppercase tracking-wider mb-3">Your turn — speak now!</p>
                <CountdownRing seconds={countdown} total={script.responseSeconds} />
                <p className="text-xs text-zinc-600 mt-4 max-w-xs text-center">{turn.outline}</p>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  // ── Model ─────────────────────────────────────────────────────────────────
  if (phase === 'model') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
        <div className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between">
          <button onClick={() => { setPhase('pick') }} className="text-sm text-zinc-600 hover:text-zinc-400 transition">✕</button>
          <span className="text-xs uppercase tracking-widest text-zinc-500">Turn {turnIndex + 1} — Model response</span>
          <div className="w-20" />
        </div>

        <div className="flex-1 mx-auto max-w-xl w-full px-6 py-10 flex flex-col gap-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">{script.interlocutorName} said:</p>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-4">
              <p className="text-sm text-zinc-400 italic leading-relaxed">"{turn.partnerLine}"</p>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mb-2">Model response (AP 5-level):</p>
            <div className="rounded-xl border border-green-800/30 bg-green-950/10 px-4 py-4">
              <p className="text-sm text-zinc-200 leading-relaxed">{turn.modelResponse}</p>
            </div>
            <button
              onClick={() => speak(turn.modelResponse, () => {})}
              className="mt-2 text-xs text-zinc-600 hover:text-zinc-400 transition flex items-center gap-1"
            >
              ▶ Hear it in Spanish
            </button>
          </div>

          <button
            onClick={nextTurn}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold transition"
          >
            {turnIndex + 1 < script.turns.length ? `Turn ${turnIndex + 2} →` : 'See summary →'}
          </button>
        </div>
      </div>
    )
  }

  // ── Summary ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <div className="border-b border-zinc-800 px-6 py-3 flex items-center justify-between">
        <button onClick={onBack} className="text-sm text-zinc-500 hover:text-zinc-300 transition">← Back</button>
        <span className="text-xs uppercase tracking-widest text-brand-400">Conversation complete</span>
        <button
          onClick={() => { setPhase('pick'); setScript(null) }}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition"
        >
          Try another →
        </button>
      </div>
      <div className="flex-1 mx-auto max-w-xl w-full px-6 py-10">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-zinc-100 mb-2">Conversación completa</h1>
          <p className="text-zinc-500 text-sm">{script.title} · {script.turns.length} turns</p>
        </div>

        <div className="space-y-6">
          {script.turns.map((t) => (
            <div key={t.turnNumber} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
              <p className="text-xs text-zinc-600 font-mono mb-2">Turn {t.turnNumber}</p>
              <p className="text-xs text-zinc-600 italic mb-3">"{t.partnerLine}"</p>
              <p className="text-xs font-semibold text-green-400 mb-1 uppercase tracking-wider">Model:</p>
              <p className="text-sm text-zinc-300 leading-relaxed">{t.modelResponse}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">AP Scoring tips</p>
          <ul className="space-y-2 text-xs text-zinc-500">
            <li>• <strong className="text-zinc-400">Participate fully</strong> — answer every turn, even imperfectly. Silence scores a 0.</li>
            <li>• <strong className="text-zinc-400">React naturally</strong> — express agreement, surprise, curiosity ("¡Qué interesante!", "Entiendo lo que dices…")</li>
            <li>• <strong className="text-zinc-400">Elaborate</strong> — a 2-sentence answer is better than one. Give reasons and examples.</li>
            <li>• <strong className="text-zinc-400">Stay in register</strong> — informal conversation with a friend = tutear, use colloquial phrases.</li>
            <li>• <strong className="text-zinc-400">Recover from errors</strong> — self-correct naturally: "quiero decir…", "o sea…", "mejor dicho…"</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
