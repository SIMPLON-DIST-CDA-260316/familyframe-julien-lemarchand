import { LogOutIcon, SettingsIcon, UserPlusIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/auth/AuthContext.ts'
import { UserAvatar } from '@/components/auth/UserAvatar.tsx'
import { UserBadge } from '@/components/auth/UserBadge.tsx'
import { PaletteToggle } from '@/components/theme/PaletteToggle.tsx'
import { ThemeToggle } from '@/components/theme/ThemeToggle.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.tsx'

// bar: the phone's top bar, the avatar alone. sidebar: the computer's sidebar foot, with the name.
type UserMenuProps = { placement: 'bar' | 'sidebar' }

// A finger gets 44 px around the avatar; a mouse keeps the avatar's own size.
const BAR_TRIGGER_CLASSES =
  'rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none pointer-coarse:grid pointer-coarse:size-11 pointer-coarse:place-items-center'
const SIDEBAR_TRIGGER_CLASSES =
  'w-full rounded-md p-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted'

// On a computer the sidebar lists « Invitations »; a phone's tab bar has no room for it.
function PhoneInvitationsItem(): JSX.Element {
  return (
    <DropdownMenuItem asChild className="md:hidden">
      <Link to="/admin/invitations">
        <UserPlusIcon aria-hidden />
        Invitations
      </Link>
    </DropdownMenuItem>
  )
}

export function UserMenu({ placement }: UserMenuProps): JSX.Element | null {
  const { user, logout } = useAuth()
  if (user === null) return null
  const isInSidebar = placement === 'sidebar'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={isInSidebar ? SIDEBAR_TRIGGER_CLASSES : BAR_TRIGGER_CLASSES}
        aria-label="Menu du compte"
      >
        {isInSidebar ? (
          <UserBadge />
        ) : (
          <UserAvatar name={user.displayName} avatarUrl={user.avatarUrl} />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isInSidebar ? 'top' : 'bottom'}
        align={isInSidebar ? 'start' : 'end'}
        className="w-64"
      >
        <DropdownMenuLabel className="font-normal">
          <UserBadge />
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <SettingsIcon aria-hidden />
            Préférences
          </Link>
        </DropdownMenuItem>
        {user.role === 'admin' && <PhoneInvitationsItem />}
        <ThemeToggle />
        <PaletteToggle />
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logout}>
          <LogOutIcon aria-hidden />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
