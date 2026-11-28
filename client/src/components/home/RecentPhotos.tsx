import { ArrowRightIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import type { Photo } from '@/photo.ts'
import { LIBRARY_BELOW_STATE, LIBRARY_PATH, libraryPath, photoPath } from '@/viewerHistory.ts'

// Two rows on a phone, one on a computer.
const RECENT_PHOTO_COUNT = 8

// The viewer opens over the home page: closing it comes back here.
export function RecentPhotos({ photos }: { photos: Photo[] }): JSX.Element {
  return (
    <section aria-labelledby="home-recent" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="home-recent" className="text-lg font-semibold tracking-tight">
          Récemment ajoutées
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link to={libraryPath(null)}>
            Ma bibliothèque
            <ArrowRightIcon aria-hidden data-icon="inline-end" />
          </Link>
        </Button>
      </div>
      <ul className="grid grid-cols-4 gap-1 sm:gap-2 lg:grid-cols-8">
        {photos.slice(0, RECENT_PHOTO_COUNT).map(({ id, thumbnailUrl }) => (
          <li key={id}>
            <Link
              to={photoPath(LIBRARY_PATH, id)}
              state={LIBRARY_BELOW_STATE}
              aria-label="Ouvrir la photo"
              className="block overflow-hidden rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <img
                src={thumbnailUrl}
                alt=""
                loading="lazy"
                className="aspect-square size-full object-cover transition-transform hover:scale-105"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
