import { type JSX, type SubmitEvent, useState } from 'react'
import { useAuth } from '@/auth/AuthContext.ts'
import { TextField } from '@/components/form/TextField.tsx'
import { InviteOffer } from '@/components/friends/InviteOffer.tsx'
import { Alert, AlertDescription } from '@/components/ui/alert.tsx'
import { Button } from '@/components/ui/button.tsx'
import { type FriendRequestResult, postFriendRequest } from '@/friendshipsApi.ts'

type FriendRequestFormState = {
  email: string
  setEmail: (email: string) => void
  isSending: boolean
  error: string
  // The address without an account an admin may invite; null otherwise.
  invitableEmail: string | null
  handleSubmit: (event: SubmitEvent<HTMLFormElement>) => Promise<void>
}

function useFriendRequestForm(
  onDone: (result: FriendRequestResult) => void,
): FriendRequestFormState {
  const { user, dropUser } = useAuth()
  const [email, setEmail] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const [invitableEmail, setInvitableEmail] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError('')
    setInvitableEmail(null)
    setIsSending(true)
    const result = await postFriendRequest(email, dropUser)
    setIsSending(false)
    if (result.isSuccess) setEmail('')
    else if (result.code === 'USER_NOT_FOUND' && user?.role === 'admin') setInvitableEmail(email)
    else setError(result.message)
    // Reload on failure too: the other side may have acted since the page loaded.
    onDone(result)
  }

  // Editing the address makes the last error, or the invitation offer, stale.
  function changeEmail(nextEmail: string): void {
    setEmail(nextEmail)
    setError('')
    setInvitableEmail(null)
  }

  return { email, setEmail: changeEmail, isSending, error, invitableEmail, handleSubmit }
}

// The page tells the success: the dialog holding this form closes on it.
type FriendRequestFormProps = {
  onDone: (result: FriendRequestResult) => void
  onInvited: () => void
}

export function FriendRequestForm({ onDone, onInvited }: FriendRequestFormProps): JSX.Element {
  const form = useFriendRequestForm(onDone)

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={form.handleSubmit} className="flex flex-col gap-5">
        <TextField
          id="friend-email"
          enterKeyHint="send"
          label="E-mail du proche"
          type="email"
          autoComplete="off"
          value={form.email}
          onChange={form.setEmail}
        />
        {form.error && (
          <Alert variant="destructive">
            <AlertDescription>{form.error}</AlertDescription>
          </Alert>
        )}
        {form.invitableEmail === null && (
          <Button type="submit" size="lg" disabled={form.isSending}>
            {form.isSending ? 'Envoi…' : 'Ajouter'}
          </Button>
        )}
      </form>
      {form.invitableEmail !== null && (
        <InviteOffer email={form.invitableEmail} onInvited={onInvited} />
      )}
    </div>
  )
}
