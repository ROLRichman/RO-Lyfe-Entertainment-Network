# Trakt development integration

Development client identifier is public; no client secret is issued or required. Never put account tokens, authorization codes, PKCE verifiers or secrets in Git, logs, vault documents, or persistent browser storage.

Registration: exact redirect https://rolrichman.github.io/RO-Lyfe-Entertainment-Network/trakt-callback.html ; allowed origin https://rolrichman.github.io . OAuth host auth.trakt.tv; API host api.trakt.tv.

Discovery: user-initiated reads, bounded in-memory public metadata cache (15 minutes, 24 entries), no image hotlinking or catalog bulk harvesting. Discovery results are not proof of viewing rights. Existing Watch Room preserved. Account preview reads the first page of movie watchlist/history after consent. PKCE S256 and state; verifier in session storage with a ten-minute acceptance window, removed on return; access token in page memory only, refresh token not retained; no writes or durable sync. Local logout clears page session, not remote authorization. GitHub Pages shares an origin with other projects: review same-origin security and prefer an isolated origin or protected backend before persistent production sign-in.

Checks performed against committed modules: syntax parse of three modules (API module executed in test harness; two UI modules parsed), normalized ID validation, duplicate removal, UTC date rollover and calendar release date, markup ID matching, existing player function present. Mock HTTP checks could not run because URL is unavailable in the test harness. Live API request failed at DNS resolution. No real OAuth, browser/CORS, mobile layout, media playback or deployment verification. Keep PR draft. Obtain separate production access after testing, provide privacy policy and Trakt attribution, watch official developer repository as required, review applicable terms. Artwork deferred until compliant image caching is implemented.

References: https://developer.trakt.tv/docs/pkce ; https://developer.trakt.tv/docs/api-use-policy ; https://developer.trakt.tv/docs/create-an-app ; https://developer.trakt.tv/docs/images ; https://developer.trakt.tv/docs/filters .
