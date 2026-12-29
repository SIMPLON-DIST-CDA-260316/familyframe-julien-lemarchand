FROM node:24.22-alpine3.24 AS base

RUN corepack enable && pnpm --version

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

WORKDIR /app

# Le lockfile est celui du monorepo, à la racine : le contexte de build est donc la racine,
# et on recrée la structure du workspace (racine + dossier server/).
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Le script "prepare" de la racine installe les hooks git (lefthook) : pas de git dans l'image, on le retire.
RUN npm pkg delete scripts.prepare
COPY server/package.json server/
COPY server/prisma server/prisma

WORKDIR /app/server

FROM base AS deps

# --frozen-lockfile : installe exactement les versions du lockfile, échoue s'il n'est pas à jour.
# --filter server : seulement les dépendances du serveur, pas celles du client.
RUN pnpm install --frozen-lockfile --filter server

FROM deps AS dev

COPY server/tsconfig.json server/tsconfig.build.json ./
COPY server/src src

EXPOSE 3000

CMD ["pnpm", "dev"]

FROM dev AS build

RUN pnpm build

FROM base AS prod-deps

# Mêmes versions que deps, sans les dépendances de dev (prisma est en dépendance : le client est généré).
RUN pnpm install --frozen-lockfile --filter server --prod

FROM base AS main

ENV NODE_ENV=production

# pnpm range les paquets dans /app/node_modules et y fait pointer /app/server/node_modules : on copie les deux.
COPY --from=prod-deps /app/node_modules /app/node_modules
COPY --from=prod-deps /app/server/node_modules ./node_modules
COPY --from=build /app/server/dist ./dist

EXPOSE 3000

CMD ["pnpm", "start"]
