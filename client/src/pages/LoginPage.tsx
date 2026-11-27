import { FrameIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '@/auth/AuthContext.ts'
import { LoginBackdrop } from '@/components/auth/LoginBackdrop.tsx'
import { LoginForm } from '@/components/auth/LoginForm.tsx'

const HOME_PATH = '/'

// RequireAuth stores the page the user asked for; otherwise the library page.
function requestedPath(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'string'
  ) {
    return state.from
  }
  return HOME_PATH
}

function BrandPanel(): JSX.Element {
  // Logo at the top, pitch centred on the same axis as the form, caption at the bottom.
  return (
    <div className="dark grid grid-rows-[auto_1fr_auto] gap-6 overflow-hidden p-6 md:gap-8 md:p-10 lg:min-h-svh lg:p-14 2xl:p-20">
      <p className="flex items-center gap-2.5 font-heading text-base font-semibold tracking-tight text-on-overlay md:text-lg">
        <FrameIcon className="size-6 text-frame-accent" aria-hidden />
        FamilyFrame
      </p>
      <div className="flex max-w-xl flex-col gap-4 self-center animate-in fade-in slide-in-from-bottom-4 duration-1000 md:gap-5">
        <p className="font-heading text-2xl font-semibold leading-[1.1] tracking-tight text-balance text-on-overlay md:text-4xl xl:text-5xl 2xl:text-6xl">
          Vos photos, <span className="italic text-frame-accent">en direct</span> sur le cadre de
          ceux que vous aimez.
        </p>
        <p className="hidden max-w-md text-base text-on-overlay-muted text-pretty md:block md:text-lg">
          Une photo prise sur votre téléphone apparaît aussitôt chez vos proches, sans rien à
          recharger.
        </p>
      </div>
      <p className="hidden text-sm text-on-overlay-muted lg:block">
        Un cadre photo connecté, pour toute la famille.
      </p>
    </div>
  )
}

function LoginPanel({ onLogin }: Parameters<typeof LoginForm>[0]): JSX.Element {
  // On a phone the form is a card over the particles; side by side it needs no card.
  return (
    <main className="flex items-center justify-center px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-10 lg:py-10">
      <section
        aria-labelledby="login-title"
        className="w-full max-w-sm rounded-3xl border bg-card p-6 shadow-xl animate-in fade-in duration-700 md:p-8 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
      >
        {/* The form owns the page heading: the brand panel only supports it. */}
        <h1 id="login-title" className="text-2xl font-semibold tracking-tight">
          Connexion
        </h1>
        <p className="mb-8 mt-1 text-sm text-muted-foreground">
          Entrez dans votre bibliothèque et retrouvez votre cadre.
        </p>
        <LoginForm onLogin={onLogin} />
        {/* No sign-up form: accounts only come from an invitation link. */}
        <p className="mt-6 text-center text-sm text-muted-foreground text-balance">
          Pas encore de compte ? Demandez une invitation à l'administrateur de votre famille.
        </p>
      </section>
    </main>
  )
}

export default function LoginPage(): JSX.Element | null {
  const { user, isLoading, login } = useAuth()
  const location = useLocation()

  // A logged-in user must not see the form flash while /api/auth/me answers.
  if (isLoading) return null
  // Also right after a successful login: setting the user re-renders this page.
  if (user !== null) return <Navigate to={requestedPath(location.state)} replace />

  return (
    <div className="relative isolate grid min-h-svh grid-rows-[auto_1fr] bg-frame-background text-foreground lg:grid-cols-[3fr_2fr] lg:grid-rows-none lg:bg-background">
      {/* Dark whatever the theme, like the frame: the gold particles need a night to glow in.
          Behind the whole page on a phone, behind the brand column only when side by side. */}
      <div className="dark absolute inset-0 -z-10 lg:right-[40%]">
        <LoginBackdrop />
      </div>
      <BrandPanel />
      <LoginPanel onLogin={login} />
    </div>
  )
}
