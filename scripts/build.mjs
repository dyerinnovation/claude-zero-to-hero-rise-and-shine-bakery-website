// Builds the website.
// It adds the same header and footer to every page in pages/,
// and writes the finished website into site/.

import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const header = `
  <header class="site-header">
    <a class="site-name" href="/index.html">Rise and Shine Bakery</a>
    <nav class="site-nav" aria-label="Main menu">
      <ul>
        <li><a href="/index.html">Home</a></li>
        <li><a href="/services.html">Menu and Prices</a></li>
        <li><a href="/about.html">About</a></li>
        <li><a href="/order.html">Custom Orders</a></li>
      </ul>
    </nav>
  </header>
`;

const footer = `
  <footer class="site-footer">
    <p>Rise and Shine Bakery</p>
    <p><a href="/order.html">Custom Orders</a></p>
  </footer>
`;

// Start with an empty site folder, so a deleted page doesn't stay behind.
await rm('site', { recursive: true, force: true });
await mkdir('site');
await cp('styles', 'site/styles', { recursive: true });

// Find every page, including pages in folders inside pages/.
const files = await readdir('pages', { recursive: true });
const pages = files.filter((file) => file.endsWith('.html'));

for (const page of pages) {
  let html = await readFile(join('pages', page), 'utf8');

  html = html.replace('<body>', '<body>\n' + header);
  html = html.replace('</body>', footer + '\n</body>');

  // Point to the stylesheet from where the page is, so the page
  // also looks right when you open its file without npm run dev.
  const foldersDeep = page.split(/[\\/]/).length - 1;
  html = html.replace('href="/styles/', 'href="' + '../'.repeat(foldersDeep) + 'styles/');

  const finished = join('site', page);
  await mkdir(dirname(finished), { recursive: true });
  await writeFile(finished, html);
}

console.log(`Built ${pages.length} pages into site/`);
