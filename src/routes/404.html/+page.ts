// GitHub Pages serves 404.html for a page that does not exist, at that path; so the site uses
// absolute paths (vite.config.ts, relative: false). With no
// trailing slash, the build writes this page as build/404.html.
export const prerender = true;
export const trailingSlash = 'never';
// No client script: the router must not route the missing path that GitHub Pages serves this page at.
export const csr = false;
