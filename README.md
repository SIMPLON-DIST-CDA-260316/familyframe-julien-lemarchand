# FamilyFrame 🎄

Cadre photo connecté pour les familles éloignées : un proche se connecte à son compte, prend une photo depuis son smartphone, et elle apparaît en temps réel sur le cadre installé chez ses grands-parents — sans rechargement.

Projet de formation **Concepteur Développeur d'Applications** (Simplon), axé sur la **conteneurisation avec Docker et Docker Compose**. Énoncés des briefs : [`docs/briefs/`](docs/briefs/README.md).

## Stack

| Couche   | Technologies                                        |
| -------- | --------------------------------------------------- |
| Frontend | pnpm, React, Vite                                   |
| Backend  | Node.js, Express, Socket.IO                         |
| Données  | MongoDB (container Docker ou MongoDB Atlas), Prisma |
| Images   | Multer, Sharp, Cloudinary                           |
| DevOps   | Docker, Docker Compose, GitHub Actions, ghcr.io     |

Architecture, parcours d'une photo et choix techniques : [`ARCHITECTURE.md`](ARCHITECTURE.md).

Ce que l'application permet de faire et ses règles de gestion, sans détail technique : [`docs/produit/README.md`](docs/produit/README.md).

## Feuille de route

- [x] **J1** — MVP fonctionnel en local, sans Docker
- [x] **J2–J4** — Conteneurisation front/back, orchestration Docker Compose, variables d'environnement et secrets, documentation de démarrage
- [ ] **J5** — Polish UX du cadre (dernière photo en avant, historique consultable, pseudo affiché)

## Démarrage avec Docker Compose

**Prérequis :**

- Docker Desktop (Docker Compose 5.3 ou plus récent, pour `pre_start`)
- un compte Cloudinary (le serveur refuse de démarrer sans ses trois variables), avec « Strict transformations » activé dans Settings → Security (sinon un test Bruno échoue, voir [ARCHITECTURE.md](ARCHITECTURE.md))

Pas besoin de MongoDB Atlas : la base tourne dans un container.

Toutes les commandes se lancent depuis la racine du dépôt. Une seule fois, avant le premier lancement :

```bash
cp server/.env.example server/.env   # puis renseigner les 3 variables Cloudinary (DATABASE_URL est fournie par le compose)
```

Deux fichiers Compose :

- `compose.yaml` décrit la prod
- `compose.override.yaml` ajoute ce qui change en dev

Dans les deux cas, avant de démarrer l'API, son `pre_start` prépare la base : `pnpm db:push` crée les index, puis en dev seulement `pnpm db:seed --if-empty` crée les comptes de test si la base est vide.

L'ordre de démarrage suit les healthchecks : l'API attend une base prête à écrire, le client attend une API qui répond sur `/api/health`.

### Lancer en dev

```bash
docker compose up -d --build
```

`docker compose up` charge les deux fichiers. On obtient :

- le live reload du client et du serveur (les dossiers `src/` sont montés dans les containers)
- une base créée et seedée avec les comptes de test au premier lancement
- Prisma Studio sur le port 5555
- la base joignable depuis la machine sur `mongodb://localhost:27017/familyframe?directConnection=true` (Compass, mongosh). Le port n'est ouvert que sur `127.0.0.1`, car la base n'a pas encore d'authentification.

![Containers en dev](docs/images/docker-dev.png)

### Lancer en prod

```bash
docker compose -f compose.yaml up -d --build
```

Avec `-f compose.yaml`, seul ce fichier est chargé, sans l'override. On obtient :

- des images optimisées (code compilé, dépendances de prod seulement)
- une base vide : les index sont créés, mais pas de comptes de test
- seul le port du client (5180) publié : l'API passe par son proxy (`http://localhost:5180/api`), la base n'est pas joignable

![Containers en prod](docs/images/docker-prod.png)

### Commandes utiles

| Commande                                                | Rôle                                                          |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| `docker compose ps`                                     | état des containers et ports ouverts                          |
| `docker compose logs -f api`                            | logs de l'API en continu                                      |
| `docker compose exec api pnpm db:seed`                  | remet la base à zéro avec les comptes de test (dev seulement) |
| `docker compose exec api pnpm db:studio --browser none` | Prisma Studio sur http://localhost:5555 (dev seulement)       |
| `docker compose stop` / `docker compose start`          | met en pause / relance les containers                         |
| `docker compose down`                                   | supprime les containers, la base est gardée dans les volumes  |
| `docker compose down -v`                                | supprime aussi les volumes : base vide au prochain lancement  |

<details>
<summary>Alternative pédagogique : Docker sans Compose</summary>

Les étapes du compose, tapées une par une avec la CLI Docker : pour comprendre ce que Compose fait à notre place. Sans healthchecks ni `depends_on`, c'est à nous d'attendre qu'un container soit prêt avant de lancer le suivant. Commandes PowerShell, depuis la racine du dépôt, avec `server/.env` déjà rempli.

**0. Variables** (à refaire dans chaque nouveau terminal) : si un nom change, on le change ici seulement.

```powershell
$WEB_NETWORK           = "ff-web"
$DATA_NETWORK          = "ff-data"
$MONGO_CONTAINER_NAME  = "ff-mongo"
$SERVER_CONTAINER_NAME = "ff-server"
$CLIENT_CONTAINER_NAME = "ff-client"
```

**1. Réseaux et base** (communs au dev et à la prod)

```powershell
# deux réseaux, comme le compose : web (client + api) et data (api + base)
# sur un même réseau, les containers se trouvent par leur nom
docker network create $WEB_NETWORK
docker network create $DATA_NETWORK

# la base, en replica set (Prisma en a besoin), données gardées dans deux volumes nommés
# (distincts de ceux du compose, que Compose préfixe du nom du projet)
# seulement sur data : le client ne peut pas la joindre
docker run -d `
  --network $DATA_NETWORK `
  --name $MONGO_CONTAINER_NAME `
  --hostname $MONGO_CONTAINER_NAME `
  -v ff-mongo_data:/data/db `
  -v ff-mongo_config:/data/configdb `
  mongo:8.3.17 `
  --replSet rs0

# créer le replica set (une seule fois), après quelques secondes : mongod doit avoir démarré
docker exec $MONGO_CONTAINER_NAME mongosh --eval "rs.initiate()"
```

**2a. En dev** : images du stage `dev`, dossiers `src/` montés pour le live reload.

```powershell
# contexte = la racine (.) : le lockfile du monorepo y est ; -f désigne le Dockerfile
docker build --target dev -t ff-server:dev -f server/Dockerfile .
docker build --target dev -t ff-client:dev -f client/Dockerfile .

docker run -d `
  --network $DATA_NETWORK `
  --name $SERVER_CONTAINER_NAME `
  -p 3000:3000 `
  -p 5555:5555 `
  --env-file server/.env `
  -e DATABASE_URL=mongodb://${MONGO_CONTAINER_NAME}:27017/familyframe `
  -e CHOKIDAR_USEPOLLING=true `
  -v ${PWD}/server/src:/app/server/src `
  ff-server:dev

# l'api fait le pont : on la branche aussi sur web, pour que le client la joigne
docker network connect $WEB_NETWORK $SERVER_CONTAINER_NAME

# ce que fait le pre_start du compose
docker exec $SERVER_CONTAINER_NAME pnpm db:push
docker exec $SERVER_CONTAINER_NAME pnpm db:seed --if-empty

docker run -d `
  --network $WEB_NETWORK `
  --name $CLIENT_CONTAINER_NAME `
  -p 5180:5180 `
  -e API_PROXY_TARGET=http://${SERVER_CONTAINER_NAME}:3000 `
  -e CHOKIDAR_USEPOLLING=true `
  -v ${PWD}/client/src:/app/client/src `
  ff-client:dev
```

**2b. En prod** : images du stage `main`, sans montage ni seed.

```powershell
docker build -t ff-server:1.0.0 -f server/Dockerfile .
docker build -t ff-client:1.0.0 -f client/Dockerfile .

# pas de -p : en prod, l'api se joint par le proxy du client (5180/api)
# COOKIE_SECURE=false : servi en http, un cookie Secure ne reviendrait jamais (comme le compose)
docker run -d `
  --network $DATA_NETWORK `
  --name $SERVER_CONTAINER_NAME `
  --env-file server/.env `
  -e DATABASE_URL=mongodb://${MONGO_CONTAINER_NAME}:27017/familyframe `
  -e COOKIE_SECURE=false `
  ff-server:1.0.0

docker network connect $WEB_NETWORK $SERVER_CONTAINER_NAME

# ce que fait le pre_start du compose
docker exec $SERVER_CONTAINER_NAME pnpm db:push

docker run -d `
  --network $WEB_NETWORK `
  --name $CLIENT_CONTAINER_NAME `
  -p 5180:5180 `
  -e API_PROXY_TARGET=http://${SERVER_CONTAINER_NAME}:3000 `
  ff-client:1.0.0
```

Sans `--target`, `docker build` prend le dernier stage du Dockerfile (`main`).

**3. Arrêter et nettoyer**

```powershell
docker stop $CLIENT_CONTAINER_NAME $SERVER_CONTAINER_NAME $MONGO_CONTAINER_NAME
docker container rm $CLIENT_CONTAINER_NAME $SERVER_CONTAINER_NAME $MONGO_CONTAINER_NAME
docker network rm $WEB_NETWORK $DATA_NETWORK
# docker volume rm ff-mongo_data ff-mongo_config   # seulement pour repartir d'une base vide
```

</details>

## Intégration continue (CI)

Le workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) tourne sur GitHub Actions, sur une machine neuve à chaque fois : personne n'a à se souvenir de lancer les tests.

| Job      | Quand                                                         | Ce qu'il fait                                                                                    |
| -------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `test`   | chaque push sur `develop`, chaque PR vers `develop` ou `main` | `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm typecheck`, `pnpm test`                    |
| `images` | push sur `develop` seulement, et si `test` est vert           | construit les images de prod (stage `main` des Dockerfiles) et les pousse sur le registry GitHub |

Les tests sont écrits avec **Vitest** plutôt que Jest : même API (`describe`, `it`, `expect`), et il lit le TypeScript et l'ESM sans configuration, comme le reste du projet sous Vite.

### Les images

```bash
docker pull ghcr.io/lemarjul/familyframe-api:develop
docker pull ghcr.io/lemarjul/familyframe-client:develop
```

Deux images distinctes, publiques, chacune avec deux tags :

- `develop` suit la branche (le brief proposait `dev` ; le tag porte ici le nom exact de la branche) : il est déplacé à chaque push, pratique pour essayer la dernière version
- le SHA du commit (`familyframe-api:<sha>`) ne bouge jamais : c'est lui qu'on déploie, et celui qu'on relance pour revenir en arrière

Les images sont dans mon espace personnel (`lemarjul`) et pas dans celui du dépôt : dans l'espace de l'organisation Simplon, ghcr refuse le push du `GITHUB_TOKEN` (`denied`), même quand le package existe et que le dépôt y a le rôle Admin : un réglage de l'organisation, invisible pour un membre. Le `GITHUB_TOKEN` n'écrit que dans l'espace de son dépôt ; la CI se connecte donc avec un jeton personnel (PAT classic, droit `write:packages` seul, expiration 30 jours, à renouveler sinon le job `images` échoue), rangé dans le secret `GHCR_TOKEN` du dépôt.

### Merge bloqué si les tests échouent

`main` et `develop` sont protégées : on n'y entre que par une PR, et le bouton « Merge » reste bloqué tant que le check `test` n'est pas vert. La règle s'applique aussi aux admins.

### Pourquoi Docker règle les problèmes de Bob et d'Alice

Le brief 3 raconte une mise en production ratée : Bob ne peut pas faire tester son travail sans installer tout le projet, et Alice, l'ops, passe 1 h 30 à défaire à la main une mise à jour qui a cassé la fonctionnalité de Petra.

- **« Ce serait compliqué de mettre en place tout le projet pour tester. »** Avec les images publiées, plus besoin d'installer Node, pnpm ni MongoDB, ni de connaître les commandes de build : il suffit de télécharger les images (`docker pull`) et de les lancer, sans rien compiler. Tout le monde lance exactement le même paquet, celui que la CI a testé.
- **« 1 h 30 à défaire ce qu'elle avait fait en 5 minutes. »** On ne déploie plus du code (`git pull`, `npm start`), mais une image figée et étiquetée par son commit. Revenir en arrière, c'est relancer l'image du commit précédent : une commande, sans toucher au code du serveur. Et comme la CI teste chaque push avant de produire l'image, la régression de Petra aurait été arrêtée avant d'arriver en production.

## Démarrage sans Docker

**Prérequis :**

- Node.js ≥ 24 (voir `.nvmrc`)
- pnpm 10 (`corepack enable`)
- un cluster MongoDB Atlas
- le compte Cloudinary décrit plus haut

```bash
pnpm install                         # installe tout le workspace + génère le client Prisma
cp server/.env.example server/.env   # puis renseigner DATABASE_URL et les 3 variables Cloudinary
pnpm db:push                         # crée les collections et les index dans MongoDB
pnpm db:seed                         # vide la base et crée les deux comptes de test
pnpm dev                             # lance client et serveur en parallèle
```

## Accès

### Ports

| Service       | URL                   | Quand               |
| ------------- | --------------------- | ------------------- |
| Client (Vite) | http://localhost:5180 | toujours            |
| API (Express) | http://localhost:3000 | dev                 |
| Prisma Studio | http://localhost:5555 | dev, une fois lancé |
| MongoDB       | `localhost:27017`     | dev avec Docker     |

Depuis un smartphone sur le même réseau : `http://<ip-du-pc>:5180`. Il faut que :

- le pare-feu Windows autorise Docker (ou Node, sans Docker) sur les réseaux privés
- le Wi-Fi n'isole pas les appareils entre eux

Un lien d'invitation reprend l'adresse de la page où il est créé : le créer depuis `http://<ip-du-pc>:5180`, pas depuis `localhost`.

### Comptes de test

Créés par le seed (**développement uniquement**, mots de passe publics) :

| Rôle   | E-mail                    | Mot de passe             |
| ------ | ------------------------- | ------------------------ |
| admin  | `admin@familyframe.test`  | `admin-familyframe-dev`  |
| membre | `membre@familyframe.test` | `membre-familyframe-dev` |

Le seed efface toutes les photos, sessions et comptes avant de recréer ces deux comptes (les images restent sur Cloudinary, sans référence). Il refuse de tourner avec `NODE_ENV=production`.

Pour une démo, `pnpm db:seed:demo` (avec Docker : `docker compose exec api pnpm db:seed:demo`) lance ce seed puis ajoute une famille autour du compte admin : quatre proches (mot de passe `demo-familyframe-dev`), une demande en attente, une trentaine de photos sur plusieurs jours, des photos reçues dont deux pas encore ouvertes, un historique d'envois et quatre collections. Les images viennent de [Picsum](https://picsum.photos) (licence Unsplash) et sont envoyées une seule fois sur Cloudinary, dans `familyframe/demo` : un second lancement les réutilise.

Quand le schéma change sur une base qui contient déjà des photos, un nouvel index unique peut refuser de se créer. Il faut alors vider la base avant de pousser le schéma :

- avec Docker : `docker compose down -v`, puis relancer
- sans Docker : `pnpm db:seed` **avant** `pnpm db:push`

### Pages

| Page            | URL                            |
| --------------- | ------------------------------ |
| Connexion       | http://localhost:5180/login    |
| Accueil         | http://localhost:5180          |
| Ma bibliothèque | http://localhost:5180/library  |
| Envoyer         | http://localhost:5180/send     |
| Famille         | http://localhost:5180/friends  |
| Préférences     | http://localhost:5180/settings |
| Cadre           | http://localhost:5180/frame    |

Sans session, toutes ces pages (sauf la connexion) redirigent vers `/login`. Ce que chaque page permet de faire, et ses règles : [`docs/produit/`](docs/produit/README.md).

## Scripts racine

À lancer sur la machine, depuis la racine du dépôt (après `pnpm install`).

Raccourcis Docker (les vraies commandes sont expliquées dans [Démarrage avec Docker Compose](#démarrage-avec-docker-compose)) :

| Script               | Commande lancée                                         |
| -------------------- | ------------------------------------------------------- |
| `pnpm docker:dev`    | `docker compose up -d --build`                          |
| `pnpm docker:prod`   | `docker compose -f compose.yaml up -d --build`          |
| `pnpm docker:down`   | `docker compose down`                                   |
| `pnpm docker:logs`   | `docker compose logs -f api`                            |
| `pnpm docker:seed`   | `docker compose exec api pnpm db:seed`                  |
| `pnpm docker:studio` | `docker compose exec api pnpm db:studio --browser none` |

Outils de code, utilisables que l'app tourne dans Docker ou non :

| Script                          | Rôle                                    |
| ------------------------------- | --------------------------------------- |
| `pnpm typecheck`                | vérification TypeScript                 |
| `pnpm check` / `pnpm check:fix` | lint + format + tri des imports (Biome) |
| `pnpm test`                     | tests unitaires du serveur (Vitest)     |
| `pnpm test:hooks`               | tests des hooks Claude Code             |
| `pnpm test:bruno`               | requêtes Bruno contre l'API lancée      |
| `pnpm test:bruno:prod`          | requêtes Bruno sans compte, via 5180    |

Sans Docker seulement (ils utilisent le `DATABASE_URL` de `server/.env`, pas la base du container) :

| Script              | Rôle                                                                |
| ------------------- | ------------------------------------------------------------------- |
| `pnpm dev`          | client + serveur en mode watch                                      |
| `pnpm build`        | build des deux packages                                             |
| `pnpm db:push`      | synchronise le schéma Prisma avec MongoDB                           |
| `pnpm db:seed`      | vide la base et crée les comptes de test (refusé en production)     |
| `pnpm db:seed:demo` | même chose, plus une famille, des photos et des collections de démo |
| `pnpm db:studio`    | explorateur de données Prisma Studio                                |

## Contribuer

Git flow, conventions de commit et de PR : voir [`CONTRIBUTING.md`](CONTRIBUTING.md).
