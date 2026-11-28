import { type JSX, useState } from 'react'
import { FeaturedLaunchCard, LaunchCard } from '@/components/home/LaunchCard.tsx'
import { PlaybackSummary } from '@/components/home/PlaybackSummary.tsx'
import { Button } from '@/components/ui/button.tsx'
import type { LaunchChoice } from '@/hooks/useLaunchChoices.ts'
import { type PhotoSource, sourceKey } from '@/photoSource.ts'

// One row on a computer, two on a phone; the rest waits behind « Voir tout ».
const FOLDED_CHOICE_COUNT = 4

type LaunchSectionProps = {
  choices: LaunchChoice[]
  lastSource: PhotoSource
  onLaunch: (source: PhotoSource) => void
}

// The stored choice comes first; a collection since deleted or emptied falls back to the library.
function featuredChoice(choices: LaunchChoice[], lastSource: PhotoSource): LaunchChoice {
  const lastKey = sourceKey(lastSource)
  const last = choices.find(
    ({ source, isDisabled }) => !isDisabled && sourceKey(source) === lastKey,
  )
  return last ?? choices[0]
}

export function LaunchSection({ choices, lastSource, onLaunch }: LaunchSectionProps): JSX.Element {
  const [isUnfolded, setIsUnfolded] = useState(false)
  const featured = featuredChoice(choices, lastSource)
  const others = choices.filter((choice) => choice !== featured)
  const shown = isUnfolded ? others : others.slice(0, FOLDED_CHOICE_COUNT)
  const canFold = others.length > FOLDED_CHOICE_COUNT
  return (
    <section aria-labelledby="home-launch" className="flex flex-col gap-4">
      <h2 id="home-launch" className="text-lg font-semibold tracking-tight">
        Lancer le cadre
      </h2>
      <FeaturedLaunchCard choice={featured} onLaunch={() => onLaunch(featured.source)} />
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-muted-foreground">Ou choisir d'autres photos</h3>
        {canFold && (
          <Button variant="ghost" size="sm" onClick={() => setIsUnfolded(!isUnfolded)}>
            {isUnfolded ? 'Voir moins' : `Voir tout (${others.length})`}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {shown.map((choice) => (
          <LaunchCard
            key={sourceKey(choice.source)}
            choice={choice}
            onLaunch={() => onLaunch(choice.source)}
          />
        ))}
      </div>
      <PlaybackSummary />
    </section>
  )
}
