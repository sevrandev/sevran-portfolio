import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

function loadOptionalDotEnv() {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return {};
  const parsed = {};
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    parsed[key] = val;
  }
  return parsed;
}

function normalizeSiteUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.origin}${parsed.pathname === '/' ? '' : parsed.pathname}`;
    }
  } catch {
    return '';
  }
  return '';
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function minifySvg(svg) {
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim();
}

function processHtml(html, siteUrl) {
  let output = html.replace(/<!--[\s\S]*?-->/g, '');
  if (siteUrl) {
    const canonicalTags = [
      `  <link rel="canonical" href="${siteUrl}/">`,
      `  <meta property="og:url" content="${siteUrl}/">`,
    ].join('\n');
    output = output.replace('  <link rel="icon"', `${canonicalTags}\n  <link rel="icon"`);
  }
  return output.replace(/\n\s*\n/g, '\n').trim() + '\n';
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyTree(src, dest, transform) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyTree(srcPath, destPath, transform);
    } else {
      const content = fs.readFileSync(srcPath, 'utf8');
      const finalContent = transform ? transform(entry.name, content) : content;
      fs.writeFileSync(destPath, finalContent, 'utf8');
    }
  }
}

function collectFiles(dir, prefix = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, rel));
    } else {
      results.push({ path: rel, bytes: fs.statSync(full).size });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

function build() {
  const dotEnv = loadOptionalDotEnv();
  const siteUrl = normalizeSiteUrl(process.env.SITE_URL || dotEnv.SITE_URL || '');

  fs.rmSync(distDir, { recursive: true, force: true });
  ensureDir(distDir);

  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(distDir, 'index.html'), processHtml(indexHtml, siteUrl), 'utf8');

  const notFoundHtml = fs.readFileSync(path.join(rootDir, '404.html'), 'utf8');
  fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml.replace(/\n\s*\n/g, '\n').trim() + '\n', 'utf8');

  const favicon = fs.readFileSync(path.join(rootDir, 'favicon.svg'), 'utf8');
  fs.writeFileSync(path.join(distDir, 'favicon.svg'), minifySvg(favicon), 'utf8');

  let robots = fs.readFileSync(path.join(rootDir, 'robots.txt'), 'utf8').trim();
  if (siteUrl) {
    robots += `\nSitemap: ${siteUrl}/sitemap.xml\n`;
    const sitemap = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      '  <url>',
      `    <loc>${siteUrl}/</loc>`,
      '    <changefreq>monthly</changefreq>',
      '    <priority>1.0</priority>',
      '  </url>',
      '</urlset>',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');
  } else {
    robots += '\n';
  }
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robots, 'utf8');
  fs.copyFileSync(path.join(rootDir, '_headers'), path.join(distDir, '_headers'));

  copyTree(path.join(rootDir, 'assets', 'css'), path.join(distDir, 'assets', 'css'), (_name, content) =>
    minifyCss(content)
  );
  copyTree(path.join(rootDir, 'assets', 'js'), path.join(distDir, 'assets', 'js'));

  const manifest = collectFiles(distDir);
  const totalBytes = manifest.reduce((sum, item) => sum + item.bytes, 0);

  console.log('SEVRAN production build complete -> dist/');
  for (const item of manifest) {
    console.log(`  ${item.path.padEnd(32)} ${(item.bytes / 1024).toFixed(2)} KB`);
  }
  console.log(`Total dist size: ${(totalBytes / 1024).toFixed(2)} KB (${manifest.length} files)`);
}

build();
