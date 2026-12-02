# Repository Guidelines

## Mandatory Agent Rules

- Write or modify repository code only when the user explicitly asks for a code change. Requests for reviews or explanations do not authorize implementing fixes.
- For explanation requests, use prose or standalone examples unrelated to the application's code. Include application-specific code in the response only when the user explicitly asks for it.
- Keep code comments and branch names independent of internal planning documents. Never include milestone or task IDs, document-specific abbreviations, or section references. Describe the behavior or purpose directly; use branches such as `feat/http-context-validation`. Planning identifiers belong only in local planning documents.
- Only the user may create commits or push changes. Never run commit or push operations on the user's behalf.
- Use Italian only when communicating with the user in this terminal. All code and repository content, including comments, messages, documentation, commit messages, and PR text, must be in English. The sole exception is `docs/`: it is ignored by Git, remains local, and may contain Italian. Do not add it to the public repository.
- Never install libraries or extensions without the user's explicit consent. This includes dependency installation commands such as `npm install` and `npm ci`, whether run on the host or inside a container. The setup commands below describe available workflows and do not grant installation permission.

## Project Structure & Module Organization

Quadrevo provides an Express 5 scaffold with `GET /health`, placeholder users routes, and Problem Details responses. Prisma and business features are planned.

- `src/main.ts` starts the API. `src/app.ts` defines the Express app, `src/config/` validates the environment, and `src/routes/` aggregates versioned routes.
- `src/modules/` groups business code by feature. `src/core/` contains shared code and `src/middlewares/` holds reusable HTTP middleware.
- The planned `src/container.ts` wires dependencies in `src/infrastructure/` and the business modules. Prisma configuration, schema, and migrations belong in `prisma.config.ts` and `prisma/`.
- HTTP tests live in `tests/e2e/`. Database initialization lives in `docker/postgres/init/` and CI lives in `.github/workflows/ci.yml`.
- `dist/`, `coverage/`, and local planning documents in `docs/` are ignored. No frontend assets.

Keep domain code independent of frameworks and outer layers. Use cases depend on domain code and ports implemented by adapters. Modules use each other's public `index.ts` entry points. Check boundaries with dependency-cruiser.

## Build, Test, and Development Commands

Use Docker Compose v2 and Make, or the Node.js version in `.nvmrc`.

- `make build`: build the development image.
- `make npm c="ci"`: install locked dependencies in the container.
- `make infra`: start PostgreSQL and Mailpit; `make up`: start all services.
- `make test`: run Vitest; `make check`: run typecheck, ESLint, dependency checks, and coverage.
- `make npm c="run build"`: compile to `dist/`; `make prod-image`: build the production image.

For host development, use `npm ci`, `npm run dev`, and `npm run check`.

## Coding Style & Naming Conventions

Write repository content, comments, messages, commits, and PRs in English. Follow existing two-space indentation, single quotes, and semicolons. Use strict TypeScript, explicit ESM relative import extensions (`.ts` or `.js`), and explicit type imports. The compiler rewrites TypeScript import extensions to JavaScript extensions during builds. Use lowercase file and directory names, PascalCase for classes, and camelCase for functions and variables. Validate external input with Zod. ESLint enforces typed rules. Agree on new dependencies before adding them.

## Testing Guidelines

Name Vitest files `*.test.ts`. Place unit tests next to their source files and integration and end-to-end tests under `tests/`. The existing HTTP tests use a real server on an ephemeral port. Add behavior-focused tests for functional changes. Coverage thresholds require 85% for lines, functions, branches, and statements in the modules' domain and application code. Future persistence tests should use real PostgreSQL for constraints and concurrency.

## Commit & Pull Request Guidelines

History includes: `first commit` and a `docs:` commit. Follow the documented Conventional Commits workflow, for example `feat(http): add request validation`, with branches such as `feat/http-context-validation`. Keep one task per PR; describe the functional goal, explain behavior changes, provide validation results, and link relevant decisions. Run `make check` and require passing CI before squash merge.

## Configuration

Copy `.env.example` to `.env` for local overrides and keep secrets out of Git. The API entry point loads `.env` when present. `make reset` deletes database and dependency volumes.
