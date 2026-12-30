# Owner's script

This is the made-up owner's side of the bookshop example. It was written before any skill ran. The lead agent then ran `asmeant-setup`, `asmeant-frame`, `asmeant-shape` and `asmeant-plan`, and answered every question from this script, as the owner.

Where a skill asked something this script did not answer, the answer was added during the run, under the step that asked it, marked **Added during the run**.

## The owner and the shop

- Hollowmere Books is a small, made-up bookshop in the made-up town of Hollowmere, in the UK. It is a limited company with one shop and two staff.
- The owner runs the shop, and is the only manager. They do not read code. They use Claude Code.
- The repository is new: a README and nothing else. There is no code host yet.

## asmeant-setup

- **Verify command:** "There's no code yet. I want one command that checks everything. Use whatever the first task card sets up."
- **Core paths:** "Money, stock counts and refunds are where a mistake hurts. If there is no code yet, leave the list empty, but add the paths as soon as code for stock or payments is planned."
- **Protected paths and gated commands:** accept the recommendations.
- **The whole `asmeant.json`:** yes.
- **Branch protection:** "No code host yet. I'll turn it on when the repository goes to GitHub."
- **`CLAUDE.md`.** **Added after the run:** setup asks whether to add the line `@AGENTS.md` to a new `CLAUDE.md`, so that Claude Code reads `AGENTS.md` too, but the run did not record an answer. The owner's answer: "Yes, add it."

## asmeant-frame

One answer per section of the brief, in the order frame asks.

- **Problem and outcome:** "People in Hollowmere order books from big online sellers because they can't tell whether we have a book before they walk in. I want them to see what's on our shelves, buy online, and collect in the shop or have it posted."
- **Users and roles:** "Customers browse without an account and buy as guests. Staff change stock counts and mark orders as sent. I'm the manager: everything staff can do, plus refunds and price changes."
- **Scope:** "Now: the catalogue with stock, a basket and checkout, collect in the shop or post, a staff order list, refunds. Later: gift cards and a loyalty scheme. Never: selling second-hand books for customers, or selling for other shops."
- **Always-true rules:** "Never sell a book we don't have. Never charge someone twice. The price they see is the price they pay. Only I can give a refund."
- **Constraints:** "Hosting under 30 pounds a month. I never want card details on our computers. No hard deadline, but I'd like people browsing online within two months."
- **Returns (a policy question):** "Whatever the law says for online orders. A lawyer will check our wording before we launch."
- **How long to keep order records (a policy question):** "As long as the law says. My accountant will confirm."
- **Tech stack:** "I don't mind. Cheap, simple, and nothing I have to look after."
- **Slice map:** "Customers seeing what's in stock matters most. Then staff keeping the stock counts right. Then buying."
- **Launch gate:** "The lawyer checks the returns and privacy wording, and the payment provider approves our live account."
- **In-shop sales and stock counts.** **Added during the run:** frame asked, under constraints, whether the shop's till updates stock counts. "No, the till is separate. Staff will change the counts by hand after selling in the shop."
- **What posting costs the customer.** **Added during the run:** frame asked, under open questions. "I'll decide when we get to posting."
- **Learning.** **Added after the run:** frame now asks whether to turn Learning on. "Yes. I don't read code, but I want to know what I'm paying for and why it was done that way."
- **Real users.** **Added after the run:** frame now asks "Is this for real users, or just for you to try out?" "Real users. I want people in town buying from us online."
- **Open slices.** **Added after the run:** frame now asks "How many slices may be open at once?", and recommended 2. "Two is fine. I can look at one while you build the other."
- **Gift cards.** **Added after the run:** frame now asks for a reason when a slice is deferred. "Put gift cards on the list, but not yet. I want to see people buying online first."
- **Frame checkpoint:** one change, then approve. The change: "Collecting in the shop is enough to start. Posting books can be its own slice, after the staff order list."

## asmeant-shape, slice 01

**The owner's cases**, written before seeing any draft:

1. "I search for 'lighthouse' and find The Lighthouse Keeper, with its price, and it tells me there are only two copies left."
2. "A book we've sold out of still shows in the list, but it says out of stock, so nobody walks in for it."
3. "Someone types the author's name instead of the title, and still finds the book."

**Decisions for the owner:** accept every recommended answer, except one: "Say 'only N left' from two copies down, not three. Three still feels like plenty."

**Added after the run:** two more decisions, now that the contract has a Security part and Learning is on.

- **A limit on searches:** "Not now, nobody can buy anything yet. But do it before we open."
- **Which option to build:** "A. If it gets slow, we'll change it."

**Approve:** approve the behaviour sheet and "What users can do" once that change is made.

## asmeant-plan, slice 01

- **Core paths, now that stock code is planned.** **Added during the run:** plan had no step for this at the time of this run (it has one now), but task card 01 creates the stock count table while `corePaths` was still empty, and `asmeant.json` is a protected path, so the lead agent asked. "Yes, add `src/db/**` and `src/stock/**`."
- **Two books with the same title.** **Added after the run:** row B1 did not say which comes first, so plan asked, as an amendment. "By author. That's how we shelve them."
