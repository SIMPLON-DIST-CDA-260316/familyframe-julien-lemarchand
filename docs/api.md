# API

Référence des routes de l'API Express. Le fonctionnement d'ensemble (couches, authentification, temps réel) est dans [`ARCHITECTURE.md`](../ARCHITECTURE.md). Chaque route a ses requêtes de test dans [`server/bruno/`](../server/bruno/README.md).

## Règles communes

- **Session** : toutes les routes demandent une session, sauf `GET /api/health`, `POST /api/auth/login`, `POST /api/auth/logout` et `POST /api/invitations/accept`. Sans session valide : `401 UNAUTHENTICATED`. Les routes admin (`GET` et `POST /api/invitations`) répondent `403 FORBIDDEN` à un membre.
- **Corps** : les routes qui lisent du JSON (`/api/auth`, `/api/invitations`, `/api/friendships`, `/api/collections`, `PATCH /api/account`, `PUT /api/account/password`, `POST /api/photos/:id/share`) répondent `400 BODY_INVALID` à un corps illisible. Les envois de fichiers sont en `multipart/form-data`.
- **Fichiers** : une photo ou une photo de profil fait 10 Mo au plus, en JPEG, PNG ou WebP ; c'est le décodage par Sharp qui valide vraiment l'image.
- **Propriété** : un compte ne voit et ne modifie que ses propres données ; une ressource d'un autre compte répond comme une ressource inconnue (`404`).
- **Pagination** : par curseur sur l'id (`cursor`, `limit`, réponse `nextCursor`, `null` à la dernière page). Un ObjectId commence par sa date de création : trier par id revient à trier par date, et une photo ajoutée ou supprimée entre deux pages ne décale rien.

## Routes

| Route                                         | Réponse                                                                                                                                                                                  |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/health`                             | `200 { "status": "ok" }` (healthcheck Docker de l'api)                                                                                                                                   |
| `POST /api/auth/login`                        | JSON `{ email, password }` → `200 { user }` + cookie `ff_session`                                                                                                                        |
| `POST /api/auth/logout`                       | `204` ; supprime la session et efface le cookie (répond `204` aussi sans session)                                                                                                        |
| `GET /api/auth/me`                            | `200 { user }`, l'utilisateur de la session                                                                                                                                              |
| `POST /api/invitations`                       | JSON `{ email }` → `201 { invitation, token }` : réservé à l'admin ; le jeton brut n'est envoyé qu'une fois, le client en fait le lien                                                   |
| `GET /api/invitations`                        | `200 { invitations }` : réservé à l'admin ; la plus récente en premier                                                                                                                   |
| `POST /api/invitations/accept`                | JSON `{ token, displayName, password }` → `201 { user }` + cookie `ff_session` : public ; crée un compte `member` à l'e-mail de l'invitation et le connecte                              |
| `GET /api/friendships`                        | `200 { friends, incoming, outgoing }` : amis, demandes reçues et demandes envoyées, la plus récente en premier                                                                           |
| `POST /api/friendships`                       | JSON `{ email }` → `201 { friendship }` : demande d'ami à l'e-mail exact d'un compte existant ; `200 { friendship }` si sa demande m'attendait (acceptée)                                |
| `POST /api/friendships/:id/accept`            | `200 { friendship }` : le destinataire d'une demande en attente l'accepte                                                                                                                |
| `DELETE /api/friendships/:id`                 | `204` : pour l'un ou l'autre côté, refuse une demande reçue, annule une demande envoyée ou retire un ami                                                                                 |
| `PATCH /api/account`                          | JSON `{ displayName }` → `200 { user }` : change le nom affiché ; l'e-mail ne se modifie pas                                                                                             |
| `PUT /api/account/password`                   | JSON `{ currentPassword, newPassword }` → `204` : vérifie le mot de passe actuel, enregistre le nouveau et ferme toutes les autres sessions du compte                                    |
| `PUT /api/account/avatar`                     | multipart avec `avatar` → `200 { user }` : carré JPEG de 256 px recadré au centre, sur Cloudinary (`familyframe/avatars`) ; l'ancienne image est détruite après l'enregistrement         |
| `DELETE /api/account/avatar`                  | `200 { user }` avec `avatarUrl` à `null` : efface la photo de profil, puis détruit l'image                                                                                               |
| `GET /api/collections`                        | `200 { collections }` : triées par nom comme en français (« Été » avant « Noël »)                                                                                                        |
| `POST /api/collections`                       | JSON `{ name }` → `201 Collection`, sans photo                                                                                                                                           |
| `PATCH /api/collections/:id`                  | JSON `{ name }` → `200 Collection` : renomme ; garder son propre nom n'est pas un doublon                                                                                                |
| `DELETE /api/collections/:id`                 | `204` : supprime la collection, jamais ses photos                                                                                                                                        |
| `PUT /api/collections/:id/photos/:photoId`    | `200 Collection` : ajoute à la fin une photo ouverte de la bibliothèque ; idempotent                                                                                                     |
| `DELETE /api/collections/:id/photos/:photoId` | `200 Collection` : retire la photo de la collection, jamais de la bibliothèque ; idempotent                                                                                              |
| `POST /api/collections/:id/photos`            | JSON `{ photoIds }` → `200 Collection` : range plusieurs photos d'un coup, tout ou rien ; celles déjà rangées sont ignorées                                                              |
| `GET /api/selections/daily`                   | `200 Selection` : la sélection du jour, 20 photos au plus, le même lot toute la journée (jour de Paris)                                                                                  |
| `GET /api/selections/radio/:photoId`          | `200 Selection` : la radio construite sur une photo ouverte, 30 photos au plus, la photo de départ en premier                                                                            |
| `GET /api/sends?cursor=<id>&limit=<n>`        | `200 { sends, nextCursor }` : l'historique des envois, le plus récent en premier (30 par défaut, 100 au plus)                                                                            |
| `DELETE /api/sends/:id`                       | `204` : retire un envoi de l'historique, jamais les photos reçues par les amis ; l'image Cloudinary part si plus rien ne l'utilise                                                       |
| `GET /api/photos?cursor=<id>&limit=<n>`       | `200 { photos, nextCursor }` : la plus récente en premier, sans les photos reçues pas encore ouvertes ; `limit` de 1 à 100 (30 par défaut) ; `collectionId=<id>` limite à une collection |
| `POST /api/photos`                            | multipart avec `photo` → `201 Photo`                                                                                                                                                     |
| `POST /api/photos/:id/share`                  | JSON `{ friendIds, message? }` → `201 { send, outcomes }` (`200` avec `send: null` si personne ne l'a reçue) : envoie une photo de sa bibliothèque à des amis acceptés                   |
| `POST /api/photos/share`                      | multipart avec `photo`, un champ `friendIds` par ami et `message` facultatif → même réponse : envoie un fichier de l'appareil, qui n'entre que dans la bibliothèque des amis             |
| `GET /api/photos/unopened`                    | `200 { photos }` : les photos reçues pas encore ouvertes, la plus récente en premier, toutes d'un coup                                                                                   |
| `POST /api/photos/:id/open`                   | `200 Photo` : ouvre une photo reçue, qui rejoint `GET /api/photos` ; idempotent                                                                                                          |
| `DELETE /api/photos/:id`                      | `204` : supprime l'enregistrement, puis l'image Cloudinary (cache CDN compris) si plus aucune photo ni aucun envoi n'y renvoie                                                           |

## Objets renvoyés

- **`user`** : `{ id, email, displayName, role, avatarUrl }`. `role` vaut `member` ou `admin` ; `avatarUrl` est l'URL signée de la photo de profil, `null` sans photo. Jamais le hash du mot de passe ni l'identifiant Cloudinary.
- **`Photo`** : `{ id, url, mediumUrl, thumbnailUrl, createdAt, senderName, message, width, height, bytes }`. `senderName` est le nom de l'ami qui l'a envoyée (`null` pour une photo ajoutée par le compte), `message` le mot joint (`null` sans message), `width`, `height` et `bytes` décrivent l'image stockée (`null` sur les plus anciennes photos). Les trois URL sont construites par le serveur (voir [Flux clés](../ARCHITECTURE.md#flux-clés)).
- **`Collection`** : `{ id, name, photoIds, coverUrl, oldestPhotoAt, newestPhotoAt }`. `photoIds` suit l'ordre d'ajout ; `coverUrl` est la vignette de la photo la plus récente ; les trois derniers champs valent `null` tant qu'elle est vide. Un nom fait de 1 à 50 caractères après retrait des espaces, unique dans le compte (comparaison exacte : « noël » et « Noël » sont deux noms). Seule une photo ouverte de la bibliothèque y entre.
- **`Friendship`** : `{ id, user, createdAt }`. `id` est celui de l'amitié (c'est lui qu'on accepte ou supprime), `user` l'autre compte, `{ id, displayName, email, avatarUrl }`. Demander quelqu'un dont la demande m'attend l'accepte (voir [la demande croisée](superpowers/specs/2026-11-24-friends-cross-request.md)) ; refuser, annuler et retirer sont la même suppression.
- **`Invitation`** : `{ id, email, status, createdAt, expiresAt }`. `status` vaut `pending`, `used` ou `expired`, calculé à chaque lecture.
- **`SentPhoto`** (ligne de l'historique) : `{ id, url, thumbnailUrl, createdAt, message, recipients }`, `recipients` listant `{ id, displayName }` des amis qui l'ont reçue. La réponse d'un envoi vaut `{ send, outcomes }` : `send` est ce `SentPhoto` ou `null`, et chaque ami demandé a une issue `{ friendId, status }` (`sent`, `duplicate` ou `not_friends`).
- **`Selection`** : `{ photoIds }`, des ids de photos que le cadre a déjà chargées.
  - _Sélection du jour_ : chaque photo est rangée selon le SHA-256 de `<ownerId>:<jour>:<photoId>`, le jour étant la date à Paris. Le même jour donne donc le même ordre sur tous les appareils, sans rien enregistrer. Les photos entrées dans la bibliothèque avant aujourd'hui passent d'abord, celles du jour ensuite, et le lot garde les 20 premières.
  - _Radio_ : chaque autre photo gagne un point par lien avec la photo de départ (même ami expéditeur, 7 jours d'écart au plus, chaque collection commune). Les plus liées passent d'abord, puis des photos sans lien tirées comme la sélection du jour, jusqu'à 30.

Un message d'envoi est du texte de 200 caractères au plus, espaces autour retirés ; vide, il compte comme absent.

## Codes d'erreur

En cas d'erreur, l'API renvoie `{ "error": code }` ; le client traduit le code en message français.

| Cas                                                                                                          | Statut | `error`                   |
| ------------------------------------------------------------------------------------------------------------ | ------ | ------------------------- |
| aucun fichier (photo ou photo de profil)                                                                     | 400    | `PHOTO_MISSING`           |
| autre erreur Multer (mauvais champ, plusieurs fichiers)                                                      | 400    | `UPLOAD_INVALID`          |
| corps JSON illisible, ou liste `friendIds` absente, vide, de plus de 50 ids ou qui n'est pas faite de textes | 400    | `BODY_INVALID`            |
| message d'envoi trop long (plus de 200 caractères) ou qui n'est pas du texte                                 | 400    | `MESSAGE_INVALID`         |
| e-mail absent ou mal formé (création d'invitation, demande d'ami)                                            | 400    | `EMAIL_INVALID`           |
| nom d'affichage vide après trim, de plus de 50 caractères, ou absent                                         | 400    | `DISPLAY_NAME_INVALID`    |
| mot de passe de moins de 12 ou plus de 128 caractères, ou absent                                             | 400    | `PASSWORD_INVALID`        |
| mot de passe actuel faux ou absent (400 et non 401 : la session reste valide)                                | 400    | `PASSWORD_INCORRECT`      |
| demande d'ami à sa propre adresse                                                                            | 400    | `SELF_FRIEND`             |
| nom de collection vide après trim, de plus de 50 caractères, absent ou qui n'est pas du texte                | 400    | `COLLECTION_NAME_INVALID` |
| `limit` ou `cursor` invalide, ou `collectionId` répété (`GET /api/photos`)                                   | 400    | `QUERY_INVALID`           |
| pas de session, session inconnue ou expirée                                                                  | 401    | `UNAUTHENTICATED`         |
| e-mail inconnu ou mauvais mot de passe                                                                       | 401    | `INVALID_CREDENTIALS`     |
| compte connecté sans le rôle demandé (membre sur une route admin)                                            | 403    | `FORBIDDEN`               |
| route inconnue                                                                                               | 404    | `ROUTE_NOT_FOUND`         |
| photo inconnue, d'un autre compte, reçue pas encore ouverte (collection, radio), ou id mal formé             | 404    | `PHOTO_NOT_FOUND`         |
| jeton d'invitation inconnu, remplacé ou mal formé                                                            | 404    | `INVITATION_NOT_FOUND`    |
| demande d'ami à un e-mail sans compte                                                                        | 404    | `USER_NOT_FOUND`          |
| amitié ou demande inconnue, d'autres comptes, déjà supprimée ou déjà acceptée                                | 404    | `FRIENDSHIP_NOT_FOUND`    |
| collection inconnue, d'un autre compte ou déjà supprimée                                                     | 404    | `COLLECTION_NOT_FOUND`    |
| envoi inconnu, d'un autre compte ou déjà retiré de l'historique                                              | 404    | `SEND_NOT_FOUND`          |
| fichier déjà dans la bibliothèque du compte, ou dans celle de l'ami lors d'un envoi (même SHA-256)           | 409    | `PHOTO_DUPLICATE`         |
| l'e-mail a déjà un compte (création d'invitation, ou acceptation après une course)                           | 409    | `ACCOUNT_EXISTS`          |
| demande d'ami entre deux comptes déjà amis                                                                   | 409    | `ALREADY_FRIENDS`         |
| demande d'ami alors que ma demande attend déjà, ou que la sienne a disparu avant l'acceptation               | 409    | `FRIEND_REQUEST_EXISTS`   |
| nom qu'une autre collection du compte porte déjà (création, renommage)                                       | 409    | `COLLECTION_EXISTS`       |
| invitation de plus de 7 jours                                                                                | 410    | `INVITATION_EXPIRED`      |
| invitation déjà utilisée                                                                                     | 410    | `INVITATION_USED`         |
| fichier de plus de 10 Mo                                                                                     | 413    | `PHOTO_TOO_LARGE`         |
| type autre que JPEG, PNG ou WebP                                                                             | 415    | `FORMAT_UNSUPPORTED`      |
| image illisible par Sharp                                                                                    | 422    | `IMAGE_UNREADABLE`        |
| toute autre erreur (Cloudinary, base)                                                                        | 500    | `SERVER_ERROR`            |
