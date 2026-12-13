import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const docsDir = path.join(root, 'docs');

execSync('npx vite build', {
  stdio: 'inherit',
  env: { ...process.env, VITE_SINGLEFILE: '1', VITE_BASE_PATH: '/' },
});

const htmlPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const assetsDir = path.join(distDir, 'assets');
const assetFiles = fs.readdirSync(assetsDir);

const cssFile = assetFiles.find((f) => f.endsWith('.css'));
const jsFile = assetFiles.find((f) => f.startsWith('index-') && f.endsWith('.js'));

if (!cssFile || !jsFile) {
  throw new Error('Expected CSS and JS bundle files in dist/assets');
}

const cssContent = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
const jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8');

const appleIconB64 = fs
  .readFileSync(path.join(root, 'public', 'apple-touch-icon.png'))
  .toString('base64');
const svgIconB64 = fs
  .readFileSync(path.join(root, 'public', 'icon.svg'))
  .toString('base64');

// Use function replacers so '$' patterns inside minified JS/CSS are never interpreted
html = html.replace(
  /<link rel="stylesheet"[^>]*href="[^"]*\.css"[^>]*>/,
  () => `<style>${cssContent}</style>`
);

html = html.replace(
  /<script type="module"[^>]*src="[^"]*\.js"[^>]*><\/script>/,
  () => ''
);

html = html.replace(
  '</body>',
  () =>
    `<script type="module">${jsContent.replace(/<\/script>/gi, '<\\/script>')}</script>\n</body>`
);

html = html.replace(
  /<link rel="apple-touch-icon"[^>]*>/,
  () => `<link rel="apple-touch-icon" href="data:image/png;base64,${appleIconB64}" />`
);

html = html.replace(
  /<link rel="icon"[^>]*>/,
  () => `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${svgIconB64}" />`
);

html = html.replace(/<link rel="manifest"[^>]*>/g, () => '');

fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(root, 'public', 'github-index.html'), html, 'utf8');
console.log(
  `Generated standalone docs/index.html & public/github-index.html (${Math.round(html.length / 1024)} KB)`
);
