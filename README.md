# Books by Mikio Shirato

A static GitHub Pages bookshelf. Pages serves the repository root of `main` over HTTPS.

- Edit book entries in `content/books.json` and run `node scripts/build.cjs`. Commit the regenerated HTML and sitemap together. No package install or browser JavaScript is required.
- Do not commit drafts or unpublished material to this public repository. At release, add only confirmed PDFs as `books/<filename>.pdf`, set each `pdf` path, and regenerate. Set a support URL only when the Ko-fi profile destination has been verified. Excerpts, dates and page counts are optional; add only approved or verified values.
- Cover and share image assets are in `covers/` and `social/`. The latter are framed versions of the original covers.

Book covers and writing are not licensed for redistribution. Free access is for reading, not republication.
Edit profile destinations in content/social.json and run node scripts/build.cjs. Empty URLs hide the corresponding profiles.
