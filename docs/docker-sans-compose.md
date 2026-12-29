# Docker sans Compose

Alternative pédagogique au démarrage décrit dans le [README](../README.md#lancer-avec-docker) : les mêmes conteneurs, lancés à la main.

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
