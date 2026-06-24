import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookMarked, Plus, FileText, ArrowRight, Sparkles } from 'lucide-react'
import { listCourses, seedInitialContent } from '../lib/api'
import type { Course } from '../lib/types'
import Spinner, { FullPageLoader } from '../components/Spinner'
import EmptyState from '../components/EmptyState'

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    listCourses()
      .then(setCourses)
      .catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar los cursos.'))
      .finally(() => setLoading(false))
  }, [])

  async function handleSeed() {
    setSeeding(true)
    setError(null)
    try {
      await seedInitialContent()
      setCourses(await listCourses())
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'No se pudo cargar el contenido de ejemplo.',
      )
    } finally {
      setSeeding(false)
    }
  }

  if (loading) return <FullPageLoader label="Cargando tus cursos…" />

  return (
    <div className="animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-900">Mis cursos</h1>
          <p className="mt-1 text-slate-500">
            Tus materias y guías de estudio, listas para repasar.
          </p>
        </div>
        <Link to="/curso/nuevo" className="btn-primary">
          <Plus className="h-4 w-4" />
          Nuevo curso
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!error && courses.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<BookMarked className="h-7 w-7" />}
            title="Empieza tu repaso"
            description="Carga el curso de Psicología de la Adultez con sus 4 guías de estudio, o crea uno nuevo desde cero con tus propios apuntes."
            action={
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <button className="btn-primary" onClick={handleSeed} disabled={seeding}>
                  {seeding ? <Spinner className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  {seeding ? 'Cargando guías…' : 'Cargar Psicología de la Adultez'}
                </button>
                <Link to="/curso/nuevo" className="btn-outline">
                  <Plus className="h-4 w-4" />
                  Crear curso vacío
                </Link>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {courses.map((course) => {
            const accent = course.accent || '#00529b'
            return (
              <Link
                key={course.id}
                to={`/curso/${course.slug}`}
                className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl"
                    style={{ backgroundColor: `${accent}1a` }}
                  >
                    <span>{course.icon || '📘'}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-bold text-brand-900 group-hover:text-brand-700">
                      {course.title}
                    </h2>
                    {course.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {course.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <FileText className="h-4 w-4" />
                    {course.guide_count ?? 0}{' '}
                    {course.guide_count === 1 ? 'guía' : 'guías'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100">
                    Abrir <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
