My Website
==========

This is the website of Rise and Shine Bakery, a fictional neighborhood bakery in Sacramento.
It is plain HTML, CSS and Node.js, so there is nothing extra to install.

## What You Need

Node.js 22 or later. To check, run `node --version`.

## The Commands

| Command | What It Does |
|---|---|
| `npm run dev` | Builds the website, shows it at http://localhost:3000, and builds again when you change a file. The order form works too. Press Control+C to stop. |
| `npm test` | Builds the website, then runs every test in `tests/` |
| `npm run build` | Builds the website into `site/` |

## The Folders

| Folder or File | What Is Inside |
|---|---|
| `pages/` | The four pages: home, Menu and Prices, About and Custom Orders |
| `styles/site.css` | Every color and style, with the four brand colors at the top |
| `scripts/build.mjs` | Adds the same header and footer to every page, and writes the finished website |
| `scripts/dev.mjs` | Runs the website on your own computer |
| `server/order.mjs` | Receives the order form. This code runs on the server, not in the visitor's browser. |
| `tests/` | The checks that `npm test` runs |
| `content/copy/` | The words for each page |
| `docs/` | The business brief, the requirements, the brand voice, and the one-page website from Part 1 |
| `site/` | The finished website. The build makes this folder, so change `pages/` or `styles/` instead. |

Some videos show this folder's old name, `netlify`. It's the same code: `netlify/functions/order.mjs` is now `server/order.mjs`.
