#!/usr/bin/env node
// Local preview server for the published folder, docs/.
// Node standard library only: no install, no build, no dependency.
//
//   npm start
//   PORT=4000 npm start
//   node scripts/serve.mjs --port 4000
//
// The server mirrors the headers in nginx.conf so that a content security
// policy mistake shows up locally instead of only on GitHub Pages.

import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', 'docs');

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.svg', 'image/svg+xml'],
  ['.ico', 'image/x-icon'],
  ['.woff2', 'font/woff2'],
  ['.xml', 'application/xml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.md', 'text/markdown; charset=utf-8'],
]);

const securityHeaders = {
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cache-Control': 'no-store',
};

const notFoundPage = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Not found</title>
  </head>
  <body>
    <h1>404</h1>
    <p>This path is not part of the site.</p>
    <p><a href="/">Back to the page</a></p>
  </body>
</html>`;

function send(res, status, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    ...securityHeaders,
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function hasDotSegment(pathname) {
  return pathname
    .split('/')
    .filter(Boolean)
    .some((segment) => segment.startsWith('.'));
}

export function createHandler(root = defaultRoot) {
  const rootDirectory = resolve(root);

  return async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      send(response, 405, 'Method not allowed');
      return;
    }

    let pathname;

    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      send(response, 400, 'Bad request');
      return;
    }

    if (pathname.includes('\0') || hasDotSegment(pathname)) {
      send(response, 404, notFoundPage, 'text/html; charset=utf-8');
      return;
    }

    let filePath = normalize(join(rootDirectory, pathname));

    if (filePath !== rootDirectory && !filePath.startsWith(rootDirectory + sep)) {
      send(response, 404, notFoundPage, 'text/html; charset=utf-8');
      return;
    }

    try {
      let information = await stat(filePath);

      if (information.isDirectory()) {
        filePath = join(filePath, 'index.html');
        information = await stat(filePath);
      }

      if (!information.isFile()) {
        throw new Error('not a file');
      }

      const headers = {
        ...securityHeaders,
        'Content-Type':
          contentTypes.get(extname(filePath).toLowerCase()) ?? 'application/octet-stream',
        'Content-Length': information.size,
      };

      response.writeHead(200, headers);

      if (request.method === 'HEAD') {
        response.end();
        return;
      }

      createReadStream(filePath).pipe(response);
    } catch {
      send(response, 404, notFoundPage, 'text/html; charset=utf-8');
    }
  };
}

export function startServer({ port = 8080, host = '127.0.0.1', root = defaultRoot } = {}) {
  const server = createServer(createHandler(root));

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Try PORT=4000 npm start.`);
    } else {
      console.error(error.message);
    }
    process.exitCode = 1;
  });

  server.listen(port, host, () => {
    const bound = server.address().port;
    console.log('');
    console.log('Pankti corporate site');
    console.log(`  http://localhost:${bound}/`);
    console.log(`  serving ${root}`);
    console.log('  press Ctrl+C to stop');
    console.log('');
  });

  return server;
}

function readPort() {
  const index = process.argv.indexOf('--port');

  if (index !== -1 && process.argv[index + 1]) {
    return Number(process.argv[index + 1]);
  }

  if (process.env.PORT) {
    return Number(process.env.PORT);
  }

  return 8080;
}

const isEntryPoint = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  const port = readPort();

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error('Port must be a number between 0 and 65535.');
    process.exit(1);
  }

  startServer({ port });
}
