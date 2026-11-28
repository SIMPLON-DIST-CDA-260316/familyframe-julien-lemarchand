import { ImagePlusIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Link } from 'react-router'
import { RetryButton } from '@/components/feedback/RetryButton.tsx'
import { Button } from '@/components/ui/button.tsx'
import { libraryPath } from '@/viewerHistory.ts'

const NOTICE_CLASSES = 'flex flex-col items-center gap-4 px-6 py-16 text-center'

type AddProps = { onAdd: () => void }

function AddPhotoButton({ onAdd }: AddProps): JSX.Element {
  return (
    <Button size="lg" onClick={onAdd}>
      <ImagePlusIcon aria-hidden data-icon="inline-start" />
      Ajouter une photo
    </Button>
  )
}

export function EmptyLibrary({ onAdd }: AddProps): JSX.Element {
  return (
    <div className={NOTICE_CLASSES}>
      <p className="text-muted-foreground">Aucune photo pour l'instant.</p>
      <AddPhotoButton onAdd={onAdd} />
    </div>
  )
}

export function EmptyCollection({ onAdd }: AddProps): JSX.Element {
  return (
    <div className={NOTICE_CLASSES}>
      <p className="font-medium">Cette collection est vide.</p>
      <p className="max-w-xs text-sm text-muted-foreground">
        Ajoutez-y une photo, ou choisissez-en dans votre bibliothèque avec « Ajouter une photo ».
      </p>
      <AddPhotoButton onAdd={onAdd} />
    </div>
  )
}

// The first load failed (a server error, a network that looked online): the page has nothing
// to show but this way to try again.
export function LoadFailed({ onRetry }: { onRetry: () => void }): JSX.Element {
  return (
    <div className={NOTICE_CLASSES}>
      <p className="text-muted-foreground">Les photos n'ont pas pu être chargées.</p>
      <RetryButton onRetry={onRetry} />
    </div>
  )
}

// A collection deleted on another device, or a link to someone else's: the way back is offered.
export function UnavailableCollection({ message }: { message: string }): JSX.Element {
  return (
    <div className={NOTICE_CLASSES}>
      <p className="text-muted-foreground">{message}</p>
      <Button asChild variant="outline">
        <Link to={libraryPath(null)}>Voir toutes les photos</Link>
      </Button>
    </div>
  )
}
