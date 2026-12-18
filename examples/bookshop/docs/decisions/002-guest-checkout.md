# 002: Customers buy as guests, with no accounts

Status: accepted 2026-12-18
Replaces: nothing
Replaced by: nothing yet

## Context

Customers need to browse and buy. Accounts would mean passwords, password resets and more personal data to look after. The owner wants customers to browse without an account and buy as guests.

## Decision

Customers have no accounts. They give a name and an email address at checkout, and the order email links to their order. Decided by the owner.

## Consequences

No passwords to store or reset. A customer cannot see a list of all their past orders, only each order from its email. Only staff and the manager sign in, which slice 02 builds. Adding accounts later would be a new decision that replaces this one.
