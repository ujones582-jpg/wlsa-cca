# WLSA CCA prototype

A student-made concept for exploring co-curricular activities (clubs) at WLSA Shanghai Academy. This is an early prototype, not an official WLSA club directory. All club names and descriptions are sample content.

The interface is intentionally closer to a student directory than a school marketing page: short introduction, searchable listings, and a separate workspace for browser-only drafts.

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist` and visit `http://localhost:8000`.

## Project structure

- `dist/index.html` — page content
- `dist/styles.css` — responsive styling
- `dist/script.js` — sample club data and filtering
- `dist/favicon.svg` — simple prototype favicon
- `dist/assets/wlsa-students.jpg` — photo sourced from [WLSA's homepage](https://www.wlsash.org.cn/) for this prototype

## Next steps for collaborators

1. Confirm the real club list, descriptions, meeting details, and contacts with the school.
2. Replace sample entries in `dist/script.js` with verified data.
3. Decide how students should request updates and who will maintain the directory.
4. Add club profile pages and a real joining process only after the content and workflow are agreed.

The prototype currently lets visitors search, filter, open shareable sample profiles, and save a shortlist in their own browser. Visitors can also preview, save, edit, remove, and copy club profile drafts. Drafts stay in the current browser through local storage; they are not submitted or synced to the school or another device.

This project is independent student work and is not affiliated with or endorsed by WLSA Shanghai Academy.

## Sources for school context

- [WLSA's introduction](https://www.wlsash.org.cn/about/intro) describes the breadth of student-led organizations and activity areas.
- [WLSA's admissions FAQ](https://www.wlsash.org.cn/admissions/faqs) describes how students can propose a new club or special activity.

These sources support the school-wide context on the page. They do not verify any of the six example club profiles.
