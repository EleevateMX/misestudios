import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Clock, FileText, BookOpen, Layers, ListChecks } from 'lucide-react'
import { getCourse, getGuide, deleteGuide } from '../lib/api'
import type { Course, Guide } from '../lib/types'
import { useAuth } from '../context/AuthContext'
import { FullPageLoader } from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import MarkdownView from '../components/MarkdownView'
import Flashcards from '../components/Flashcards'
import Quiz from '../components/Quiz'
import ConfirmDialog from '../components/ConfirmDialog'

function tabCls(active: boolean): string {
  return `flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
    active
      ? 'border-brand-600 text-brand-700'
      : 'border-transparent text-slate-500 hover:text-brand-700'
  }`
}

export default function GuidePage() {
  const { slug, guideSlug } = useParams<{ slug: string; guideSlug: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [course, setCourse] = useState<Course | null>(null)
  const [guide, setGuide] = useState<Guide | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [tab, setTab] = useState<'lectura' | 'flashcards' | 'quiz'>('lectura')

  useEffect(() => {
    if (!slug || !guideSlug) return
    let active = true
    setLoading(true)
    getCourse(slug)
      .then(async (c) => {
        if (!active) return
        if (!c) {
          setNotFound(true)
          return
        }
        setCourse(c)
        const g = await getGuide(c.id, guideSlug)
        if (!active) return
        if (!g) setNotFound(true)
        else setGuide(g)
      })
      .catch(() => active && setNotFound(true))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [slug, guideSlug])

  if (loading) return <FullPageLoader label="Cargando guía…" />

  if (notFound || !course || !guide) {
    return (
      <EmptyState
        icon={<FileText className="h-7 w-7" />}
        title="Guía no encontrada"
        description="Esta guía no existe o fue eliminada."
        action={
          <Link to={slug ? `/curso/${slug}` : '/'} className="btn-primary">
            Volver al curso
          </Link>
        }
      />
    )
  }

  const isOwner = !!user && user.id === guide.created_by
  const updated = new Date(guide.updated_at).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  async function handleDelete() {
    if (!guide || !course) return
    setDeleting(true)
    try {
      await deleteGuide(guide.id)
      navigate(`/curso/${course.slug}`, { replace: true })
    } catch (e) {
      alert(e instanceof Error ? e.message : 'No se pudo eliminar la guía.')
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <article className="animate-fade-in">
      <Link
        to={`/curso/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> {course.icon || '📘'} {course.title}
      </Link>

      <header className="mt-4 border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight text-brand-900">
            {guide.title}
          </h1>
          {isOwner && (
            <div className="flex shrink-0 gap-2">
              <Link to={`/curso/${course.slug}/${guide.slug}/editar`} className="btn-outline">
                <Pencil className="h-4 w-4" /> Editar
              </Link>
              <button
                className="btn-ghost text-red-600 hover:bg-red-50"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        {guide.summary && <p className="mt-2 max-w-3xl text-lg text-slate-600">{guide.summary}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5" /> Actualizada el {updated}
          </span>
          {guide.tags && guide.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {guide.tags.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {(() => {
        const hasCards = (guide.flashcards?.length ?? 0) > 0
        const hasQuiz = (guide.quiz?.length ?? 0) > 0
        return (
          <>
            {(hasCards || hasQuiz) && (
              <div className="mt-6 flex flex-wrap gap-1 border-b border-slate-200">
                <button onClick={() => setTab('lectura')} className={tabCls(tab === 'lectura')}>
                  <BookOpen className="h-4 w-4" /> Lectura
                </button>
                {hasCards && (
                  <button
                    onClick={() => setTab('flashcards')}
                    className={tabCls(tab === 'flashcards')}
                  >
                    <Layers className="h-4 w-4" /> Flashcards ({guide.flashcards!.length})
                  </button>
                )}
                {hasQuiz && (
                  <button onClick={() => setTab('quiz')} className={tabCls(tab === 'quiz')}>
                    <ListChecks className="h-4 w-4" /> Quiz ({guide.quiz!.length})
                  </button>
                )}
              </div>
            )}

            <div className="mt-6">
              {tab === 'flashcards' && hasCards ? (
                <Flashcards cards={guide.flashcards!} />
              ) : tab === 'quiz' && hasQuiz ? (
                <Quiz questions={guide.quiz!} />
              ) : (
                <div className="max-w-3xl">
                  <MarkdownView content={guide.content} />
                </div>
              )}
            </div>
          </>
        )
      })()}

      <ConfirmDialog
        open={confirmOpen}
        title="¿Eliminar esta guía?"
        message="Esta acción no se puede deshacer."
        confirmLabel="Eliminar guía"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  )
}
