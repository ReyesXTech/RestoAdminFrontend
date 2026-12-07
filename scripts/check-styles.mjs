// Guardrail de estilos: falla si una página se sale del sistema.
// Uso: npm run check:styles

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('src');
const allowedHexFiles = new Set(['_variables.scss', '_theme-tokens.scss']);
const allowedFontSizes = new Set([
  'var(--text-xs)',
  'var(--text-sm)',
  'var(--text-base)',
  'var(--text-lg)',
  'var(--text-xl)',
  'var(--text-2xl)',
  'var(--text-3xl)',
  'inherit',
]);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.scss')) out.push(full);
  }
  return out;
}

const files = walk(root);
const errors = [];
const definedVars = new Set();
const usedVars = new Set();

for (const file of files) {
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, 'utf8');
  const isTokenFile = allowedHexFiles.has(path.basename(file));

  for (const match of text.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) {
    definedVars.add(match[1]);
  }
  for (const match of text.matchAll(/var\((--[a-zA-Z0-9-]+)/g)) {
    usedVars.add(match[1]);
  }

  if (isTokenFile) continue;

  text.split('\n').forEach((line, index) => {
    const lineNo = index + 1;

    if (/#[0-9a-fA-F]{3,8}\b/.test(line)) {
      errors.push(`${rel}:${lineNo} hex prohibido: ${line.trim()}`);
    }

    if (/\bcolor\(/.test(line)) {
      errors.push(`${rel}:${lineNo} usa color() en vez de un token: ${line.trim()}`);
    }

    for (const match of line.matchAll(/font-size:\s*([^;]+);/g)) {
      const value = match[1].trim();
      if (!allowedFontSizes.has(value)) {
        errors.push(`${rel}:${lineNo} font-size fuera de escala: ${value}`);
      }
    }

    for (const match of line.matchAll(/font-weight:\s*([^;]+);/g)) {
      const value = match[1].trim();
      if (!/^var\(--weight-(normal|medium|semibold|bold)\)$/.test(value) && value !== 'inherit') {
        errors.push(`${rel}:${lineNo} font-weight fuera de escala: ${value}`);
      }
    }

    for (const match of line.matchAll(/font-family:\s*([^;]+);/g)) {
      const value = match[1].trim();
      if (!/^var\(--font-(sans|mono)\)$/.test(value) && value !== 'inherit') {
        errors.push(`${rel}:${lineNo} font-family fuera de tokens: ${value}`);
      }
    }

    // Coherencia de roles: un fondo no debe usar un token de texto, ni al revés.
    if (/(^|\s)background(-color)?:\s*[^;]*var\(--text-/.test(line)) {
      errors.push(`${rel}:${lineNo} fondo con token de texto: ${line.trim()}`);
    }
    if (/(^|\s)color:\s*[^;]*var\(--bg-/.test(line)) {
      errors.push(`${rel}:${lineNo} texto con token de superficie: ${line.trim()}`);
    }
    if (/(^|\s)border[^:]*:\s*[^;]*var\(--text-/.test(line)) {
      errors.push(`${rel}:${lineNo} borde con token de texto: ${line.trim()}`);
    }
  });
}

for (const variable of usedVars) {
  if (!definedVars.has(variable)) {
    errors.push(`Token usado pero no definido: ${variable}`);
  }
}

if (errors.length) {
  console.error(`\n✖ ${errors.length} problema(s) de estilo:\n`);
  for (const error of errors) console.error('  ' + error);
  process.exit(1);
}

console.log(`✔ Estilos OK: ${files.length} archivos, ${definedVars.size} tokens.`);
