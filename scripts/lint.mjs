import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function listFiles(dir, extFilter) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(full, extFilter));
    } else if (extFilter.some((ext) => entry.name.endsWith(ext))) {
      files.push(full);
    }
  }
  return files;
}

function checkJsSyntax() {
  const jsFiles = [
    ...listFiles(path.join(rootDir, 'assets', 'js'), ['.js']),
    ...listFiles(path.join(rootDir, 'scripts'), ['.mjs']),
    ...listFiles(path.join(rootDir, 'tests'), ['.mjs']),
  ];
  for (const file of jsFiles) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }
  console.log(`JS syntax check passed (${jsFiles.length} files).`);
}

function checkCssBraces() {
  const cssFiles = listFiles(path.join(rootDir, 'assets', 'css'), ['.css']);
  for (const file of cssFiles) {
    const content = fs.readFileSync(file, 'utf8');
    let depth = 0;
    for (const ch of content) {
      if (ch === '{') depth += 1;
      if (ch === '}') depth -= 1;
      if (depth < 0) throw new Error(`Unmatched '}' in ${path.relative(rootDir, file)}`);
    }
    if (depth !== 0) throw new Error(`Unclosed '{' in ${path.relative(rootDir, file)}`);
  }
  console.log(`CSS syntax check passed (${cssFiles.length} files).`);
}

function checkJsonConfigs() {
  for (const file of ['package.json', 'vercel.json']) {
    const full = path.join(rootDir, file);
    JSON.parse(fs.readFileSync(full, 'utf8'));
  }
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const ldMatch = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!ldMatch) throw new Error('Missing JSON-LD in index.html');
  JSON.parse(ldMatch[1]);
  console.log('JSON configuration & JSON-LD checks passed.');
}

checkJsSyntax();
checkCssBraces();
checkJsonConfigs();
