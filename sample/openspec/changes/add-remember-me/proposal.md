# Add "Remember Me" on login

## Why

Users are re-entering their credentials every session. A persistent login token reduces friction while keeping sessions secure.

## What

Add a `Remember Me` checkbox to the login form. When checked, the session token is persisted across browser restarts; otherwise it is cleared on close.

## Scope

- Frontend: login form checkbox + token storage policy
- Backend: refresh-token endpoint with sliding expiration
- No changes to the existing password reset flow

## Impact

- `specs/auth/spec.md` — new requirement and scenarios
- `specs/auth/design.md` — token storage design decision