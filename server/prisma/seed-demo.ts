import { createHash } from 'node:crypto'
import { pairKeyOf } from '../src/features/friendships/friendships.repository.js'
import { type UploadedPhoto, uploadFromUrl } from '../src/lib/cloudinary.js'
import { prisma } from '../src/lib/db.js'
import { logger } from '../src/lib/logger.js'
import { hashPassword } from '../src/lib/password.js'
import {
  ACCEPTED_FRIENDS,
  COLLECTIONS,
  DEMO_FRIENDS,
  DEMO_PASSWORD,
  type FriendKey,
  OWN_PHOTOS,
  PENDING_FROM,
  RECEIVED_PHOTOS,
  SENT_PHOTOS,
} from './seed-demo-data.js'

const MAIN_ACCOUNT_EMAIL = 'admin@familyframe.test'
const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * MINUTE_MS
// Each photo moves back up to six hours in its day: a library where every photo has the same time
// looks fake.
const MAX_SHIFT_MINUTES = 6 * 60
// Large enough for the frame's full HD screen, small enough for a quick upload.
const PICSUM_SIZE = { width: 2400, height: 1600 }

type PhotoRow = {
  ownerId: string
  picsumId: number
  createdAt: Date
  senderId?: string
  message?: string
  isOpened?: boolean
}

function takenAt(days: number, picsumId: number): Date {
  const shiftMinutes = (picsumId * 37) % MAX_SHIFT_MINUTES
  return new Date(Date.now() - days * DAY_MS - shiftMinutes * MINUTE_MS)
}

// Stands in for the file's hash: one value per image, so an owner never holds it twice.
function sha256Of(picsumId: number): string {
  return createHash('sha256').update(`picsum-${picsumId}`).digest('hex')
}

async function uploadAll(picsumIds: number[]): Promise<Map<number, UploadedPhoto>> {
  const images = new Map<number, UploadedPhoto>()
  for (const picsumId of new Set(picsumIds)) {
    const sourceUrl = `https://picsum.photos/id/${picsumId}/${PICSUM_SIZE.width}/${PICSUM_SIZE.height}`
    images.set(picsumId, await uploadFromUrl(sourceUrl, `familyframe/demo/picsum-${picsumId}`))
  }
  return images
}

async function createFriends(): Promise<Map<FriendKey, string>> {
  const passwordHash = await hashPassword(DEMO_PASSWORD)
  const ids = new Map<FriendKey, string>()
  for (const { key, ...friend } of DEMO_FRIENDS) {
    const { id } = await prisma.user.create({ data: { ...friend, passwordHash } })
    ids.set(key, id)
  }
  return ids
}

async function createFriendships(mainId: string, friendIds: Map<FriendKey, string>): Promise<void> {
  const pairs = [
    ...ACCEPTED_FRIENDS.map((key) => ({ requesterId: mainId, addresseeId: idOf(friendIds, key) })),
    { requesterId: idOf(friendIds, PENDING_FROM), addresseeId: mainId },
  ]
  for (const { requesterId, addresseeId } of pairs) {
    const isAccepted = requesterId === mainId
    await prisma.friendship.create({
      data: {
        requesterId,
        addresseeId,
        pairKey: pairKeyOf(requesterId, addresseeId),
        status: isAccepted ? 'accepted' : 'pending',
      },
    })
  }
}

function idOf(friendIds: Map<FriendKey, string>, key: FriendKey): string {
  const id = friendIds.get(key)
  if (id === undefined) throw new Error(`Unknown demo friend ${key}`)
  return id
}

function photoRows(mainId: string, friendIds: Map<FriendKey, string>): PhotoRow[] {
  const own = OWN_PHOTOS.map(({ picsumId, daysAgo: days }) => ({
    ownerId: mainId,
    picsumId,
    createdAt: takenAt(days, picsumId),
  }))
  const received = RECEIVED_PHOTOS.map(({ from, daysAgo: days, picsumId, ...photo }) => ({
    picsumId,
    ...photo,
    ownerId: mainId,
    senderId: idOf(friendIds, from),
    createdAt: takenAt(days, picsumId),
  }))
  const sent = SENT_PHOTOS.flatMap(({ to, picsumId, message, daysAgo: days }) =>
    to.map((key) => ({
      ownerId: idOf(friendIds, key),
      senderId: mainId,
      picsumId,
      message,
      isOpened: false,
      createdAt: takenAt(days, picsumId),
    })),
  )
  return [...own, ...received, ...sent]
}

// Oldest first: ObjectIds grow with insertion, and the library pages through photos by id.
async function createPhotos(
  rows: PhotoRow[],
  images: Map<number, UploadedPhoto>,
): Promise<Map<string, string>> {
  const idsByOwnerAndImage = new Map<string, string>()
  const chronological = [...rows].sort(
    (left, right) => left.createdAt.getTime() - right.createdAt.getTime(),
  )
  for (const { picsumId, ...row } of chronological) {
    const image = images.get(picsumId)
    if (image === undefined) throw new Error(`Picsum image ${picsumId} was not uploaded`)
    const { id } = await prisma.photo.create({
      data: { ...row, ...image, sha256: sha256Of(picsumId) },
    })
    idsByOwnerAndImage.set(`${row.ownerId}:${picsumId}`, id)
  }
  return idsByOwnerAndImage
}

async function createSends(
  mainId: string,
  friendIds: Map<FriendKey, string>,
  images: Map<number, UploadedPhoto>,
): Promise<void> {
  for (const { picsumId, to, message, daysAgo: days } of SENT_PHOTOS) {
    const image = images.get(picsumId)
    if (image === undefined) throw new Error(`Picsum image ${picsumId} was not uploaded`)
    await prisma.send.create({
      data: {
        senderId: mainId,
        recipientIds: to.map((key) => idOf(friendIds, key)),
        url: image.url,
        cloudinaryId: image.cloudinaryId,
        message,
        createdAt: takenAt(days, picsumId),
      },
    })
  }
}

async function createCollections(mainId: string, photoIds: Map<string, string>): Promise<void> {
  for (const { name, picsumIds } of COLLECTIONS) {
    const ids = picsumIds.map((picsumId) => {
      const id = photoIds.get(`${mainId}:${picsumId}`)
      if (id === undefined)
        throw new Error(`Collection ${name}: photo ${picsumId} is not the admin's`)
      return id
    })
    await prisma.collection.create({ data: { ownerId: mainId, name, photoIds: ids } })
  }
}

async function seedDemo(): Promise<void> {
  const main = await prisma.user.findUnique({ where: { email: MAIN_ACCOUNT_EMAIL } })
  if (main === null) throw new Error('Run pnpm db:seed first: the demo builds on its admin account')
  const friendIds = await createFriends()
  await createFriendships(main.id, friendIds)
  const rows = photoRows(main.id, friendIds)
  const images = await uploadAll(rows.map(({ picsumId }) => picsumId))
  const photoIds = await createPhotos(rows, images)
  await createSends(main.id, friendIds, images)
  await createCollections(main.id, photoIds)
  logger.info('seed.demo.done', {
    users: DEMO_FRIENDS.length,
    photos: rows.length,
    collections: COLLECTIONS.length,
  })
}

// Like seed.ts: the demo runs right after the wipe, never against a production database.
if (process.env.NODE_ENV === 'production') {
  logger.error('seed.refused')
  process.exit(1)
}

try {
  await seedDemo()
} finally {
  await prisma.$disconnect()
}
