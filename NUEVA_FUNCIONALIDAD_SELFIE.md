# 🪞 Nueva Funcionalidad: Vista Selfie / Espejo

## ✨ ¿Qué hay de nuevo?

Ahora los jugadores pueden **verse a sí mismos** de dos formas:

### 1. **Espejo en el Baño** 🚪
- Ubicación: **Pared norte del baño**
- Cómo usar: Acércate al espejo y presiona **E**
- El espejo tiene un marco de madera oscura y superficie reflectante

### 2. **Tecla F - Vista Selfie** 📸
- Presiona **F** en cualquier momento para activar la vista selfie
- La cámara se posicionará **frente a tu personaje**
- Puedes verte completo: rostro, ropa, accesorios, todo tu look
- Se desactiva automáticamente después de 15 segundos
- O presiona **F** de nuevo para volver a primera persona manualmente

## 🎮 Controles Actualizados

### Vista de Cámara:
- **V** = Cambiar entre primera y tercera persona
- **F** = Activar/Desactivar vista selfie (mirarte a ti mismo)
- **Q/R** = Girar vista a izquierda/derecha (funciona en todos los modos)

### Modos de Vista:
1. **Primera Persona** (default) - Ves desde los ojos del personaje
2. **Tercera Persona** (tecla V) - Ves a tu personaje desde atrás
3. **Selfie** (tecla F) - Ves a tu personaje de frente, como en un espejo

## 🎯 Casos de Uso

**Para los jugadores que decían:**
- _"No veo mi rostro"_ → Presiona **F** para verte
- _"No puedo verme a mí mismo"_ → Ve al **espejo del baño** o presiona **F**
- _"Quiero ver mi look completo"_ → Vista selfie te muestra todo

**Perfecto para:**
- ✅ Ver tu avatar personalizado completo
- ✅ Tomar capturas de pantalla de tu personaje
- ✅ Mostrar tu look navideño a otros jugadores
- ✅ Verificar que tu outfit se ve bien antes de unirte a una sala

## 🔧 Detalles Técnicos

### Espejo:
- Posición: X=-2, Y=1.8, Z=-11.85
- Tamaño: 1.8m ancho × 2.2m alto
- Material: Marco madera (0x3d2a1f), superficie metalizada brillante
- Interactivo: userData.kind='mirror'

### Vista Selfie:
- Distancia cámara: 2.5 unidades frente al jugador
- Altura cámara: Nivel de los ojos (1.6m)
- Auto-desactivación: 15 segundos
- El avatar siempre es visible en este modo

### Controles de Mouse:
- Pitch limitado a ±1.0 radianes en modo selfie
- Movimiento más natural para inspeccionar tu personaje

## 📝 Notas de Implementación

- El espejo es un objeto 3D físico en el mundo
- La vista selfie es una transformación de cámara
- Ambas soluciones son complementarias
- El timer de 15s evita que los jugadores se queden atascados en modo selfie
- La tecla F funciona como toggle (activar/desactivar)

## 🐛 Troubleshooting

**Si el espejo no aparece:**
- Verifica que estás en el baño (pared norte)
- Busca un marco de madera grande con superficie brillante

**Si la tecla F no funciona:**
- Asegúrate de que el juego esté en modo activo (no en menú de pausa)
- El chat no debe estar abierto

**Si la cámara se ve rara:**
- Presiona F de nuevo para volver a primera persona
- O espera 15 segundos para que se desactive automáticamente
