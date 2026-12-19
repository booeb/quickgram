/* Quickgram — lightweight Node backend (built-in modules only, no npm deps)
   - Serves the static app (index.html, css/, js/, img/)
   - /ws    — WebSocket hub (hand-implemented RFC 6455, text frames)
   - /api/health, /api/state, /api/broadcast — small REST helpers
   - Chat messages are persisted to data/store.json (JSON, safe append/overwrite)
   Usage: node server.js   (PORT env var optional, default 8720)
*/
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8720;
const DATA_DIR = path.join(ROOT, 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

/* ---------------- data store (JSON file, guarded) ---------------- */

const store = { messages: [], presence: {} };

function loadStore() {
  try {
    const raw = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
    if (raw && typeof raw === 'object') {
      if (Array.isArray(raw.messages)) store.messages = raw.messages;
      if (raw.presence && typeof raw.presence === 'object') store.presence = raw.presence;
    }
  } catch { /* first run — start empty */ }
}
function saveStore() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
  } catch (e) {
    console.warn('[store] save failed:', e.message);
  }
}
loadStore();

/* ---------------- static file serving ---------------- */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8'
};

function serveStatic(req, res) {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch { urlPath = '/'; }
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.resolve(ROOT, urlPath.replace(/^\/+/, ''));
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

/* ---------------- minimal WebSocket (RFC 6455, text frames) ---------------- */

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const clients = new Set();

function wsAccept(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key || (req.headers.upgrade || '').toLowerCase() !== 'websocket') {
    socket.destroy(); return;
  }
  const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
  socket.write(
    'HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n'
  );

  const conn = { socket, buf: Buffer.alloc(0), id: 'qg_' + Math.random().toString(36).slice(2, 10) };
  clients.add(conn);
  console.log('[ws] client joined: ' + conn.id + ' (total ' + clients.size + ')');

  socket.on('data', (chunk) => {
    conn.buf = Buffer.concat([conn.buf, chunk]);
    for (;;) {
      if (conn.buf.length < 2) return;
      const len0 = conn.buf[1] & 0x7f;
      const masked = (conn.buf[1] & 0x80) !== 0;
      let offset = 2, len = len0;
      if (len0 === 126) {
        if (conn.buf.length < 4) return;
        len = conn.buf.readUInt16BE(2); offset = 4;
      } else if (len0 === 127) {
        if (conn.buf.length < 10) return;
        len = Number(conn.buf.readBigUInt64BE(2)); offset = 10;
      }
      let maskKey = null;
      if (masked) {
        if (conn.buf.length < offset + 4) return;
        maskKey = conn.buf.subarray(offset, offset + 4); offset += 4;
      }
      if (conn.buf.length < offset + len) return;
      const opcode = conn.buf[0] & 0x0f;
      let payload = conn.buf.subarray(offset, offset + len);
      conn.buf = conn.buf.subarray(offset + len);
      if (masked) {
        const un = Buffer.alloc(len);
        for (let i = 0; i < len; i++) un[i] = payload[i] ^ maskKey[i % 4];
        payload = un;
      }
      if (opcode === 0x8) { // close
        try { wsSend(conn, { type: 'close' }); } catch {}
        socket.end();
        clients.delete(conn);
        console.log('[ws] client left: ' + conn.id);
        return;
      } else if (opcode === 0x9) { // ping → pong
        wsSendPong(conn);
      } else if (opcode === 0xa) {
        /* pong from client — nothing to do */
      } else if (opcode === 0x1 || opcode === 0x2) { // text / binary data message
        let text;
        try { text = payload.toString('utf8'); } catch { continue; }
        let msg;
        try { msg = JSON.parse(text); } catch { console.warn('[ws] non-JSON frame from ' + conn.id); continue; }
        handleWsMessage(conn, msg);
      }
      if (conn.buf.length === 0) conn.buf = Buffer.alloc(0);
    }
  });
  socket.on('close', () => clients.delete(conn));
  socket.on('error', (e) => console.warn('[ws] socket error:', e.message));

  // welcome + current state snapshot
  wsSend(conn, { type: 'welcome', id: conn.id, time: Date.now() });
  wsSend(conn, { type: 'store', store: publicStore() });
  wsBroadcast({ type: 'presence', presence: publicStore().presence }, conn);
}

function wsSend(conn, obj) {
  const data = Buffer.from(JSON.stringify(obj), 'utf8');
  let header;
  if (data.length < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81; header[1] = data.length;
  } else if (data.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81; header[1] = 126;
    header.writeUInt16BE(data.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81; header[1] = 127;
    header.writeBigUInt64BE(BigInt(data.length), 2);
  }
  conn.socket.write(Buffer.concat([header, data]));
}

function wsSendPong(conn) {
  const header = Buffer.alloc(2);
  header[0] = 0x8a; header[1] = 0;
  conn.socket.write(header);
}

function wsBroadcast(obj, except) {
  const data = JSON.stringify(obj);
  for (const c of clients) {
    if (c === except) continue;
    try { wsSend(c, obj === data ? JSON.parse(data) : obj); } catch {}
  }
}

/* ---------------- message handling ---------------- */

function publicStore() {
  return {
    messages: store.messages,
    presence: store.presence,
    clients: clients.size
  };
}

function handleWsMessage(conn, msg) {
  if (!msg || typeof msg !== 'object') return;
  switch (msg.type) {
    case 'msg': {
      if (typeof msg.cid !== 'string' || typeof msg.text !== 'string') {
        console.warn('[ws] invalid msg frame from ' + conn.id);
        break;
      }
      if (!msg.cid || msg.cid.length > 128 || msg.text.length > 10000) {
        console.warn('[ws] oversized msg frame from ' + conn.id);
        break;
      }
      // persistent chat message — store, then relay to everyone else
      const rec = {
        id: typeof msg.id === 'string' && msg.id.length <= 128
          ? msg.id
          : ('s' + Date.now() + Math.random().toString(36).slice(2, 6)),
        cid: msg.cid,
        from: typeof msg.from === 'string' ? msg.from.slice(0, 128) : '',
        text: msg.text,
        kind: typeof msg.kind === 'string' ? msg.kind.slice(0, 32) : 'text',
        t: typeof msg.t === 'number' || typeof msg.t === 'string' ? msg.t : Date.now(),
        edited: msg.edited ? 1 : 0,
        pinned: msg.pinned ? 1 : 0,
        reactions: msg.reactions || [],
        draft: false,
        scheduled: msg.scheduled || null
      };
      store.messages.push(rec);
      if (store.messages.length > 2000) store.messages.splice(0, store.messages.length - 2000);
      saveStore();
      wsBroadcast({ type: 'msg', msg: rec, conn: conn.id }, conn);
      break;
    }
    case 'msg-update': {
      if (typeof msg.id !== 'string' || typeof msg.cid !== 'string') break;
      if (msg.text !== undefined && (typeof msg.text !== 'string' || msg.text.length > 10000)) break;
      // edit / pin / reaction sync — update stored record, relay to others
      const target = store.messages.find(m => m.id === msg.id && m.cid === msg.cid);
      if (target) {
        if (msg.text !== undefined) { target.text = msg.text; target.edited = 1; }
        if (msg.pinned !== undefined) target.pinned = msg.pinned ? 1 : 0;
        if (msg.reactions) target.reactions = msg.reactions;
        saveStore();
      }
      wsBroadcast({ type: 'msg-update', id: msg.id, cid: msg.cid, text: msg.text, pinned: msg.pinned, reactions: msg.reactions, conn: conn.id }, conn);
      break;
    }
    case 'typing': {
      if (typeof msg.cid !== 'string') break;
      wsBroadcast({ type: 'typing', cid: msg.cid, name: msg.name, conn: conn.id }, conn);
      break;
    }
    case 'presence': {
      if (typeof msg.id !== 'string' && typeof msg.id !== 'undefined') break;
      store.presence[msg.id || conn.id] = {
        lastSeen: Date.now(),
        online: msg.online !== false
      };
      saveStore();
      wsBroadcast({ type: 'presence', presence: store.presence, conn: conn.id }, conn);
      break;
    }
    case 'broadcast': {
      // generic relay for app-defined events (stories, channel posts, etc.)
      wsBroadcast(Object.assign({ type: 'broadcast', conn: conn.id }, msg.payload || {}), conn);
      break;
    }
    default:
      console.warn('[ws] unknown message type:', msg.type);
  }
}

/* ---------------- server ---------------- */

const server = http.createServer((req, res) => {
  const requestUrl = (req.url || '/').split('?')[0];
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (requestUrl === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, clients: clients.size, uptime: process.uptime() }));
    return;
  }
  if (requestUrl === '/api/state') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(publicStore()));
    return;
  }
  if (requestUrl === '/api/broadcast' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => {
      let payload = {};
      try { payload = JSON.parse(body || '{}'); } catch { payload = { raw: body }; }
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'payload must be a JSON object' }));
        return;
      }
      const fake = { socket: null, buf: Buffer.alloc(0), id: 'rest' };
      wsBroadcast({ type: 'broadcast', payload }, fake);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, delivered: clients.size }));
    });
    return;
  }
  serveStatic(req, res);
});

server.on('upgrade', (req, socket) => {
  if ((req.url || '').split('?')[0] === '/ws') wsAccept(req, socket);
  else socket.destroy();
});

// keepalive pings every 30s
setInterval(() => {
  for (const c of clients) {
    try {
      const h = Buffer.alloc(2);
      h[0] = 0x89; h[1] = 0;
      c.socket.write(h);
    } catch { clients.delete(c); }
  }
}, 30000).unref();

server.listen(PORT, '0.0.0.0', () => {
  console.log('Quickgram backend listening on http://localhost:' + PORT);
  console.log('  websocket hub:  ws://localhost:' + PORT + '/ws');
  console.log('  REST: /api/health, /api/state, /api/broadcast');
});
