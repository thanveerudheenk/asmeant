# Launch gate

Everything that must be done before {project name} goes public. The project goes public only when every line is ticked.

> How to fill this in: save as `docs/launch-gate.md`. `setup` creates it with the first line below. `frame` adds the items from the project brief's launch gate seed, `close` adds every "before launch" item a slice turns up, and `asmeant-fix` adds any that a fix turns up. Each line links to the doc that set it, which stays the source of its detail. When a line is done, tick it and add the date and where the evidence is. Delete this guidance block.

- [ ] An outside human, who did not build the project, has reviewed the Core code (the paths in `asmeant.json` under `corePaths`). Done before launch, and before real money flows. Set by: the Asmeant method.

> Example lines, from a bookshop:
>
> - [ ] A lawyer has checked the returns policy. Set by: project brief, launch gate seed.
> - [ ] One real payment has been tested end to end. Set by: slice 02, remaining risks.
> - [x] A rate limit sits in front of the checkout. Set by: slice 02, decision D4. Done {YYYY-MM-DD}, see the load test in the slice 02 acceptance pack.
