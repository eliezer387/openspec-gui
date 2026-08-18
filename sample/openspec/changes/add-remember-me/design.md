# Design: Remember Me

## Approach

Issue a long-lived refresh token alongside the short-lived JWT. The refresh token SHALL be stored in an HttpOnly cookie when "Remember Me" is checked.

## Decisions

- **Storage:** HttpOnly cookie (`remember_me`) with a 30-day max age.
- **Rotation:** Refresh tokens SHALL be rotated on every use; old tokens are invalidated.
- **Revocation:** Logout clears the cookie and revokes the server-side token.

## Sequence

```
Client ──login──▶ Auth API
Client ◀─ JWT + remember_me cookie ── Auth API
Client ──/refresh──▶ Auth API   (sliding window)
Client ◀─ new JWT + rotated cookie ── Auth API
```