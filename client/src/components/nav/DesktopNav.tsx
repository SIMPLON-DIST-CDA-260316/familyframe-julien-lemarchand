import type { JSX } from 'react'
import { NavLink } from 'react-router'
import { useNavItems } from '@/components/nav/navItems.ts'
import { cn } from '@/lib/utils.ts'

function navLinkClasses({ isActive }: { isActive: boolean }): string {
  return cn(
    'flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground',
    isActive && 'bg-muted text-foreground',
  )
}

export function DesktopNav(): JSX.Element {
  const items = useNavItems()
  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-0.5">
      {items.map(({ to, label, icon: Icon, onClick }) => (
        // end: "/" would otherwise stay active on every page.
        <NavLink key={to} to={to} end className={navLinkClasses} onClick={onClick}>
          <Icon aria-hidden className="size-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
