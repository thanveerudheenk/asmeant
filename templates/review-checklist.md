# Review checklist

The default checklist for reviewing code in an Asmeant project. Pass 2 of every review uses both halves. The security review of a whole slice, in `asmeant-prove`, uses the security half. A project that names its own rules under `reviewRules` in `asmeant.json` uses those instead; if they say nothing about security, the security half below still applies.

## How to use it

Go through every line below against the diff, and read the code around the diff where a line needs it. Skip a line that does not apply. For each problem, write one finding: where it is, what is wrong, what could happen because of it, and its kind:

- **Blocking:** a security hole, a wrong result, or a broken rule. It is fixed before the work merges. In the security review of a whole slice, only the owner can choose to leave one.
- **Note:** anything else worth changing. It is fixed, or listed in the remaining risks.

If you cannot check a line, say so in the report. Do not pass it.

## Security

- **Who can call it.** Every route, command and background job is open only to the people the contract names. In a bookshop, a customer who guesses the address of the refund page gets nothing from it.
- **A sign-in and permission check on every path.** The check runs on the server, on every way in: each method, the error paths, and older routes that reach the same data. Seeing a page is not proof of being allowed to act on it. One customer cannot open another's order by changing the number in the address.
- **Input checks.** Everything from outside is checked for type, size and range before it is used, including hidden form fields, addresses, uploaded files and messages from other services.
- **Injection.** Text from outside never becomes part of a query, a command, a page or a file path without being escaped or passed as a parameter.
- **Secrets.** No key, password or token is in the code, the tests, the logs or the history. Each one can be changed without changing code.
- **Data exposure.** Responses, error messages and logs hold only what the reader needs. No personal or payment detail goes into a log, and no error shows how the system works inside.
- **Abuse and flooding.** Think of someone calling it a thousand times, out of order, or twice at once. Anything that costs money, sends a message, holds stock or reads a lot of data has a limit.

## Quality

- **The simplest design that works.** No layer, option or setting that nothing uses yet.
- **No duplication.** A rule is written in one place. Code that already exists is used, not written again.
- **Names.** A name says what the thing is or does, in the words the project brief and the slice doc use.
- **Errors are handled.** Every call that can fail has a path for failing, and that path leaves the data right. No error is swallowed.
- **Tests that would fail.** For each rule, at least one test would fail if the rule broke. A test that passes either way is a finding.
- **No dead code.** Nothing unused, commented out, or left over from trying things.
