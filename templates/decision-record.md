# {NNN}: {The decision, in a few words}

Status: {proposed | accepted YYYY-MM-DD | replaced YYYY-MM-DD}
Replaces: {NNN, or "nothing"}
Replaced by: {NNN, or "nothing yet"}

> How to fill this in: save as `docs/decisions/{NNN}-{topic}.md`, numbered in order: 001, 002…. If the project brief has an "ID scheme" line for decision records, such as ADR-NNN, use that number wherever this template says {NNN}, and name the file the way the project's other records are named. Once accepted, a decision record is never edited, except to fill in "Replaced by" and set its status to "replaced" when a later record takes its place. To change a decision, write a new record that names this one under "Replaces". Delete the guidance blocks.

## Context

> What goes here: the situation that forced a decision, the options that were on the table, and the facts that mattered, with sources.
>
> Example: The shop needs to take card payments. Storing card details would put the shop under strict card-security rules it cannot afford to meet. Two providers offer a hosted checkout page that keeps card details off the shop's servers.

## Decision

> What goes here: what was decided, in one or two plain sentences, and who decided it.
>
> Example: Take payment through the provider's hosted checkout page. Decided by the owner.

## Consequences

> What goes here: what becomes easier, what becomes harder, and which rules or slices this affects.
>
> Example: The shop never sees card details. Checkout leaves the shop's site for a moment, and the order is only confirmed when the provider reports the payment, which supports R3 (an order is paid for at most once).
