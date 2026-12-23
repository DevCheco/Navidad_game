# 📺 Sistema de Películas para el TV del Juego

## ✨ Características Implementadas

### **1. Biblioteca de Películas Gratuitas**

He integrado **5 películas** de código abierto y dominio público:

| # | Película | Duración | Descripción | Fuente |
|---|----------|----------|-------------|--------|
| 1 | **Video Local** | Variable | Tu video navideño personal | Local |
| 2 | **Big Buck Bunny** | 9:56 | Comedia animada | Blender Foundation |
| 3 | **Sintel** | 14:48 | Fantasía épica | Blender Foundation |
| 4 | **Elephant's Dream** | 10:53 | Ciencia ficción surreal | Blender Foundation |
| 5 | **Tears of Steel** | 12:14 | Sci-fi con actores reales | Blender Foundation |

### **2. Controles del Televisor**

Cuando estés cerca del TV, puedes:

| Tecla | Acción |
|-------|--------|
| **E** | Encender/Apagar el TV |
| **← →** | Cambiar película (anterior/siguiente) |
| **C** | Abrir catálogo de películas |

### **3. Menú Visual de Catálogo**

- **Presiona C** cerca del TV para abrir un menú elegante
- **Click en cualquier película** para seleccionarla
- Muestra: Título, Duración, Descripción
- La película actual está marcada con **▶**
- **Botón X** para cerrar el menú

## 🎮 Cómo Usar

### **Opción 1: Navegación Rápida (Flechas)**

1. Acércate al TV
2. Presiona **E** para encenderlo
3. Usa **←** o **→** para cambiar de película
4. Cada cambio muestra el título y descripción

### **Opción 2: Catálogo Visual (Tecla C)**

1. Acércate al TV
2. Presiona **C** para abrir el catálogo
3. Haz **click en la película** que quieres ver
4. Cierra el menú con **X** o presiona **Esc**

## 📋 Detalles Técnicos

### **URLs de las Películas**

Todas las películas usan URLs públicas de **Google Cloud Storage** (gtv-videos-bucket):

```javascript
const peliculasDisponibles=[
  {
    id:'local',
    titulo:'Video Local (Navidad sin Ti)',
    url:'/videos/navidad_sin_ti.mp4',
    duracion:'Local',
    descripcion:'Tu video personal navideño'
  },
  {
    id:'bigbuck',
    titulo:'Big Buck Bunny',
    url:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duracion:'9:56',
    descripcion:'Comedia animada - Blender Foundation'
  },
  // ... más películas
];
```

### **Funciones Principales**

- `cambiarPelicula(direccion)` - Cambia a la película anterior/siguiente
- `obtenerPeliculaActual()` - Retorna la película que está seleccionada
- `mostrarMenuPeliculas()` - Abre el catálogo visual

### **Características del Sistema**

✅ **Sin loop automático** - Las películas se reproducen una vez  
✅ **Cambio dinámico** - Puedes cambiar de película mientras está reproduciendo  
✅ **Sincronización** - Si el TV está encendido, la nueva película empieza automáticamente  
✅ **UI elegante** - Menú con animaciones y hover effects  
✅ **Responsive** - El menú se adapta al contenido  

## 🎬 Agregar Más Películas

Para agregar más películas, edita el array en `game.js`:

```javascript
{
  id:'mi_pelicula',  // ID único
  titulo:'Mi Película Genial',  // Título mostrado
  url:'https://url-del-video.mp4',  // URL del video
  duracion:'15:00',  // Duración en formato mm:ss
  descripcion:'Una película increíble'  // Descripción breve
}
```

### **Fuentes Recomendadas de Videos Gratuitos:**

1. **Blender Open Movies** - https://www.blender.org/about/projects/
2. **Internet Archive** - https://archive.org/details/movies (dominio público)
3. **Wikimedia Commons** - https://commons.wikimedia.org/
4. **Pexels Videos** - https://www.pexels.com/videos/
5. **Pixabay Videos** - https://pixabay.com/videos/

⚠️ **IMPORTANTE:** Solo usa videos con licencias permisivas (CC0, CC-BY, o dominio público)

## 🎨 Personalización del Menú

El menú está diseñado con CSS en `style.css`:

- **Colores:** Tema dorado/azul navideño
- **Animaciones:** Fade-in, hover effects, scale
- **Responsive:** Se adapta a diferentes resoluciones
- **Scrollbar personalizado:** Para listas largas de películas

### **Clases CSS Importantes:**

- `.tv-movie-item` - Cada película en la lista
- `.tv-movie-item.active` - Película actualmente seleccionada
- `.tv-menu-header` - Encabezado del menú
- `.tv-movie-list` - Contenedor de la lista (con scroll)

## 🔧 Troubleshooting

### **Las películas no cargan:**

1. Verifica tu conexión a internet (las URLs son externas)
2. Revisa la consola del navegador (F12) para errores
3. Algunos navegadores bloquean contenido mixto (HTTP en HTTPS)

### **El video local no aparece:**

1. Verifica que `navidad_sin_ti.mp4` esté en la carpeta `/videos/`
2. El servidor debe estar corriendo (`node server.js`)
3. Revisa que el nombre del archivo coincida exactamente

### **El menú no se abre:**

1. Asegúrate de estar **cerca del TV** (distancia < 3.4 unidades)
2. Mira hacia el TV (debe aparecer el hint)
3. Presiona **C** (no funciona si estás en chat o pausado)

### **Cambio de película lento:**

- Es normal, el navegador necesita cargar el nuevo video
- Películas más largas tardan más en iniciar
- El mensaje "Cargando película..." aparece mientras espera

## 📊 Estadísticas

- **Películas disponibles:** 5 (1 local + 4 en línea)
- **Duración total:** ~47 minutos de contenido
- **Tamaño del código:** ~150 líneas de JavaScript
- **UI:** ~170 líneas de CSS
- **Controles:** 3 teclas (E, ← →, C)

## 🚀 Mejoras Futuras Posibles

Ideas para expandir el sistema:

- [ ] Agregar más películas de Blender (Caminandes, Spring, etc.)
- [ ] Sistema de favoritos
- [ ] Búsqueda de películas por nombre
- [ ] Categorías (Comedia, Acción, Animación, etc.)
- [ ] Barra de progreso en el TV mostrando tiempo transcurrido
- [ ] Controles de volumen con teclas + / -
- [ ] Lista de reproducción automática
- [ ] Sincronización multiplayer (todos ven lo mismo)
- [ ] Subtítulos opcionales

## 📝 Notas Legales

Todas las películas incluidas son:

✅ **Código Abierto** (Creative Commons)  
✅ **Dominio Público** o licencias permisivas  
✅ **Uso gratuito** para proyectos personales y comerciales  
✅ **Sin restricciones de distribución**  

**Fuentes:**
- Blender Foundation: CC-BY 3.0
- Google Cloud Storage: Samples públicos
- Video local: Tu contenido personal

---

¡Disfruta viendo películas en el juego! 🎬🎄
