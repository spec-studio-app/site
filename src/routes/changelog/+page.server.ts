import { notesByVersion } from '../../lib/server/notes';
import type { PageServerLoad } from './$types';

// The notes render here, at build time, so marked stays out of the browser.
export const load: PageServerLoad = () => ({ notes: notesByVersion() });
