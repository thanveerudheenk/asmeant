# Slice {NN}: {Topic}

> How to fill this in: `plan` opens this as a GitHub issue titled "Slice {NN}: {Topic}" once the owner has approved the behaviour sheet; for a research slice, `prove` opens it. Agents may create, comment on and edit it without asking. Each task-card pull request says "Refs #{this issue}". The slice pull request says "Closes #{this issue}", which closes it when that pull request merges, if the base branch is the repository's default branch; otherwise `close` closes it by hand.
>
> The issue keeps the task-card checklist, the checkpoint results and links. The slice's decisions and remaining risks live only in the slice doc: link to them, never copy them here. When the owner answers a question in a comment on this issue, record the answer as a decision in the slice doc. The slice doc links point at the slice branch until `close` repoints them to the base branch after the merge. Delete the guidance blocks.

Slice doc: {link to `docs/slices/{NN}-{topic}.md` on the slice branch}
Slice branch: `slice/{NN}-{topic}`
Decisions: {link to the slice doc's "Decisions" section}
Remaining risks: {link to the slice doc's "Remaining risks" section}

## Checkpoints

- **Approve:** {copied by `plan` (for a research slice, by `prove`) from the slice doc's "Approved" line, then each "Amended" line as it is added}
- **Accept:** {YYYY-MM-DD}: {accepted, or rejected with the reasons; one line per round}

## Task cards

> What goes here: one line per task card, in build order. Tick a line when its pull request merges into the slice branch, or when a spike's answer is recorded. For a research slice, write "None: research slice".
>
> Example:
> - [x] 01 Basket: #41
> - [ ] 02 Stock hold (Core): #43
> - [ ] 03 Checkout and payment (Core)
>
> A spike: `- [x] 01 Can test mode send a failed payment? (spike): answered, D5, not merged`

## Acceptance pack

{Link to the comment that holds the acceptance pack, once `prove` posts it}
