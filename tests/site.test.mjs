// Checks the finished website in site/. npm test builds the website first.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const mainPages = ['index.html', 'services.html', 'about.html', 'order.html'];

for (const page of mainPages) {
  test(`${page} is built`, () => {
    assert.ok(existsSync(join('site', page)), `site/${page} is missing`);
  });
}

const allPages = readdirSync('site', { recursive: true }).filter((file) => file.endsWith('.html'));

for (const page of allPages) {
  const html = readFileSync(join('site', page), 'utf8');

  test(`${page} has one main heading`, () => {
    const headings = html.match(/<h1[\s>]/g) || [];
    assert.equal(headings.length, 1);
  });

  test(`${page} has only links that work`, () => {
    for (const [, link] of html.matchAll(/href="([^"]*)"/g)) {
      // Skip links to other websites, email addresses, phone numbers and places on the same page.
      if (/^(https?:|mailto:|tel:|#)/.test(link)) continue;

      const address = link.split(/[?#]/)[0];
      const file = address.startsWith('/')
        ? join('site', address === '/' ? 'index.html' : address)
        : join('site', dirname(page), address);
      assert.ok(existsSync(file), `${page} links to ${link}, and that page does not exist`);
    }
  });
}
