import { PlayIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { COVER_PHOTO_COUNT, type LaunchChoice } from '@/hooks/useLaunchChoices.ts'
import { cn } from '@/lib/utils.ts'

type LaunchCardProps = {
  choice: LaunchChoice
  onLaunch: () => void
}

function Cover({ coverUrls, className }: { coverUrls: string[]; className?: string }): JSX.Element {
  const urls = coverUrls.slice(0, COVER_PHOTO_COUNT)
  // Four photos make a 2×2 grid; fewer, the newest fills the tile.
  const shownUrls = urls.length === COVER_PHOTO_COUNT ? urls : urls.slice(0, 1)
  return (
    <div
      className={cn(
        'grid aspect-[4/3] overflow-hidden rounded-md bg-muted',
        shownUrls.length === COVER_PHOTO_COUNT && 'grid-cols-2 grid-rows-2 gap-0.5',
        className,
      )}
    >
      {shownUrls.map((url) => (
        <img key={url} src={url} alt="" loading="lazy" className="size-full object-cover" />
      ))}
    </div>
  )
}

// The whole card is the button: one click picks the photos and starts the frame in full screen.
export function LaunchCard({ choice, onLaunch }: LaunchCardProps): JSX.Element {
  return (
    <button
      type="button"
      disabled={choice.isDisabled}
      onClick={onLaunch}
      className="group flex flex-col gap-3 rounded-lg p-2 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
    >
      <div className="relative">
        <Cover coverUrls={choice.coverUrls} />
        {/* Shown on hover and focus with a mouse; always under a finger, which has no hover. */}
        <span className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-fine:opacity-0">
          <PlayIcon aria-hidden className="size-5" />
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-0.5 px-1">
        <span className="truncate font-medium">{choice.title}</span>
        <span className="text-sm text-muted-foreground">{choice.subtitle}</span>
      </div>
    </button>
  )
}

// The last choice, relaunched most days on a wall device: one big button.
export function FeaturedLaunchCard({ choice, onLaunch }: LaunchCardProps): JSX.Element {
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-card p-3 sm:flex-row sm:items-center sm:gap-6">
      <Cover coverUrls={choice.coverUrls} className="sm:w-1/2 sm:max-w-md" />
      <div className="flex min-w-0 flex-col items-start gap-3 px-1 pb-1">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Dernier choix
          </span>
          <h3 className="font-heading text-2xl font-semibold tracking-tight">{choice.title}</h3>
          <p className="text-sm text-muted-foreground">{choice.subtitle}</p>
        </div>
        <Button size="lg" disabled={choice.isDisabled} onClick={onLaunch}>
          <PlayIcon aria-hidden data-icon="inline-start" />
          Lancer le cadre
        </Button>
      </div>
    </div>
  )
}
