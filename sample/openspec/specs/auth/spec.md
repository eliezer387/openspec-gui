# Auth Specification

## Purpose

Authentication and session management for the Acme Store application. Users log in with an email and password and are issued a JWT that expires after 30 minutes of inactivity.

## Requirements

### Requirement: User Authentication

The system SHALL issue a JWT token upon successful login.

#### Scenario: Valid credentials

- **GIVEN** a user with valid credentials
- **WHEN** the user submits the login form
- **THEN** a JWT token is returned
- **AND** the user is redirected to the dashboard

#### Scenario: Invalid credentials

- **GIVEN** invalid credentials
- **WHEN** the user submits the login form
- **THEN** an error message is displayed
- **AND** no token is issued

### Requirement: Session Expiration

The system MUST expire sessions after 30 minutes of inactivity.

#### Scenario: Idle timeout

- **GIVEN** an authenticated session
- **WHEN** 30 minutes pass without activity
- **THEN** the session is invalidated
- **AND** the user must re-authenticate

### Requirement: Password Reset

The system SHOULD allow a user to reset their password via a verified email link.

#### Scenario: Reset request

- **GIVEN** a registered user
- **WHEN** they request a password reset
- **THEN** a reset email is sent
- **AND** the reset link is valid for 60 minutes

## Non-Functional Requirements

- **Security:** Passwords MUST be stored hashed with bcrypt.
- **Rate limiting:** Login attempts SHOULD be rate limited to 10 per minute.

## Notes

Open questions about biometric login; see ADR-014.