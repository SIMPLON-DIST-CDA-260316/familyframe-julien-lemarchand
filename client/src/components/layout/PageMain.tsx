import { cn } from 'cn'
import type { JSX, ReactNode } from 'react'

type Props = {
  children: ReactNode
  // page: the photos use the whole width. reading: forms and lists, narrow enough for rows to
  // stay easy to scan, centred beside the sidebar.
  width?: 'page' | 'reading'
  className?: string
}

const WIDTH_CLASSES = { page: 'max-w-page', reading: 'max-w-reading' }

// pb-24 below md: a page's floating button never covers its last line. A page without one
// passes pb-10.
export function PageMain({ children, width = 'page', className }: Props): JSX.Element {
  return (
    <main
      className={cn(
        'mx-auto flex w-full flex-col gap-8 px-4 pt-10 pb-24 md:px-8 md:pb-10',
        WIDTH_CLASSES[width],
        className,
      )}
    >
      {children}
    </main>
  )
}
