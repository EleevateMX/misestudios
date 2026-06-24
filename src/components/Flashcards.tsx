import { useState } from 'react'
import { Shuffle, ChevronLeft, ChevronRight, Check, RotateCcw, Trophy, Repeat } from 'lucide-react'
import type { Flashcard } from '../lib/types'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Mazo de tarjetas de memorización: voltear, navegar, autoevaluar y repasar. */
export default function Flashcards({ cards }: { cards: Flashcard[] }) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i))
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [results, setResults] = useState<Record<number, 'known' | 'review'>>({})

  const total = order.length
  const finished = pos >= total
  const cardIndex = finished ? -1 : order[pos]
  const card = cardIndex >= 0 ? cards[cardIndex] : null

  const known = Object.values(results).filter((r) => r === 'known').length
  const reviewIdx = Object.entries(results)
    .filter(([, r]) => r === 'review')
    .map(([k]) => Number(k))

  function advance(step: number) {
    setFlipped(false)
    setPos((p) => Math.min(Math.max(p + step, 0), total))
  }
  function rate(r: 'known' | 'review') {
    if (cardIndex < 0) return
    setResults((m) => ({ ...m, [cardIndex]: r }))
    advance(1)
  }
  function reset(indices?: number[]) {
    setOrder(indices ?? cards.map((_, i) => i))
    setResults({})
    setPos(0)
    setFlipped(false)
  }

  if (finished) {
    const pct = Math.round((known / Math.max(total, 1)) * 100)
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-400/20 text-gold-600">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-brand-900">¡Repaso terminado!</h3>
        <p className="mt-1 text-slate-600">
          Dominaste <span className="font-bold text-brand-700">{known}</span> de {total} tarjetas (
          {pct}%).
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          {reviewIdx.length > 0 && (
            <button className="btn-primary" onClick={() => reset(reviewIdx)}>
              <Repeat className="h-4 w-4" /> Repasar las {reviewIdx.length} difíciles
            </button>
          )}
          <button className="btn-outline" onClick={() => reset()}>
            <RotateCcw className="h-4 w-4" /> Reiniciar todo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Meta + progreso */}
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-500">
          Tarjeta {pos + 1} de {total}
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Check className="h-4 w-4 text-green-600" /> {known}
          </span>
          <button
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-brand-700"
            onClick={() => reset(shuffle(order))}
            title="Barajar"
          >
            <Shuffle className="h-4 w-4" /> Barajar
          </button>
        </div>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-brand-500 transition-all"
          style={{ width: `${(pos / total) * 100}%` }}
        />
      </div>

      {/* Tarjeta */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="mt-5 flex min-h-[15rem] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card transition hover:shadow-card-hover"
      >
        <span
          className={`mb-3 text-xs font-bold uppercase tracking-wider ${
            flipped ? 'text-gold-600' : 'text-brand-500'
          }`}
        >
          {flipped ? 'Respuesta' : 'Concepto'}
        </span>
        <span
          className={`${flipped ? 'text-lg text-slate-700' : 'text-2xl font-bold text-brand-900'} leading-snug`}
        >
          {flipped ? card!.back : card!.front}
        </span>
        <span className="mt-5 text-xs text-slate-400">
          {flipped ? 'Toca para volver' : 'Toca para ver la respuesta'}
        </span>
      </button>

      {/* Controles */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          className="btn-ghost"
          onClick={() => advance(-1)}
          disabled={pos === 0}
        >
          <ChevronLeft className="h-4 w-4" /> Anterior
        </button>

        {flipped ? (
          <div className="flex gap-2">
            <button
              className="btn bg-amber-100 text-amber-800 hover:bg-amber-200"
              onClick={() => rate('review')}
            >
              <RotateCcw className="h-4 w-4" /> Repasar
            </button>
            <button
              className="btn bg-green-600 text-white hover:bg-green-700"
              onClick={() => rate('known')}
            >
              <Check className="h-4 w-4" /> La sabía
            </button>
          </div>
        ) : (
          <button className="btn-outline" onClick={() => setFlipped(true)}>
            Voltear
          </button>
        )}

        <button className="btn-ghost" onClick={() => advance(1)}>
          Saltar <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
