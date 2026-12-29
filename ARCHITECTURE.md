# Architecture

Comment FamilyFrame est construit. Pour lancer le projet : [`README.md`](README.md). Pour y contribuer : [`CONTRIBUTING.md`](CONTRIBUTING.md). Ce que l'application permet de faire, page par page : [`docs/produit/`](docs/produit/README.md).

## Vue d'ensemble

FamilyFrame est un cadre photo connecté. Un membre de la famille ajoute des photos depuis son téléphone, ou en envoie à ses proches ; un écran (tablette, vieil ordinateur, télévision) ouvert sur la page « cadre » les fait défiler et affiche les nouvelles sans rechargement.

```mermaid
flowchart LR
  phone["Smartphone<br/>(bibliothèque)"] -- "envoi (multipart)" --> api["API Express"]
  api -- "image réencodée" --> cloudinary[("Cloudinary")]
  api -- "métadonnées" --> mongo[("MongoDB")]
  api -- "Socket.IO : nouvelle photo" --> frame["Cadre<br/>(page d'affichage)"]
  frame -- "chargement des photos" --> api
```

Trois processus, un par conteneur Docker :

- **client** : l'application React (une seule page web, plusieurs écrans), servie par Vite ;
- **api** : le serveur Express, qui porte aussi le serveur Socket.IO (temps réel) ;
- **db** : MongoDB, qui ne garde que les métadonnées.

Les images elles-mêmes sont stockées chez **Cloudinary**, un service externe : la base n'en garde que l'identifiant.

## Organisation du dépôt

Monorepo **pnpm workspaces** : un seul lockfile à la racine, des scripts racine qui orchestrent les deux packages (`pnpm -r`).

- `client/` : l'application React + Vite.
- `server/` : l'API Express, Socket.IO, l'accès aux données (Prisma, `server/prisma/`) et les requêtes de test Bruno (`server/bruno/`).
- `docs/` : description du produit (`produit/`), référence de l'API (`api.md`), briefs, schémas (`images/`), specs et plans datés (`superpowers/`).
- `compose.yaml`, `compose.override.yaml`, `.dockerignore` : la conteneurisation, à la racine.
- `.github/workflows/` : l'intégration continue.

## Exécution et réseau

### Ports et proxy

| Service       | Port | Rôle                                                 |
| ------------- | ---- | ---------------------------------------------------- |
| Client (Vite) | 5180 | pages React, proxy `/api` et `/socket.io` vers l'API |
| API (Express) | 3000 | routes REST + serveur Socket.IO                      |

- **Proxy Vite** : le navigateur ne parle qu'à l'origine du client ; Vite relaie `/api` et `/socket.io` (WebSocket compris) vers `API_PROXY_TARGET` (défaut `http://localhost:3000`). Pas de CORS à régler ni d'URL d'API en dur, et le cookie de session part comme pour n'importe quelle page du site. Le CORS de l'API reste restreint à `CLIENT_ORIGIN`.
- Vite écoute sur toutes les interfaces (`host: true`, pour tester depuis un téléphone) et en `strictPort` : il échoue si le port 5180 est pris, au lieu d'en prendre un autre en silence.

### Conteneurs (Docker Compose)

Les commandes sont dans le [`README.md`](README.md) ; les schémas dans [`docs/images/`](docs/images/) (`docker-dev.png`, `docker-prod.png`).

| Service  | Image                   | Réseaux       | Rôle                                                      |
| -------- | ----------------------- | ------------- | --------------------------------------------------------- |
| `db`     | `mongo:8.3.17`          | `data`        | MongoDB en replica set, données dans deux volumes nommés  |
| `api`    | `ff-server` (`server/`) | `web`, `data` | API Express + Socket.IO, seule à joindre la base          |
| `client` | `ff-client` (`client/`) | `web`         | pages React, proxy `/api` et `/socket.io` vers `api:3000` |

- **Deux fichiers** : `compose.yaml` décrit la **production locale** (en http, sur le réseau local) ; `compose.override.yaml`, lu automatiquement par `docker compose up`, y ajoute le dev. `docker compose -f compose.yaml` ignore l'override.
- **Deux réseaux** : `web` (client ↔ api) et `data` (api ↔ db). Seule l'api est sur les deux : le client ne peut pas joindre la base.
- **Volumes** : `ff-mongo_data` (`/data/db`) et `ff-mongo_config` (`/data/configdb`), préfixés par Compose du nom du projet (`<projet>_ff-mongo_data` dans `docker volume ls`), gardent la base entre deux lancements ; `docker compose down -v` les efface.
- **Images multi-stage** : `base`, `deps`, `dev`, `build`, puis `main` (plus `prod-deps` côté serveur). Le dev s'arrête à `dev`, la production prend `main`. Côté serveur, `main` ne garde que `dist/` et les dépendances de production installées par `prod-deps` ; côté client, `main` part de `build` et garde Vite, dont `vite preview` a besoin.
- **Contexte de build à la racine**, où est le seul `pnpm-lock.yaml` : l'image recrée le workspace et installe avec `--frozen-lockfile --filter <package>`. Sharp et argon2, aux binaires propres à chaque plateforme, sont donc installés dans l'image, jamais copiés depuis Windows.

**Ordre de démarrage** :

1. `db` est saine quand le replica set accepte les écritures ; son healthcheck l'initialise au premier lancement (`rs.initiate()`).
2. `api` attend `db` saine ; son `pre_start` lance `pnpm db:push`, et en dev `pnpm db:seed --if-empty`.
3. `api` est saine quand `/api/health` répond.
4. `client` attend `api` saine : le proxy Vite a besoin d'une API qui répond.

**Dev et production locale** :

| Point         | Dev (`compose.yaml` + `compose.override.yaml`)                            | Production locale (`compose.yaml` seul) |
| ------------- | ------------------------------------------------------------------------- | --------------------------------------- |
| Code          | `server/src` et `client/src` en bind mount, rechargés à chaque sauvegarde | copié et compilé dans l'image           |
| Client        | serveur de dev Vite                                                       | `vite preview` sert `dist/`             |
| Ports publiés | 5180, 3000 (Bruno), 5555 (Prisma Studio), `127.0.0.1:27017` (Compass)     | 5180 seulement                          |

En dev, `CHOKIDAR_USEPOLLING=true` : depuis Windows, un bind mount ne transmet pas les événements de fichiers, il faut scruter. En production locale, `vite preview` reprend le proxy de `vite.config.ts` et renvoie `index.html` pour toute adresse inconnue (« SPA fallback ») : le routage se fait dans le navigateur, un rechargement sur `/frame` ne donne pas de 404.

**Secrets** : `server/.env` est passé par `env_file`, jamais copié dans une image (`.dockerignore`). Compose remplace `DATABASE_URL` pour viser le conteneur `db` et fixe `COOKIE_SECURE=false`, car l'appli est servie en http (voir [Authentification](#authentification)).

### Intégration continue

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) a deux jobs :

- **`test`**, à chaque push sur `develop` et à chaque PR vers `develop` ou `main` : `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm typecheck`, `pnpm test`.
- **`images`**, seulement sur un push sur `develop` et après un `test` vert : construit le stage `main` des deux Dockerfiles et les pousse sur `ghcr.io/simplon-dist-cda-260316/familyframe-julien-lemarchand-api` et `-client`. Deux tags par image : `develop`, qui suit la branche, et le SHA du commit, figé, pour déployer ou revenir en arrière. La connexion utilise le `GITHUB_TOKEN` du run (`permissions: packages: write`) : rien à configurer.

Observé : le tout premier push vers un package qui n'existait pas encore a été refusé (`denied`, package créé sans tag) ; relancer le job une fois le package créé a réussi. La cause n'est pas expliquée ; seule la première création est concernée.

Les packages restent **privés** : l'organisation désactive les visibilités publique et interne. Ils héritent des accès du dépôt (« Inherit access from source repository ») : un `docker pull` demande un `docker login ghcr.io` avec un jeton `read:packages` d'une personne qui a accès au dépôt.

`main` et `develop` sont protégées (PR obligatoire, check `test` requis, admins compris), par une règle de protection de branche sur GitHub ; le parcours d'une modification est dans [`CONTRIBUTING.md`](CONTRIBUTING.md#git-flow).

## Backend

### Application et processus

- `server/src/app.ts` construit l'application Express (middlewares, routes, gestion d'erreurs) sans écouter de port.
- `server/src/server.ts` la fait tourner : serveur HTTP, Socket.IO, port. Socket.IO est créé d'abord, car les contrôleurs en ont besoin pour diffuser.
- **Au démarrage**, un `ping` MongoDB : une base injoignable arrête le serveur tout de suite, au lieu d'échouer à la première requête.
- **À l'arrêt** (`SIGINT` au Ctrl+C, `SIGTERM` au `docker stop`) : fermeture de Socket.IO et du serveur HTTP, puis déconnexion de Prisma.

### Couches

Une feature par dossier dans `server/src/features/` (`auth`, `invitations`, `friendships`, `account`, `photos`, `collections`, `selections`, `sends`), un fichier par couche :

| Fichier           | Rôle                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------- |
| `*.routes.ts`     | chemins et middlewares (session, upload, JSON), rien d'autre                          |
| `*.controller.ts` | lit la requête et le compte connecté, appelle le service, diffuse l'événement, répond |
| `*.service.ts`    | règles métier ; ignore Express et Socket.IO                                           |
| `*.repository.ts` | seul accès à Prisma                                                                   |

Certaines features ajoutent des fichiers à part (validation des entrées, configuration Multer, tirages en fonctions pures). `server/src/lib/` regroupe les clients techniques : Prisma (`db.ts`), Cloudinary, Sharp (`image.ts`), argon2, logger.

### Injection de dépendances

Chaque service est construit par une fonction-fabrique qui reçoit ses dépendances, par exemple `createPhotosService({ repository, toFrameJpeg, uploadImage, deleteImage, areFriends, recordSend, logger })`. `app.ts` assemble tout une fois au démarrage. Un test unitaire passe de fausses implémentations, sans base ni Cloudinary. Une règle reste aussi à un seul endroit : le service photos reçoit `areFriends` du service amis.

### Erreurs

Le service lève une `AppError` portant un code (`PHOTO_NOT_FOUND`…). Les contrôleurs n'ont pas de `try/catch` : Express 5 transmet les promesses rejetées au gestionnaire d'erreurs. `errors/error-handler.ts` est le seul endroit qui écrit une réponse d'erreur : `toErrorResponse` tire le statut d'un `Record` exhaustif sur les codes et renvoie `{ "error": code }`. Une erreur de Sharp devient `IMAGE_UNREADABLE` (422, faute de l'utilisateur) ; une erreur de Cloudinary ou de Prisma reste une 500, journalisée. Une route inconnue tombe sur `errors/not-found.ts` (`ROUTE_NOT_FOUND`). La liste des codes est dans [`docs/api.md`](docs/api.md#codes-derreur).

## Données

- **MongoDB via Prisma 6** (Prisma 7+ ne supporte pas MongoDB). Prisma exige un replica set, d'où `--replSet rs0` sur le conteneur `db` ; sans Docker, un cluster Atlas convient.
- **Pas de migrations** avec MongoDB : le client Prisma est généré à l'installation (`postinstall`) et le schéma (`server/prisma/schema.prisma`) est poussé par `pnpm db:push`.
- **Modèles** : `User`, `Session`, `Invitation`, `Friendship`, `Photo`, `Collection`, `Send`.
  - `Photo` appartient à un compte (`ownerId`) ; `senderId` désigne l'ami qui l'a envoyée, s'il y en a un. Une photo envoyée à un ami est une **nouvelle photo de l'ami** qui pointe vers la même image Cloudinary : chacun supprime la sienne, et l'image n'est détruite qu'avec sa dernière utilisation (`lib/image-uses.ts`).
  - `Collection` porte la liste de ses photos (`photoIds`) ; la photo, elle, ne sait pas dans quelles collections elle est.
  - `Friendship` : un seul document par paire de comptes, de la demande (`pending`) à l'amitié (`accepted`).
  - `Send` : une ligne de l'historique de l'expéditeur, une par envoi même à plusieurs amis.
- **Index uniques** : `User.email`, `Session.tokenHash`, `Invitation.tokenHash`, `Friendship.pairKey`, `Photo (ownerId, sha256)` (un même fichier n'entre qu'une fois dans une bibliothèque) et `Collection (ownerId, name)`. Ils tranchent les écritures simultanées.
- **Seeds** : `pnpm db:seed` (`server/prisma/seed.ts`) vide la base et crée les deux comptes de test du README ; il refuse `NODE_ENV=production`, et `--if-empty` épargne une base déjà remplie. `pnpm db:seed:demo` le lance puis ajoute une famille de démonstration autour de l'admin : proches, photos (Picsum, dans le dossier Cloudinary `familyframe/demo`), envois et collections.
- **Changer le schéma** : un nouvel index unique peut échouer sur des données existantes (MongoDB compte un champ absent comme `null`, d'anciennes lignes entrent alors en doublon). Il faut repartir d'une base propre : `docker compose down -v`, ou `pnpm db:seed` avant `pnpm db:push`.

## Authentification

- **Comptes** : pas d'inscription libre. En dehors des comptes du seed, un compte naît d'une invitation, toujours avec le rôle `member` ; le seul `admin` est celui du seed.
- **Mots de passe** hachés en **argon2id** (`lib/password.ts`). Un e-mail inconnu coûte quand même une vérification argon2 et répond le même `401` qu'un mauvais mot de passe : ni le message ni le temps de réponse ne disent qui a un compte.
- **Session** : à la connexion, le serveur tire 32 octets aléatoires (le jeton), les envoie dans le cookie `ff_session` et ne garde en base que leur SHA-256 : une fuite de la base n'ouvre aucune session. La déconnexion supprime la session : révocation immédiate.
- **Cookie** : `httpOnly` (illisible en JavaScript), `SameSite=Lax`, `Secure` sauf si `COOKIE_SECURE=false`. Un cookie `Secure` n'est renvoyé qu'en HTTPS : servie en http (réseau local, Compose), l'appli doit tourner avec `COOKIE_SECURE=false`, sinon la connexion échoue sans message.
- **Durée glissante** : une session dure 90 jours ; une requête authentifiée qui arrive à moins de 45 jours de la fin la prolonge. Le cadre recharge ses photos une fois par jour, ce qui suffit : un cadre allumé ne se déconnecte jamais.
- **Gardes** : `requireAuth` (`features/auth/auth.middleware.ts`) lit le cookie, valide la session et pose `req.user` ; `requireRole('admin')`, monté après, compare le rôle et répond `403`. Les routes publiques sont listées dans [`docs/api.md`](docs/api.md#règles-communes). Changer son mot de passe ferme toutes les autres sessions du compte.
- **Invitations** : l'admin crée un lien pour une adresse sans compte. Le jeton suit la règle des sessions (aléatoire, seul son SHA-256 en base), vaut 7 jours et sert une fois. Le client construit le lien `/invite/<jeton>` sur sa propre origine, sans variable de configuration. Une nouvelle invitation pour la même adresse remplace les précédentes. L'acceptation crée le compte, le lie d'office en ami à l'admin, et ouvre une session.

## Temps réel

- **Connexion protégée** : un middleware Socket.IO (`features/auth/auth.socket.ts`) lit le même cookie dans la requête d'ouverture et valide la session ; sans session valide, la connexion est refusée avec `UNAUTHENTICATED`, que le client traite comme une déconnexion.
- **Rooms** : chaque connexion rejoint la room `user:<id>`. Le serveur n'émet que vers la room du compte concerné : les autres comptes ne reçoivent rien.
- **Événements** (serveur → client) :

| Événement             | Contenu    | Quand                                                      |
| --------------------- | ---------- | ---------------------------------------------------------- |
| `photo:new`           | la `Photo` | le compte a ajouté une photo                               |
| `photo:received`      | la `Photo` | un ami lui a envoyé une photo (pas encore ouverte)         |
| `photo:opened`        | la `Photo` | il a ouvert une photo reçue                                |
| `photo:deleted`       | l'id       | il a supprimé une photo                                    |
| `collections:changed` | rien       | une de ses collections a changé : le client relit la liste |

- **Recharger à la reconnexion** : à chaque connexion, reconnexions comprises, la page relit ses données (le cadre, toute sa bibliothèque) : une photo envoyée pendant une coupure n'est jamais perdue. Ensuite, les événements mettent la liste à jour ; ceux reçus pendant un chargement sont rejoués sur la liste chargée.
- **Non poussés** : les amitiés et l'historique des envois ; leur page recharge ses listes après chaque action.

## Flux clés

**Ajouter une photo**

1. Le membre prend une photo ou en choisit jusqu'à 20. Le client les envoie une par une, dans une file d'attente qui survit au changement de page et s'arrête à la déconnexion. Il réduit d'abord une photo de plus de 4096 px ou de 10 Mo : un capteur de 48 Mpx dépasserait sinon la limite du serveur.
2. Le serveur (Multer, en mémoire) vérifie la session, la taille et le type, calcule le SHA-256 du fichier et refuse un doublon de la bibliothèque (`409`), sans appeler Sharp ni Cloudinary.
3. **Sharp** décode et réencode l'image : JPEG de 4096 px au plus (de quoi tirer un 20×30 cm à 300 dpi), orientation appliquée, métadonnées (GPS compris) supprimées. C'est ce décodage, et non le type déclaré par le navigateur, qui valide l'image.
4. L'image part chez **Cloudinary** ; **Prisma** enregistre l'identifiant, le propriétaire, le SHA-256 et les dimensions. Si deux envois du même fichier se croisent, l'index unique refuse le second et son image Cloudinary est détruite.
5. Le serveur émet `photo:new` : le cadre du compte affiche la photo sans rechargement.

**Afficher une photo** : le serveur construit des URL Cloudinary **signées** : la photo limitée à 1920 px, à 1280 px (téléphone) et une miniature carrée de 640 px. Le compte Cloudinary refuse toute transformation non signée (réglage « Strict transformations », Settings → Security) : personne ne peut consommer le quota à notre place.

**Envoyer à des proches**

1. Le membre choisit une photo de sa bibliothèque ou un fichier de l'appareil (qui n'entre pas dans sa bibliothèque), des amis et un message facultatif.
2. Le serveur trie les destinataires : pas ami (`not_friends`), a déjà ce fichier (`duplicate`), ou peut recevoir.
3. Chaque ami retenu reçoit une nouvelle photo, non ouverte, qui pointe vers la même image : un fichier de l'appareil est réencodé et téléversé une seule fois, et seulement si quelqu'un peut le recevoir.
4. Le serveur émet `photo:received` vers chaque ami et enregistre un seul envoi dans l'historique de l'expéditeur. La réponse donne l'issue pour chaque ami.

**Ouvrir une photo reçue**

1. Le cadre et la bibliothèque annoncent les photos en attente (`GET /api/photos/unopened`).
2. Quand le membre les découvre, chaque photo affichée est ouverte : le serveur la marque ouverte et date l'ouverture, une seule fois.
3. `photo:opened` la fait entrer dans la bibliothèque et le cadre, à sa date de réception.

**Supprimer** : la photo est supprimée de la base, puis son image Cloudinary si plus aucune photo ni aucun envoi n'y renvoie ; `photo:deleted` la retire des écrans du compte.

## Client

Application React (TypeScript) avec **React Router**, routée dans le navigateur ([`client/src/App.tsx`](client/src/App.tsx)) :

`/login`, `/invite/:token` (publiques) ; `/` (accueil, tableau de bord et lancement du cadre), `/library`, `/send`, `/friends`, `/settings`, `/frame` (diaporama plein écran) ; `/admin/invitations` redirige vers `/friends` ; toute autre adresse affiche une page 404 une fois connecté (sans session, elle mène à `/login`).

- **Providers** : `AuthProvider` (qui est connecté, via `GET /api/auth/me`) enveloppe tout ; une route parente garde les pages connectées (`RequireAuth`, redirection vers `/login`) et y monte les collections et la file d'envoi, partagées par toutes les pages.
- **Où vivent les choses** : `pages/` (une par route), `components/` (par domaine), `hooks/`, et un module d'appels par ressource (`photosApi.ts`…), en chemins relatifs. Aucun secret côté client.
- **Réglages par appareil** (thème, palette, réglages du cadre) dans le `localStorage`, chaque accès protégé : en navigation privée, ils valent pour la visite.

Le comportement de chaque page est décrit pour les utilisateurs dans [`docs/produit/`](docs/produit/README.md).

## Logs et configuration

**Logs** : le serveur écrit une ligne par événement sur la sortie standard, via `server/src/lib/logger.ts` (fait maison, sans dépendance) ; c'est ce que `docker logs` affiche.

- JSON par défaut, lisible en dev avec `LOG_FORMAT=pretty` ; `LOG_LEVEL` (`info`, `warn`, `error`) fixe le niveau minimum.
- Des noms d'événements stables `domaine.action` : on filtre sur le nom (`docker logs <conteneur> | grep photo.`), pas sur un texte.
- Jamais de donnée personnelle ni de secret : pas de nom, d'e-mail, de mot de passe, de jeton ni de texte de message, seulement des identifiants ; les chemins sans leur query string.
- Chaque requête HTTP est journalisée, sauf `/api/health`, que le healthcheck appelle sans cesse.

La liste des événements n'est pas recopiée ici : le code fait foi (`grep -rn "logger\.\(info\|warn\|error\)" server/src`).

**Configuration** : les variables d'environnement sont validées par un schéma **Zod** dans `server/src/config.ts`, qui échoue au démarrage en listant d'un coup toutes les variables manquantes ou invalides, sans recopier leur valeur.

- Obligatoires : `DATABASE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- Facultatives : `PORT` (défaut `3000`), `CLIENT_ORIGIN` (défaut `http://localhost:5180`), `COOKIE_SECURE` (`true` ou `false`, défaut `true` : oublier la variable ne fragilise pas un déploiement).
- `LOG_LEVEL` et `LOG_FORMAT` sont lues par le logger, pas par `config.ts` : les tests importent le logger sans fournir les secrets.
- En local, Node charge `server/.env` (non versionné, `--env-file-if-exists`) ; la liste attendue est dans `server/.env.example`.

## Outillage

- **TypeScript** partout : `tsx watch` en dev et `tsc` au build côté serveur, `tsc -b` + Vite côté client.
- **Biome** : lint, formatage et tri des imports (à la place d'ESLint + Prettier) ; dans `server/src`, `console` est interdit au profit du logger.
- **lefthook** : `biome check` au pre-commit, **commitlint** (Conventional Commits) au commit-msg.
- **Vitest** : tests unitaires du serveur, à côté du code (`*.test.ts`), lancés par `pnpm test` sans API ni base. Le brief demandait Jest : Vitest a la même API et lit TypeScript et les modules ES sans configuration.
- **Bruno** (`server/bruno/`) : les requêtes de l'API avec assertions, lancées par `pnpm test:bruno` contre l'API démarrée ; voir [son README](server/bruno/README.md).
- **GitHub Actions** : lint, types et tests à chaque PR, images poussées sur ghcr.io depuis `develop` (voir [Intégration continue](#intégration-continue)).
- **Hooks Claude Code** (`.claude/hooks/`) : garde-fous pour l'agent IA, testés avec `node:test` (`pnpm test:hooks`).

## Limites connues

Choix assumés ou étapes suivantes identifiées :

- **Pas de HTTPS** : la production locale est servie en http, avec `COOKIE_SECURE=false`. Le jeton de session circule en clair sur le réseau local ; en vraie production, un reverse proxy HTTPS (nginx, Caddy) se placerait devant le client.
- **Écran du cadre** : le maintien de l'écran allumé (Wake Lock) demande HTTPS ou localhost ; servi en http sur le réseau local, le cadre peut se mettre en veille.
- **`vite preview` en production** : la doc Vite le déconseille ; il a été gardé pour rester simple, nginx serait l'étape suivante.
- **MongoDB sans authentification** : la base n'est joignable que sur le réseau `data`, et en dev sur `127.0.0.1`.
- **Pas d'envoi d'e-mail** : l'admin copie le lien d'invitation et le transmet lui-même ; pas de réinitialisation du mot de passe, pas de changement d'adresse.
- **Jeton d'invitation dans l'URL** : `/invite/<jeton>` reste dans l'historique du navigateur de la personne invitée ; acceptable pour un lien à usage unique valable 7 jours.
- **Volume de photos** : le cadre recharge toute sa bibliothèque à chaque connexion et crée une diapositive par photo, ce qui convient à quelques centaines de photos.
- **Sessions et Socket.IO** : une connexion ouverte n'est pas revérifiée quand sa session expire ou est fermée ; elle est refusée à la reconnexion suivante.
- **Image d'origine** : qui détient une URL livrée peut en retirer la transformation et télécharger l'image stockée en 4096 px. C'est le même public, qui voit déjà la photo.
- **Limites de Prisma 6 sur MongoDB** : pas d'index TTL (sessions expirées supprimées à la lecture) ; pas de retrait d'un élément de liste, donc l'id d'une photo supprimée reste dans `Collection.photoIds` et chaque lecture l'ignore.
- **Types dupliqués** (`Photo`, codes d'erreur, événements) entre `server/src/types.ts` et `client/src` : un package commun compliquerait les builds Docker.
