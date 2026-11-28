import { useCollections } from '@/collections/CollectionsContext.ts'
import { collectionSummary } from '@/components/collections/collectionSummary.ts'
import { photoCountLabel } from '@/components/library/libraryTexts.ts'
import { useDailySelection } from '@/hooks/useDailySelection.ts'
import type { PhotoFeed } from '@/hooks/usePhotoFeed.ts'
import type { Photo } from '@/photo.ts'
import { DAILY_SOURCE, LIBRARY_SOURCE, type PhotoSource } from '@/photoSource.ts'
import type { SelectedIds } from '@/selections/selection.ts'

// A cover shows up to four photos, like a playlist's tile.
export const COVER_PHOTO_COUNT = 4

const LOADING_LABEL = 'Chargement…'

export type LaunchChoice = {
  source: PhotoSource
  title: string
  subtitle: string
  // Thumbnail URLs, newest first; none draws an empty tile.
  coverUrls: string[]
  // An empty collection has nothing to play.
  isDisabled: boolean
}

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
  // The frame plays the library meanwhile (R-CAD-89): the choice stays usable.
  if (daily.status === 'unavailable') return 'Indisponible pour le moment'
  if (photos.length === 0) return "Aucune photo aujourd'hui"
  return `${photoCountLabel(photos.length)}, tirées au hasard chaque jour`
}

// Everything the frame can play: the library, the day's selection, then each collection.
export function useLaunchChoices(feed: PhotoFeed): LaunchChoice[] {
  const daily = useDailySelection(true)
  const { collections } = useCollections()
  const todays = dailyPhotos(feed, daily)
  const library: LaunchChoice = {
    source: LIBRARY_SOURCE,
    title: 'Toute la bibliothèque',
    subtitle: feed.status === 'loading' ? LOADING_LABEL : photoCountLabel(feed.photos.length),
    coverUrls: coverUrls(feed.photos),
    isDisabled: false,
  }
  const dailyChoice: LaunchChoice = {
    source: DAILY_SOURCE,
    title: 'Sélection du jour',
    subtitle: dailySubtitle(daily, todays),
    coverUrls: coverUrls(todays),
    isDisabled: false,
  }
  const collectionChoices = collections.map(
    (collection): LaunchChoice => ({
      source: { kind: 'collection', collectionId: collection.id },
      title: collection.name,
      subtitle: collectionSummary(collection),
      coverUrls: collection.coverUrl === null ? [] : [collection.coverUrl],
      isDisabled: collection.photoIds.length === 0,
    }),
  )
  return [library, dailyChoice, ...collectionChoices]
}
