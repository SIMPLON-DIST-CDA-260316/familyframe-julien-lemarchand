import { SettingsIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Link } from 'react-router'
import { useCollections } from '@/collections/CollectionsContext.ts'
import { collectionSummary } from '@/components/collections/collectionSummary.ts'
import {
  INTERVAL_OPTIONS,
  ORDER_OPTIONS,
  type SettingOption,
  TEMPLATE_OPTIONS,
} from '@/components/frame/frameSettingOptions.ts'
import { COVER_PHOTO_COUNT, LaunchCard } from '@/components/launch/LaunchCard.tsx'
import { NothingToPlay } from '@/components/launch/NothingToPlay.tsx'
import { PageMain } from '@/components/layout/PageMain.tsx'
import { photoCountLabel } from '@/components/library/libraryTexts.ts'
import { Button } from '@/components/ui/button.tsx'
import { useDailySelection } from '@/hooks/useDailySelection.ts'
import { useFrameSettings } from '@/hooks/useFrameSettings.ts'
import { useLaunchFrame } from '@/hooks/useLaunchFrame.ts'
import { type PhotoFeed, usePhotoFeed } from '@/hooks/usePhotoFeed.ts'
import type { Photo } from '@/photo.ts'
import { DAILY_SOURCE, LIBRARY_SOURCE, type PhotoSource, sourceKey } from '@/photoSource.ts'
import type { SelectedIds } from '@/selections/selection.ts'
import { LAUNCHER_BELOW_STATE } from '@/viewerHistory.ts'

const LOADING_LABEL = 'Chargement…'

type LaunchProps = {
  lastSource: PhotoSource
  onLaunch: (source: PhotoSource) => void
}

type SourceCardsProps = LaunchProps & { feed: PhotoFeed }

function coverUrls(photos: Photo[]): string[] {
  return photos.slice(0, COVER_PHOTO_COUNT).map(({ thumbnailUrl }) => thumbnailUrl)
}

// The feed's order, newest first, as the frame plays them.
function dailyPhotos(feed: PhotoFeed, daily: SelectedIds): Photo[] {
  if (daily.status !== 'ready') return []
  const kept = new Set(daily.photoIds)
  return feed.photos.filter(({ id }) => kept.has(id))
}

function dailySubtitle(daily: SelectedIds, photos: Photo[]): string {
  if (daily.status === 'loading') return LOADING_LABEL
  // The frame plays the library meanwhile (R-CAD-89): the card stays usable.
  if (daily.status === 'unavailable') return 'Indisponible pour le moment'
  if (photos.length === 0) return "Aucune photo aujourd'hui"
  return `${photoCountLabel(photos.length)}, tirées au hasard chaque jour`
}

function SourceCards({ feed, lastSource, onLaunch }: SourceCardsProps): JSX.Element {
  const daily = useDailySelection(true)
  const todays = dailyPhotos(feed, daily)
  const isLast = (source: PhotoSource): boolean => sourceKey(source) === sourceKey(lastSource)
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <LaunchCard
        title="Toute la bibliothèque"
        subtitle={feed.status === 'loading' ? LOADING_LABEL : photoCountLabel(feed.photos.length)}
        coverUrls={coverUrls(feed.photos)}
        isLastChoice={isLast(LIBRARY_SOURCE)}
        onLaunch={() => onLaunch(LIBRARY_SOURCE)}
      />
      <LaunchCard
        title="Sélection du jour"
        subtitle={dailySubtitle(daily, todays)}
        coverUrls={coverUrls(todays)}
        isLastChoice={isLast(DAILY_SOURCE)}
        onLaunch={() => onLaunch(DAILY_SOURCE)}
      />
    </div>
  )
}

function CollectionCards({ lastSource, onLaunch }: LaunchProps): JSX.Element | null {
  const { collections } = useCollections()
  if (collections.length === 0) return null
  return (
    <section aria-labelledby="launch-collections" className="flex flex-col gap-3">
      <h2 id="launch-collections" className="text-lg font-semibold tracking-tight">
        Collections
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {collections.map((collection) => {
          const source: PhotoSource = { kind: 'collection', collectionId: collection.id }
          return (
            <LaunchCard
              key={collection.id}
              title={collection.name}
              subtitle={collectionSummary(collection)}
              coverUrls={collection.coverUrl === null ? [] : [collection.coverUrl]}
              isLastChoice={sourceKey(source) === sourceKey(lastSource)}
              isDisabled={collection.photoIds.length === 0}
              onLaunch={() => onLaunch(source)}
            />
          )
        })}
      </div>
    </section>
  )
}

function optionLabel<Value>(options: SettingOption<Value>[], value: Value): string {
  return options.find((option) => option.value === value)?.label ?? ''
}

// How the frame will play, whatever the photos: changed in the preferences or in the frame's menu.
function PlaybackSummary(): JSX.Element {
  const { template, intervalMs, order } = useFrameSettings()
  const labels = [
    optionLabel(TEMPLATE_OPTIONS, template),
    optionLabel(INTERVAL_OPTIONS, intervalMs),
    optionLabel(ORDER_OPTIONS, order),
  ]
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
      <p className="text-sm text-muted-foreground">Sur cet appareil : {labels.join(' · ')}</p>
      <Button asChild variant="outline">
        <Link to="/settings">
          <SettingsIcon aria-hidden data-icon="inline-start" />
          Réglages du cadre
        </Link>
      </Button>
    </footer>
  )
}

// The « Cadre » page: pick the photos, the slideshow starts in full screen. Leaving it comes back
// here.
export default function FrameLaunchPage(): JSX.Element {
  const { source } = useFrameSettings()
  const launchFrame = useLaunchFrame()
  const feed = usePhotoFeed()
  const launch = (chosen: PhotoSource): void => launchFrame(chosen, LAUNCHER_BELOW_STATE)
  const isLibraryEmpty = feed.status === 'loaded' && feed.photos.length === 0
  return (
    <PageMain className="pb-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Cadre</h1>
        <p className="text-sm text-muted-foreground">
          Choisissez les photos à faire défiler : le cadre se lance en plein écran.
        </p>
      </header>
      {isLibraryEmpty ? (
        <NothingToPlay />
      ) : (
        <>
          <SourceCards feed={feed} lastSource={source} onLaunch={launch} />
          <CollectionCards lastSource={source} onLaunch={launch} />
        </>
      )}
      <PlaybackSummary />
    </PageMain>
  )
}
