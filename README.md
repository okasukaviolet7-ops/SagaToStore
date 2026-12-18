# SagaToEdu

Explore Knowledge, Unlock Your Potential.

SagaToEdu is a static, Indonesian-language UTBK-SNBT study application for independent practice. It uses HTML, CSS, SVG, native MathML, ES modules, JSON, IndexedDB and localStorage. There are no production dependencies, external runtime font requests, accounts, API tokens, trackers or build steps.

**Content scope** — 16 lessons, 80 drill items and one separately reserved 160-item tryout. These are original, model-authored practice materials. An independent educator has not signed off on this bank. See [the delivery report](docs/REPORT.md) for the review status, exact counts, reference observations and known limitations.

## Run locally

Serve this folder over HTTP. Opening index.html from disk disallows some fetch and module requests.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Visit [the local home page](http://127.0.0.1:3000/). Try the diagnostic at `#latihan/10`, the scale experiment at `#baca/15` or the simulation at `#tryout`. Use one tab per browser profile. Data is specific to the origin, including protocol, host and port. Project sites on the same host share browser storage, so keep a single SagaToEdu installation per origin or namespace the storage keys.

## Deploy on GitHub Pages

1. Back up the current repository and review its Pages source in **Settings → Pages**. Keep its existing branch, workflow, CNAME and DNS configuration. No domain or repository credentials ship in this archive.
2. Extract the archive locally. Copy the **contents** of the project into the existing Pages source, usually the repository root. If the Pages source is an existing docs folder, copy the contents into that folder and preserve its CNAME. Merge changes deliberately if the source already has a site. Include the hidden .nojekyll file. For a minimal public directory, include index.html, 404.html, .nojekyll, robots.txt, assets and data.
3. For absolute social metadata and a one-entry sitemap, run the following in the extracted project with the actual HTTPS base URL including the trailing slash and any repository path. The command rewrites robots.txt, sitemap.xml and og:image. Copy those changes to the Pages source. It never writes CNAME.

```sh
node scripts/site-url.mjs "$PAGES_BASE_URL"
```

4. Add a verified contact channel to the kontak entry in assets/js/app.js when one is available. Review the privacy and terms text for the hosting arrangement. Arrange academic review before presenting the content as independently validated.
5. Run the checks below. Commit the reviewed files and push to the existing publishing branch. For a repository without Pages configured, select **Deploy from a branch**, choose the publishing branch and source folder, then save. For an existing Actions workflow retain that workflow and ensure it publishes the static files.
6. After deployment, open the base URL and its #materi, #latihan and #tryout fragments. Check HTTPS and the domain status in Pages settings. A domain change creates a new browser origin. Export local progress before moving and restore it on the new origin.

Hash routes work from both the site root and project paths without server rewrites. Link to fragments including the leading #. A static host returns the same metadata for each fragment. The sitemap includes the actual HTML entry point only. No deployment or DNS change is performed by these files.

## Quality checks

Use a current Node.js release, tested with Node 24. No npm install is needed for the Node checks.

```sh
npm test
```

Browser tests require Python, Playwright and a Chromium binary. Set CHROME if its path differs from /usr/bin/chromium. Use a clean local test server for tests/browser.py. The full run creates a temporary loopback HTTP server that serves a project path. These tests use isolated browser contexts.

```sh
python3 -m pip install playwright
python3 tests/browser.py
python3 tests/full.py
```

Optional environment variables SITE and CAPTURES override the base URL and screenshot directory. The default screenshot directory is ../.work. To regenerate assets/social.jpg from the real hero, run python3 scripts/social.py while the local site is running. The browser tests select a local Chromium executable and disable the browser sandbox for container compatibility. Run them only against your own trusted build.

## Implementation map

| Files | Responsibility |
| --- | --- |
| assets/js/app.js | Hash routing, focus, navigation, dialogs, onboarding, backup and assistant controls |
| assets/js/core.js | Storage, migrations, progress, score, date and data cache |
| assets/js/study.js | Filters, sampling, timer, navigation, feedback, score reporting, review, backup checks |
| assets/js/pages.js | Catalog, reader, homepage, planner, profile, charts and achievements |
| assets/js/art.js and assets/mascot | Inline original artwork and SVG body layers |
| assets/css/site.css | Theme tokens, motion, layout, breakpoints and reduced motion |
| data/exam-config/2027.json | Framework, dates, duration, subject ordering, composition and primary source |
| data/questions, data/passages, data/tryouts, data/materials | Versioned items, shared texts, package order, lesson structure |
| scripts, tests | Indexing, metadata generation, automated validation and browser checks |

See [maintenance notes](docs/MAINTENANCE.md) before revising data or extending the exam engine.

## Local data and security

A synchronous localStorage snapshot supports recovery on refresh. IndexedDB holds a second snapshot on the same device. The **Pengaturan** screen exports and imports JSON and resets the application after confirmation. Export files include a nickname and learning history. Keep them private. Browser cleanup, private browsing, storage quotas or device loss can erase data. There is no automatic device sync. The device clock controls the exam deadline. A closed tab cannot execute code. Expired sessions submit on the next visit.

Static JSON can be read outside the UI. These simulations are appropriate for self-study only. High-stakes deployment would require a trusted server for item delivery, scoring, a server clock, identity, storage and access controls. Never put private keys or passwords into client code.

Plus Jakarta Sans is distributed under the SIL Open Font License in assets/fonts/LICENSE. The professor is a layered SVG interpretation of the owner-provided reference. Other site illustrations were drawn for this project. No reference site artwork or commercial question sets are included.
