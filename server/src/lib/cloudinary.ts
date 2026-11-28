import { v2 as cloudinary, type ImageTransformationOptions } from 'cloudinary'
import { config } from '../config.js'

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  // Otherwise every URL gets an SDK tracking query string.
  analytics: false,
})

// Covers a contact sheet cell (up to about 320 CSS px) on a 2x screen.
const THUMBNAIL_SIZE = 640

// The frame and the viewer: a full HD screen. The stored photo is larger, kept for printing.
const DISPLAY_SIZE = 1920

// A phone's screen: the viewer picks it there (srcset) and saves the bigger download.
const MEDIUM_SIZE = 1280

// Decided per request: WebP when the browser takes it and it is lighter, else JPEG.
// Compression is picked from the image content.
const OPTIMIZED_DELIVERY: ImageTransformationOptions = { fetch_format: 'auto', quality: 'auto' }

export type UploadedImage = { url: string; cloudinaryId: string }

// Shown in a photo's info: an avatar does not keep them.
export type UploadedPhoto = UploadedImage & { width: number; height: number; bytes: number }

export type DeliveryUrls = { url: string; mediumUrl: string; thumbnailUrl: string }

// Data URI rather than a stream: simpler, and fine up to 10 MB.
async function uploadToFolder(jpeg: Buffer, folder: string): Promise<UploadedPhoto> {
  const dataUri = `data:image/jpeg;base64,${jpeg.toString('base64')}`
  const { secure_url, public_id, width, height, bytes } = await cloudinary.uploader.upload(
    dataUri,
    { folder },
  )
  return { url: secure_url, cloudinaryId: public_id, width, height, bytes }
}

export function uploadImage(jpeg: Buffer): Promise<UploadedPhoto> {
  return uploadToFolder(jpeg, 'familyframe')
}

// The demo seed: Cloudinary fetches the image itself, and with a fixed public id a second run
// gets the stored image back instead of uploading it again.
export async function uploadFromUrl(sourceUrl: string, publicId: string): Promise<UploadedPhoto> {
  const { secure_url, public_id, width, height, bytes } = await cloudinary.uploader.upload(
    sourceUrl,
    { public_id: publicId, overwrite: false },
  )
  return { url: secure_url, cloudinaryId: public_id, width, height, bytes }
}

// A folder of their own: the Cloudinary console tells profile photos from library photos.
export function uploadAvatar(jpeg: Buffer): Promise<UploadedImage> {
  return uploadToFolder(jpeg, 'familyframe/avatars')
}

// invalidate: the CDN would otherwise keep serving the cached derived images.
// destroy answers "not found" instead of failing: throw so the caller logs it.
export async function deleteImage(cloudinaryId: string): Promise<void> {
  const { result } = await cloudinary.uploader.destroy(cloudinaryId, { invalidate: true })
  if (result !== 'ok') {
    throw new Error(`Cloudinary destroy answered "${result}"`)
  }
}

// The .jpg extension is the fallback format: f_auto overrides it when WebP wins.
// Signed: with strict transformations on, Cloudinary refuses any other transformation,
// so nobody can spend our quota by editing the URL.
function deliveryUrl(cloudinaryId: string, transformation: ImageTransformationOptions[]): string {
  return cloudinary.url(cloudinaryId, {
    secure: true,
    format: 'jpg',
    sign_url: true,
    transformation,
  })
}

const THUMBNAIL: ImageTransformationOptions = {
  crop: 'fill',
  gravity: 'auto',
  width: THUMBNAIL_SIZE,
  height: THUMBNAIL_SIZE,
}

// The library's square thumbnail; a collection's cover reuses it, an already allowed transformation.
export function thumbnailUrl(cloudinaryId: string): string {
  return deliveryUrl(cloudinaryId, [THUMBNAIL, OPTIMIZED_DELIVERY])
}

// limit: shrinks a larger photo, never enlarges one; photos stored before the 4096 px cap stay
// at 1920 px and go through unchanged.
function limitedUrl(cloudinaryId: string, size: number): string {
  const limit: ImageTransformationOptions = { crop: 'limit', width: size, height: size }
  return deliveryUrl(cloudinaryId, [limit, OPTIMIZED_DELIVERY])
}

export function deliveryUrls(cloudinaryId: string): DeliveryUrls {
  return {
    url: limitedUrl(cloudinaryId, DISPLAY_SIZE),
    mediumUrl: limitedUrl(cloudinaryId, MEDIUM_SIZE),
    thumbnailUrl: thumbnailUrl(cloudinaryId),
  }
}

// toAvatarJpeg already made it a 256 px square: only the format and the compression change.
export function avatarUrl(cloudinaryId: string): string {
  return deliveryUrl(cloudinaryId, [OPTIMIZED_DELIVERY])
}
