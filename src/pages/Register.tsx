import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Lock, Mail, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AuthShell from '../components/AuthShell'
import Spinner from '../components/Spinner'
import OAuthButtons from '../components/OAuthButtons'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmSent, setConfirmSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    setBusy(true)
    try {
      const { needsEmailConfirmation } = await signUp(email.trim(), password, fullName.trim())
      if (needsEmailConfirmation) {
        setConfirmSent(true)
      } else {
        navigate('/', { replace: true })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo crear la cuenta.'
      setError(
        /already registered|already been registered|user already/i.test(msg)
          ? 'Ese correo ya está registrado. Intenta iniciar sesión.'
          : msg,
      )
    } finally {
      setBusy(false)
    }
  }

  if (confirmSent) {
    return (
      <AuthShell
        title="¡Casi listo!"
        subtitle="Confirma tu correo para activar tu cuenta."
        footer={
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-800">
            Volver a iniciar sesión
          </Link>
        }
      >
        <div className="flex flex-col items-center rounded-2xl border border-green-200 bg-green-50 px-6 py-8 text-center">
          <CheckCircle2 className="h-12 w-12 text-green-600" />
          <p className="mt-3 text-sm text-slate-700">
            Te enviamos un correo de confirmación a{' '}
            <span className="font-semibold text-slate-900">{email}</span>. Ábrelo y haz clic en el
            enlace para activar tu cuenta, luego inicia sesión.
          </p>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Regístrate para guardar y repasar tus guías de estudio."
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-800">
            Inicia sesión
          </Link>
        </>
      }
    >
      <OAuthButtons onError={setError} />
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <div>
          <label className="label" htmlFor="fullName">
            Nombre completo
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              required
              className="input pl-9"
              placeholder="Tu nombre"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="email">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className="input pl-9"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="password">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              className="input pl-9"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy && <Spinner className="h-4 w-4" />}
          {busy ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
    </AuthShell>
  )
}
