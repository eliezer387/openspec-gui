# Delta for Auth

## ADDED Requirements

### Requirement: Persistent Sessions

The system SHALL keep the session alive across browser restarts when the user selects "Remember Me".

#### Scenario: Session survives restart

- **GIVEN** a user who logged in with "Remember Me" checked
- **WHEN** they close and reopen the browser
- **THEN** the session is restored without re-authentication

#### Scenario: Session cleared on logout

- **GIVEN** an active remembered session
- **WHEN** the user logs out
- **THEN** the stored session is revoked
- **AND** the next visit requires credentials

## MODIFIED Requirements

### Requirement: Session Expiration

The system SHALL expire sessions after 30 minutes of inactivity.

(Previously: 60 minutes)

#### Scenario: Sliding window

- **GIVEN** an authenticated session
- **WHEN** the user is active at minute 29
- **THEN** the session window resets to 30 minutes