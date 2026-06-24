import { supabase } from './supabase'
import type { Course, Guide, Flashcard, QuizQuestion } from './types'
import seedData from '../data/seed.json'

// ── Cursos ───────────────────────────────────────────────────────────────────

export async function listCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*, guides(count)')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []).map(({ guides, ...course }) => ({
    ...(course as Course),
    guide_count: Array.isArray(guides) ? (guides[0]?.count ?? 0) : 0,
  }))
}

export async function getCourse(slug: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createCourse(
  input: Pick<Course, 'title' | 'description' | 'icon' | 'accent'> & { slug: string },
): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .insert(input)
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function updateCourse(
  id: string,
  patch: Partial<Pick<Course, 'title' | 'description' | 'icon' | 'accent' | 'sort_order'>>,
): Promise<Course> {
  const { data, error } = await supabase
    .from('courses')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function deleteCourse(id: string): Promise<void> {
  const { error } = await supabase.from('courses').delete().eq('id', id)
  if (error) throw error
}

// ── Guías de estudio ───────────────────────────────────────────────────────────

export async function listGuides(courseId: string): Promise<Guide[]> {
  const { data, error } = await supabase
    .from('guides')
    .select('*')
    .eq('course_id', courseId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function getGuide(courseId: string, slug: string): Promise<Guide | null> {
  const { data, error } = await supabase
    .from('guides')
    .select('*')
    .eq('course_id', courseId)
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return data
}

export type GuideInput = Pick<Guide, 'title' | 'summary' | 'content'> & {
  slug: string
  tags: string[]
  course_id: string
  flashcards?: Flashcard[]
  quiz?: QuizQuestion[]
}

export async function createGuide(input: GuideInput): Promise<Guide> {
  const { data, error } = await supabase.from('guides').insert(input).select('*').single()
  if (error) throw error
  return data
}

export async function updateGuide(
  id: string,
  patch: Partial<
    Pick<Guide, 'title' | 'summary' | 'content' | 'slug' | 'tags' | 'sort_order' | 'flashcards' | 'quiz'>
  >,
): Promise<Guide> {
  const { data, error } = await supabase
    .from('guides')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function deleteGuide(id: string): Promise<void> {
  const { error } = await supabase.from('guides').delete().eq('id', id)
  if (error) throw error
}

// ── Contenido inicial (auto-carga del curso de ejemplo) ──────────────────────────

/**
 * Carga el curso "Psicología de la Adultez" con sus guías desde src/data/seed.json.
 * Es idempotente: omite el curso o las guías que ya existan. El contenido queda a
 * nombre del usuario autenticado (created_by = auth.uid() por defecto en la BD),
 * por lo que podrá editarlo.
 */
export async function seedInitialContent(): Promise<Course> {
  let course = await getCourse(seedData.course.slug)
  if (!course) {
    course = await createCourse({
      slug: seedData.course.slug,
      title: seedData.course.title,
      description: seedData.course.description,
      icon: seedData.course.icon,
      accent: seedData.course.accent,
    })
  }

  const existing = await listGuides(course.id)
  const existingSlugs = new Set(existing.map((g) => g.slug))

  for (const g of seedData.guides) {
    if (existingSlugs.has(g.slug)) continue
    await createGuide({
      course_id: course.id,
      slug: g.slug,
      title: g.title,
      summary: g.summary,
      content: g.content,
      tags: g.tags,
      flashcards: g.flashcards,
      quiz: g.quiz,
    })
  }

  return course
}

// ── Utilidades ─────────────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita acentos (marcas diacríticas combinadas)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 60)
}
