/**
 * Stack management — domain-specific presets that layer skills, pipelines,
 * and config overrides on top of the generic base during `robin init`.
 */

import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const STACKS_DIR = join(__dirname, '..', 'stacks');

/**
 * Load a stack definition by name.
 * @param {string} name — stack name (e.g., 'real-estate', 'saas', 'generic')
 * @returns {object|null} — parsed stack JSON or null if not found
 */
export function loadStack(name) {
  const filePath = join(STACKS_DIR, `${name}.json`);
  if (!existsSync(filePath)) return null;

  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (e) {
    console.error(`  Error reading stack "${name}": ${e.message}`);
    return null;
  }
}

/**
 * List all available stack names.
 * @returns {string[]}
 */
export function listAvailableStacks() {
  if (!existsSync(STACKS_DIR)) return [];

  return readdirSync(STACKS_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace('.json', ''))
    .sort();
}

/**
 * Get the full path to a stack's directory (for skill/pipeline files).
 * @param {string} name
 * @returns {string}
 */
export function stackDir(name) {
  return join(STACKS_DIR, name);
}

export { STACKS_DIR };
