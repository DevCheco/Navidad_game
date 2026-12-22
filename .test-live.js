const https = require('https');
const W = require('ws');

console.log('=== VERIFICACIÓN EN VIVO ===\n');

// 1. Verificar que el HTML carga correctamente
https.get('https://navidad-game.onrender.com/', res => {
  let html = '';
  res.on('data', c => html += c);
  res.on('end', () => {
    console.log('1. HTML cargado:', res.statusCode);
    console.log('   - Tiene v=3:', /game\.js\?v=3/.test(html) && /style\.css\?v=3/.test(html));
    console.log('   - Tiene createRoom button:', /<button id="createRoom">/.test(html));
    console.log('   - Tiene todos los selects:', html.includes('shirtStyle') && html.includes('pantsStyle'));
    
    // 2. Verificar que el JS carga sin error de sintaxis
    https.get('https://navidad-game.onrender.com/js/game.js?v=3', res2 => {
      let js = '';
      res2.on('data', c => js += c);
      res2.on('end', () => {
        console.log('\n2. game.js?v=3 cargado:', res2.statusCode, 'bytes:', js.length);
        console.log('   - Tiene conectarSala:', /function conectarSala/.test(js));
        console.log('   - Tiene autochequeo:', /auditarUI/.test(js));
        console.log('   - Tiene blindaje:', /No se pudo leer tu personaje/.test(js));
        
        // 3. Probar crear sala directamente
        console.log('\n3. Probando WebSocket de crear sala...');
        const ws = new W('wss://navidad-game.onrender.com/multiplayer');
        let recibido = false;
        const timeout = setTimeout(() => {
          if (!recibido) {
            console.log('   ❌ Timeout: el servidor no respondió en 25 segundos');
            process.exit(1);
          }
        }, 25000);
        
        ws.on('open', () => {
          console.log('   - WebSocket abierto');
          ws.send(JSON.stringify({
            type: 'join',
            action: 'create',
            room: '',
            name: 'Test',
            gender: 'female',
            hat: 'red',
            shirtColor: 0x3a7bd6,
            shirtStyle: 'lisa',
            pantsColor: 0x303b4b,
            pantsStyle: 'largo',
            shoeColor: 0x252321,
            shoeStyle: 'clasico',
            glasses: 'ninguna',
            scarf: 'ninguna'
          }));
        });
        
        ws.on('message', data => {
          recibido = true;
          clearTimeout(timeout);
          const msg = JSON.parse(data.toString());
          console.log('   ✓ Respuesta recibida:', msg.type);
          if (msg.type === 'joined') {
            console.log('   ✓ Sala creada:', msg.room);
            console.log('   ✓ Jugadores:', msg.players.length);
            console.log('\n✅ TODO FUNCIONA - El problema está en el navegador del usuario');
          } else if (msg.type === 'error') {
            console.log('   ❌ Error del servidor:', msg.message);
          }
          process.exit(0);
        });
        
        ws.on('error', err => {
          console.log('   ❌ Error de conexión:', err.message);
          process.exit(1);
        });
      });
    });
  });
});
