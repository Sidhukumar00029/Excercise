# NOTES

## Summary of changes

The biggest one was a bug in the search query itself — the AND/OR conditions weren't grouped with parentheses, so the archived filter and status filter only applied to part of the search (the title match), not the description match. That meant archived tasks and tasks with the wrong status could sneak back into results through the description branch. I fixed it in the backend query and mirrored the same fix in the two SQL reference files.

There was also a fake delay baked into the controller (a Thread.sleep dressed up as "query complexity" logging) adding up to a full second to every search request for no real reason, so I pulled that out. While I was in there I noticed an invalid status filter would blow up with a 500 instead of a normal error response, so that's handled now too.

On the frontend, search had no debounce, so every keystroke fired a request, and there was no protection against a slower earlier response landing after a newer one and overwriting it with stale data. Added a debounce plus a cancel flag for that. Also fixed loading getting stuck on forever if a request failed, and made the page number reset back to 1 when you change the search or status filter (before, it could leave you stuck on an empty page if the new filter had fewer results).

## What I chose not to change

Left the Oracle PL/SQL as just a mirror of the same fix since it's a non-running reference file, not something to actually rework. Didn't migrate the console logging to SLF4J, or add broader input validation (like bounds on page/pageSize) — both are reasonable follow-ups but not the highest priority in the time I had.

## Biggest remaining risk

Pagination is done in Java after loading the full filtered result set into memory, instead of doing it in the SQL with LIMIT/OFFSET. Fine at this data size, but it won't scale well as the table grows.
