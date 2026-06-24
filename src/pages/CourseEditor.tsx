import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { createCourse, getCourse, slugify, updateCourse } from '../lib/api'
import type { Course } from '../lib/types'
import { FullPageLoader } from '../components/Spinner'
import Spinner from '../components/Spinner'

const ICON_CHOICES = ['📘', '🧠', '🧬', '⚖️', '🩺', '📊', '🔬', '🎨', '💻', '🌎', '📐', '📚']
const ACCENT_CHOICES = [
  '#00529b',
  '#2767b4',
  '#7c3aed',
  '#0d9488',
  '#dc2626',
  '#ea580c',
  '#ca8a04',
  '#db2777',
]

export default function CourseEditor() {
  const { slug } = useParams<{ slug: string }>()
  const isEdit = Boolean(slug)
  const navigate = useNavigate()

  const [loading, setLoading] = useState(isEdit)
  const [existing, setExisting] = useState<Course | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('📘')
  const [accent, setAccent] = useState('#00529b')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isEdit || !slug) return
    getCourse(slug)
      .then((c) => {
        if (!c) {
          setError('Curso no encontrado.')
          return
        }
        setExisting(c)
        setTitle(c.title)
        setDescription(c.description ?? '')
        setIcon(c.icon ?? '📘')
        setAccent(c.accent ?? '#00529b')
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar.'))
      .finally(() => setLoading(false))
  }, [isEdit, slug])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      if (isEdit && existing) {
        await updateCourse(existing.id, { title: title.trim(), description: description.trim(), icon, accent })
        navigate(`/curso/${existing.slug}`)
      } else {
        const created = await createCourse({
          title: title.trim(),
          slug: slugify(title),
          description: description.trim(),
          icon,
          accent,
        })
        navigate(`/curso/${created.slug}`)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo guardar.'
      setError(
        /duplicate key|already exists|23505/i.test(msg)
          ? 'Ya existe un curso con un nombre muy parecido. Cambia el título.'
          : msg,
      )
      setSaving(false)
    }
  }

  if (loading) return <FullPageLoader label="Cargando…" />

  const backTo = isEdit && existing ? `/curso/${existing.slug}` : '/'

  return (
    <div className="mx-auto max-w-2xl animate-fade-in">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Volver
      </Link>

      <h1 className="mt-4 text-2xl font-extrabold text-brand-900">
        {isEdit ? 'Editar curso' : 'Nuevo curso'}
      </h1>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="label" htmlFor="title">
            Título del curso
          </label>
          <input
            id="title"
            className="input"
            required
            placeholder="Ej. Psicología de la Adultez"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="description">
            Descripción <span className="font-normal text-slate-400">(opcional)</span>
          </label>
          <textarea
            id="description"
            className="input min-h-[80px] resize-y"
            placeholder="Breve descripción del curso…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <span className="label">Ícono</span>
            <div className="flex flex-wrap gap-1.5">
              {ICON_CHOICES.map((ic) => (
                <button
                  type="button"
                  key={ic}
                  onClick={() => setIcon(ic)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition ${
                    icon === ic ? 'bg-brand-100 ring-2 ring-brand-500' : 'bg-slate-100 hover:bg-slate-200'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Color de acento</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {ACCENT_CHOICES.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setAccent(c)}
                  style={{ backgroundColor: c }}
                  className={`h-8 w-8 rounded-full transition ${
                    accent === c ? 'ring-2 ring-offset-2 ring-slate-400' : ''
                  }`}
                  aria-label={`Color ${c}`}
                />
              ))}
              <input
                type="color"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className="h-8 w-8 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                aria-label="Color personalizado"
              />
            </div>
          </div>
        </div>

        {/* Vista previa de la tarjeta */}
        <div>
          <span className="label">Vista previa</span>
          <div className="card flex items-center gap-3 p-4">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl"
              style={{ backgroundColor: `${accent}1a` }}
            >
              {icon}
            </div>
            <div>
              <p className="font-bold text-brand-900">{title || 'Título del curso'}</p>
              <p className="text-sm text-slate-500">{description || 'Descripción…'}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link to={backTo} className="btn-outline">
            Cancelar
          </Link>
          <button type="submit" className="btn-primary" disabled={saving || !title.trim()}>
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {isEdit ? 'Guardar cambios' : 'Crear curso'}
          </button>
        </div>
      </form>
    </div>
  )
}
