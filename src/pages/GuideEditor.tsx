import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, Pencil, Save } from 'lucide-react'
import {
  createGuide,
  getCourse,
  getGuide,
  slugify,
  updateGuide,
} from '../lib/api'
import type { Course, Guide } from '../lib/types'
import { FullPageLoader } from '../components/Spinner'
import Spinner from '../components/Spinner'
import MarkdownView from '../components/MarkdownView'

const MARKDOWN_HINT = `# Encabezado
## Subtítulo

- Punto clave
- **Concepto importante**

| Autor | Aporte |
| ----- | ------ |
| Erikson | Etapas psicosociales |

> Cita o idea para recordar`

export default function GuideEditor() {
  const { slug, guideSlug } = useParams<{ slug: string; guideSlug: string }>()
  const isEdit = Boolean(guideSlug)
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [course, setCourse] = useState<Course | null>(null)
  const [existing, setExisting] = useState<Guide | null>(null)

  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [tagsText, setTagsText] = useState('')
  const [content, setContent] = useState('')
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!slug) return
    let active = true
    setLoading(true)
    getCourse(slug)
      .then(async (c) => {
        if (!active) return
        if (!c) {
          setError('Curso no encontrado.')
          return
        }
        setCourse(c)
        if (isEdit && guideSlug) {
          const g = await getGuide(c.id, guideSlug)
          if (!active) return
          if (!g) {
            setError('Guía no encontrada.')
            return
          }
          setExisting(g)
          setTitle(g.title)
          setSummary(g.summary ?? '')
          setTagsText((g.tags ?? []).join(', '))
          setContent(g.content)
        }
      })
      .catch((e) => active && setError(e instanceof Error ? e.message : 'Error al cargar.'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [slug, guideSlug, isEdit])

  const tags = useMemo(
    () =>
      tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsText],
  )

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!course) return
    setError(null)
    setSaving(true)
    try {
      if (isEdit && existing) {
        await updateGuide(existing.id, {
          title: title.trim(),
          summary: summary.trim(),
          content,
          tags,
        })
        navigate(`/curso/${course.slug}/${existing.slug}`)
      } else {
        const created = await createGuide({
          course_id: course.id,
          title: title.trim(),
          slug: slugify(title),
          summary: summary.trim(),
          content,
          tags,
        })
        navigate(`/curso/${course.slug}/${created.slug}`)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo guardar.'
      setError(
        /duplicate key|already exists|23505/i.test(msg)
          ? 'Ya existe una guía con un título muy parecido en este curso. Cambia el título.'
          : msg,
      )
      setSaving(false)
    }
  }

  if (loading) return <FullPageLoader label="Cargando…" />

  const backTo =
    isEdit && course && existing
      ? `/curso/${course.slug}/${existing.slug}`
      : course
        ? `/curso/${course.slug}`
        : '/'

  return (
    <div className="mx-auto max-w-3xl animate-fade-in">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Volver
      </Link>

      <h1 className="mt-4 text-2xl font-extrabold text-brand-900">
        {isEdit ? 'Editar guía' : 'Nueva guía de estudio'}
      </h1>
      {course && (
        <p className="mt-1 text-sm text-slate-500">
          En el curso <span className="font-semibold text-brand-700">{course.title}</span>
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="card space-y-5 p-6">
          <div>
            <label className="label" htmlFor="title">
              Título de la guía
            </label>
            <input
              id="title"
              className="input"
              required
              placeholder="Ej. Autores y perspectivas del desarrollo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="summary">
              Resumen corto <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <input
              id="summary"
              className="input"
              placeholder="Una línea que describa la guía"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="tags">
              Etiquetas <span className="font-normal text-slate-400">(separadas por comas)</span>
            </label>
            <input
              id="tags"
              className="input"
              placeholder="Erikson, Etapas, Identidad"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
            <span className="text-sm font-semibold text-slate-600">Contenido (Markdown)</span>
            <div className="flex gap-1 rounded-lg bg-slate-200/70 p-0.5">
              <button
                type="button"
                onClick={() => setTab('edit')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium transition ${
                  tab === 'edit' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
              <button
                type="button"
                onClick={() => setTab('preview')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium transition ${
                  tab === 'preview' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> Vista previa
              </button>
            </div>
          </div>
          {tab === 'edit' ? (
            <textarea
              className="block min-h-[420px] w-full resize-y border-0 px-4 py-4 font-mono text-sm leading-relaxed text-slate-800 focus:outline-none focus:ring-0"
              placeholder={MARKDOWN_HINT}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          ) : (
            <div className="min-h-[420px] px-5 py-4">
              {content.trim() ? (
                <MarkdownView content={content} />
              ) : (
                <p className="text-sm text-slate-400">Nada que previsualizar todavía…</p>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Link to={backTo} className="btn-outline">
            Cancelar
          </Link>
          <button
            type="submit"
            className="btn-primary"
            disabled={saving || !title.trim() || !content.trim()}
          >
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {isEdit ? 'Guardar cambios' : 'Crear guía'}
          </button>
        </div>
      </form>
    </div>
  )
}
