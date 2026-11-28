import { ImagesIcon, UsersIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { libraryPath } from '@/viewerHistory.ts'

// An empty library: every choice would launch an empty frame, so the page points to where photos
// come from instead.
export function NothingToPlay(): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <ImagesIcon aria-hidden className="size-6 text-muted-foreground" />
      </div>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="font-medium">Rien à faire défiler pour l'instant</p>
        <p className="text-sm text-muted-foreground">
          Le cadre montre les photos de votre bibliothèque : ajoutez-en, ou demandez à vos amis de
          vous en envoyer.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link to={libraryPath(null)}>
            <ImagesIcon aria-hidden data-icon="inline-start" />
            Ouvrir ma bibliothèque
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/friends">
            <UsersIcon aria-hidden data-icon="inline-start" />
            Mes amis
          </Link>
        </Button>
      </div>
    </div>
  )
}
