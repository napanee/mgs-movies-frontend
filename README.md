# mgs-movies-frontend

Public frontend for [mgs-movies-service](https://github.com/napanee/mgs-movies-service).
TanStack Start (SSR) on Vite with Nitro, CSS Modules, pnpm.

## Development

```bash
pnpm install
cp .env.example .env     # API_URL of a running mgs-movies-service
pnpm generate:graphql    # typed documents from schema.graphql
pnpm dev
```

GraphQL requests run only on the server (server functions called from route loaders), so the API needs no CORS entry for this app.
Images are loaded by the browser directly from `API_URL`.

## Schema

`schema.graphql` is a copy of the API schema. Update it from mgs-movies-service
(`pnpm generate:schema`, writes `schema.graphql` there) and rerun `pnpm generate:graphql`.

## Deployment

Same flow as planning-poker: the workflow in `.github/workflows/deploy.yml` builds `deployment/Dockerfile`,
pushes it to ghcr.io and runs `deployment/compose.yaml` on the server over SSH.
`dev` branch deploys the `dev` environment, a published release deploys `prod`.

Per GitHub environment (`dev`, `prod`): variable `API_URL`.
Repository secrets: `SERVER_HOST`, `SERVER_USER`, `SSH_PRIVATE_KEY`.
