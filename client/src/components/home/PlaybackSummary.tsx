import { SettingsIcon } from 'lucide-react'
import type { JSX } from 'react'
import { Link } from 'react-router'
import {
  INTERVAL_OPTIONS,
  ORDER_OPTIONS,
  type SettingOption,
  TEMPLATE_OPTIONS,
} from '@/components/frame/frameSettingOptions.ts'
import { Button } from '@/components/ui/button.tsx'
import { useFrameSettings } from '@/hooks/useFrameSettings.ts'

function optionLabel<Value>(options: SettingOption<Value>[], value: Value): string {
  return options.find((option) => option.value === value)?.label ?? ''
}

// How the frame will play, whatever the photos: changed in the preferences or in the frame's menu.
export function PlaybackSummary(): JSX.Element {
  const { template, intervalMs, order } = useFrameSettings()
  const labels = [
    optionLabel(TEMPLATE_OPTIONS, template),
    optionLabel(INTERVAL_OPTIONS, intervalMs),
    optionLabel(ORDER_OPTIONS, order),
  ]
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <p className="text-sm text-muted-foreground">Sur cet appareil : {labels.join(' · ')}</p>
      <Button asChild variant="ghost" size="sm">
        <Link to="/settings">
          <SettingsIcon aria-hidden data-icon="inline-start" />
          Réglages du cadre
        </Link>
      </Button>
    </div>
  )
}
