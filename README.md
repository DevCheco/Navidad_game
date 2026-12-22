# Árbol de Navidad 3D

## Ejecutar localmente

Requiere Node.js 18 o posterior.

```powershell
npm install
npm start
```

Abre `http://localhost:3000`. Para jugar en línea, una persona crea una sala y comparte el código; las demás lo ingresan en **Sala** y eligen **Unirse**. Cada partida admite hasta ocho jugadores. El servidor mantiene las salas y el progreso en memoria; al reiniciarlo, las partidas activas se pierden.

## Despliegue

Despliega esta carpeta en un servicio que ejecute Node.js y defina `PORT`. El servidor escucha en `0.0.0.0` y sirve el juego y las conexiones WebSocket en `/multiplayer`. Si usas un proxy HTTPS, debe permitir la actualización de conexiones WebSocket; el navegador usará WSS automáticamente al entrar por HTTPS. El endpoint `/health` permite comprobar que el proceso responde.

Los códigos de sala no son persistentes y no hay cuentas de usuario: comparte el código solo con las personas que quieras invitar.

## Controles

- `WASD`: moverse; `Shift`: correr; `Espacio`: saltar.
- `V`: alternar primera y tercera persona; `E`: interactuar.
- `G/H/J/K`: bailar, reír, dar un beso y saludar. También se pueden usar los botones de emotes en pantalla.
- `1–8`: elegir decoración; `L`: encender o apagar luces.
- En tercera persona se puede ver el avatar; nombre, color de ropa y gorro se eligen en la pantalla inicial.
