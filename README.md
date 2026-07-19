# AgriShield AI NestJS gateway

This project is the NestJS API gateway in front of the AgriShield FastAPI AI service. It keeps the public proxy paths and FastAPI query parameter names unchanged, verifies bearer JWTs on crop and intelligence routes, and forwards those JWTs to FastAPI for future authenticated scan association.

## Run locally

1. Start the FastAPI service from `/Users/tendaiclivechikwape/AgriShield-AI` on port 8000.
2. Copy `.env.example` to `.env`.
3. Set `JWT_SECRET` to the **same value** used by FastAPI. Both services use `HS256`.
4. Install pinned dependencies: `npm install`.
5. Run the gateway: `npm run start:dev`.

The gateway listens on `http://127.0.0.1:3000` by default. It does not issue a second JWT: registration and login are transparently forwarded to FastAPI, whose token response is returned unchanged.

## Contract-preserving routes

| Gateway route | FastAPI route | Access |
| --- | --- | --- |
| `GET /health` | `GET /health` | Public |
| `POST /auth/register` | `POST /auth/register` | Public |
| `POST /auth/login` | `POST /auth/login` | Public |
| `POST /scans` | `POST /scans` | Bearer JWT |
| `GET /scans/:id` | `GET /scans/{id}` | Bearer JWT |
| `GET /pricing/:crop` | `GET /pricing/{crop}` | Bearer JWT |
| `GET /weather?location=…` | `GET /weather?location=…` | Bearer JWT |

`POST /scans` preserves the multipart field names `photo` and optional `crop_hint`. `GET /weather` forwards the query parameter name `location` unchanged and omits it when the caller omits it, allowing FastAPI to apply its own default.

FastAPI response status codes and response bodies are passed through. A `502` response means the FastAPI service could not be reached.

## Validation

Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build`, and `npm test`. The included test command intentionally succeeds when no gateway-specific test files exist; contract tests should be added once the FastAPI OpenAPI document is versioned for CI comparison.
