# Research 01: Ignoring capitals in search

Written: 2026-12-18
For: slice 01, catalogue
Earlier note on this: none

The question is how search can ignore capitals for every letter, so that typing "élodie" finds Élodie Fairweather. The database could do it, but SQLite's `LIKE` ignores capitals only for the letters A to Z, unless an extension is added (researched: SQLite, "SQL Language Expressions", https://www.sqlite.org/lang_expr.html#like). The site could do it instead: JavaScript's `toLocaleLowerCase` turns accented capitals into small letters too (researched: tried on Node.js while writing this note), and it can run either on every book at each search, or once, when a book is added, with the result stored beside the title. Reading every book at each search is quick enough for the few thousand books the shop has (guess). Recommendation: do it in the site, at each search, because there is nothing extra to store or keep right. A shop with many more books would change that.
