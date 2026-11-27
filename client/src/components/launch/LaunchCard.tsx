import { PlayIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Badge } from '@/components/ui/badge.tsx'
import { cn } from '@/lib/utils.ts'

// A cover shows up to four photos, like a playlist's tile.
export const COVER_PHOTO_COUNT = 4

type LaunchCardProps = {
  title: string
  subtitle: string
  // Thumbnail URLs, newest first; none draws an empty tile.
  coverUrls: string[]
  isLastChoice: boolean
  // An empty collection has nothing to play.
  isDisabled?: boolean
  onLaunch: () => void
}

function Cover({ coverUrls }: Pick<LaunchCardProps, 'coverUrls'>): JSX.Element {
  const urls = coverUrls.slice(0, COVER_PHOTO_COUNT)
  // Four photos make a 2×2 grid; fewer, the newest fills the tile.
  const shownUrls = urls.length === COVER_PHOTO_COUNT ? urls : urls.slice(0, 1)
  return (
    <div
      className={cn(
        'grid aspect-[4/3] overflow-hidden rounded-md bg-muted',
        shownUrls.length === COVER_PHOTO_COUNT && 'grid-cols-2 grid-rows-2 gap-0.5',
      )}
    >
      {shownUrls.map((url) => (
        <img key={url} src={url} alt="" loading="lazy" className="size-full object-cover" />
      ))}
    </div>
  )
}

// The whole card is the button: one click picks the photos and starts the frame in full screen.
export function LaunchCard({
  title,
  subtitle,
  coverUrls,
  isLastChoice,
  isDisabled = false,
  onLaunch,
}: LaunchCardProps): JSX.Element {
  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onLaunch}
      className="group flex flex-col gap-3 rounded-lg p-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
    >
      <div className="relative">
        <Cover coverUrls={coverUrls} />
        {/* Shown on hover and focus with a mouse; always under a finger, which has no hover. */}
        <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-fine:opacity-0">
          <PlayIcon aria-hidden className="size-5" />
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-0.5 px-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium">{title}</span>
          {isLastChoice && <Badge variant="secondary">Dernier choix</Badge>}
        </div>
        <span className="text-sm text-muted-foreground">{subtitle}</span>
      </div>
    </button>
  )
}
