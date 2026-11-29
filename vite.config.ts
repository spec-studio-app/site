import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

// The release pipeline writes src/lib/releases.json. The tests build the site
// again with other files (RELEASES_FILE) and into other folders (SITE_OUT).
const releases = process.env.RELEASES_FILE
	? fileURLToPath(new URL(process.env.RELEASES_FILE, import.meta.url))
	: fileURLToPath(new URL('./src/lib/releases.json', import.meta.url));
const out = process.env.SITE_OUT ?? 'build';

/**
 * The page critters (src/lib/critters/Critter.svelte) are drawn when the page is prerendered, and
 * the browser keeps that SVG. In the browser build, Critter.svelte gets an empty renderer, so the
 * critter library (all ten traces) stays out of the home page's script. The guide replicas import
 * the real renderer, because they draw in the browser too.
 */
function critterPrerenderOnly(): Plugin {
	const stub = '\0critter-prerender-only';
	return {
		name: 'critter-prerender-only',
		enforce: 'pre',
		resolveId(source, importer, options) {
			if (!options?.ssr && source === './critter' && importer?.replace(/\\/g, '/').endsWith('/src/lib/critters/Critter.svelte')) return stub;
		},
		load(id) {
			if (id === stub) return 'export const critter = () => "";';
		}
	};
}

export default defineConfig({
	resolve: {
		alias: { '$releases': releases }
	},
	plugins: [
		critterPrerenderOnly(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// GitHub Pages serves the site at /site/.
			paths: { base: '/site', relative: false },
			adapter: adapter({ pages: out, assets: out, strict: true })
		})
	]
});
