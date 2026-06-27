import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Lesson } from '../data/lessons'

interface Props {
  lesson: Lesson
  onPrev: (() => void) | null
  onNext: (() => void) | null
  onBack: () => void
}

export function LessonReader({ lesson, onPrev, onNext, onBack }: Props) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Top nav */}
      <div className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto max-w-3xl px-6 py-3 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="text-sm text-zinc-500 hover:text-zinc-300 transition flex items-center gap-1"
          >
            ← All lessons
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onPrev ?? undefined}
              disabled={!onPrev}
              className="px-3 py-1.5 rounded-lg text-sm border border-zinc-800 hover:border-zinc-600 hover:text-zinc-200 text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              ← Prev
            </button>
            <span className="text-xs text-zinc-600 tabular-nums min-w-[5ch] text-center">
              {String(lesson.number).padStart(3, '0')}
            </span>
            <button
              onClick={onNext ?? undefined}
              disabled={!onNext}
              className="px-3 py-1.5 rounded-lg text-sm border border-zinc-800 hover:border-zinc-600 hover:text-zinc-200 text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Lesson content */}
      <div className="mx-auto max-w-3xl px-6 py-12">
        <article className="prose prose-invert prose-zinc max-w-none
          prose-headings:font-semibold prose-headings:text-zinc-100
          prose-h1:text-2xl prose-h1:mb-6
          prose-h2:text-lg prose-h2:text-zinc-200 prose-h2:mt-10 prose-h2:mb-4
          prose-h3:text-base prose-h3:text-zinc-300 prose-h3:mt-6 prose-h3:mb-3
          prose-p:text-zinc-300 prose-p:leading-7
          prose-strong:text-zinc-100
          prose-em:text-zinc-300
          prose-code:text-brand-300 prose-code:bg-zinc-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:before:content-none prose-code:after:content-none
          prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-800 prose-pre:rounded-xl
          prose-table:text-sm
          prose-th:text-zinc-200 prose-th:bg-zinc-900 prose-th:px-3 prose-th:py-2
          prose-td:text-zinc-400 prose-td:px-3 prose-td:py-2
          prose-tr:border-zinc-800
          prose-blockquote:border-l-brand-500 prose-blockquote:text-zinc-400
          prose-li:text-zinc-300 prose-li:marker:text-zinc-600
          prose-a:text-brand-400 prose-a:no-underline hover:prose-a:underline
          prose-hr:border-zinc-800">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {lesson.raw}
          </ReactMarkdown>
        </article>

        {/* Bottom navigation */}
        <div className="mt-16 pt-8 border-t border-zinc-800 flex justify-between">
          <button
            onClick={onPrev ?? undefined}
            disabled={!onPrev}
            className="px-4 py-2 rounded-lg text-sm border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            ← Previous lesson
          </button>
          <button
            onClick={onNext ?? undefined}
            disabled={!onNext}
            className="px-4 py-2 rounded-lg text-sm border border-zinc-800 hover:border-zinc-600 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            Next lesson →
          </button>
        </div>
      </div>
    </div>
  )
}
