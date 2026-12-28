import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 5175);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254')) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

function getCertbotOptions() {
  const dirs = [
    'C:\\Certbot\\live\\mediccon-service-portal',
    'C:\\Certbot\\live\\mediccon-lis'
  ];
  for (const dir of dirs) {
    const key = path.join(dir, 'privkey.pem');
    const cert = path.join(dir, 'fullchain.pem');
    if (fs.existsSync(key) && fs.existsSync(cert)) {
      return { key: fs.readFileSync(key), cert: fs.readFileSync(cert), dir };
    }
  }
  return null;
}

function handleRequest(req, res) {
  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);

  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';

  res.writeHead(200, {
    'Content-Type': mime,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable'
  });

  fs.createReadStream(filePath).pipe(res);
}

const ssl = getCertbotOptions();
const lanIp = getLanIp();

if (ssl) {
  https.createServer({ key: ssl.key, cert: ssl.cert }, handleRequest).listen(PORT, '0.0.0.0', () => {
    console.log(`[DU Works x Mediccon Service Portal] HTTPS Production Server LIVE`);
    console.log(`  Local:   https://localhost:${PORT}`);
    console.log(`  Network: https://${lanIp}:${PORT}`);
    console.log(`  SSL Dir: ${ssl.dir}`);
  });
} else {
  http.createServer(handleRequest).listen(PORT, '0.0.0.0', () => {
    console.log(`[DU Works x Mediccon Service Portal] HTTP Production Server LIVE`);
    console.log(`  Local:   http://localhost:${PORT}`);
    console.log(`  Network: http://${lanIp}:${PORT}`);
  });
}