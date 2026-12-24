# 👁️ Sistema de Previsualización de Personaje

## ✨ Nueva Funcionalidad Implementada

Ahora los jugadores pueden **ver su personaje en 3D** mientras lo personalizan en el menú de inicio.

## 🎨 Características

### **1. Vista 3D en Tiempo Real**
- Previsualización 3D del personaje en el menú principal
- Se actualiza **instantáneamente** cuando cambias cualquier opción
- Muestra exactamente cómo se verá tu personaje en el juego

### **2. Interacción con Mouse**
- **Click y arrastra** para rotar el personaje
- **Rotación automática** cuando no estás arrastrando
- Cursor cambia a "grab" cuando puedes rotar

### **3. Iluminación Profesional**
- 3 fuentes de luz para ver todos los detalles
- Fondo degradado oscuro para destacar el personaje
- Mismo sistema de renderizado que el juego principal

## 📐 Diseño Visual

```
┌────────────────────────────┐
│                            │
│        ┌──────────┐        │
│        │   👤     │        │
│        │          │        │  ← Preview 3D
│        │   3D     │        │    200×240px
│        │ Preview  │        │
│        └──────────┘        │
│       "Tu personaje"       │
│                            │
│  Nombre: [Jugador___]      │
│  Personaje: [Mujer ▼]      │
│  ...                       │
└────────────────────────────┘
```

## 🎮 Cómo Funciona

### **Para el Usuario:**

1. **Abre el juego** → Ver personaje predeterminado girando
2. **Cambia cualquier opción** → Preview se actualiza instantáneamente
3. **Click y arrastra** en el personaje → Rotarlo para verlo desde cualquier ángulo
4. **Suelta el mouse** → Vuelve a rotar automáticamente

### **Opciones que Actualizan el Preview:**

✓ Nombre (no afecta visual)  
✓ Género (Mujer/Hombre)  
✓ Estilo de camisa  
✓ Color de camisa  
✓ Estilo de pantalón  
✓ Color de pantalón  
✓ Estilo de zapatos  
✓ Color de zapatos  
✓ Gafas  
✓ Bufanda  
✓ Gorro navideño  

**Cada cambio se refleja INMEDIATAMENTE** en el preview 3D.

## 🔧 Implementación Técnica

### **Componentes Nuevos:**

**HTML:**
```html
<div id="avatarPreview">
  <canvas id="previewCanvas"></canvas>
  <div class="preview-label">Tu personaje</div>
</div>
```

**CSS:**
```css
#avatarPreview {
  width: 200px;
  height: 240px;
  background: gradient oscuro;
  border: 3px solid dorado;
  border-radius: 15px;
}
```

**JavaScript:**
```javascript
// Escena separada para preview
const previewScene = new T.Scene();
const previewCam = new T.PerspectiveCamera(45, 200/240, 0.1, 10);
const previewRenderer = new T.WebGLRenderer({canvas: previewCanvas});

// Avatar de preview
let previewAvatar = crearAvatar(playerOptions);

// Actualizar cuando cambian opciones
function actualizarPreviewAvatar() {
  previewScene.remove(previewAvatar);
  previewAvatar = crearAvatar(playerOptions);
  previewScene.add(previewAvatar);
}

// Renderizar en cada frame
function renderPreview() {
  previewAvatar.rotation.y = previewRotation;
  animarAvatar(previewAvatar, clock.elapsedTime, false);
  previewRenderer.render(previewScene, previewCam);
}
```

### **Integración:**

1. **Inicialización:**
   - Se crea después del avatar principal
   - Escena, cámara y renderer separados
   - 3 luces para iluminación completa

2. **Actualización:**
   - `leerOpcionesJugador()` llama a `actualizarPreviewAvatar()`
   - Se ejecuta cada vez que cambias una opción
   - Recrea el avatar con las nuevas opciones

3. **Renderizado:**
   - Solo se renderiza cuando el overlay está visible
   - Se llama desde el loop principal
   - 60 FPS igual que el juego

4. **Interacción:**
   - Event listeners en el canvas para mouse
   - Rotación manual o automática
   - Cursor dinámico (grab/grabbing)

## 📊 Rendimiento

### **Optimizaciones:**

✅ **Renderizado condicional** - Solo se dibuja cuando el menú está visible  
✅ **Escena ligera** - Solo contiene el avatar y luces  
✅ **Sin colisiones** - No necesita física ni detección  
✅ **Reutiliza funciones** - Usa `crearAvatar()` y `animarAvatar()` existentes  

### **Impacto:**

- **FPS:** Sin impacto significativo (renderiza solo en menú)
- **Memoria:** ~5-10MB adicionales por escena extra
- **Carga:** Instantánea (usa assets ya cargados)

## 🎯 Beneficios

### **Para los Usuarios:**

✅ Ven exactamente cómo se verá su personaje  
✅ Pueden experimentar con diferentes looks sin entrar al juego  
✅ Interfaz más moderna y profesional  
✅ Diversión al personalizar (rotar, ver detalles)  
✅ Menos sorpresas al entrar al juego  

### **Para el Desarrollo:**

✅ Reutiliza código existente (`crearAvatar`)  
✅ Sistema modular (escena independiente)  
✅ Fácil de mantener  
✅ No interfiere con el juego principal  

## 🎨 Personalización

### **Cambiar Tamaño del Preview:**

```css
#avatarPreview {
  width: 300px;    /* Más ancho */
  height: 360px;   /* Más alto */
}
```

```javascript
previewRenderer.setSize(300, 360);
previewCam.aspect = 300/360;
previewCam.updateProjectionMatrix();
```

### **Cambiar Velocidad de Rotación:**

```javascript
// En renderPreview()
if(!previewRotating){
  previewRotation += 0.01;  // Más rápido (default: 0.005)
}
```

### **Cambiar Posición de Cámara:**

```javascript
previewCam.position.set(0, 1.6, 2.5);  // Más cerca
previewCam.position.set(1, 1.8, 3.5);  // Vista lateral
```

### **Cambiar Iluminación:**

```javascript
// Luz más brillante
const previewLight1 = new T.DirectionalLight(0xffffff, 1.2);

// Luz de otro color
const previewLight2 = new T.DirectionalLight(0xffccaa, 0.6);
```

## 🐛 Troubleshooting

### **El preview no se ve:**

```javascript
// Verifica en consola:
console.log('Preview Canvas:', previewCanvas);
console.log('Preview Avatar:', previewAvatar);
```

Causas posibles:
- Canvas no está en el DOM
- Renderer no inicializado
- Avatar no agregado a escena

### **El preview no se actualiza:**

Verifica que `leerOpcionesJugador()` se llame:
```javascript
// Debe estar en los event listeners:
document.getElementById('shirtColor').addEventListener('input', leerOpcionesJugador);
```

### **El preview está en negro:**

Problema de iluminación:
```javascript
// Verifica que las luces estén agregadas:
previewScene.add(previewLight1);
previewScene.add(previewLight2);
previewScene.add(previewAmbient);
```

### **La rotación no funciona:**

Verifica los event listeners:
```javascript
previewCanvas.addEventListener('mousedown', ...);
document.addEventListener('mouseup', ...);
previewCanvas.addEventListener('mousemove', ...);
```

## 📝 Logs de Debugging

En la consola verás:

```
👁️ Sistema de previsualización de avatar inicializado
🎨 Preview actualizado  ← Cada vez que cambias una opción
```

## ✨ Mejoras Futuras Posibles

Ideas para expandir el sistema:

- [ ] Zoom con scroll del mouse
- [ ] Botones de rotación (←/→)
- [ ] Vista de cuerpo completo vs primer plano
- [ ] Animaciones en el preview (bailar, saludar)
- [ ] Captura de pantalla del personaje
- [ ] Comparar múltiples looks lado a lado
- [ ] Presets de personajes populares
- [ ] Modo "random" para generar look aleatorio

---

¡Ahora puedes ver tu personaje mientras lo creas! 🎨👤✨
