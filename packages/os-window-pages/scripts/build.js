import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageDir = path.resolve(__dirname, '..');
const srcDir = path.join(packageDir, 'src');
const staticDir = path.join(packageDir, 'static');
const distDir = path.join(packageDir, 'dist');

const require = createRequire(import.meta.url);

function resolveOsWindowDir() {
  try {
    return path.dirname(require.resolve('os-window/package.json'));
  } catch {
    const monorepoPath = path.resolve(packageDir, '../os-window');
    if (fs.existsSync(path.join(monorepoPath, 'main.js'))) {
      return monorepoPath;
    }
    throw new Error('Could not resolve os-window package');
  }
}

function copyJsFilesRecursive(fromDir, toDir) {
  fs.mkdirSync(toDir, { recursive: true });
  for (const entry of fs.readdirSync(fromDir, { withFileTypes: true })) {
    const srcPath = path.join(fromDir, entry.name);
    const destPath = path.join(toDir, entry.name);
    if (entry.isDirectory()) {
      copyJsFilesRecursive(srcPath, destPath);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function build() {
  const pageVersion = process.env.OSW_PAGE_VERSION
    || process.env.NUXT_ENV_GTM_OSW_PAGE_VERSION
    || 'dev';

  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  // Copy source files (HTML, CSS, ES modules)
  fs.cpSync(srcDir, distDir, { recursive: true });

  // Inject OSW_PAGE_VERSION into dist/js/config.js
  const configPath = path.join(distDir, 'js', 'config.js');
  if (fs.existsSync(configPath)) {
    const configSource = fs.readFileSync(configPath, 'utf8');
    const updatedConfig = configSource.replace(
      '\'__OSW_PAGE_VERSION__\'',
      JSON.stringify(pageVersion),
    );
    fs.writeFileSync(configPath, updatedConfig, 'utf8');
  }

  // Copy static assets (img, CNAME, robots.txt)
  if (fs.existsSync(staticDir)) {
    fs.cpSync(staticDir, distDir, { recursive: true });
  }

  // Ensure .nojekyll exists for GitHub Pages
  fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

  // Copy Pico CSS
  const picoCssPath = require.resolve('@picocss/pico/css/pico.min.css');
  const picoDestDir = path.join(distDir, 'vendor', 'pico');
  fs.mkdirSync(picoDestDir, { recursive: true });
  fs.copyFileSync(picoCssPath, path.join(picoDestDir, 'pico.min.css'));

  // Copy os-window Web Component ES modules
  const osWindowDir = resolveOsWindowDir();
  const osWindowDestDir = path.join(distDir, 'vendor', 'os-window');
  fs.mkdirSync(osWindowDestDir, { recursive: true });
  fs.copyFileSync(
    path.join(osWindowDir, 'main.js'),
    path.join(osWindowDestDir, 'main.js'),
  );
  copyJsFilesRecursive(
    path.join(osWindowDir, 'lib'),
    path.join(osWindowDestDir, 'lib'),
  );

  console.log(`Built os-window-pages (version: ${pageVersion}) -> ${distDir}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  build();
}
