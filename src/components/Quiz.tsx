import { useState } from 'react'
import { Check, X, RotateCcw, Trophy, Lightbulb } from 'lucide-react'
import type { QuizQuestion } from '../lib/types'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

/** Cuestionario de opción múltiple con retroalimentación inmediata y puntaje. */
export default function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [order, setOrder] = useState<number[]>(() => shuffle(questions.map((_, i) => i)))
  const [pos, setPos] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [correctCount, setCorrectCount] = useState(0)

  const total = order.length
  const finished = pos >= total
  const q = finished ? null : questions[order[pos]]
  const isLast = pos === total - 1

  function choose(i: number) {
    if (selected !== null || !q) return
    setSelected(i)
    if (i === q.answer) setCorrectCount((c) => c + 1)
  }
  function next() {
    setSelected(null)
    setPos((p) => p + 1)
  }
  function restart() {
    setOrder(shuffle(questions.map((_, i) => i)))
    setPos(0)
    setSelected(null)
    setCorrectCount(0)
  }

  if (finished) {
    const pct = Math.round((correctCount / Math.max(total, 1)) * 100)
    const msg =
      pct >= 80 ? '¡Excelente dominio!' : pct >= 50 ? 'Buen avance, sigue repasando.' : 'A repasar un poco más.'
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-brand-900">{msg}</h3>
        <p className="mt-1 text-slate-600">
          Acertaste <span className="font-bold text-brand-700">{correctCount}</span> de {total} ({pct}
          %).
        </p>
        <button className="btn-primary mt-6" onClick={restart}>
          <RotateCcw className="h-4 w-4" /> Volver a intentar
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-500">
          Pregunta {pos + 1} de {total}
        </span>
        <span className="text-slate-500">
          Aciertos: <span className="font-semibold text-brand-700">{correctCount}</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-brand-500 transition-all"
          style={{ width: `${(pos / total) * 100}%` }}
        />
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h3 className="text-lg font-bold text-brand-900">{q!.question}</h3>

        <div className="mt-4 space-y-2.5">
          {q!.options.map((opt, i) => {
            const answered = selected !== null
            const isCorrect = i === q!.answer
            const isChosen = i === selected
            let cls = 'border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50'
            if (answered) {
              if (isCorrect) cls = 'border-green-500 bg-green-50'
              else if (isChosen) cls = 'border-red-400 bg-red-50'
              else cls = 'border-slate-200 bg-white opacity-60'
            }
            return (
              <button
                key={i}
                type="button"
                disabled={answered}
                onClick={() => choose(i)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${cls} disabled:cursor-default`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    answered && isCorrect
                      ? 'bg-green-600 text-white'
                      : answered && isChosen
                        ? 'bg-red-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {answered && isCorrect ? (
                    <Check className="h-4 w-4" />
                  ) : answered && isChosen ? (
                    <X className="h-4 w-4" />
                  ) : (
                    LETTERS[i]
                  )}
                </span>
                <span className={isCorrect && answered ? 'font-medium text-slate-800' : 'text-slate-700'}>
                  {opt}
                </span>
              </button>
            )
          })}
        </div>

        {selected !== null && q!.explanation && (
          <div className="mt-4 flex gap-2.5 rounded-lg border-l-4 border-gold-500 bg-gold-400/10 px-4 py-3 text-sm text-slate-700">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
            <span>{q!.explanation}</span>
          </div>
        )}

        {selected !== null && (
          <div className="mt-5 flex justify-end">
            <button className="btn-primary" onClick={next}>
              {isLast ? 'Ver resultados' : 'Siguiente pregunta'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
