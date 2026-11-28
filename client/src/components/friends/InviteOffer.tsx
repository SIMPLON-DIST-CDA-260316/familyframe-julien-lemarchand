import { type JSX, useState } from 'react'
import { useAuth } from '@/auth/AuthContext.ts'
import { InvitationLink } from '@/components/admin/InvitationLink.tsx'
import { Alert, AlertDescription } from '@/components/ui/alert.tsx'
import { Button } from '@/components/ui/button.tsx'
import { invitationLink } from '@/invitation.ts'
import { postInvitation } from '@/invitationsApi.ts'

type InviteOfferProps = {
  email: string
  onInvited: () => void
}

// Admin only: an address without an account gets an invitation instead of a request. The new
// account joins the admin's family on sign-up (R-INV), so nothing waits to be accepted.
export function InviteOffer({ email, onInvited }: InviteOfferProps): JSX.Element {
  const { dropUser } = useAuth()
  // Only in memory: the server never shows the token again.
  const [link, setLink] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')

  async function invite(): Promise<void> {
    setError('')
    setIsCreating(true)
    const result = await postInvitation(email, dropUser)
    setIsCreating(false)
    if (!result.isSuccess) {
      setError(result.message)
      return
    }
    setLink(invitationLink(result.created.token))
    onInvited()
  }

  if (link !== null) return <InvitationLink link={link} />
  return (
    <div className="flex flex-col gap-3">
      <Alert>
        <AlertDescription>
          Personne n'utilise encore {email} sur FamilyFrame. Invitez cette personne : elle rejoindra
          votre famille dès son inscription.
        </AlertDescription>
      </Alert>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Button type="button" size="lg" disabled={isCreating} onClick={invite}>
        {isCreating ? 'Création…' : "Créer un lien d'invitation"}
      </Button>
    </div>
  )
}
