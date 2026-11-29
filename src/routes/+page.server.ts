import { notesByVersion } from '../lib/server/notes';
import type { PageServerLoad } from './$types';

// The changelog notes render here, at build time, so marked stays out of the
// home page's browser script.
export const load: PageServerLoad = () => ({ notes: notesByVersion() });
