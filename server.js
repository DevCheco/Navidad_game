const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 3000;
const GAME_FILE = path.join(__dirname, 'arbol-de-navidad-3d.html');
const VIDEOS_DIR = path.join(__dirname, 'videos');
const STATIC_FILES = {
  '/': { file: GAME_FILE, type: 'text/html; charset=utf-8' },
  '/arbol-de-navidad-3d.html': { file: GAME_FILE, type: 'text/html; charset=utf-8' },
  '/css/style.css': { file: path.join(__dirname, 'css', 'style.css'), type: 'text/css; charset=utf-8' },
  '/js/game.js': { file: path.join(__dirname, 'js', 'game.js'), type: 'text/javascript; charset=utf-8' },
  '/js/vendor/three.min.js': { file: path.join(__dirname, 'js', 'vendor', 'three.min.js'), type: 'text/javascript; charset=utf-8' },
  // Canciones navideñas
  '/canciones/01.mp3': { file: path.join(__dirname, 'canciones', '01.mp3'), type: 'audio/mpeg' }
};
const MAX_PLAYERS = 8;
const ROOM_CODE_LENGTH = 5;
const rooms = new Map();
const validEmotes = new Set(['dance', 'laugh', 'kiss', 'wave']);
const validDoors = new Set([
  'entrada principal',
  'sala y cocina',
  'sala y pasillo',
  'cocina y pasillo',
  'dormitorio oeste',
  'dormitorio este',
  'baño'
]);
const spawns = [
  { x: -7, y: 0, z: 10.5 },
  { x: -6, y: 0, z: 10.5 },
  { x: -8, y: 0, z: 10.5 },
  { x: -7, y: 0, z: 11.5 }
];

function send(socket, message) {
  if (socket.readyState === 1) socket.send(JSON.stringify(message));
}

function broadcast(room, message, exceptId) {
  for (const player of room.players.values()) {
    if (player.id !== exceptId) send(player.socket, message);
  }
}

function createRoomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = Array.from({ length: ROOM_CODE_LENGTH }, () => alphabet[Math.random() * alphabet.length | 0]).join('');
  } while (rooms.has(code));
  return code;
}

function cleanName(value) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 18) || 'Jugador'
    : 'Jugador';
}

function cleanColor(value) {
  return Number.isInteger(value) ? Math.max(0, Math.min(0xffffff, value)) : null;
}

function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function finite(value, min, max) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : null;
}

function cleanState(state) {
  if (!state || typeof state !== 'object') return null;
  const x = finite(state.x, -13.5, 13.5);
  const y = finite(state.y, 0, 2.5);
  const z = finite(state.z, -11.5, 20);
  const yaw = finite(state.yaw, -1000, 1000);
  if ([x, y, z, yaw].some(value => value === null)) return null;
  return { x, y, z, yaw, view: state.view === 'third' ? 'third' : 'first' };
}

function cleanItem(item) {
  if (!item || typeof item !== 'object' || typeof item.id !== 'string' || item.id.length > 64) return null;
  if (!Number.isInteger(item.tool) || item.tool < 0 || item.tool > 7 || !item.position) return null;
  const position = {
    x: finite(item.position.x, -14, 14),
    y: finite(item.position.y, 0, 5),
    z: finite(item.position.z, -12, 21)
  };
  if (Object.values(position).some(value => value === null)) return null;
  let normal = null;
  if (item.normal && typeof item.normal === 'object') {
    normal = {
      x: finite(item.normal.x, -1, 1),
      y: finite(item.normal.y, -1, 1),
      z: finite(item.normal.z, -1, 1)
    };
    if (Object.values(normal).some(value => value === null)) return null;
  }
  const branchIndex = Number.isInteger(item.branchIndex) && item.branchIndex >= 0 && item.branchIndex < 4
    ? item.branchIndex
    : null;
  if (item.tool <= 5 && branchIndex === null) return null;
  return { id: item.id, tool: item.tool, position, normal, branchIndex };
}

function rejectEvent(socket, message) {
  send(socket, { type: 'error', message });
}

function handleJoin(socket, message) {
  if (socket.player) {
    rejectEvent(socket, 'Ya estás conectado a una sala.');
    return;
  }
  const action = message.action;
  let code = typeof message.room === 'string' ? message.room.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) : '';
  let room;
  if (action === 'create') {
    code = createRoomCode();
    room = { code, players: new Map(), hostId: null, game: { mission: 0, doors: {}, items: new Map() } };
    rooms.set(code, room);
  } else if (action === 'join') {
    room = rooms.get(code);
  }
  if (!room) {
    rejectEvent(socket, 'No existe esa sala. Revisa el código o crea una sala nueva.');
    return;
  }
  if (room.players.size >= MAX_PLAYERS) {
    rejectEvent(socket, 'La sala está llena.');
    return;
  }
  const id = randomUUID();
  const look = {
    gender: oneOf(message.gender, ['male', 'female'], 'female'),
    hat: oneOf(message.hat, ['red', 'gold', 'none'], 'red'),
    shirtColor: cleanColor(message.shirtColor) ?? 0x3a7bd6,
    shirtStyle: oneOf(message.shirtStyle, ['lisa', 'rayas', 'sudadera'], 'lisa'),
    pantsColor: cleanColor(message.pantsColor) ?? 0x303b4b,
    pantsStyle: oneOf(message.pantsStyle, ['largo', 'corto', 'falda'], 'largo'),
    shoeColor: cleanColor(message.shoeColor) ?? 0x252321,
    shoeStyle: oneOf(message.shoeStyle, ['clasico', 'botas', 'deportivo'], 'clasico'),
    glasses: oneOf(message.glasses, ['ninguna', 'redondas', 'sol', 'cuadradas'], 'ninguna'),
    scarf: oneOf(message.scarf, ['ninguna', 'roja', 'verde'], 'ninguna')
  };
  const player = {
    id,
    socket,
    name: cleanName(message.name),
    ...look,
    state: spawns[room.players.size % spawns.length]
  };
  socket.player = player;
  socket.room = room;
  room.players.set(id, player);
  
  // Asignar host al primer jugador de la sala
  if (!room.hostId) {
    room.hostId = id;
  }
  
  send(socket, {
    type: 'joined',
    id,
    room: code,
    isHost: room.hostId === id,
    spawn: player.state,
    players: [...room.players.values()].map(({ id: playerId, socket, ...rest }) => ({ id: playerId, ...rest })),
    game: { mission: room.game.mission, doors: room.game.doors, items: [...room.game.items.values()] }
  });
  broadcast(room, {
    type: 'player-joined',
    player: { id, name: player.name, ...look, state: player.state }
  }, id);
}

function handleEvent(socket, event) {
  const room = socket.room;
  if (!room || !event || typeof event !== 'object') return;
  if (event.action === 'door' && validDoors.has(event.label) && typeof event.open === 'boolean') {
    room.game.doors[event.label] = event.open;
  } else if (event.action === 'mission' && Number.isInteger(event.step) && event.step >= 0 && event.step <= 3) {
    room.game.mission = Math.max(room.game.mission, event.step);
    event.step = room.game.mission;
  } else if (event.action === 'item-add') {
    const item = cleanItem(event.item);
    if (!item) {
      rejectEvent(socket, 'No se pudo sincronizar la decoración: datos inválidos.');
      return;
    }
    if (room.game.items.size >= 300 && !room.game.items.has(item.id)) {
      rejectEvent(socket, 'La sala alcanzó el límite de decoraciones.');
      return;
    }
    room.game.items.set(item.id, item);
    event.item = item;
  } else if (event.action === 'item-remove' && typeof event.id === 'string') {
    room.game.items.delete(event.id);
  } else if (event.action === 'emote' && validEmotes.has(event.emote)) {
    event.playerId = socket.player.id;
  } else if (event.action === 'music-control' && socket.player.id === room.hostId) {
    // Solo el host puede controlar la música
    if (typeof event.enabled === 'boolean') {
      event.playerId = socket.player.id;
    } else {
      return; // Datos inválidos, ignorar silenciosamente
    }
  } else {
    rejectEvent(socket, 'No se pudo sincronizar el cambio de juego.');
    return;
  }
  broadcast(room, { type: 'event', event }, socket.player.id);
}

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' });
    response.end('Method not allowed');
    return;
  }
  if (pathname === '/health') {
    response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ status: 'ok', rooms: rooms.size }));
    return;
  }

  // Manejar videos con soporte de streaming (Range requests)
  if (pathname.startsWith('/videos/') && pathname.endsWith('.mp4')) {
    const videoFile = path.join(VIDEOS_DIR, path.basename(pathname));
    fs.stat(videoFile, (err, stats) => {
      if (err) {
        console.error(`Video no encontrado: ${videoFile}`, err.message);
        response.writeHead(404);
        response.end('Video not found');
        return;
      }

      const range = request.headers.range;
      if (!range) {
        // Sin range, enviar todo el archivo
        response.writeHead(200, {
          'Content-Type': 'video/mp4',
          'Content-Length': stats.size,
          'Accept-Ranges': 'bytes'
        });
        fs.createReadStream(videoFile).pipe(response);
        return;
      }

      // Con range, enviar solo la parte solicitada (streaming)
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
      const chunksize = (end - start) + 1;

      response.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stats.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'video/mp4'
      });

      fs.createReadStream(videoFile, { start, end }).pipe(response);
    });
    return;
  }

  const asset = STATIC_FILES[pathname];
  if (!asset) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  require('node:fs').stat(asset.file, (err, stats) => {
    if (err) {
      console.error(`File not found: ${asset.file}`, err.message);
      response.writeHead(500);
      response.end('File not found on server');
      return;
    }
    response.writeHead(200, {
      'Content-Type': asset.type,
      'Cache-Control': 'no-store',
      'Content-Length': stats.size
    });
    require('node:fs').createReadStream(asset.file).pipe(response);
  });
});

const webSockets = new WebSocketServer({ noServer: true, maxPayload: 8192 });
server.on('upgrade', (request, socket, head) => {
  if (new URL(request.url, 'http://localhost').pathname !== '/multiplayer') {
    socket.destroy();
    return;
  }
  webSockets.handleUpgrade(request, socket, head, client => webSockets.emit('connection', client, request));
});

webSockets.on('connection', socket => {
  socket.on('error', error => console.error('Error de WebSocket:', error.message));
  socket.on('message', data => {
    let message;
    try {
      message = JSON.parse(data.toString());
    } catch {
      send(socket, { type: 'error', message: 'Mensaje de red inválido.' });
      return;
    }
    if (!message || typeof message !== 'object') return;
    if (message.type === 'join') handleJoin(socket, message);
    else if (message.type === 'state' && socket.player) {
      const state = cleanState(message.state);
      if (!state) return;
      socket.player.state = state;
      broadcast(socket.room, { type: 'player-state', id: socket.player.id, state }, socket.player.id);
    } else if (message.type === 'chat' && socket.player) {
      const text = typeof message.text === 'string'
        ? message.text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 120)
        : '';
      if (text) {
        broadcast(socket.room, {
          type: 'chat',
          id: socket.player.id,
          name: socket.player.name,
          text
        }, socket.player.id);
      }
    } else if (message.type === 'event' && socket.player) {
      handleEvent(socket, message.event);
    } else if (message.type === 'voice-offer' && socket.player) {
      // Retransmitir oferta WebRTC al jugador objetivo
      const targetPlayer = socket.room ? Array.from(socket.room.players.values()).find(p => p.id === message.targetId) : null;
      if (targetPlayer) {
        send(targetPlayer.socket, {
          type: 'voice-offer',
          fromId: socket.player.id,
          fromName: socket.player.name,
          offer: message.offer
        });
      }
    } else if (message.type === 'voice-answer' && socket.player) {
      // Retransmitir respuesta WebRTC
      const targetPlayer = socket.room ? Array.from(socket.room.players.values()).find(p => p.id === message.targetId) : null;
      if (targetPlayer) {
        send(targetPlayer.socket, {
          type: 'voice-answer',
          fromId: socket.player.id,
          answer: message.answer
        });
      }
    } else if (message.type === 'voice-ice-candidate' && socket.player) {
      // Retransmitir candidato ICE
      const targetPlayer = socket.room ? Array.from(socket.room.players.values()).find(p => p.id === message.targetId) : null;
      if (targetPlayer) {
        send(targetPlayer.socket, {
          type: 'voice-ice-candidate',
          fromId: socket.player.id,
          candidate: message.candidate
        });
      }
    } else if (message.type === 'voice-enabled' && socket.player) {
      // Notificar a todos que un jugador activó su voz
      broadcast(socket.room, {
        type: 'voice-enabled',
        fromId: socket.player.id
      }, socket.player.id);
    } else if (message.type === 'voice-disabled' && socket.player) {
      // Notificar a todos que un jugador desactivó su voz
      broadcast(socket.room, {
        type: 'voice-disabled',
        fromId: socket.player.id
      }, socket.player.id);
    } else if (message.type === 'voice-speaking' && socket.player) {
      // Retransmitir estado de habla
      broadcast(socket.room, {
        type: 'voice-speaking',
        fromId: socket.player.id,
        speaking: message.speaking
      }, socket.player.id);
    }
  });
  socket.on('close', () => {
    const player = socket.player;
    const room = socket.room;
    if (!player || !room) return;
    room.players.delete(player.id);
    broadcast(room, { type: 'player-left', id: player.id });
    if (room.players.size === 0) rooms.delete(room.code);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Juego listo en http://localhost:${PORT}`);
});
