# Delta for UI

## ADDED Requirements

### Requirement: Dark Mode Toggle

The system SHALL provide a toggle to switch between light and dark themes.

#### Scenario: Manual toggle

- **GIVEN** a user on any page
- **WHEN** they click the theme toggle
- **THEN** the theme switches immediately
- **AND** the preference persists across sessions

#### Scenario: System preference

- **GIVEN** a user with no saved preference
- **WHEN** the application loads
- **THEN** the system's preferred color scheme is used