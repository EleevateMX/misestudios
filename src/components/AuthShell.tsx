import type { ReactNode } from 'react'
import { BookOpenText, Brain, Sparkles } from 'lucide-react'
import Logo from './Logo'

/** Marco visual compartido para Login y Registro: panel de marca UVM + formulario. */
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel de marca */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-uvm-700 p-12 text-white lg:flex">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, #2767b4 0, transparent 45%), radial-gradient(circle at 80% 80%, #013f78 0, transparent 50%)',
          }}
        />
        <div className="relative">
          <Logo variant="light" />
        </div>
        <div className="relative space-y-6">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white">
            Tus apuntes,
            <br />
            convertidos en <span className="text-gold-500">guías de estudio</span>.
          </h1>
          <p className="max-w-md text-uvm-100/90">
            Una plataforma privada para organizar tus cursos, repasar conceptos clave y prepararte
            mejor para cada evaluación.
          </p>
          <ul className="space-y-3 text-sm text-uvm-50">
            <li className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <BookOpenText className="h-5 w-5" />
              </span>
              Cursos y guías organizados por tema
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <Brain className="h-5 w-5" />
              </span>
              Conceptos, autores y etapas listos para repasar
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <Sparkles className="h-5 w-5" />
              </span>
              Agrega tus propios apuntes cuando quieras
            </li>
          </ul>
        </div>
        <p className="relative text-xs text-uvm-200">
          Universidad del Valle de México · Repaso personal
        </p>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="font-display text-2xl font-bold text-uvm-900">{title}</h2>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  )
}
