# 004: Build with Node.js and its built-in SQLite

Status: accepted 2026-12-18
Replaces: nothing
Replaced by: nothing yet

## Context

The owner does not mind which tools are used, as long as it is cheap and simple and there is nothing extra to look after. Hosting must cost under 30 pounds a month. The verify command in `asmeant.json` is already `npm run verify`. The shop has a few thousand books at most, and a handful of staff.

## Decision

Build the site with Node.js 24 or later, using its built-in modules: `node:http` for the web server, `node:sqlite` for the database, and `node:test` for tests. Pages are made on the server as plain HTML. It runs on one small server. Decided by the lead agent, and agreed by the owner.

## Consequences

Nothing to install beyond Node.js, and no packages to keep up to date. One SQLite file holds all the data, so a backup is one file copy. If the shop ever needs more than one server, the database choice is revisited with a new decision.
