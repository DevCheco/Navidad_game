# Videos para el TV del Juego

## Instrucciones

1. **Coloca tu archivo MP4** en esta carpeta `/videos/`

2. **Renombra tu archivo** a `navidad.mp4` 
   - O edita `js/game.js` línea ~1104 para cambiar el nombre:
   ```javascript
   tvVideo.src='/videos/TU_ARCHIVO.mp4';
   ```

3. **Formatos recomendados:**
   - Formato: MP4 (H.264)
   - Resolución: 720p o menor (para mejor rendimiento)
   - No es necesario que sea muy alta calidad, se verá en el TV del juego

4. **Reinicia el servidor** después de agregar el video:
   - Detén el servidor (Ctrl+C)
   - Ejecuta: `node server.js`
   - Abre el juego y presiona E en el TV para encenderlo

## Troubleshooting

- **Video no carga (404):** Verifica que el archivo esté en `/videos/` y el nombre coincida
- **Video no reproduce:** Algunos códecs MP4 pueden no ser compatibles con el navegador
  - Intenta re-codificar con: `ffmpeg -i original.mp4 -vcodec h264 -acodec aac navidad.mp4`
- **El servidor no arranca:** Verifica que Node.js esté instalado y actualizado

## Ejemplo

Si tu video se llama `feliz_navidad.mp4`, ponlo aquí:
```
videos/
  └── feliz_navidad.mp4
```

Y cambia en `js/game.js`:
```javascript
tvVideo.src='/videos/feliz_navidad.mp4';
```
