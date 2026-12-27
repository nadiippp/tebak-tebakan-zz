/**
 * ULARZZ Live LAN Server (Zero-dependency Node.js HTTP + Server-Sent Events)
 * Serves built dist/ assets and synchronizes Host (laptop/TV) + remote player phones over local Wi-Fi.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// Authoritative room state held in memory for the local villa session
const room = {
  remotePlayers: [], // [{ id, name, colorIndex }]
  hostState: {
    screen: 'setup',
    boardSize: 100,
    phase: 'SPIN',
    turnNumber: 1,
    players: [],
    activePlayerIndex: null,
    selectedCategory: null,
    selectedWeight: null,
    currentQuestion: null,
    lastAnswerCorrect: null,
    lastSelectedIdx: null,
    timerSeconds: 30,
    timerEndsAt: null,
    logs: [],
    winnerId: null,
    toastMessage: null,
  },
};

const sseClients = new Set();

function getLanIPs() {
  const nets = os.networkInterfaces();
  const preferred = [];
  const others = [];
  for (const [iface, addrs] of Object.entries(nets)) {
    for (const addr of addrs || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        if (iface === 'en0' || iface.startsWith('wlan') || iface.startsWith('wi')) {
          preferred.push(addr.address);
        } else {
          others.push(addr.address);
        }
      }
    }
  }
  return [...preferred, ...others];
}

function broadcast(eventName, payload) {
  const msg = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(msg);
    } catch {
      sseClients.delete(res);
    }
  }
}

function broadcastRoom() {
  broadcast('room', {
    remotePlayers: room.remotePlayers,
    hostState: room.hostState,
    connectedClients: sseClients.size,
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 512 * 1024) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Folder dist/ belum tersedia. Jalankan "npm run build" atau "npm run live".');
    return;
  }

  const safePath = path.normalize(pathname === '/' ? '/index.html' : pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath);

  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheHeader = ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheHeader,
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // API: Live server info + detected LAN IPs
  if (req.method === 'GET' && pathname === '/api/live/info') {
    const ips = getLanIPs();
    return sendJson(res, 200, {
      liveAvailable: true,
      port: PORT,
      localUrl: `http://localhost:${PORT}`,
      lanUrls: ips.map((ip) => `http://${ip}:${PORT}`),
      primaryLanUrl: ips.length > 0 ? `http://${ips[0]}:${PORT}` : `http://localhost:${PORT}`,
    });
  }

  // API: Real-time SSE stream
  if (req.method === 'GET' && pathname === '/api/live/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });
    res.write(': connected\n\n');
    sseClients.add(res);

    // Send immediate snapshot to new subscriber
    res.write(
      `event: room\ndata: ${JSON.stringify({
        remotePlayers: room.remotePlayers,
        hostState: room.hostState,
        connectedClients: sseClients.size,
      })}\n\n`
    );

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
    return;
  }

  // API: Remote player joins lobby from phone
  if (req.method === 'POST' && pathname === '/api/live/join') {
    try {
      const body = await readBody(req);
      const name = String(body.name || '').trim().slice(0, 16);
      const colorIndex = Math.max(0, Math.min(9, Number(body.colorIndex) || 0));

      if (!name) {
        return sendJson(res, 400, { error: 'Masukkan nama panggilan terlebih dahulu.' });
      }
      if (room.hostState.screen === 'game') {
        return sendJson(res, 409, {
          error: 'Permainan sudah dimulai. Tunggu ronde berikutnya atau minta Host kembali ke Lobby.',
        });
      }
      if (room.remotePlayers.length >= 10) {
        return sendJson(res, 409, { error: 'Room sudah penuh (maksimal 10 pemain).' });
      }
      const exists = room.remotePlayers.some((p) => p.name.toLowerCase() === name.toLowerCase());
      if (exists) {
        return sendJson(res, 409, {
          error: `Nama "${name}" sudah dipakai pemain lain. Gunakan panggilan berbeda.`,
        });
      }

      const player = {
        id: `remote_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        colorIndex,
      };
      room.remotePlayers.push(player);
      broadcastRoom();
      return sendJson(res, 200, { player });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Permintaan tidak valid.' });
    }
  }

  // API: Player leaves lobby or Host removes a remote player
  if (req.method === 'POST' && pathname === '/api/live/leave') {
    try {
      const body = await readBody(req);
      const id = String(body.playerId || '');
      room.remotePlayers = room.remotePlayers.filter((p) => p.id !== id);
      broadcastRoom();
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Host updates authoritative game state
  if (req.method === 'POST' && pathname === '/api/live/host/state') {
    try {
      const body = await readBody(req);
      if (body && typeof body.hostState === 'object') {
        room.hostState = body.hostState;
        broadcastRoom();
      }
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Active remote player submits category, weight, or answer from their phone
  if (req.method === 'POST' && pathname === '/api/live/player/action') {
    try {
      const body = await readBody(req);
      const playerId = String(body.playerId || '');
      const action = String(body.action || '');
      const payload = body.payload;

      const hs = room.hostState;
      const activePlayer =
        hs && Array.isArray(hs.players) && hs.activePlayerIndex !== null
          ? hs.players[hs.activePlayerIndex]
          : null;

      if (!activePlayer || activePlayer.id !== playerId) {
        return sendJson(res, 403, { error: 'Sekarang bukan giliran kamu.' });
      }

      broadcast('player_action', {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        playerId,
        action,
        payload,
      });

      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Static files from dist/
  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405);
  res.end('Method Not Allowed');
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLanIPs();
  console.log('\n================================================');
  console.log('  ULARZZ Live LAN Server aktif!');
  console.log('================================================');
  console.log(`  Host (Laptop ini)   : http://localhost:${PORT}`);
  if (ips.length > 0) {
    ips.forEach((ip) => {
      console.log(`  Pemain (Wi-Fi sama) : http://${ip}:${PORT}`);
    });
  } else {
    console.log('  Tidak terdeteksi IP Wi-Fi aktif. Sambungkan Wi-Fi/Hotspot dulu.');
  }
  console.log('  Tekan Ctrl+C untuk menghentikan server.');
  console.log('================================================\n');
});
