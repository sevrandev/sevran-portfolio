import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const SECRET_PATTERNS = [
  /AIza[0-9A-Za-z\-_]{35}/,
  /ghp_[0-9A-Za-z]{36}/,
  /github_pat_[0-9A-Za-z_]{20,}/,
  /sk-[0-9A-Za-z]{20,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];

const UNSAFE_JS_PATTERNS = [
  /\beval\s*\(/,
  /\bnew\s+Function\s*\(/,
  /\.innerHTML\s*=/,
  /document\.write\s*\(/,
];

function walk(dir, ignoreDirs = new Set(['.git', 'node_modules', 'dist'])) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignoreDirs.has(entry.name)) {
        results.push(...walk(path.join(dir, entry.name), ignoreDirs));
      }
    } else {
      results.push(path.join(dir, entry.name));
    }
  }
  return results;
}

function runSecurityChecks() {
  const sourceFiles = walk(rootDir);
  for (const file of sourceFiles) {
    const rel = path.relative(rootDir, file).replace(/\\/g, '/');
    if (rel === '.env' || rel.startsWith('.env.') && rel !== '.env.example') {
      throw new Error(`Private env file present in workspace: ${rel}`);
    }
    const content = fs.readFileSync(file, 'utf8');
    if (rel !== 'scripts/security-check.mjs') {
      for (const pattern of SECRET_PATTERNS) {
        if (pattern.test(content)) {
          throw new Error(`Potential secret pattern matched in ${rel}`);
        }
      }
    }
    if (rel.startsWith('assets/js/')) {
      for (const pattern of UNSAFE_JS_PATTERNS) {
        if (pattern.test(content)) {
          throw new Error(`Unsafe DOM/JS pattern (${pattern}) found in ${rel}`);
        }
      }
    }
  }

  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const blankLinks = [...indexHtml.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)];
  for (const match of blankLinks) {
    if (!/rel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(match[0])) {
      throw new Error(`External target="_blank" link missing rel="noopener noreferrer": ${match[0]}`);
    }
  }

  const distDir = path.join(rootDir, 'dist');
  if (fs.existsSync(distDir)) {
    const forbiddenInDist = ['tests', 'scripts', '.env', '.env.example', '.git', 'package.json'];
    for (const item of forbiddenInDist) {
      if (fs.existsSync(path.join(distDir, item))) {
        throw new Error(`Non-production file or directory leaked into dist/: ${item}`);
      }
    }
  }

  console.log(`Security audit passed (${sourceFiles.length} source files checked, ${blankLinks.length} external links verified).`);
}

runSecurityChecks();
