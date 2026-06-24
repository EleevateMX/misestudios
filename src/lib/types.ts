export interface Course {
  id: string
  slug: string
  title: string
  description: string | null
  icon: string | null
  accent: string | null
  sort_order: number
  created_by: string | null
  created_at: string
  /** Número de guías del curso (sólo en listados). */
  guide_count?: number
}

export interface Guide {
  id: string
  course_id: string
  slug: string
  title: string
  summary: string | null
  content: string
  tags: string[] | null
  sort_order: number
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Profile {
  id: string
  full_name: string | null
  created_at: string
}

/** Course con sus guías embebidas (para vistas de detalle). */
export interface CourseWithGuides extends Course {
  guides: Guide[]
}
