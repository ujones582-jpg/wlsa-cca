# WLSA Clubs

A student-built club directory and drafting space for WLSA Shanghai Academy. The prototype runs as a static site with no install or build step.

## Run the site

From the repository root, run `python3 -m http.server 8000 --directory dist`, then open [the local site](http://localhost:8000).

## Where the listings come from

The school collection uses all 101 rows of the bilingual WLSA directory dated 9 September 2026. Seven rows include descriptions. WLSA Band Club’s Tuesday listing is marked as awaiting confirmation. The earlier performing-group profiles remain accessible through existing links and saved lists.

The source CSV is in `dist/data/`. Run `python3 scripts/import_directory.py` after editing that snapshot to update `dist/directory.js`. Club links use the original entry numbers. The six student project examples are in `dist/catalog.js`.

After a listing edit, run `node --test tests/catalog.test.cjs` to check that profile IDs are unique and the information needed to open each profile is present.

## Exchange a draft with a partner

1. Fill in **Draft a club listing**, or open an example profile and choose **Adapt this idea**. Preview the text and save it.
2. In **My drafts**, choose **Download** and send the resulting `.wlsa.json` file to your partner.
3. Your partner can choose **Open a draft file**, review it and select **Keep a copy**. They can edit their copy and send a new file back.

The shortlist and up to 50 drafts are stored in each browser. Downloaded files contain the listing text, interest area and file format version. Drafts are independent copies. Sharing a profile link opens a directory entry. Neither action submits a listing to the school.

## Files to edit

| File                            | Purpose                                                  |
| ------------------------------- | -------------------------------------------------------- |
| `dist/catalog.js`               | Club names, descriptions, example activities and sources |
| `dist/index.html`               | Navigation, page sections and draft form                 |
| `dist/styles.css`               | Desktop and mobile layout                                |
| `dist/script.js`                | Directory search, shortlist and shareable profiles       |
| `dist/drafts.js`                | Draft preview, local storage and file exchange           |
| `dist/assets/cca-rehearsal.jpg` | Rehearsal photograph from WLSA’s CCA page                |
