/**
 * ULARZZ Live LAN Server (Express + Socket.IO + offline QRCode)
 * - Halaman Peserta (HP):  http://<IP-laptop>:3000/
 * - Layar Host / TV:       http://<IP-laptop>:3000/host
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server } from 'socket.io';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const HOST = '0.0.0.0';
const PORT = Number(process.env.PORT) || 3000;

function getLocalLanIp() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const [name, list] of Object.entries(interfaces)) {
    if (!list) continue;
    for (const iface of list) {
      if (iface.family !== 'IPv4' || iface.internal) continue;
      const lower = name.toLowerCase();
      const isVirtual = /^(utun|awdl|llw|bridge|docker|vmnet|vboxnet|tailscale|veth|lo)/.test(lower);
      const isPreferredName = /^(en0|en1|wlan|wi-fi|wifi|eth|ethernet)/.test(lower);
      const isPrivateLan =
        iface.address.startsWith('192.168.') ||
        iface.address.startsWith('10.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(iface.address);

      let priority = 0;
      if (!isVirtual) priority += 4;
      if (isPrivateLan) priority += 2;
      if (isPreferredName) priority += 2;

      candidates.push({ address: iface.address, priority });
    }
  }

  candidates.sort((a, b) => b.priority - a.priority);
  return candidates.length > 0 ? candidates[0].address : '127.0.0.1';
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  pingInterval: 5000,
  pingTimeout: 10000,
});

const lanIp = getLocalLanIp();
const joinUrl = `http://${lanIp}:${PORT}`;
const hostUrl = `http://${lanIp}:${PORT}/host`;

let cachedQrDataUrl = null;
async function getQrDataUrl() {
  if (!cachedQrDataUrl) {
    cachedQrDataUrl = await QRCode.toDataURL(joinUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#231A12',
        light: '#FFFDF9',
      },
    });
  }
  return cachedQrDataUrl;
}

// Authoritative room state for the local LAN session
const remotePlayers = new Map(); // id -> { id, name, colorIndex, connected, socketId, joinedAt }
let hostState = {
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
};

function getRoomPayload() {
  const list = Array.from(remotePlayers.values())
    .sort((a, b) => a.joinedAt - b.joinedAt)
    .map(({ id, name, colorIndex, connected }) => ({
      id,
      name,
      colorIndex,
      connected,
    }));
  return {
    remotePlayers: list,
    hostState,
  };
}

function broadcastRoom() {
  io.emit('room:update', getRoomPayload());
}

// API info endpoint (used by React app to detect Live LAN mode & fetch offline QR Code)
app.get('/api/live/info', async (_req, res) => {
  try {
    const qrDataUrl = await getQrDataUrl();
    res.set('Cache-Control', 'no-store');
    res.json({
      liveAvailable: true,
      port: PORT,
      lanIp,
      joinUrl,
      hostUrl,
      localHostUrl: `http://localhost:${PORT}/host`,
      qrDataUrl,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Gagal membuat QR Code.' });
  }
});

// Serve built production bundle from dist/
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

// SPA fallback for `/` (Peserta HP) and `/host` (Layar Host / TV)
app.get(['/', '/host'], (_req, res) => {
  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.status(503).send('Folder dist/ belum tersedia. Jalankan "npm run live" terlebih dahulu.');
    return;
  }
  res.set('Cache-Control', 'no-cache');
  res.sendFile(indexPath);
});

// Socket.IO real-time room synchronization
io.on('connection', (socket) => {
  // Send immediate snapshot on connect
  socket.emit('room:update', getRoomPayload());

  socket.on('host:register', () => {
    socket.join('hosts');
    socket.emit('room:update', getRoomPayload());
  });

  socket.on('host:state', (nextHostState) => {
    if (nextHostState && typeof nextHostState === 'object') {
      hostState = nextHostState;
      broadcastRoom();
    }
  });

  socket.on('host:remove_player', ({ playerId } = {}) => {
    if (!playerId) return;
    remotePlayers.delete(String(playerId));
    broadcastRoom();
  });

  socket.on('player:join', (payload = {}, ack) => {
    const respond = typeof ack === 'function' ? ack : () => {};
    const existingId = payload.playerId ? String(payload.playerId) : '';
    const name = String(payload.name || '').trim().slice(0, 16);
    const colorIndex = Math.max(0, Math.min(9, Number(payload.colorIndex) || 0));

    // Reconnect existing player session seamlessly
    if (existingId && remotePlayers.has(existingId)) {
      const existing = remotePlayers.get(existingId);
      existing.connected = true;
      existing.socketId = socket.id;
      socket.data.playerId = existingId;
      broadcastRoom();
      return respond({
        ok: true,
        player: { id: existing.id, name: existing.name, colorIndex: existing.colorIndex },
      });
    }

    if (!name) {
      return respond({ ok: false, error: 'Isi nama panggilan terlebih dahulu.' });
    }
    if (hostState.screen === 'game') {
      return respond({
        ok: false,
        error: 'Permainan sudah dimulai. Tunggu ronde selesai atau minta Host kembali ke Lobby.',
      });
    }
    if (remotePlayers.size >= 10) {
      return respond({ ok: false, error: 'Room sudah penuh (maksimal 10 pemain).' });
    }

    const dup = Array.from(remotePlayers.values()).some(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    );
    if (dup) {
      return respond({
        ok: false,
        error: `Nama "${name}" sudah dipakai pemain lain. Gunakan panggilan berbeda.`,
      });
    }

    const id = `remote_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const player = {
      id,
      name,
      colorIndex,
      connected: true,
      socketId: socket.id,
      joinedAt: Date.now(),
    };
    remotePlayers.set(id, player);
    socket.data.playerId = id;
    broadcastRoom();

    return respond({
      ok: true,
      player: { id: player.id, name: player.name, colorIndex: player.colorIndex },
    });
  });

  socket.on('player:leave', ({ playerId } = {}) => {
    const id = String(playerId || socket.data.playerId || '');
    if (id && remotePlayers.has(id)) {
      remotePlayers.delete(id);
      socket.data.playerId = null;
      broadcastRoom();
    }
  });

  socket.on('player:action', ({ playerId, action, payload } = {}, ack) => {
    const respond = typeof ack === 'function' ? ack : () => {};
    const id = String(playerId || socket.data.playerId || '');
    const activePlayer =
      hostState && Array.isArray(hostState.players) && hostState.activePlayerIndex !== null
        ? hostState.players[hostState.activePlayerIndex]
        : null;

    if (!activePlayer || activePlayer.id !== id) {
      return respond({ ok: false, error: 'Sekarang bukan giliran kamu.' });
    }

    io.to('hosts').emit('host:player_action', {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: id,
      action: String(action || ''),
      payload,
    });
    return respond({ ok: true });
  });

  socket.on('disconnect', () => {
    const id = socket.data.playerId;
    if (id && remotePlayers.has(id)) {
      const p = remotePlayers.get(id);
      if (p.socketId === socket.id) {
        p.connected = false;
        broadcastRoom();
      }
    }
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\nPort ${PORT} sedang dipakai proses lain.`);
    console.error(`Tutup server lama (Ctrl+C) atau jalankan dengan port lain: PORT=${PORT + 1} npm run live\n`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, HOST, () => {
  console.log('\nServer ULARZZ Live LAN aktif');
  console.log(`Halaman Peserta (HP) : ${joinUrl}`);
  console.log(`Layar Host / TV      : ${hostUrl}`);
  console.log(`Layar Host (Lokal)   : http://localhost:${PORT}/host`);
  console.log('Tekan Ctrl+C untuk menghentikan server.\n');
});
