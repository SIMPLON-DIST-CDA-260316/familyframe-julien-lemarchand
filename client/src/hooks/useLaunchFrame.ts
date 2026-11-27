import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { readFrameSettings, writeFrameSettings } from '@/frameSettings.ts'
import { enterFullscreen } from '@/fullscreen.ts'
import type { PhotoSource } from '@/photoSource.ts'
import {
  FRAME_PLAY_PATH,
  type LAUNCHER_BELOW_STATE,
  type LIBRARY_BELOW_STATE,
} from '@/viewerHistory.ts'

type BelowState = typeof LIBRARY_BELOW_STATE | typeof LAUNCHER_BELOW_STATE

const UNSAVED_SOURCE_MESSAGE =
  'Cet appareil ne peut pas retenir ce choix. Choisissez les photos depuis le menu « … » du cadre.'

// The frame reads its settings as it opens: the choice is stored first. A device that cannot store
// it would open the frame on its old photos, so the frame stays closed. Call it in the click
// itself: browsers grant full screen only during a gesture.
export function useLaunchFrame(): (source: PhotoSource, state: BelowState) => void {
  const navigate = useNavigate()
  return (source, state) => {
    if (!writeFrameSettings({ ...readFrameSettings(), source })) {
      toast.error(UNSAVED_SOURCE_MESSAGE)
      return
    }
    enterFullscreen()
    navigate(FRAME_PLAY_PATH, { state })
  }
}
