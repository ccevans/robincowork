import { renderTemplate, renderFile, renderDir, buildTemplateData, TEMPLATES_DIR } from '../lib/template.js';
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

function makeTmpDir() {
  const dir = join(tmpdir(), `robin-tpl-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

describe('renderTemplate', () => {
  test('renders EJS string with data', () => {
    const result = renderTemplate('Hello <%= name %>', { name: 'Robin' });
    expect(result).toBe('Hello Robin');
  });

  test('renders arrays', () => {
    const result = renderTemplate('Brands: <%= brands.join(", ") %>', { brands: ['a', 'b', 'c'] });
    expect(result).toBe('Brands: a, b, c');
  });

  test('handles conditionals', () => {
    const tpl = '<% if (show) { %>visible<% } else { %>hidden<% } %>';
    expect(renderTemplate(tpl, { show: true })).toBe('visible');
    expect(renderTemplate(tpl, { show: false })).toBe('hidden');
  });

  test('throws on undefined variable', () => {
    expect(() => renderTemplate('<%= missing %>', {})).toThrow();
  });

  test('handles empty string', () => {
    expect(renderTemplate('', {})).toBe('');
  });
});

describe('renderFile', () => {
  test('renders .ejs file to destination', () => {
    const tmp = makeTmpDir();
    const src = join(tmp, 'test.md.ejs');
    const dest = join(tmp, 'out', 'test.md');
    writeFileSync(src, '# <%= project %>\n\nStack: <%= stack %>');
    renderFile(src, dest, { project: 'my-app', stack: 'saas' });
    const content = readFileSync(dest, 'utf8');
    expect(content).toBe('# my-app\n\nStack: saas');
    rmSync(tmp, { recursive: true, force: true });
  });

  test('copies non-.ejs files as-is', () => {
    const tmp = makeTmpDir();
    const src = join(tmp, 'static.txt');
    const dest = join(tmp, 'out', 'static.txt');
    writeFileSync(src, 'no templates here');
    renderFile(src, dest, {});
    expect(readFileSync(dest, 'utf8')).toBe('no templates here');
    rmSync(tmp, { recursive: true, force: true });
  });

  test('creates parent directories', () => {
    const tmp = makeTmpDir();
    const src = join(tmp, 'test.md.ejs');
    const dest = join(tmp, 'a', 'b', 'c', 'test.md');
    writeFileSync(src, 'content');
    renderFile(src, dest, {});
    expect(existsSync(dest)).toBe(true);
    rmSync(tmp, { recursive: true, force: true });
  });
});

describe('renderDir', () => {
  test('recursively renders directory of templates', () => {
    const tmp = makeTmpDir();
    const srcDir = join(tmp, 'src');
    const destDir = join(tmp, 'dest');

    mkdirSync(join(srcDir, 'sub'), { recursive: true });
    writeFileSync(join(srcDir, 'root.md.ejs'), '# <%= project %>');
    writeFileSync(join(srcDir, 'static.txt'), 'plain text');
    writeFileSync(join(srcDir, 'sub', 'nested.md.ejs'), 'Project: <%= project %>');

    renderDir(srcDir, destDir, { project: 'test-proj' });

    expect(readFileSync(join(destDir, 'root.md'), 'utf8')).toBe('# test-proj');
    expect(readFileSync(join(destDir, 'static.txt'), 'utf8')).toBe('plain text');
    expect(readFileSync(join(destDir, 'sub', 'nested.md'), 'utf8')).toBe('Project: test-proj');

    rmSync(tmp, { recursive: true, force: true });
  });

  test('handles empty directory', () => {
    const tmp = makeTmpDir();
    const srcDir = join(tmp, 'empty');
    const destDir = join(tmp, 'out');
    mkdirSync(srcDir);
    renderDir(srcDir, destDir, {});
    expect(existsSync(destDir)).toBe(true);
    rmSync(tmp, { recursive: true, force: true });
  });
});

describe('buildTemplateData', () => {
  test('builds data from config', () => {
    const config = {
      project: 'my-project',
      stack: 'real-estate',
      brands: ['robinflow'],
      channels: ['blog', 'email'],
      robin_dir: '.robin',
    };
    const data = buildTemplateData(config, '/some/path');
    expect(data.project).toBe('my-project');
    expect(data.stack).toBe('real-estate');
    expect(data.brands).toEqual(['robinflow']);
    expect(data.paths.skills).toBe('.robin/skills');
    expect(data.paths.agents).toBe('.robin/agents');
    expect(data.paths.pipelines).toBe('.robin/pipelines');
  });

  test('falls back to directory name when no project in config', () => {
    const data = buildTemplateData({}, '/Users/test/my-app');
    expect(data.project).toBe('my-app');
  });

  test('provides default empty arrays', () => {
    const data = buildTemplateData({}, '/test');
    expect(data.brands).toEqual([]);
    expect(data.channels).toEqual([]);
  });
});

describe('TEMPLATES_DIR', () => {
  test('points to templates directory', () => {
    expect(TEMPLATES_DIR).toContain('templates');
    expect(existsSync(TEMPLATES_DIR)).toBe(true);
  });
});
