# FamilyFrame

Cadre photo connecté pour les familles éloignées : un proche se connecte à son compte, prend une photo depuis son smartphone, et elle apparaît en temps réel sur le cadre installé chez ses grands-parents, sans rechargement. Projet de formation **Concepteur Développeur d'Applications** (Simplon), axé sur la **conteneurisation avec Docker et Docker Compose**.

Fonctionnement technique : [`ARCHITECTURE.md`](ARCHITECTURE.md). Ce que fait l'application, sans détail technique : [`docs/produit/`](docs/produit/README.md). Routes de l'API : [`docs/api.md`](docs/api.md). Contribuer : [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Stack

| Couche  | Technologies                                    |
| ------- | ----------------------------------------------- |
| Client  | React, Vite, Tailwind CSS                       |
| Serveur | Node.js, Express, Socket.IO                     |
| Données | MongoDB, Prisma                                 |
| Images  | Multer, Sharp, Cloudinary                       |
| Outils  | TypeScript, pnpm (workspace), Vitest, Biome     |
| DevOps  | Docker, Docker Compose, GitHub Actions, ghcr.io |

## Lancer avec Docker

**Prérequis :**

- Docker Desktop (Docker Compose 5.3 ou plus récent)
- un compte Cloudinary : le serveur refuse de démarrer sans ses trois identifiants

La base MongoDB tourne dans un conteneur : rien d'autre à installer.

Toutes les commandes se lancent depuis la racine du dépôt. Une seule fois, avant le premier lancement :

```bash
cp server/.env.example server/.env   # puis renseigner les 3 variables Cloudinary (DATABASE_URL est fournie par le compose)
```

### En développement

```bash
docker compose up -d --build
```

Ce que vous obtenez :

- le live reload du client et du serveur (les dossiers `src/` sont montés dans les conteneurs)
- une base créée, avec les [comptes de test](#comptes-de-test) au premier lancement
- l'API, Prisma Studio et la base joignables depuis la machine (voir [Ports](#ports))

![Conteneurs en développement](docs/images/docker-dev.png)

### En production locale (http)

```bash
docker compose -f compose.yaml up -d --build
```

Ce que vous obtenez :

- des images optimisées : code compilé (côté serveur, dépendances de production seulement), client servi par `vite preview`
- un service en http : le cookie de session n'est pas marqué `Secure` (`COOKIE_SECURE=false`)
- une base vide : les index sont créés, mais pas de comptes de test
- seul le port du client (5180) publié : l'API passe par son proxy (`http://localhost:5180/api`), la base n'est pas joignable

![Conteneurs en production locale](docs/images/docker-prod.png)

Ce que fait Compose à chaque lancement (fichiers, préparation de la base, ordre de démarrage) : [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Lancer sans Docker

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

| Service       | Adresse               | Quand                                                                                                             |
| ------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Client (Vite) | http://localhost:5180 | toujours                                                                                                          |
| API (Express) | http://localhost:3000 | développement                                                                                                     |
| Prisma Studio | http://localhost:5555 | développement, une fois lancé                                                                                     |
| MongoDB       | `localhost:27017`     | développement avec Docker, ouvert sur `127.0.0.1` seulement (Compass, mongosh : ajouter `?directConnection=true`) |

Depuis un smartphone sur le même réseau, ouvrir `http://<ip-du-pc>:5180`. Il faut que le pare-feu Windows autorise Docker (ou Node, sans Docker) sur les réseaux privés, et que le Wi-Fi n'isole pas les appareils entre eux. Un lien d'invitation reprend l'adresse de la page où il est créé : le créer depuis l'adresse IP, pas depuis `localhost`.

### Comptes de test

Créés par le seed (**développement uniquement**, mots de passe publics) :

| Rôle   | E-mail                    | Mot de passe             |
| ------ | ------------------------- | ------------------------ |
| admin  | `admin@familyframe.test`  | `admin-familyframe-dev`  |
| membre | `membre@familyframe.test` | `membre-familyframe-dev` |

Le seed ([commande](#commandes)) efface toutes les données (photos, envois, invitations, amitiés, collections, sessions et comptes) avant de recréer ces deux comptes (les images restent sur Cloudinary, sans référence). Il refuse de tourner avec `NODE_ENV=production`.

Pour une démo, `docker compose exec api pnpm db:seed:demo` (sans Docker : `pnpm db:seed:demo`) lance ce seed puis ajoute une famille autour du compte admin : quatre proches (mot de passe `demo-familyframe-dev`), une demande en attente, une trentaine de photos sur plusieurs jours, des photos reçues dont deux pas encore ouvertes, un historique d'envois et quatre collections. Les images viennent de [Picsum](https://picsum.photos) (licence Unsplash) et sont envoyées une seule fois sur Cloudinary, dans `familyframe/demo` : un second lancement les réutilise.

Un nouvel index unique qui refuse de se créer après un changement de schéma : voir [ARCHITECTURE.md, Données](ARCHITECTURE.md#données).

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

## Commandes

Depuis la racine du dépôt. Chaque commande Docker courante a un raccourci `pnpm docker:*` (voir `package.json`). Sans Docker, les commandes de base utilisent le `DATABASE_URL` de `server/.env`.

| Action                                           | Avec Docker                                                                    | Sans Docker            |
| ------------------------------------------------ | ------------------------------------------------------------------------------ | ---------------------- |
| démarrer en développement                        | `docker compose up -d --build` (`pnpm docker:dev`)                             | `pnpm dev`             |
| démarrer en production locale                    | `docker compose -f compose.yaml up -d --build` (`pnpm docker:prod`)            | non prévu              |
| voir l'état des conteneurs et les ports ouverts  | `docker compose ps`                                                            | non concerné           |
| suivre les logs de l'API                         | `docker compose logs -f api` (`pnpm docker:logs`)                              | terminal de `pnpm dev` |
| synchroniser le schéma Prisma avec MongoDB       | automatique au démarrage de l'API                                              | `pnpm db:push`         |
| remettre la base à zéro avec les comptes de test | `docker compose exec api pnpm db:seed` (`pnpm docker:seed`)                    | `pnpm db:seed`         |
| ouvrir Prisma Studio (port 5555)                 | `docker compose exec api pnpm db:studio --browser none` (`pnpm docker:studio`) | `pnpm db:studio`       |
| mettre en pause / relancer                       | `docker compose stop` / `docker compose start`                                 | non concerné           |
| arrêter (la base est gardée dans les volumes)    | `docker compose down` (`pnpm docker:down`)                                     | Ctrl+C                 |
| arrêter et vider la base                         | `docker compose down -v`                                                       | non concerné           |

Outils de code, sur la machine (après `pnpm install`), que l'application tourne dans Docker ou non :

| Commande                        | Rôle                                                  |
| ------------------------------- | ----------------------------------------------------- |
| `pnpm typecheck`                | vérification TypeScript                               |
| `pnpm check` / `pnpm check:fix` | lint + format + tri des imports (Biome)               |
| `pnpm build`                    | build du client et du serveur                         |
| `pnpm test`                     | tests unitaires du serveur (Vitest), sans API         |
| `pnpm test:bruno`               | requêtes Bruno contre l'API lancée, sur le port 3000  |
| `pnpm test:bruno:prod`          | requêtes Bruno sans compte, via le client (port 5180) |

Deux tests Bruno (`account/avatar/05`, `photos/create/01`) supposent « Strict transformations » activé dans Cloudinary (Settings → Security) : le compte refuse alors toute transformation non signée.

## Intégration continue

Le workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) tourne sur GitHub Actions, sur une machine neuve à chaque fois : personne n'a à se souvenir de lancer les tests.

| Job      | Quand                                                         | Ce qu'il fait                                                                                    |
| -------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `test`   | chaque push sur `develop`, chaque PR vers `develop` ou `main` | `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm typecheck`, `pnpm test`                    |
| `images` | push sur `develop` seulement, et si `test` est vert           | construit les images de prod (stage `main` des Dockerfiles) et les pousse sur le registry GitHub |

Les tests sont écrits avec **Vitest** plutôt que Jest (même API). La CI se connecte au registry avec le `GITHUB_TOKEN` du run, sans jeton personnel.

### Les images

Les images sont **privées** : l'organisation Simplon interdit de rendre ses packages publics. Seuls ceux qui ont accès au dépôt (et les owners de l'organisation) peuvent les télécharger, après s'être connectés avec un jeton GitHub (PAT classic, droit `read:packages`) :

```bash
docker login ghcr.io -u <utilisateur-github>   # coller le jeton comme mot de passe
docker pull ghcr.io/simplon-dist-cda-260316/familyframe-julien-lemarchand-api:develop
docker pull ghcr.io/simplon-dist-cda-260316/familyframe-julien-lemarchand-client:develop
```

Deux images distinctes, chacune avec deux tags :

- `develop` suit la branche (le brief proposait `dev` ; le tag porte ici le nom exact de la branche) : il est déplacé à chaque push, pratique pour essayer la dernière version
- le SHA du commit (`…-api:<sha>`) ne bouge jamais : c'est lui qu'on déploie, et celui qu'on relance pour revenir en arrière

Pour les lancer, suivre les étapes 0, 1 puis « 2b. En prod » de [Docker sans Compose](docs/docker-sans-compose.md), sans les `docker build`, en remplaçant `ff-server:1.0.0` et `ff-client:1.0.0` par ces noms d'images.

Le tout premier push vers un package qui n'existait pas encore a été refusé (`denied`) ; relancé une fois le package créé, il est passé (détails dans [`ARCHITECTURE.md`](ARCHITECTURE.md#intégration-continue)).

### Merge bloqué si les tests échouent

`main` et `develop` n'acceptent que des PR, et le merge attend le check `test` vert, admins compris (règle de protection de branche sur GitHub). Le parcours d'une modification : [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Réponse au brief 3 (Bob et Alice)

Le brief 3 raconte une mise en production ratée : Bob ne peut pas faire tester son travail sans installer tout le projet, et Alice, l'ops, passe 1 h 30 à défaire à la main une mise à jour qui a cassé la fonctionnalité de Petra.

- **« Ce serait compliqué de mettre en place tout le projet pour tester. »** Avec les images sur le registry, plus besoin d'installer Node, pnpm ni MongoDB, ni de connaître les commandes de build : il suffit de se connecter au registry de l'équipe, de télécharger les images (`docker pull`) et de les lancer, sans rien compiler. Tout le monde lance exactement le même paquet, celui que la CI a testé.
- **« 1 h 30 à défaire ce qu'elle avait fait en 5 minutes. »** On ne déploie plus du code (`git pull`, `npm start`), mais une image figée et étiquetée par son commit (`…-api:<sha>`). Revenir en arrière, c'est relancer l'image du commit précédent : une commande, sans toucher au code du serveur. Et comme la CI teste chaque push avant de produire l'image, la régression de Petra aurait été arrêtée avant d'arriver en production.

## Pour aller plus loin

- [Docker sans Compose](docs/docker-sans-compose.md) : les mêmes conteneurs lancés un par un avec la CLI Docker, pour comprendre ce que Compose fait à notre place
- [Énoncés des briefs](docs/briefs/README.md)
- [Collection Bruno](server/bruno/) : les requêtes de l'API, rejouables
