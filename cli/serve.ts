import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export interface Server {
  url: string;
  close: () => Promise<void>;
}

function extractUrlPath(rawUrl: string | undefined): string {
  const decoded = decodeURIComponent(rawUrl?.split('?')[0] || '/');
  return decoded.endsWith('/') ? `${decoded}index.html` : decoded;
}

function isFile(filePath: string): boolean {
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
}

function isDirectory(filePath: string): boolean {
  return fs.existsSync(filePath) && fs.statSync(filePath).isDirectory();
}

function resolveFilePath(webAssetsDir: string, urlPath: string): string | null {
  const basePath = path.join(webAssetsDir, urlPath);

  if (isFile(basePath)) {
    return basePath;
  }

  const indexPath = path.join(basePath, 'index.html');
  if (isDirectory(basePath) && isFile(indexPath)) {
    return indexPath;
  }

  const htmlPath = `${basePath}.html`;
  if (!path.extname(basePath) && isFile(htmlPath)) {
    return htmlPath;
  }

  return null;
}

function contentTypeFor(filePath: string): string {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function sendError(res: http.ServerResponse, status: number, body: string): void {
  res.writeHead(status, { 'Content-Type': 'text/plain' });
  res.end(body);
}

function handleRequest(webAssetsDir: string, req: http.IncomingMessage, res: http.ServerResponse): void {
  const filePath = resolveFilePath(webAssetsDir, extractUrlPath(req.url));
  
  if (!filePath) {
    return sendError(res, 404, 'Not Found');
  }

  const stats = fs.statSync(filePath);
  res.writeHead(200, {
    'Content-Type': contentTypeFor(filePath),
    'Content-Length': stats.size,
  });

  const stream = fs.createReadStream(filePath);
  stream.pipe(res);
  stream.on('error', () => {
    if (!res.headersSent) {
      sendError(res, 500, 'Internal Server Error');
    } else {
      res.end();
    }
  });
}

export function startServer(webAssetsDir: string): Promise<Server> {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => handleRequest(webAssetsDir, req, res));

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      resolve({
        url: `http://127.0.0.1:${port}`,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });

    server.on('error', reject);
  });
}
