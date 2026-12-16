/**
 * Prism with a guaranteed load order. Prism's language files are plain scripts that expect a global
 * `Prism`; when bundled as modules they can end up running before Prism itself. Importing them as text
 * (?raw) and running each with Prism passed in avoids that, and keeps everything synchronous.
 */
import Prism from 'prismjs';

const done = new Set<string>();
/** Register language files in order (dependencies first). Each entry: [id, source text]. */
export function register(...langs: [string, string][]) {
  for (const [id, src] of langs) {
    if (done.has(id)) continue;
    new Function('Prism', src)(Prism);
    done.add(id);
  }
}

export default Prism;
