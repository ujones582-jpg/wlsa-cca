# WLSA Clubs

A student-built club directory for WLSA Shanghai Academy. The prototype runs as a static site with no install or build step.

## Run the site

From the repository root, run `python3 -m http.server 8000 --directory dist`, then open [the local site](http://localhost:8000).

## Visitors and page views

`GET /api/visitors` returns a JSON object such as `{"visitors":42,"pageviews":101}`. Both counts come from the production site's [Vercel Web Analytics](https://vercel.com/docs/analytics/web-analytics-api). The `pageviews` count includes repeat views by the same visitor. Vercel resets visitor identifiers daily, so the same person may count again in `visitors` on another day. Vercel caches successful responses for five minutes.

Keep Web Analytics enabled for `wlsa-cca`. Deploy from the repository root with `dist` as the output directory so Vercel can serve both `api/visitors.js` and the site. The tracking script in `dist/index.html` records page visits after deployment.

Set the following in the project's server-side environment before deploying.

- `VERCEL_TOKEN` holds a Vercel access token scoped to the `wlsa-cca` project. Store it as a production secret.
- `VERCEL_TEAM_ID` identifies that team.
- `VERCEL_PROJECT_ID` identifies the site. Vercel supplies it when system environment variables are enabled.

The Python server serves only the static site. To run the function locally, set the same variables in your shell and run `vercel dev --local`. Keep all credentials out of `dist/` and Git. Check the endpoint with `curl http://localhost:3000/api/visitors`. A missing token or project ID returns HTTP 503. An upstream failure returns HTTP 502. Run `node --test tests/*.test.cjs` to test without credentials.

## Where the listings come from

The school collection uses all 101 rows of the bilingual WLSA directory dated 9 September 2026. Seven rows include descriptions. Bilingual activity suggestions for 74 other profiles live in `dist/profile-ideas.js`. WLSA Band Club’s Tuesday listing is marked as awaiting confirmation. The earlier performing-group profiles remain accessible through existing links and saved lists.

The source CSV is in `dist/data/`. Run `python3 scripts/import_directory.py` after editing that snapshot to update `dist/directory.js`. Club links use the original entry numbers. The six student project examples are in `dist/catalog.js`.

After a listing edit, run `node --test tests/catalog.test.cjs` to check that profile IDs are unique and the information needed to open each profile is present.

Saved clubs are stored in each browser. A shared profile link opens the corresponding directory entry.

## Campus map

The map tab displays the school's full CCA fair map from the supplied image. The club roster has no building, floor, or room fields. The sample placements in `dist/facets.js` demonstrate the building-to-floor-to-room flow. Replace those examples with the school's assigned locations when you have the room roster.

## Club lottery

The numbered drum uses a self-hosted Three.js 0.187.0 WebGL scene and a lightweight fallback. The number on the drawn ball is the club's roster number.

## Files to edit

| File              | Purpose                                                  |
| ----------------- | -------------------------------------------------------- |
| `dist/catalog.js` | Club names, descriptions, example activities and sources |
| `dist/index.html` | Navigation and page sections                             |
| `dist/styles.css` | Desktop and mobile layout                                |
| `dist/script.js`  | Directory search, shortlist and shareable profiles       |
