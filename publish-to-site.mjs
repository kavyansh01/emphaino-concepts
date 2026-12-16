// Copies the three concept projects into the Emphaino site's public/work/<name>/ folder.
// The site serves /work/<name> without a trailing slash, so relative links in each
// index.html are rewritten to absolute /work/<name>/... paths. Run: node publish-to-site.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = process.argv[2] || join(process.env.HOME, 'Projects/emphaino-website/.worktrees/emphaino-website');
const keep = (p) => !/(\.test\.mjs|\.md|\/\.hallmark)(\/|$)/.test(p);

export function absolutise(html, base) {
  const local = (u) => !/^(https?:|mailto:|tel:|data:|#|\/)/.test(u);
  return html
    .replace(/\b(href|src)="([^"]+)"/g, (m, attr, u) => (local(u) ? `${attr}="${base}${u}"` : m))
    .replace(/\bsrcset="([^"]+)"/g, (m, set) => `srcset="${set.split(',').map((part) => {
      const [u, ...rest] = part.trim().split(/\s+/);
      return [local(u) ? base + u : u, ...rest].join(' ');
    }).join(', ')}"`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of ['cafe', 'clinic', 'tutor']) {
    const out = join(site, 'public', 'work', name);
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    cpSync(join(here, name), out, { recursive: true, filter: keep });
    const index = join(out, 'index.html');
    // The site has no /favicon.ico; point the demo at the site's icon so browsers don't request one.
    const html = absolutise(readFileSync(index, 'utf8'), `/work/${name}/`).replace('</head>', '<link rel="icon" href="/icon.svg" type="image/svg+xml">\n</head>');
    writeFileSync(index, html);
    console.log(`copied ${name} -> ${out}`);
  }
}
