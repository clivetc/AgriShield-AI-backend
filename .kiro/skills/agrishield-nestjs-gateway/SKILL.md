---
name: agrishield-nestjs-gateway
description: Use this skill when building, extending, or reviewing the AgriShield NestJS API gateway.
---

# AgriShield NestJS API Gateway

## Locked stack

- NestJS with strict TypeScript. Do not use `any`; use explicit types or `unknown` with runtime guards.
- Use Axios through the Nest HTTP service for FastAPI proxy calls.
- Use JWT verification through a NestJS guard with the same shared `JWT_SECRET` and `HS256` algorithm as FastAPI.
- Use `.env` configuration; never hardcode the FastAPI base URL, JWT secret, or other credentials.
- Use ESLint, Prettier, strict `tsc --noEmit`, build, and test checks.

## Gateway boundary

- This project is a gateway, not a second disease-analysis or persistence service.
- Do not duplicate crop ML inference, crop-image storage, pricing logic, weather logic, or PostgreSQL models here.
- FastAPI OpenAPI remains the source of truth for response schemas.
- Preserve FastAPI success/error status codes and response bodies. Return `502` only when FastAPI cannot be reached.

## Exact proxy contracts

- Keep paths unchanged: `/health`, `/auth/register`, `/auth/login`, `/scans`, `/scans/{id}`, `/pricing/{crop}`, and `/weather?location=...`.
- Never add a global path prefix to these proxy routes.
- Forward query parameter names unchanged; specifically retain `location` for weather.
- Forward multipart field names unchanged; specifically retain `photo` and optional `crop_hint` for scan uploads.
- Registration, login, and health routes are public. Crop scans, pricing, and weather require the NestJS JWT guard.
- Forward the caller's bearer token to FastAPI on protected proxy calls so FastAPI can associate future authenticated data.

## Error handling

- Every asynchronous operation handles errors explicitly.
- Map reachable FastAPI errors without renaming or wrapping their `detail` payloads.
- Never use bare `catch`, `catch (error: any)`, or silent error suppression.
