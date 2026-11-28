import type { JSX } from 'react'
import { Link } from 'react-router'
import { UserMenu } from '@/components/auth/UserMenu.tsx'
import { OfflineBanner } from '@/components/feedback/OfflineBanner.tsx'

// A phone's top bar: the name and the account. From md the sidebar holds both, and only the
// offline notice stays here, at the top of the page.
export function AccountBar(): JSX.Element {
  return (
    // The bar's own background runs under the notch; its content stays below it.
    <header className="sticky top-0 z-20 border-b bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur md:border-b-0">
      <div className="flex h-(--account-bar-height) items-center justify-between pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] md:hidden">
        <Link to="/" className="font-heading text-lg font-semibold tracking-tight">
          FamilyFrame
        </Link>
        {/* The tab bar holds the pages, this menu the account and the logout. */}
        <UserMenu placement="bar" />
      </div>
      {/* In the sticky header: the notice stays in view while the page scrolls. */}
      <OfflineBanner />
    </header>
  )
}
