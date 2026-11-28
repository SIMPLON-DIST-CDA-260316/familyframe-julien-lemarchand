// The demo family, on top of the two test accounts of seed.ts. The main account is the admin:
// log in as admin@familyframe.test to show the demo. Images come from Picsum (Unsplash licence),
// never from a real family.

// Development only, public like the seed's own passwords.
export const DEMO_PASSWORD = 'demo-familyframe-dev'

export type FriendKey = 'jeanne' | 'paul' | 'lea' | 'marc'

export const DEMO_FRIENDS: { key: FriendKey; email: string; displayName: string }[] = [
  { key: 'jeanne', email: 'jeanne@familyframe.test', displayName: 'Mamie Jeanne' },
  { key: 'paul', email: 'paul@familyframe.test', displayName: 'Paul' },
  { key: 'lea', email: 'lea@familyframe.test', displayName: 'Léa' },
  { key: 'marc', email: 'marc@familyframe.test', displayName: 'Tonton Marc' },
]

// Accepted friends; Marc's request is still waiting for the admin's answer.
export const ACCEPTED_FRIENDS: FriendKey[] = ['jeanne', 'paul', 'lea']
export const PENDING_FROM: FriendKey = 'marc'

// The admin's own uploads, spread over the last weeks so the library shows several days.
export const OWN_PHOTOS: { picsumId: number; daysAgo: number }[] = [
  { picsumId: 1015, daysAgo: 40 },
  { picsumId: 1018, daysAgo: 40 },
  { picsumId: 1036, daysAgo: 40 },
  { picsumId: 1039, daysAgo: 40 },
  { picsumId: 29, daysAgo: 40 },
  { picsumId: 177, daysAgo: 40 },
  { picsumId: 1051, daysAgo: 40 },
  { picsumId: 1040, daysAgo: 30 },
  { picsumId: 164, daysAgo: 30 },
  { picsumId: 1050, daysAgo: 20 },
  { picsumId: 1057, daysAgo: 20 },
  { picsumId: 12, daysAgo: 20 },
  { picsumId: 13, daysAgo: 20 },
  { picsumId: 14, daysAgo: 20 },
  { picsumId: 440, daysAgo: 20 },
  { picsumId: 16, daysAgo: 20 },
  { picsumId: 1011, daysAgo: 9 },
  { picsumId: 152, daysAgo: 9 },
  { picsumId: 1080, daysAgo: 6 },
  { picsumId: 292, daysAgo: 6 },
  { picsumId: 429, daysAgo: 6 },
  { picsumId: 225, daysAgo: 6 },
  { picsumId: 30, daysAgo: 6 },
  { picsumId: 1025, daysAgo: 2 },
  { picsumId: 1062, daysAgo: 2 },
  { picsumId: 237, daysAgo: 0 },
  { picsumId: 659, daysAgo: 0 },
  { picsumId: 17, daysAgo: 0 },
]

// Photos the friends sent to the admin: the unopened ones light up « nouvelles photos ».
export const RECEIVED_PHOTOS: {
  picsumId: number
  from: FriendKey
  message: string
  daysAgo: number
  isOpened: boolean
}[] = [
  { picsumId: 1035, from: 'paul', message: 'Arrivés à la cascade !', daysAgo: 15, isOpened: true },
  { picsumId: 1012, from: 'jeanne', message: 'Le jardin au soleil', daysAgo: 8, isOpened: true },
  {
    picsumId: 513,
    from: 'lea',
    message: 'Notre nouveau café préféré',
    daysAgo: 0,
    isOpened: false,
  },
  { picsumId: 65, from: 'lea', message: 'Coucher de soleil ce soir', daysAgo: 0, isOpened: false },
]

// The admin's send history: each friend gets a photo in their own library.
export const SENT_PHOTOS: {
  picsumId: number
  to: FriendKey[]
  message: string
  daysAgo: number
}[] = [
  { picsumId: 1050, to: ['jeanne', 'paul'], message: 'Souvenir de la falaise', daysAgo: 21 },
  { picsumId: 1080, to: ['jeanne'], message: 'Les fraises du marché', daysAgo: 7 },
  { picsumId: 1062, to: ['jeanne', 'paul', 'lea'], message: 'Il a trouvé sa place', daysAgo: 2 },
]

export const COLLECTIONS: { name: string; picsumIds: number[] }[] = [
  { name: 'Vacances à la montagne', picsumIds: [1015, 1018, 1036, 1039, 29, 177, 1051] },
  { name: 'Bord de mer', picsumIds: [1050, 1057, 12, 13, 14, 440, 16] },
  { name: 'Nos animaux', picsumIds: [1025, 1062, 237, 659] },
  { name: 'Cuisine du dimanche', picsumIds: [1080, 292, 429, 225, 30] },
]
