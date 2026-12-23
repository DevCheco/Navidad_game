# 📺 Cómo Agregar Películas al TV del Juego

## ⚠️ Problema con Videos en Streaming

Las URLs de **Google Cloud Storage** (HTTP) no funcionan cuando tu juego está en **HTTPS** (como Render.com) debido a:

- **Mixed Content Blocking**: Los navegadores bloquean contenido HTTP en sitios HTTPS
- **Error Code 4**: "No supported source was found"

## ✅ Soluciones Disponibles

### **Opción 1: Videos Locales (RECOMENDADO)**

La mejor opción para tu caso es usar **videos locales** en tu servidor.

#### **Pasos:**

1. **Coloca tus archivos MP4** en la carpeta `/videos/`
   ```
   /videos/
   ├── navidad_sin_ti.mp4  ✓ Ya existe
   ├── pelicula1.mp4       ← Agrega aquí
   ├── pelicula2.mp4       ← Agrega aquí
   └── pelicula3.mp4       ← Agrega aquí
   ```

2. **Edita `game.js`** línea ~1105:
   ```javascript
   const peliculasDisponibles=[
     {
       id:'local',
       titulo:'Video Local (Navidad sin Ti)',
       url:'/videos/navidad_sin_ti.mp4',
       duracion:'4:03',
       descripcion:'Tu video personal navideño'
     },
     {
       id:'pelicula1',
       titulo:'Mi Película de Navidad',
       url:'/videos/pelicula1.mp4',
       duracion:'10:30',
       descripcion:'Descripción de la película'
     },
     {
       id:'pelicula2',
       titulo:'Otra Película',
       url:'/videos/pelicula2.mp4',
       duracion:'8:45',
       descripcion:'Otra descripción'
     }
   ];
   ```

3. **Reinicia el servidor**
   ```bash
   node server.js
   ```

#### **Ventajas:**
✅ Funciona en localhost Y en producción (Render)  
✅ Sin problemas de CORS o Mixed Content  
✅ Carga más rápida (no depende de internet externo)  
✅ Control total sobre el contenido  

#### **Desventajas:**
❌ Ocupa espacio en tu servidor  
❌ Necesitas subir los archivos MP4  

---

### **Opción 2: URLs HTTPS Externas**

Si quieres usar videos en streaming, **DEBEN ser HTTPS**.

#### **URLs HTTPS que SÍ Funcionan:**

```javascript
{
  id:'bunny',
  titulo:'Big Buck Bunny (HTTPS)',
  url:'https://download.blender.org/demo/movies/BBB/bbb_sunflower_1080p_30fps_normal.mp4',
  duracion:'10:34',
  descripcion:'Blender Foundation - Oficial'
},
{
  id:'sintel',
  titulo:'Sintel (HTTPS)',
  url:'https://download.blender.org/durian/trailer/sintel_trailer-1080p.mp4',
  duracion:'0:52',
  descripcion:'Trailer - Blender Foundation'
}
```

#### **Servicios de Hosting de Video HTTPS:**

1. **Blender Open Movies (Oficial)**
   - URL: https://download.blender.org/
   - Gratuito, legal, HTTPS ✓
   - Películas completas disponibles

2. **Archive.org**
   - URL: https://archive.org/details/movies
   - Videos de dominio público
   - HTTPS ✓

3. **Tu propio CDN**
   - Cloudflare R2
   - AWS S3 con CloudFront
   - Google Cloud Storage con HTTPS

---

### **Opción 3: Convertir URLs a HTTPS (Avanzado)**

Si tienes un servidor propio, puedes crear un **proxy HTTPS** que descargue videos HTTP y los sirva como HTTPS.

**No recomendado** - Complicado y costoso en recursos.

---

## 🎬 Recomendación Final

Para tu caso (juego en Render.com), la mejor opción es:

### **📁 Usar Solo Videos Locales**

**Configuración actual (simplificada):**
```javascript
const peliculasDisponibles=[
  {
    id:'local',
    titulo:'Video Local (Navidad sin Ti)',
    url:'/videos/navidad_sin_ti.mp4',
    duracion:'4:03',
    descripcion:'Tu video personal navideño'
  }
];
```

**Para agregar más:**
1. Sube archivos MP4 a `/videos/` en tu repositorio
2. Haz commit y push a GitHub
3. Render se actualizará automáticamente
4. Los videos estarán disponibles inmediatamente

---

## 🔧 Troubleshooting

### **Error: "No supported source was found"**

**Causas:**
- URL es HTTP en un sitio HTTPS ❌
- Formato de video incompatible ❌
- Archivo no existe ❌
- CORS bloqueado ❌

**Soluciones:**
✅ Usa videos locales (`/videos/`)  
✅ Verifica que el archivo MP4 sea H.264  
✅ Usa URLs HTTPS para streaming  
✅ Verifica que el servidor esté corriendo  

### **Video local no carga (404)**

```bash
# Verifica que el archivo existe
ls videos/

# Verifica el nombre exactamente
# game.js: navidad_sin_ti.mp4
# Carpeta: navidad_sin_ti.mp4 ← Deben coincidir
```

### **Video se ve pero no tiene audio**

```javascript
tvVideo.muted=false; // ← Verifica que esté en false
```

---

## 📊 Comparación de Opciones

| Aspecto | Videos Locales | URLs HTTPS | URLs HTTP |
|---------|---------------|------------|-----------|
| **Funciona en HTTPS** | ✅ Sí | ✅ Sí | ❌ No |
| **Sin CORS issues** | ✅ Sí | ⚠️ Depende | ❌ No |
| **Espacio en servidor** | ❌ Necesita | ✅ No usa | ✅ No usa |
| **Velocidad de carga** | ✅ Rápido | ⚠️ Depende de internet | ⚠️ Bloqueado |
| **Control del contenido** | ✅ Total | ❌ Depende del host | ❌ Depende del host |
| **Recomendado para Render** | ✅ **SÍ** | ⚠️ Si encuentras URLs | ❌ **NO** |

---

## 💡 Ejemplo Completo

### **Configuración con 3 Videos Locales:**

**Paso 1: Estructura de carpetas**
```
/videos/
├── navidad_sin_ti.mp4
├── feliz_navidad.mp4
└── pelicula_familiar.mp4
```

**Paso 2: Editar game.js**
```javascript
const peliculasDisponibles=[
  {
    id:'navidad1',
    titulo:'Navidad Sin Ti',
    url:'/videos/navidad_sin_ti.mp4',
    duracion:'4:03',
    descripcion:'Canción navideña colombiana'
  },
  {
    id:'navidad2',
    titulo:'Feliz Navidad',
    url:'/videos/feliz_navidad.mp4',
    duracion:'3:30',
    descripcion:'Villancico tradicional'
  },
  {
    id:'familia',
    titulo:'Película Familiar',
    url:'/videos/pelicula_familiar.mp4',
    duracion:'15:00',
    descripcion:'Video casero de navidad'
  }
];
```

**Paso 3: Git push**
```bash
git add videos/ js/game.js
git commit -m "Agregadas 2 películas más al TV"
git push
```

**Resultado:** ✅ 3 películas funcionando en el TV del juego

---

## 📝 Notas Importantes

1. **Tamaño de archivos**: Videos grandes (>50MB) pueden tardar en cargar
2. **Formato recomendado**: MP4 con códec H.264
3. **Resolución óptima**: 720p o menor para mejor rendimiento
4. **Audio**: AAC codec para mejor compatibilidad

**Comprimir videos grandes:**
```bash
ffmpeg -i video_grande.mp4 -vcodec h264 -acodec aac -s 1280x720 -b:v 2M video_comprimido.mp4
```

---

¡Ahora puedes tener múltiples videos en tu TV del juego! 🎬🎄
