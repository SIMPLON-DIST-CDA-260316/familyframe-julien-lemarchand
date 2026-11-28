import { type JSX, useEffect } from 'react'
import { useAuth } from '@/auth/AuthContext.ts'
import { InvitationList } from '@/components/admin/InvitationList.tsx'
import { useInvitations } from '@/hooks/useInvitations.ts'

type InvitationsProps = { invitedCount: number }

// invitedCount grows with each link made from the dialog: the list then reloads to show it.
function InvitationsSection({ invitedCount }: InvitationsProps): JSX.Element {
  const { invitations, isLoading, error, reload } = useInvitations()

  useEffect(() => {
    if (invitedCount > 0) reload()
  }, [invitedCount, reload])

  return (
    <section aria-labelledby="family-invitations" className="flex flex-col gap-2">
      <h2 id="family-invitations" className="text-lg font-semibold tracking-tight">
        Invitations envoyées
      </h2>
      <p className="text-sm text-muted-foreground">
        Un lien perdu ? Ajoutez de nouveau ce proche : un nouveau lien remplace l'ancien.
      </p>
      <InvitationList
        invitations={invitations}
        isLoading={isLoading}
        error={error}
        onRetry={reload}
      />
    </section>
  )
}

// A member is refused the list: the section, and its request, exist for the admin only.
export function AdminInvitations({ invitedCount }: InvitationsProps): JSX.Element | null {
  const { user } = useAuth()
  if (user?.role !== 'admin') return null
  return <InvitationsSection invitedCount={invitedCount} />
}
