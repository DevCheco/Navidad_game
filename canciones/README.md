# 🎵 Canciones Navideñas

Esta carpeta contiene los archivos de música que se reproducen en el juego.

## Archivos actuales
- `01.mp3` - Canción principal

## ¿Cómo agregar más canciones?

### Paso 1: Agregar archivos MP3
Coloca tus archivos MP3 en esta carpeta con nombres secuenciales:
- `02.mp3`
- `03.mp3`
- `04.mp3`
- etc.

### Paso 2: Actualizar el código
Edita el archivo `js/game.js` y busca la sección `christmasSongs`:

```javascript
const christmasSongs = [
  '/canciones/01.mp3',
  '/canciones/02.mp3',  // Agregar estas líneas
  '/canciones/03.mp3',  // según cuántas canciones tengas
  // ...
];
```

### Paso 3: Subir al repositorio
```bash
git add canciones/*.mp3 js/game.js
git commit -m "Add: Más villancicos navideños"
git push
```

## Recomendaciones
- Usa archivos MP3 de tamaño moderado (3-5 MB por canción)
- Asegúrate de que tengas los derechos para usar la música
- Los nombres de archivo sin caracteres especiales funcionan mejor

## Fuentes de música navideña gratuita
- [Pixabay Music](https://pixabay.com/music/search/christmas/)
- [Free Music Archive](https://freemusicarchive.org/)
- [Incompetech](https://incompetech.com/music/royalty-free/music.html)
