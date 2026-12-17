# Cinema experience update — 2026-12-17

Default: Anticipated movies auto-load once per page visit. Quick actions offer trending, recent 30 days, next 30 days, and 2027 anticipated titles; advanced filters remain collapsed. Existing player, local watchlist, playback progress, saved video size and Trakt account callback remain intact.

Four curated official YouTube trailers (not full movies): Marvel Entertainment Wb8Tq_HD4E8, Warner Bros. uJqaGLmZpGo, Sony Pictures Entertainment pDFKv81BxFU, Universal Pictures Swiz1XyfhcI. Studio sources: https://movies.disney.com/avengers-doomsday ; https://www.dunemovie.com/ ; https://www.youtube.com/watch?v=pDFKv81BxFU ; https://www.nbcuniversal.com/article/shrek-5-official-teaser-trailer-releases . Embedded player loads only on user action; official YouTube fallback provided. Curated video thumbnails are YouTube previews, not claimed as original movie posters.

Trakt image policy https://developer.trakt.tv/docs/images and https://developer.trakt.tv/docs/api-use-policy : poster image requested only near viewport, permitted CDN host restricted to walter-r2.trakt.tv, cached on device in Cache Storage before rendering a blob URL. Cache capped at 48 entries on insertion, with seven-day freshness checked on access; fallback title tile if CORS, cache or artwork unavailable. No image hotlinking from Trakt. No private credentials added; no new account data collection.

Where-to-watch: exact reviewed JustWatch pages for four curated films and Zelda (2027); other titles use search. A free guide is external; JustWatch partner API/widget requires separate access, no provider availability or playback claims. No paid services activated.

Radio: user-initiated inline iframe to existing RO’Lyfe JUST LISTENING with separate-tab fallback. Close inline radio on preview/movie opening or radio panel collapse. Original radio repository not changed. External radio tab cannot be stopped by movie page.

Validation: 14 source checks passed (module syntax, curated video IDs, title/year matching, exact links, unique IDs, required controls, auto-load, preview ordering, existing player/preferences, cached artwork pattern, inline script syntax). Owner screenshots confirm previous live Trakt discovery returned results; this new branch has not been browser-tested. Actual trailer embed, poster CDN CORS, phone layout, fullscreen, radio iframe and audio, and GitHub Pages deployment still require verification. Do not mark complete. Production Trakt approval and secure long-term account sync remain separate.
