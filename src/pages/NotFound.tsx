import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-brand-900">Página no encontrada</h1>
      <p className="mt-1.5 text-slate-500">La página que buscas no existe o fue movida.</p>
      <Link to="/" className="btn-primary mt-6">
        Volver al inicio
      </Link>
    </div>
  )
}
