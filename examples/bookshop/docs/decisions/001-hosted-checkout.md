# 001: Take payment through a hosted checkout page

Status: accepted 2026-12-18
Replaces: nothing
Replaced by: nothing yet

## Context

Customers will pay by card online. The owner never wants card details on the shop's computers. Storing or even handling card details would bring strict card-security rules that a small shop cannot meet cheaply. Payment providers offer a hosted checkout page: the customer types their card details on the provider's page, and the provider tells the shop whether the payment worked.

## Decision

Take payment through a payment provider's hosted checkout page. The shop never sees card details. Which provider is chosen in slice 03. Decided by the owner.

## Consequences

Checkout leaves the shop's site for a moment. An order is only confirmed when the provider reports the payment, which supports R3 (an order is paid for at most once). The provider's live account must be approved before launch, so that is on the launch gate.
