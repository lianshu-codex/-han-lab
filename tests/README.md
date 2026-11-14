# Regression checks

Run `npm test` for preview URL validation, catalog resources, and local scripts,
styles and media embedded in HTML works.

Run `npm run lint` to check the main website source and tests. Files in
`public/portfolio` are retained standalone works, not React application source;
their local asset references are checked by `npm test` instead.

Run `npm run dev` in one terminal, then `npm run test:browser` in another.
The browser checks use `http://localhost:5173` by default. Set
`HAN_LAB_BASE_URL` to check a different local preview or the deployed site.

On Windows, the tests use an existing Microsoft Edge installation. On other
systems, provision Playwright Chromium with `npx playwright install chromium`.
The tests use isolated browser contexts and do not modify existing browser data.

Coverage includes category navigation, refresh, browser history, modal and
standalone previews, navigation inside an iframe, resource URLs, local links,
theme persistence, the homework interface preview, and phone/tablet layouts.
