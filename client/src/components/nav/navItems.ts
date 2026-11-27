import {
  ImagesIcon,
  type LucideIcon,
  MonitorIcon,
  SendIcon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react'
import { useAuth } from '@/auth/AuthContext.ts'
import { FRAME_LAUNCH_PATH } from '@/viewerHistory.ts'

export type NavItem = { to: string; label: string; icon: LucideIcon }

const MEMBER_ITEMS: NavItem[] = [
  { to: '/', label: 'Ma bibliothèque', icon: ImagesIcon },
  { to: '/send', label: 'Envoyer', icon: SendIcon },
  { to: FRAME_LAUNCH_PATH, label: 'Cadre', icon: MonitorIcon },
  { to: '/friends', label: 'Amis', icon: UsersIcon },
]
const ADMIN_ITEM: NavItem = { to: '/admin/invitations', label: 'Invitations', icon: UserPlusIcon }

export function useNavItems(): NavItem[] {
  const { user } = useAuth()
  return user?.role === 'admin' ? [...MEMBER_ITEMS, ADMIN_ITEM] : MEMBER_ITEMS
}
