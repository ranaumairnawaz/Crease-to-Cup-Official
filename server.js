'use strict';

const path = require('path');
const express = require('express');

const app = express();
const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

app.disable('x-powered-by');

app.use((req, res, next) => {
  const reqPath = req.path || '';
  if (
    BLOCKED_FILES.has(reqPath) ||
    reqPath === '/node_modules' ||
    reqPath.startsWith('/node_modules/') ||
    reqPath.split('/').some((seg) => seg.startsWith('.') && seg.length > 1)
  ) {
    return res.status(404).end();
  }
  next();
});

app.use(
  express.static(ROOT, {
    dotfiles: 'ignore',
    index: 'index.html',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.webmanifest')) {
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      } else if (filePath.endsWith('.m4a')) {
        res.setHeader('Content-Type', 'audio/mp4');
      }
      if (
        filePath.endsWith('sw.js') ||
        filePath.endsWith('index.html') ||
        filePath.endsWith('.js') ||
        filePath.endsWith('.css') ||
        filePath.endsWith('.m4a') ||
        filePath.endsWith('manifest.json')
      ) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

app.use((req, res) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    const ext = path.extname(req.path || '');
    if (!ext) {
      return res.sendFile(path.join(ROOT, 'index.html'));
    }
  }
  res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Crease to Cap running at http://${HOST}:${PORT}`);
});
