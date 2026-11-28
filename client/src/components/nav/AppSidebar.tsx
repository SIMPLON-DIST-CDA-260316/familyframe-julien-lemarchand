import { type JSX, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { UserMenu } from '@/components/auth/UserMenu.tsx'
import { CollectionSection } from '@/components/collections/CollectionList.tsx'
import { NewCollectionDialog } from '@/components/collections/NewCollectionDialog.tsx'
import { DesktopNav } from '@/components/nav/DesktopNav.tsx'
import { COLLECTION_PARAM, LIBRARY_PATH } from '@/viewerHistory.ts'

// The collection the library shows; on another page, none is highlighted.
function useShownCollectionId(): string | null {
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  return pathname === LIBRARY_PATH ? searchParams.get(COLLECTION_PARAM) : null
}

function SidebarCollections(): JSX.Element {
  const [isCreating, setIsCreating] = useState(false)
  const shownId = useShownCollectionId()
  return (
    <section aria-label="Collections">
      <CollectionSection selectedId={shownId} onCreate={() => setIsCreating(true)} />
      <NewCollectionDialog isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </section>
  )
}

// From md, the app's frame: the pages, the collections under the library, the account at the
// bottom. It stays put while the page scrolls; a long list of collections scrolls inside it.
export function AppSidebar(): JSX.Element {
  return (
    <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r bg-muted/40 md:flex">
      <Link to="/" className="px-6 pt-6 pb-5 font-heading text-xl font-semibold tracking-tight">
        FamilyFrame
      </Link>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4">
        <DesktopNav />
        <SidebarCollections />
      </div>
      <div className="border-t p-3">
        <UserMenu placement="sidebar" />
      </div>
    </aside>
  )
}
