/**
 * EJS template rendering — bakes project context into agents and skills at init time.
 *
 * Follows Bobby's pattern: templates live in templates/ as .ejs files,
 * rendered into the project directory with project-specific variables.
 */

import fs from 'fs';
import path from 'path';
import ejs from 'ejs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

/**
 * Render an EJS template string with data.
 * @param {string} templateStr — raw EJS string
 * @param {object} data — template variables
 * @returns {string} — rendered output
 */
export function renderTemplate(templateStr, data) {
  return ejs.render(templateStr, data);
}

/**
 * Render an EJS file to a destination path.
 * If the source file does not end in .ejs, it is copied as-is.
 * @param {string} srcPath — absolute path to .ejs template
 * @param {string} destPath — absolute path to output file
 * @param {object} data — template variables
 */
export function renderFile(srcPath, destPath, data) {
  const content = fs.readFileSync(srcPath, 'utf8');

  if (srcPath.endsWith('.ejs')) {
    const rendered = ejs.render(content, data, { filename: srcPath });
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, rendered, 'utf8');
  } else {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.copyFileSync(srcPath, destPath);
  }
}

/**
 * Recursively render a directory of .ejs templates to a destination.
 * - .ejs files are rendered and written without the .ejs extension
 * - Non-.ejs files are copied as-is
 * - Subdirectories are recursed into
 * @param {string} srcDir — source template directory
 * @param {string} destDir — destination directory
 * @param {object} data — template variables
 */
export function renderDir(srcDir, destDir, data) {
  fs.mkdirSync(destDir, { recursive: true });

  for (const entry of fs.readdirSync(srcDir)) {
    const srcPath = path.join(srcDir, entry);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      renderDir(srcPath, path.join(destDir, entry), data);
    } else if (entry.endsWith('.ejs')) {
      const outName = entry.replace(/\.ejs$/, '');
      const rendered = ejs.render(fs.readFileSync(srcPath, 'utf8'), data, { filename: srcPath });
      fs.writeFileSync(path.join(destDir, outName), rendered, 'utf8');
    } else {
      fs.copyFileSync(srcPath, path.join(destDir, entry));
    }
  }
}

/**
 * Build the standard template data object from config.
 * @param {object} config — project config from .robinrc.yml
 * @param {string} projectRoot — project root path
 * @returns {object} — template variables
 */
export function buildTemplateData(config, projectRoot) {
  const robinDir = config.robin_dir || '.robin';
  return {
    project: config.project || path.basename(projectRoot),
    stack: config.stack || 'generic',
    brands: config.brands || [],
    channels: config.channels || [],
    robin_dir: robinDir,
    paths: {
      skills: `${robinDir}/skills`,
      agents: `${robinDir}/agents`,
      pipelines: `${robinDir}/pipelines`,
    },
  };
}

export { TEMPLATES_DIR };
