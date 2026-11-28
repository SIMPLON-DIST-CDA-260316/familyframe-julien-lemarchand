import type { JSX } from 'react'
import { useAuth } from '@/auth/AuthContext.ts'
import { FriendRequestForm } from '@/components/friends/FriendRequestForm.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import type { FriendRequestResult } from '@/friendshipsApi.ts'

type AddFriendDialogProps = {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onDone: (result: FriendRequestResult) => void
  onInvited: () => void
  onCloseAutoFocus: (event: Event) => void
}

// Controlled from the page: its triggers open it, and the page says where focus goes after.
export function AddFriendDialog({
  isOpen,
  onOpenChange,
  onDone,
  onInvited,
  onCloseAutoFocus,
}: AddFriendDialogProps): JSX.Element {
  const { user } = useAuth()
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>Ajouter un proche</DialogTitle>
          <DialogDescription>
            {user?.role === 'admin'
              ? "Saisissez son adresse e-mail : avec un compte FamilyFrame, il reçoit votre demande ; sans compte, vous pourrez l'inviter."
              : "Saisissez l'adresse e-mail de son compte FamilyFrame : il recevra votre demande."}
          </DialogDescription>
        </DialogHeader>
        <FriendRequestForm onDone={onDone} onInvited={onInvited} />
      </DialogContent>
    </Dialog>
  )
}
