# UI Specification

## Purpose

Layout, theming and interaction conventions for the storefront. All components follow a shared design system and respond to the light/dark theme.

## Requirements

### Requirement: Theme Support

The system SHALL render the interface in light and dark themes.

#### Scenario: Manual toggle

- **GIVEN** a user on any page
- **WHEN** they click the theme toggle
- **THEN** the theme switches immediately
- **AND** the preference persists across sessions

#### Scenario: System preference

- **GIVEN** a user with no saved preference
- **WHEN** the application loads
- **THEN** the system's preferred color scheme is used

### Requirement: Responsive Layout

The system MUST remain usable on viewports from 320px to 1920px wide.

#### Scenario: Mobile viewport

- **GIVEN** a 375px viewport
- **WHEN** the product page renders
- **THEN** all controls are reachable without horizontal scroll

## Notes

Reuse the tokens defined in `design-tokens.css`.