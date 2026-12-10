# WLSA Clubs

A student-built club directory for WLSA Shanghai Academy. The prototype runs as a static site with no install or build step.

## Run the site

From the repository root, run `python3 -m http.server 8000 --directory dist`, then open [the local site](http://localhost:8000).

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
