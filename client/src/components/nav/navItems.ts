import {
  HouseIcon,
  ImagesIcon,
  type LucideIcon,
  SendIcon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react'
import { useAuth } from '@/auth/AuthContext.ts'
import { HOME_PATH, LIBRARY_PATH } from '@/viewerHistory.ts'

export type NavItem = { to: string; label: string; icon: LucideIcon }

const MEMBER_ITEMS: NavItem[] = [
  { to: HOME_PATH, label: 'Accueil', icon: HouseIcon },
  { to: LIBRARY_PATH, label: 'Ma bibliothèque', icon: ImagesIcon },
  { to: '/send', label: 'Envoyer', icon: SendIcon },
  { to: '/friends', label: 'Famille', icon: UsersIcon },
]
const ADMIN_ITEM: NavItem = { to: '/admin/invitations', label: 'Invitations', icon: UserPlusIcon }

export function useNavItems(): NavItem[] {
  const { user } = useAuth()
  return user?.role === 'admin' ? [...MEMBER_ITEMS, ADMIN_ITEM] : MEMBER_ITEMS
}
