// ─────────────────────────────────────────────────────────────────────────────
// Configuración de Supabase.
//
// La "anon/publishable key" es PÚBLICA por diseño (va en el cliente y está
// protegida por las políticas RLS de la base de datos), por eso puede vivir aquí
// como respaldo. En Vercel puedes sobreescribirla con variables de entorno
// (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) sin tocar el código.
// ─────────────────────────────────────────────────────────────────────────────

const FALLBACK_SUPABASE_URL = 'https://nrrlbqkphnmwoifjqwpm.supabase.co'
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_d3S40B6r2Je2RTlUGV_nbQ_btNFl3In'

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL?.trim() || FALLBACK_SUPABASE_URL

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || FALLBACK_SUPABASE_ANON_KEY

export const IS_SUPABASE_CONFIGURED =
  SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY.length > 20
