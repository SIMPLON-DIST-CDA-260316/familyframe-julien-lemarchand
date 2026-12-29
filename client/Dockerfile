FROM node:24.22-alpine3.24 AS base

RUN corepack enable && pnpm --version

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

WORKDIR /app

# Le lockfile est celui du monorepo, à la racine : le contexte de build est donc la racine,
# et on recrée la structure du workspace (racine + dossier client/).
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Le script "prepare" de la racine installe les hooks git (lefthook) : pas de git dans l'image, on le retire.
RUN npm pkg delete scripts.prepare
COPY client/package.json client/

WORKDIR /app/client

FROM base AS deps

# --frozen-lockfile : installe exactement les versions du lockfile, échoue s'il n'est pas à jour.
# --filter client : seulement les dépendances du client, pas celles du serveur.
RUN pnpm install --frozen-lockfile --filter client

FROM deps AS dev

COPY client/tsconfig.json client/tsconfig.app.json client/tsconfig.node.json client/vite.config.ts client/index.html client/components.json ./
COPY client/public public
COPY client/src src

EXPOSE 5180

CMD ["pnpm", "dev"]

FROM dev AS build

RUN pnpm build

# Prod : on sert le build avec vite preview (plus simple que nginx pour l'instant).
# Attention, la doc Vite déconseille preview en prod : https://vite.dev/guide/cli#vite-preview
FROM build AS main

CMD ["pnpm", "preview", "--port", "5180"]
