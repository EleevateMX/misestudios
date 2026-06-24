import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Trash2, FileText, ChevronRight, BookOpen } from 'lucide-react'
import { getCourse, listGuides, deleteCourse } from '../lib/api'
import type { Course, Guide } from '../lib/types'
import { useAuth } from '../context/AuthContext'
import { FullPageLoader } from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'

export default function CoursePage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [course, setCourse] = useState<Course | null>(null)
  const [guides, setGuides] = useState<Guide[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!slug) return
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
        const g = await listGuides(c.id)
        if (active) setGuides(g)
      })
      .catch(() => active && setNotFound(true))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [slug])

  if (loading) return <FullPageLoader label="Cargando curso…" />

  if (notFound || !course) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" />}
        title="Curso no encontrado"
        description="Este curso no existe o fue eliminado."
        action={
          <Link to="/" className="btn-primary">
            Volver a mis cursos
          </Link>
        }
      />
    )
  }

  const isOwner = !!user && user.id === course.created_by
  const accent = course.accent || '#00529b'

  async function handleDelete() {
    if (!course) return
    setDeleting(true)
    try {
      await deleteCourse(course.id)
      navigate('/', { replace: true })
    } catch (e) {
      alert(e instanceof Error ? e.message : 'No se pudo eliminar el curso.')
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Mis cursos
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
            style={{ backgroundColor: `${accent}1a` }}
          >
            <span>{course.icon || '📘'}</span>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-brand-900">{course.title}</h1>
            {course.description && (
              <p className="mt-1.5 max-w-2xl text-slate-500">{course.description}</p>
            )}
          </div>
        </div>
        {isOwner && (
          <div className="flex gap-2">
            <Link to={`/curso/${course.slug}/editar`} className="btn-outline">
              <Pencil className="h-4 w-4" /> Editar
            </Link>
            <button className="btn-ghost text-red-600 hover:bg-red-50" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold text-brand-800">
          Guías de estudio{' '}
          <span className="ml-1 text-sm font-normal text-slate-400">({guides.length})</span>
        </h2>
        <Link to={`/curso/${course.slug}/nueva-guia`} className="btn-primary">
          <Plus className="h-4 w-4" /> Nueva guía
        </Link>
      </div>

      {guides.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={<FileText className="h-7 w-7" />}
            title="Sin guías todavía"
            description="Crea la primera guía de estudio de este curso."
            action={
              <Link to={`/curso/${course.slug}/nueva-guia`} className="btn-primary">
                <Plus className="h-4 w-4" /> Crear guía
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {guides.map((guide, i) => (
            <li key={guide.id}>
              <Link
                to={`/curso/${course.slug}/${guide.slug}`}
                className="card group flex items-center gap-4 p-4 transition hover:shadow-card-hover"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-600">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-brand-900 group-hover:text-brand-700">
                    {guide.title}
                  </h3>
                  {guide.summary && (
                    <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{guide.summary}</p>
                  )}
                  {guide.tags && guide.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {guide.tags.map((t) => (
                        <span key={t} className="chip">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 transition group-hover:text-brand-500" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="¿Eliminar este curso?"
        message="Se eliminarán también todas sus guías de estudio. Esta acción no se puede deshacer."
        confirmLabel="Eliminar curso"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
