# 003: Online orders can be cancelled within 14 days of delivery

Status: accepted 2026-12-18
Replaces: nothing
Replaced by: nothing yet

## Context

The shop is in the UK. GOV.UK says customers who buy goods online can cancel up to 14 days after the goods are delivered, with no reason needed, and must be refunded, including standard delivery costs (GOV.UK, "Online and distance selling for businesses: cancellations, returns and refunds", https://www.gov.uk/online-and-distance-selling-for-businesses/cancellations-returns-and-refunds). The owner wants to do what the law says, and to have a lawyer check the wording.

## Decision

A customer can cancel an online order within 14 days of receiving it, with no reason given, and gets a full refund, including standard postage. Only the manager issues the refund (R5). Decided by the owner, from the research above.

## Consequences

Slice 04 builds refunds, and slice 03 shows the cancellation terms at checkout. A lawyer checks the returns wording before launch, so that is on the launch gate.
