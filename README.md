# WLSA Clubs

A student-built club directory and drafting space for WLSA Shanghai Academy. The prototype runs as a static site with no install or build step.

## Run the site

From the repository root, run `python3 -m http.server 8000 --directory dist`, then open [the local site](http://localhost:8000).

## Where the listings come from

The school collection includes four performing groups named on [WLSA’s CCA page](https://www.wlsash.org.cn/campus-life/cca). That page is also the source of the rehearsal photograph. Each profile links to the source and suggests a question to ask before joining. The site has no verified meeting times, open places or contacts. The six profiles under **Example ideas** are suggestions written for this project.

To add a school listing, edit `dist/catalog.js` and follow an existing sourced entry. Record the source URL and the day you checked it (`YYYY-MM-DD`). For an example, include meeting activities and a practical first-meeting note. Keep existing IDs stable because profile links and browser shortlists use them.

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
