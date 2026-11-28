// The home page is the frame's launch page, where one picks the photos to play. The slideshow
// keeps /frame: the address a wall frame opens at start-up.
export const FRAME_LAUNCH_PATH = '/'
export const FRAME_PLAY_PATH = '/frame'
export const LIBRARY_PATH = '/library'

// The search parameter that names the open photo: /library?photo=<id>, /frame?photo=<id>.
export const PHOTO_PARAM = 'photo'

// The search parameter that narrows the library to one collection: /library?collection=<id>.
export const COLLECTION_PARAM = 'collection'

// The search parameter that plays a radio on the frame: /frame?radio=<id of its first photo>.
export const RADIO_PARAM = 'radio'

// Set on an entry pushed over the library: closing goes back to that entry instead of adding one.
export const LIBRARY_BELOW_STATE = { isLibraryBelow: true }

// Set on a slideshow opened from the launch page: leaving it goes back there.
export const LAUNCHER_BELOW_STATE = { isLauncherBelow: true }

export type PhotoPage = typeof LIBRARY_PATH | typeof FRAME_PLAY_PATH

export function isLibraryBelow(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'isLibraryBelow' in state &&
    state.isLibraryBelow === true
  )
}

export function isLauncherBelow(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'isLauncherBelow' in state &&
    state.isLauncherBelow === true
  )
}

export function photoPath(page: PhotoPage, photoId: string): string {
  return `${page}?${new URLSearchParams({ [PHOTO_PARAM]: photoId })}`
}

// The library, whole or narrowed to one collection.
export function libraryPath(collectionId: string | null): string {
  if (collectionId === null) return LIBRARY_PATH
  return `${LIBRARY_PATH}?${new URLSearchParams({ [COLLECTION_PARAM]: collectionId })}`
}

// A copy with the open photo changed: the other parameters, such as the collection, stay.
export function withPhotoParam(params: URLSearchParams, photoId: string | null): URLSearchParams {
  const nextParams = new URLSearchParams(params)
  if (photoId === null) nextParams.delete(PHOTO_PARAM)
  else nextParams.set(PHOTO_PARAM, photoId)
  return nextParams
}

export function radioPath(photoId: string): string {
  return `${FRAME_PLAY_PATH}?${new URLSearchParams({ [RADIO_PARAM]: photoId })}`
}
