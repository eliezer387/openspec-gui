# Payments Specification

## Purpose

Payment processing for orders: checkout with credit card and PayPal, refunds, and webhook notifications.

## Requirements

### Requirement: Credit Card Checkout

The system SHALL accept credit card payments through the provider gateway.

#### Scenario: Successful charge

- **GIVEN** an order ready for payment
- **WHEN** the user pays with a valid credit card
- **THEN** the payment is authorized
- **AND** the order status becomes `paid`

#### Scenario: Card declined

- **GIVEN** an order ready for payment
- **WHEN** the card is declined
- **THEN** the user sees a decline message
- **AND** the order remains `pending`

### Requirement: Refunds

The system MUST support full refunds for paid orders within 90 days.

#### Scenario: Full refund

- **GIVEN** a paid order
- **WHEN** support issues a refund
- **THEN** the amount is returned to the original payment method
- **AND** the order status becomes `refunded`

### Requirement: Webhook Notifications

The system MAY emit webhooks for payment lifecycle events.

#### Scenario: Charge succeeded webhook

- **GIVEN** a successful charge
- **WHEN** the provider confirms it
- **THEN** a `payment.charged` event is delivered to subscribed endpoints

## Acceptance Criteria

- [ ] All scenarios above are covered by automated tests.
- [ ] Refund amounts never exceed the original charge.