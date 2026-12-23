// Shows the website on this computer.
// It builds the website, serves site/ at http://localhost:3000,
// builds again when a file changes, and runs the order form.

import { spawnSync } from 'node:child_process';
import { existsSync, statSync, watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

// Private settings, if you have any, live in .env.
if (existsSync('.env')) process.loadEnvFile('.env');

const port = process.env.PORT || 3000;

const fileTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function build() {
  spawnSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
}

// Send one page, stylesheet or picture from site/.
async function sendFile(address, response) {
  const siteFolder = resolve('site');
  const file = join(siteFolder, address === '/' ? 'index.html' : address);

  if (!file.startsWith(siteFolder + sep) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end('<h1>Page not found</h1><p>404: there is no page at this address.</p>');
    return;
  }

  const type = fileTypes[extname(file)] || 'application/octet-stream';
  response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  response.end(await readFile(file));
}

// Run a function from netlify/functions, the same way Netlify does online.
async function runFunction(name, request, response) {
  const file = join('netlify', 'functions', `${name}.mjs`);
  if (!existsSync(file)) {
    response.writeHead(404);
    response.end('Function not found');
    return;
  }

  const parts = [];
  for await (const part of request) parts.push(part);

  // The number at the end makes Node.js load the file again after you change it.
  const code = await import(`${pathToFileURL(file)}?changed=${statSync(file).mtimeMs}`);
  const answer = await code.default(
    new Request(`http://localhost:${port}${request.url}`, {
      method: request.method,
      headers: request.headers,
      body: parts.length > 0 ? Buffer.concat(parts) : undefined,
    }),
  );

  response.writeHead(answer.status, Object.fromEntries(answer.headers));
  response.end(Buffer.from(await answer.arrayBuffer()));
}

const server = createServer(async (request, response) => {
  try {
    const address = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const functionName = address.match(/^\/\.netlify\/functions\/([\w-]+)$/)?.[1];

    if (functionName) await runFunction(functionName, request, response);
    else await sendFile(address, response);
  } catch (error) {
    console.error(error);
    if (!response.headersSent) response.writeHead(500);
    response.end('Something went wrong. The terminal shows the error.');
  }
});

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error(`Something else is already using http://localhost:${port}. Stop it, then try again.`);
  process.exit(1);
});

build();

// One save can report several changes, so wait a moment and build once.
let waiting;
for (const folder of ['pages', 'styles', 'scripts']) {
  watch(folder, { recursive: true }, () => {
    clearTimeout(waiting);
    waiting = setTimeout(build, 100);
  });
}

server.listen(port, 'localhost', () => {
  console.log(`Your website is at http://localhost:${port}`);
  console.log('Press Control+C to stop.');
});
