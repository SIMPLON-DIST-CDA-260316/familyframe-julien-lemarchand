import { ImagePlusIcon, ImagesIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Button } from '@/components/ui/button.tsx'

// An empty library: every choice would launch an empty frame, so the page offers the first photo
// instead. The shortcuts under it lead to the friends.
export function NothingToPlay({ onAdd }: { onAdd: () => void }): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed px-6 py-12 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <ImagesIcon aria-hidden className="size-6 text-muted-foreground" />
      </div>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="font-medium">Rien à faire défiler pour l'instant</p>
        <p className="text-sm text-muted-foreground">
          Le cadre montre les photos de votre bibliothèque : ajoutez-en, ou demandez à vos proches
          de vous en envoyer.
        </p>
      </div>
      <Button onClick={onAdd}>
        <ImagePlusIcon aria-hidden data-icon="inline-start" />
        Ajouter des photos
      </Button>
    </div>
  )
}
