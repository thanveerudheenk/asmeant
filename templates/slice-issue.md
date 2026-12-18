# Slice {NN}: {Topic}

> How to fill this in: `plan` opens this as a GitHub issue titled "Slice {NN}: {Topic}" once the owner has approved the behaviour sheet. Agents may create, comment on and edit it without asking. Each task-card pull request says "Refs #{this issue}". The slice pull request says "Closes #{this issue}", which closes it when that pull request merges, if the base branch is the repository's default branch; otherwise `close` closes it by hand. Delete the guidance blocks.

Slice doc: {link to `docs/slices/{NN}-{topic}.md` on the slice branch}
Slice branch: {branch name}

## Decisions

> What goes here: the owner's answer to each decision in the behaviour sheet, and any decision made later, with its date.
>
> Example:
> - **D1** No reservations for out-of-stock books in this slice. Owner, {YYYY-MM-DD}.
> - **D2** A basket holds stock for 15 minutes. Owner, {YYYY-MM-DD}.

## Checkpoints

- **Approve:** {YYYY-MM-DD}: {approved, or what the owner changed}
- **Accept:** {YYYY-MM-DD}: {accepted, or rejected with the reasons; one line per round}

## Task cards

> What goes here: one line per task card, in build order. Tick a line when its pull request merges into the slice branch.
>
> Example:
> - [x] 01 Basket: #41
> - [ ] 02 Stock hold (Core): #43
> - [ ] 03 Checkout and payment (Core)

## Remaining risks

> What goes here: what is still unproven, kept current through the slice. The final list goes in the acceptance pack.

## Acceptance pack

{Link to the comment that holds the acceptance pack, once `prove` posts it}
