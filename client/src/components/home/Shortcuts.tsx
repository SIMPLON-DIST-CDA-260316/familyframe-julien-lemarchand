import { ImagePlusIcon, type LucideIcon, SendIcon, UserPlusIcon, UsersIcon } from 'lucide-react'
import type { JSX, RefObject } from 'react'
import { Link } from 'react-router'
import { useAuth } from '@/auth/AuthContext.ts'
import { Badge } from '@/components/ui/badge.tsx'
import { useFriendships } from '@/hooks/useFriendships.ts'
import { useInvitations } from '@/hooks/useInvitations.ts'

const SHORTCUT_CLASSES =
  'flex items-center gap-3 rounded-lg border bg-card p-3 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50'

type ShortcutContentProps = {
  icon: LucideIcon
  label: string
  status: string
  // Something waits for the person there: the count stands out in gold.
  pendingCount?: number
}

function ShortcutContent({
  icon: Icon,
  label,
  status,
  pendingCount = 0,
}: ShortcutContentProps): JSX.Element {
  return (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted">
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{label}</span>
        <span className="truncate text-sm text-muted-foreground">{status}</span>
      </span>
      {pendingCount > 0 && <Badge>{pendingCount}</Badge>}
    </>
  )
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count > 1 ? many : one}`
}

function FriendsShortcut(): JSX.Element {
  const { friendships, isLoading } = useFriendships()
  const requestCount = friendships.incoming.length
  let status = 'Retrouver vos proches'
  if (requestCount > 0) status = plural(requestCount, 'demande en attente', 'demandes en attente')
  else if (!isLoading && friendships.friends.length > 0) {
    status = plural(friendships.friends.length, 'proche', 'proches')
  }
  return (
    <Link to="/friends" className={SHORTCUT_CLASSES}>
      <ShortcutContent
        icon={UsersIcon}
        label="Famille"
        status={status}
        pendingCount={requestCount}
      />
    </Link>
  )
}

// Admin only: a member is refused the invitations list.
function InvitationsShortcut(): JSX.Element {
  const { invitations } = useInvitations()
  const pendingCount = invitations.filter(({ status }) => status === 'pending').length
  const status =
    pendingCount > 0
      ? plural(pendingCount, 'invitation en cours', 'invitations en cours')
      : 'Inviter un proche'
  return (
    <Link to="/admin/invitations" className={SHORTCUT_CLASSES}>
      <ShortcutContent icon={UserPlusIcon} label="Invitations" status={status} />
    </Link>
  )
}

// Ways into the other pages, each with what waits there: the sidebar already lists the pages.
type ShortcutsProps = {
  onAdd: () => void
  // The add panel gives focus back to it on close.
  addButtonRef: RefObject<HTMLButtonElement | null>
}

export function Shortcuts({ onAdd, addButtonRef }: ShortcutsProps): JSX.Element {
  const { user } = useAuth()
  return (
    <section aria-labelledby="home-shortcuts" className="flex flex-col gap-4">
      <h2 id="home-shortcuts" className="text-lg font-semibold tracking-tight">
        Raccourcis
      </h2>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-3 xl:grid-cols-4">
        <button type="button" ref={addButtonRef} onClick={onAdd} className={SHORTCUT_CLASSES}>
          <ShortcutContent
            icon={ImagePlusIcon}
            label="Ajouter des photos"
            status="Depuis cet appareil"
          />
        </button>
        <Link to="/send" className={SHORTCUT_CLASSES}>
          <ShortcutContent
            icon={SendIcon}
            label="Envoyer une photo"
            status="À un ou plusieurs proches"
          />
        </Link>
        <FriendsShortcut />
        {user?.role === 'admin' && <InvitationsShortcut />}
      </div>
    </section>
  )
}
