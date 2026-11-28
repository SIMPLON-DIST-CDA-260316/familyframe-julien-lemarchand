import { type JSX, useRef, useState } from 'react'
import { useAuth } from '@/auth/AuthContext.ts'
import { LaunchSection } from '@/components/home/LaunchSection.tsx'
import { NothingToPlay } from '@/components/home/NothingToPlay.tsx'
import { RecentPhotos } from '@/components/home/RecentPhotos.tsx'
import { Shortcuts } from '@/components/home/Shortcuts.tsx'
import { PageMain } from '@/components/layout/PageMain.tsx'
import { AddPhotoPanel } from '@/components/library/AddPhotoPanel.tsx'
import { LibraryMail } from '@/components/mail/LibraryMail.tsx'
import { useFrameSettings } from '@/hooks/useFrameSettings.ts'
import { useLaunchChoices } from '@/hooks/useLaunchChoices.ts'
import { useLaunchFrame } from '@/hooks/useLaunchFrame.ts'
import { type PhotoFeed, usePhotoFeed } from '@/hooks/usePhotoFeed.ts'
import type { PhotoSource } from '@/photoSource.ts'
import { useUploads } from '@/upload/UploadsContext.ts'
import { HOME_BELOW_STATE } from '@/viewerHistory.ts'

function FrameArea({ feed, onAdd }: { feed: PhotoFeed; onAdd: () => void }): JSX.Element {
  const { source } = useFrameSettings()
  const launchFrame = useLaunchFrame()
  const choices = useLaunchChoices(feed)
  if (feed.status === 'loaded' && feed.photos.length === 0) return <NothingToPlay onAdd={onAdd} />
  return (
    <LaunchSection
      choices={choices}
      lastSource={source}
      onLaunch={(chosen: PhotoSource) => launchFrame(chosen, HOME_BELOW_STATE)}
    />
  )
}

// The home page: news first, then the frame, the ways into the other pages and the latest photos.
// Uploads from here go to the library, in no collection.
export default function HomePage(): JSX.Element {
  const { user } = useAuth()
  const feed = usePhotoFeed()
  const uploads = useUploads()
  const [isAdding, setIsAdding] = useState(false)
  const shortcutRef = useRef<HTMLButtonElement>(null)
  return (
    <PageMain className="gap-8 pb-10 sm:gap-10">
      <h1 className="text-2xl font-semibold tracking-tight">Bonjour {user?.displayName}</h1>
      <LibraryMail />
      <FrameArea feed={feed} onAdd={() => setIsAdding(true)} />
      <Shortcuts onAdd={() => setIsAdding(true)} addButtonRef={shortcutRef} />
      {feed.photos.length > 0 && <RecentPhotos photos={feed.photos} />}
      <AddPhotoPanel
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onUpload={(files) => uploads.enqueue(files, null)}
        collection={null}
        returnFocusRefs={[shortcutRef]}
      />
    </PageMain>
  )
}
