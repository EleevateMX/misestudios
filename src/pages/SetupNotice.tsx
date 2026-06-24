import { Settings2 } from 'lucide-react'
import Logo from '../components/Logo'

/**
 * Se muestra sólo si las credenciales de Supabase aún no están configuradas
 * (placeholders sin reemplazar). Sirve como red de seguridad durante el setup.
 */
export default function SetupNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
        <Logo />
        <div className="mt-6 flex items-center gap-2 text-amber-600">
          <Settings2 className="h-5 w-5" />
          <h1 className="text-lg font-bold">Falta configurar Supabase</h1>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          La aplicación aún no tiene las credenciales de Supabase. Define las variables de entorno
          en Vercel (o en un archivo <code className="rounded bg-slate-100 px-1">.env</code> local):
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-brand-950 p-4 text-xs text-brand-50">
          {`VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-publica`}
        </pre>
        <p className="mt-4 text-xs text-slate-400">
          Luego vuelve a desplegar. La «anon key» es pública por diseño y está protegida por las
          políticas de seguridad (RLS) de la base de datos.
        </p>
      </div>
    </div>
  )
}
