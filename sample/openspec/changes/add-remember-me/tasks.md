# Tasks

## Backend

- [x] Add `remember_me` cookie on successful login
  - [x] Issue refresh token when checkbox is checked
- [ ] Add `/auth/refresh` endpoint with rotation
- [ ] Add logout revocation

## Frontend

- [ ] Add "Remember Me" checkbox to login form
  - [ ] Persist token across restarts when checked
- [ ] Wire refresh on 401 responses

## Tests

- [ ] Unit: refresh token rotation
- [ ] E2E: session survives browser restart with Remember Me