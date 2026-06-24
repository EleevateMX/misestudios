import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268c-.2-37 16.5-65 50.3-85.7-18.9-27-47.5-41.8-85.1-44.7-35.7-2.8-74.8 21-89 21-15 0-49.6-20-76.8-20C71.8 139.2 16 174.4 16 246c0 21.2 3.9 43.1 11.6 65.7 10.3 29.7 47.5 102.5 86.3 101.3 20.3-.5 34.6-14.4 61-14.4 25.6 0 38.9 14.4 61.5 14.4 39.1-.6 72.8-66.8 82.6-96.6-52.5-24.8-49.8-72.6-49.8-73.8zm-56.6-153.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  )
}

/** Botones de inicio de sesión con proveedores (Google / Apple) + separador. */
export default function OAuthButtons({ onError }: { onError?: (msg: string) => void }) {
  const { signInWithProvider } = useAuth()
  const [busy, setBusy] = useState<'google' | 'apple' | null>(null)

  async function go(provider: 'google' | 'apple') {
    setBusy(provider)
    onError?.('')
    try {
      await signInWithProvider(provider)
      // En caso de éxito el navegador se redirige al proveedor; no reseteamos `busy`.
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      onError?.(
        /provider is not enabled/i.test(m)
          ? `El inicio con ${provider === 'google' ? 'Google' : 'Apple'} aún no está habilitado en el servidor.`
          : m || 'No se pudo continuar con el proveedor.',
      )
      setBusy(null)
    }
  }

  return (
    <div>
      <div className="space-y-2.5">
        <button
          type="button"
          className="btn-outline w-full"
          onClick={() => go('google')}
          disabled={!!busy}
        >
          {busy === 'google' ? <Spinner className="h-4 w-4" /> : <GoogleIcon />}
          Continuar con Google
        </button>
        <button
          type="button"
          className="btn-outline w-full"
          onClick={() => go('apple')}
          disabled={!!busy}
        >
          {busy === 'apple' ? <Spinner className="h-4 w-4" /> : <AppleIcon />}
          Continuar con Apple
        </button>
      </div>
      <div className="relative my-5 text-center">
        <div className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
        <span className="relative bg-slate-50 px-3 text-xs text-slate-400">o con tu correo</span>
      </div>
    </div>
  )
}
