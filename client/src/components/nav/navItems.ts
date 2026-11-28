import { HouseIcon, ImagesIcon, type LucideIcon, SendIcon, UsersIcon } from 'lucide-react'
import { HOME_PATH, LIBRARY_PATH } from '@/viewerHistory.ts'

export type NavItem = { to: string; label: string; icon: LucideIcon }

export const NAV_ITEMS: NavItem[] = [
  { to: HOME_PATH, label: 'Accueil', icon: HouseIcon },
  { to: LIBRARY_PATH, label: 'Ma bibliothèque', icon: ImagesIcon },
  { to: '/send', label: 'Envoyer', icon: SendIcon },
  { to: '/friends', label: 'Famille', icon: UsersIcon },
]
