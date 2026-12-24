(function(){
const T=THREE;
const scene=new T.Scene();scene.background=new T.Color(0x0b1220);scene.fog=new T.Fog(0x0b1220,18,42);
const cam=new T.PerspectiveCamera(72,innerWidth/innerHeight,.05,60);cam.position.set(-7,1.78,10.5);cam.rotation.order='YXZ';
const ren=new T.WebGLRenderer({antialias:true});ren.setSize(innerWidth,innerHeight);ren.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.prepend(ren.domElement);

scene.add(new T.HemisphereLight(0xb9c9e8,0x4a443d,.85));
const l1=new T.PointLight(0xffd5a0,1.6,18);l1.position.set(-7,3.4,6);scene.add(l1);
const l2=new T.PointLight(0xffd5a0,1.1,18);l2.position.set(7,3.4,6);scene.add(l2);
const l3=new T.PointLight(0xc8d7ff,.8,16);l3.position.set(0,3.2,-7);scene.add(l3);

const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
const wallSolids=[],furnitureSolids=[],floorTargets=[],cameraBlockers=[],doors=[],interactables=[];

// Crear textura procedural de ladrillos
function createBrickTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=512;
  canvas.height=512;
  const ctx=canvas.getContext('2d');
  
  // Fondo de mortero gris
  ctx.fillStyle='#9a9a9a';
  ctx.fillRect(0,0,512,512);
  
  const brickW=128, brickH=64, mortarW=8;
  const colors=['#c1593d','#b85538','#a84f35','#c46445','#d16d4a'];
  
  // Dibujar filas de ladrillos
  for(let row=0;row<10;row++){
    const offsetX=(row%2===0)?0:brickW/2;
    for(let col=-1;col<5;col++){
      const x=offsetX+col*(brickW+mortarW);
      const y=row*(brickH+mortarW);
      
      // Color aleatorio para cada ladrillo
      const brickColor=colors[Math.floor((row*5+col)%colors.length)];
      ctx.fillStyle=brickColor;
      ctx.fillRect(x,y,brickW,brickH);
      
      // Variaciones de tono en el ladrillo
      ctx.fillStyle='rgba(0,0,0,0.1)';
      for(let i=0;i<8;i++){
        ctx.fillRect(
          x+Math.random()*brickW,
          y+Math.random()*brickH,
          Math.random()*20+10,
          Math.random()*20+10
        );
      }
      
      // Sombra en el borde inferior del ladrillo
      ctx.fillStyle='rgba(0,0,0,0.15)';
      ctx.fillRect(x,y+brickH-4,brickW,4);
      
      // Luz en el borde superior
      ctx.fillStyle='rgba(255,255,255,0.1)';
      ctx.fillRect(x,y,brickW,2);
    }
  }
  
  const texture=new T.CanvasTexture(canvas);
  texture.wrapS=T.RepeatWrapping;
  texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(2,2);
  return texture;
}

const brickTexture=createBrickTexture();
const wallM=new T.MeshStandardMaterial({map:brickTexture,roughness:.95});
const trim=mat(0x343b43,{metalness:.45,roughness:.45}),doorM=mat(0x806044,{roughness:.65});

// Crear textura procedural de madera laminada
function createWoodFloorTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=512;
  canvas.height=512;
  const ctx=canvas.getContext('2d');
  
  // Colores de madera (tonos cálidos variados)
  const woodColors=['#b89968','#c4a574','#d4b88a','#9d8560','#a89272','#c9b080'];
  
  const plankWidth=60;  // Tablón más angosto (15cm aprox)
  const plankHeight=400; // Tablón largo (1m aprox)
  const gap=2;
  
  // Dibujar tablones en patrón escalonado
  for(let row=0;row<6;row++){
    const offsetY=(row%3)*(plankHeight/3);
    for(let col=0;col<10;col++){
      const x=col*(plankWidth+gap);
      const y=offsetY+Math.floor(row/3)*plankHeight;
      
      // Color base del tablón (variado)
      const woodColor=woodColors[(row*10+col)%woodColors.length];
      ctx.fillStyle=woodColor;
      ctx.fillRect(x,y,plankWidth,plankHeight);
      
      // Vetas finas de madera (líneas verticales)
      ctx.strokeStyle='rgba(70,50,30,0.12)';
      ctx.lineWidth=0.5;
      for(let v=0;v<8;v++){
        ctx.beginPath();
        const startX=x+Math.random()*plankWidth;
        ctx.moveTo(startX,y);
        for(let py=y;py<y+plankHeight;py+=8){
          ctx.lineTo(startX+Math.sin(py*0.03)*1.5,py);
        }
        ctx.stroke();
      }
      
      // Veta más oscura ocasional
      if(Math.random()>0.7){
        ctx.strokeStyle='rgba(60,40,20,0.2)';
        ctx.lineWidth=1.5;
        ctx.beginPath();
        const veinX=x+plankWidth*0.3+Math.random()*plankWidth*0.4;
        ctx.moveTo(veinX,y);
        for(let py=y;py<y+plankHeight;py+=12){
          ctx.lineTo(veinX+Math.sin(py*0.02)*4,py);
        }
        ctx.stroke();
      }
      
      // Variaciones sutiles de tono
      for(let s=0;s<6;s++){
        const alpha=Math.random()*0.06+0.01;
        ctx.fillStyle=Math.random()>0.5?`rgba(0,0,0,${alpha})`:`rgba(255,230,200,${alpha})`;
        ctx.fillRect(
          x+Math.random()*plankWidth,
          y+Math.random()*plankHeight,
          Math.random()*20+10,
          Math.random()*30+20
        );
      }
      
      // Bordes del tablón (separación)
      ctx.fillStyle='rgba(0,0,0,0.25)';
      ctx.fillRect(x,y,plankWidth,gap);
      ctx.fillRect(x,y+plankHeight-gap,plankWidth,gap);
      ctx.fillRect(x,y,1,plankHeight);
      ctx.fillRect(x+plankWidth-1,y,1,plankHeight);
      
      // Brillo sutil
      ctx.fillStyle='rgba(255,255,255,0.05)';
      ctx.fillRect(x+2,y+2,plankWidth-4,1);
    }
  }
  
  const texture=new T.CanvasTexture(canvas);
  texture.wrapS=T.RepeatWrapping;
  texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(8,8); // Más repeticiones para cubrir todo el piso
  texture.rotation=Math.PI/12; // Rotación diagonal sutil (15°)
  return texture;
}

const woodFloorTexture=createWoodFloorTexture();
const floor=new T.Mesh(new T.PlaneGeometry(28,24),new T.MeshStandardMaterial({map:woodFloorTexture,roughness:.35,metalness:0.1}));floor.rotation.x=-Math.PI/2;scene.add(floor);floorTargets.push(floor);
const patio=new T.Mesh(new T.PlaneGeometry(14,9),new T.MeshStandardMaterial({map:woodFloorTexture,roughness:.35,metalness:0.1}));patio.rotation.x=-Math.PI/2;patio.position.set(6,.005,16.5);scene.add(patio);floorTargets.push(patio);

// ============================================
// JARDÍN EXTERIOR ALREDEDOR DE LA CASA
// ============================================
(function crearJardinExterior(){
  // Césped grande alrededor de toda la casa
  const grassTexture = new T.CanvasTexture((() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Color base del césped
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, 512, 512);
    
    // Agregar variación de textura (briznas de hierba)
    for(let i = 0; i < 3000; i++){
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const shade = Math.random() * 50 + 30;
      ctx.fillStyle = `rgb(${shade}, ${shade + 30}, ${shade - 10})`;
      ctx.fillRect(x, y, 2, 3);
    }
    
    return canvas;
  })());
  grassTexture.wrapS = grassTexture.wrapT = T.RepeatWrapping;
  grassTexture.repeat.set(8, 8);
  
  // Césped grande (60x60 metros)
  const grass = new T.Mesh(
    new T.PlaneGeometry(60, 60),
    new T.MeshStandardMaterial({
      map: grassTexture,
      roughness: 0.9,
      metalness: 0
    })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.02; // Ligeramente debajo del piso de madera
  scene.add(grass);
  floorTargets.push(grass);
  
  // Camino de piedra desde la puerta hacia adelante
  const pathTexture = new T.CanvasTexture((() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    // Fondo gris claro
    ctx.fillStyle = '#b8b8b2';
    ctx.fillRect(0, 0, 256, 256);
    
    // Piedras irregulares
    for(let i = 0; i < 20; i++){
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const size = Math.random() * 40 + 20;
      ctx.fillStyle = `rgb(${150 + Math.random() * 50}, ${150 + Math.random() * 50}, ${150 + Math.random() * 50})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    
    return canvas;
  })());
  pathTexture.wrapS = pathTexture.wrapT = T.RepeatWrapping;
  pathTexture.repeat.set(2, 4);
  
  // Camino de entrada (desde puerta hacia afuera)
  const path = new T.Mesh(
    new T.PlaneGeometry(3, 10),
    new T.MeshStandardMaterial({
      map: pathTexture,
      roughness: 0.8,
      metalness: 0
    })
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(6, -0.01, 17);
  scene.add(path);
  floorTargets.push(path);
  
  console.log('🌳 Jardín exterior creado alrededor de la casa');
})();

function parcheSuelo(w,d,x,z,color){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),mat(color,{roughness:.8}));m.rotation.x=-Math.PI/2;m.position.set(x,.008,z);scene.add(m);floorTargets.push(m);
}
// parcheSuelo(14,12,7,6,0x777d7e); // ELIMINADO - tapaba la textura de madera en cocina/comedor
parcheSuelo(8,7,0,-8.5,0xb8b8b2); // Baño mantiene su color
const rug=new T.Mesh(new T.CircleGeometry(3.2,48),mat(0x505862,{roughness:.9}));rug.rotation.x=-Math.PI/2;rug.position.set(-7,.015,6);scene.add(rug);floorTargets.push(rug);
const rugEdge=new T.Mesh(new T.RingGeometry(3.06,3.12,64),mat(0x92979a,{roughness:.8}));rugEdge.rotation.x=-Math.PI/2;rugEdge.position.set(-7,.02,6);scene.add(rugEdge);
const ceil=new T.Mesh(new T.PlaneGeometry(28,24),mat(0xd0d5d9,{roughness:.85}));ceil.rotation.x=Math.PI/2;ceil.position.y=5.2;scene.add(ceil);
const lampMat=mat(0xffefd2,{emissive:0x54401f,roughness:.35});
for(const x of [-8,7])for(const z of [-7,6]){
  const lamp=new T.Mesh(new T.CylinderGeometry(.2,.2,.05,24),lampMat);lamp.position.set(x,5.16,z);scene.add(lamp);
  const light=new T.PointLight(0xffe2b8,.45,9);light.position.set(x,4.9,z);scene.add(light);
}
function addSolid(x,z,halfX,halfZ){wallSolids.push({minX:x-halfX,maxX:x+halfX,minZ:z-halfZ,maxZ:z+halfZ});}
function addFurnitureSolid(x,z,halfX,halfZ,top){furnitureSolids.push({minX:x-halfX,maxX:x+halfX,minZ:z-halfZ,maxZ:z+halfZ,top});}

// Sistema mejorado de construcción de paredes sin juntas visibles
const WALL_THICKNESS=0.18;
const WALL_HEIGHT=5.2;
const DOOR_HEIGHT=2.4; // Puerta más alta (moderna)
const DOOR_FRAME_HEIGHT=2.55; // Marco ligeramente más alto que la puerta

function createWall(x1,z1,x2,z2,openings=[]){
  const isHorizontal=Math.abs(z2-z1)<0.01;
  const length=isHorizontal?Math.abs(x2-x1):Math.abs(z2-z1);
  const segments=[];
  
  // Ordenar aberturas
  const sorted=openings.slice().sort((a,b)=>a.pos-b.pos);
  
  let currentPos=0;
  sorted.forEach(opening=>{
    const startGap=opening.pos-opening.width/2;
    const endGap=opening.pos+opening.width/2;
    
    if(startGap>currentPos+0.01){
      segments.push({start:currentPos,end:startGap});
    }
    currentPos=endGap;
  });
  
  if(currentPos<length-0.01){
    segments.push({start:currentPos,end:length});
  }
  
  // Crear geometría de cada segmento
  segments.forEach(seg=>{
    const segLength=seg.end-seg.start;
    if(segLength<0.02)return;
    
    const centerOffset=(seg.start+seg.end)/2;
    let wx,wz;
    
    if(isHorizontal){
      wx=x1+(x2>x1?centerOffset:-centerOffset);
      wz=z1;
    }else{
      wx=x1;
      wz=z1+(z2>z1?centerOffset:-centerOffset);
    }
    
    const geo=isHorizontal?
      new T.BoxGeometry(segLength,WALL_HEIGHT,WALL_THICKNESS):
      new T.BoxGeometry(WALL_THICKNESS,WALL_HEIGHT,segLength);
    
    const mesh=new T.Mesh(geo,wallM);
    mesh.position.set(wx,WALL_HEIGHT/2,wz);
    scene.add(mesh);
    cameraBlockers.push(mesh);
    
    const halfX=isHorizontal?segLength/2:WALL_THICKNESS/2;
    const halfZ=isHorizontal?WALL_THICKNESS/2:segLength/2;
    addSolid(wx,wz,halfX,halfZ);
  });
}
function makeDoor(id,label,x,z,axis,width=1.8){
  // Pivot para rotación
  const pivot=new T.Group();
  const doorWidth=width;
  const doorHeight=DOOR_HEIGHT;
  const doorThick=0.08;
  
  if(axis==='z'){
    // Puerta que se abre en eje Z (norte-sur, paralela al eje X)
    pivot.position.set(x-doorWidth/2,0,z);
    
    // Hoja de puerta (ancha en X, delgada en Z)
    const leaf=new T.Mesh(new T.BoxGeometry(doorWidth,doorHeight,doorThick),doorM);
    leaf.position.set(doorWidth/2,doorHeight/2,0);
    pivot.add(leaf);
    
    // Manija
    const knob=new T.Mesh(
      new T.SphereGeometry(0.06,10,8),
      mat(0xd5b46a,{metalness:0.7,roughness:0.3})
    );
    knob.position.set(doorWidth-0.15,1.05,0.1);
    pivot.add(knob);
    
    // Marco horizontal superior (dintel decorativo) - gris oscuro
    const frameH=0.2; // Altura del marco (más grueso para evitar pixelado)
    const doorFrame=new T.Mesh(
      new T.BoxGeometry(doorWidth+0.2,frameH,WALL_THICKNESS+0.02),
      trim  // Material gris oscuro decorativo
    );
    doorFrame.position.set(x,DOOR_HEIGHT+frameH/2,z);
    scene.add(doorFrame);
    
    // Panel de pared desde el marco hasta el techo
    const upperH=WALL_HEIGHT-DOOR_FRAME_HEIGHT;
    const upperPanel=new T.Mesh(
      new T.BoxGeometry(doorWidth,upperH,WALL_THICKNESS),
      wallM  // Color de pared normal
    );
    upperPanel.position.set(x,DOOR_FRAME_HEIGHT+upperH/2,z);
    scene.add(upperPanel);
    cameraBlockers.push(upperPanel);
    
    pivot.userData.solid={
      minX:x-doorWidth/2,
      maxX:x+doorWidth/2,
      minZ:z-doorThick/2,
      maxZ:z+doorThick/2
    };
  }else{
    // Puerta que se abre en eje X (este-oeste, paralela al eje Z)
    pivot.position.set(x,0,z-doorWidth/2);
    
    // Hoja de puerta (delgada en X, ancha en Z)
    const leaf=new T.Mesh(new T.BoxGeometry(doorThick,doorHeight,doorWidth),doorM);
    leaf.position.set(0,doorHeight/2,doorWidth/2);
    pivot.add(leaf);
    
    // Manija
    const knob=new T.Mesh(
      new T.SphereGeometry(0.06,10,8),
      mat(0xd5b46a,{metalness:0.7,roughness:0.3})
    );
    knob.position.set(0.1,1.05,doorWidth-0.15);
    pivot.add(knob);
    
    // Marco horizontal superior (dintel decorativo) - gris oscuro
    const frameH=0.2; // Altura del marco (más grueso para evitar pixelado)
    const doorFrame=new T.Mesh(
      new T.BoxGeometry(WALL_THICKNESS+0.02,frameH,doorWidth+0.2),
      trim  // Material gris oscuro decorativo
    );
    doorFrame.position.set(x,DOOR_HEIGHT+frameH/2,z);
    scene.add(doorFrame);
    
    // Panel de pared desde el marco hasta el techo
    const upperH=WALL_HEIGHT-DOOR_FRAME_HEIGHT;
    const upperPanel=new T.Mesh(
      new T.BoxGeometry(WALL_THICKNESS,upperH,doorWidth),
      wallM  // Color de pared normal
    );
    upperPanel.position.set(x,DOOR_FRAME_HEIGHT+upperH/2,z);
    scene.add(upperPanel);
    cameraBlockers.push(upperPanel);
    
    pivot.userData.solid={
      minX:x-doorThick/2,
      maxX:x+doorThick/2,
      minZ:z-doorWidth/2,
      maxZ:z+doorWidth/2
    };
  }
  
  pivot.userData.kind='door';
  pivot.userData.label=label;
  pivot.userData.open=false;
  pivot.userData.angle=(axis==='z'?id==='entry':id==='west-bedroom')?-Math.PI/2:Math.PI/2;
  
  scene.add(pivot);
  doors.push(pivot);
  interactables.push(pivot);
  cameraBlockers.push(pivot);
}
// ============================================
// ARQUITECTURA DE LA CASA - DISEÑO PROFESIONAL
// ============================================
// Layout: 28m x 24m
// Sala (oeste): -14 a 0 en X, 0 a 12 en Z
// Cocina (este): 0 a 14 en X, 0 a 12 en Z  
// Pasillo: -14 a 14 en X, -5 a 0 en Z
// Dormitorio Oeste: -14 a -4 en X, -12 a -5 en Z
// Dormitorio Este: 4 a 14 en X, -12 a -5 en Z
// Baño: -4 a 4 en X, -12 a -5 en Z

const DOOR_W=1.8; // Ancho estándar de puerta

// PERÍMETRO EXTERIOR (sin juntas, paredes continuas)
createWall(-14,-12,14,-12,[]); // Sur completa
createWall(-14,12,14,12,[{pos:20,width:DOOR_W}]); // Norte con entrada (pos relativa desde -14)
createWall(-14,-12,-14,12,[{pos:19,width:5.5}]); // Oeste con ventana
createWall(14,-12,14,12,[]); // Este completa

// DIVISORIA SALA-COCINA (vertical en x=0)
createWall(0,-12,0,12,[{pos:17.2,width:DOOR_W}]); // Una sola pared continua con abertura en z=5.2

// DIVISORIA PASILLO (horizontal en z=0)
createWall(-14,0,14,0,[
  {pos:11.8,width:DOOR_W}, // Puerta sala-pasillo en x=-2.2
  {pos:16.2,width:DOOR_W}  // Puerta cocina-pasillo en x=2.2
]);

// PAREDES DORMITORIO OESTE
createWall(-14,-12,-4,-12,[]); // Sur
createWall(-4,-12,-4,0,[{pos:9.5,width:DOOR_W}]); // Este con puerta en z=-2.5

// PAREDES DORMITORIO ESTE  
createWall(4,-12,14,-12,[]); // Sur
createWall(4,-12,4,0,[{pos:9.5,width:DOOR_W}]); // Oeste con puerta en z=-2.5

// PARED BAÑO (horizontal en z=-5)
createWall(-4,-5,4,-5,[{pos:6,width:DOOR_W}]); // Puerta desplazada a la derecha (x=2)

// PUERTAS (orden de parámetros ajustado: id, label, x, z, axis, width)
makeDoor('entry','entrada principal',6,12,'z',DOOR_W);
makeDoor('living-kitchen','sala y cocina',0,5.2,'x',DOOR_W);
makeDoor('living-hall','sala y pasillo',-2.2,0,'z',DOOR_W);
makeDoor('kitchen-hall','cocina y pasillo',2.2,0,'z',DOOR_W);
makeDoor('west-bedroom','dormitorio oeste',-4,-2.5,'x',DOOR_W);
makeDoor('east-bedroom','dormitorio este',4,-2.5,'x',DOOR_W);
makeDoor('bathroom','baño',2,-5,'z',DOOR_W);

// ============================================
// LETRERO DE BIENVENIDA EN LA ENTRADA
// ============================================
(function crearLetreroEntrada(){
  // Crear canvas para el texto
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Fondo del letrero - madera oscura con borde
  ctx.fillStyle = '#2a1810';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Borde dorado
  ctx.strokeStyle = '#d4a042';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  
  // Texto principal
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Sombra del texto
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;
  
  // Texto "BIENVENIDOS"
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillStyle = '#ffd700';
  ctx.fillText('BIENVENIDOS', canvas.width / 2, 80);
  
  // Texto "A LA CASA DE"
  ctx.font = '42px Georgia, serif';
  ctx.fillStyle = '#f5c542';
  ctx.fillText('A LA CASA DE', canvas.width / 2, 140);
  
  // Texto "INGETOM" - más grande y destacado
  ctx.font = 'bold 86px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('INGETOM', canvas.width / 2, 200);
  
  // Crear textura desde el canvas
  const texture = new T.CanvasTexture(canvas);
  texture.needsUpdate = true;
  
  // Crear el letrero como un plano
  const letreroGeometry = new T.PlaneGeometry(4, 1);
  const letreroMaterial = new T.MeshBasicMaterial({
    map: texture,
    side: T.FrontSide, // Solo el frente
    transparent: false
  });
  
  const letrero = new T.Mesh(letreroGeometry, letreroMaterial);
  
  // Posicionar AFUERA de la puerta de entrada
  // La puerta está en x=6, z=12 (pared norte)
  // Colocar el letrero en la parte exterior (z > 12)
  letrero.position.set(6, 3.5, 12.1); // Afuera de la casa
  letrero.rotation.y = 0; // Sin rotación - el frente del plano mira hacia -Z (sur/hacia la casa)
  
  scene.add(letrero);
  console.log('🏠 Letrero de bienvenida agregado AFUERA de la entrada');
})();

// ============================================
// FAROLES EXTERIORES EN LA ENTRADA
// ============================================
(function crearFaroles(){
  // Función para crear un farol de pared
  function crearFarol(x, z, rotY){
    const farolGroup = new T.Group();
    farolGroup.position.set(x, 2.8, z);
    farolGroup.rotation.y = rotY;
    
    // Soporte de pared (brazo del farol)
    const brazo = new T.Mesh(
      new T.BoxGeometry(0.08, 0.08, 0.3),
      mat(0x2a2a2a, {roughness: 0.3, metalness: 0.7})
    );
    brazo.position.z = 0.15;
    farolGroup.add(brazo);
    
    // Base del farol
    const base = new T.Mesh(
      new T.CylinderGeometry(0.1, 0.12, 0.08, 8),
      mat(0x2a2a2a, {roughness: 0.3, metalness: 0.7})
    );
    base.position.set(0, -0.3, 0.3);
    farolGroup.add(base);
    
    // Cristal del farol (cúpula)
    const cristal = new T.Mesh(
      new T.CylinderGeometry(0.12, 0.12, 0.4, 8, 1, true),
      new T.MeshStandardMaterial({
        color: 0xfff4e0,
        transparent: true,
        opacity: 0.4,
        roughness: 0.1,
        emissive: 0xffaa44,
        emissiveIntensity: 0.3
      })
    );
    cristal.position.set(0, -0.3, 0.3);
    farolGroup.add(cristal);
    
    // Tapa superior del farol
    const tapa = new T.Mesh(
      new T.ConeGeometry(0.14, 0.12, 8),
      mat(0x2a2a2a, {roughness: 0.3, metalness: 0.7})
    );
    tapa.position.set(0, -0.08, 0.3);
    farolGroup.add(tapa);
    
    // Luz del farol (cálida, amarilla)
    const luz = new T.PointLight(0xffaa44, 1.5, 8);
    luz.position.set(0, -0.3, 0.3);
    luz.castShadow = false;
    farolGroup.add(luz);
    
    // Esfera luminosa interna (simula bombilla)
    const bombilla = new T.Mesh(
      new T.SphereGeometry(0.06, 8, 8),
      new T.MeshBasicMaterial({color: 0xffdd88})
    );
    bombilla.position.set(0, -0.3, 0.3);
    farolGroup.add(bombilla);
    
    return farolGroup;
  }
  
  // Farol izquierdo (lado oeste de la puerta)
  const farolIzq = crearFarol(4.5, 12.05, 0);
  scene.add(farolIzq);
  
  // Farol derecho (lado este de la puerta)
  const farolDer = crearFarol(7.5, 12.05, 0);
  scene.add(farolDer);
  
  console.log('💡 Faroles exteriores agregados en la entrada');
})();

// VENTANA GRANDE OESTE CON VISTA A LA NIEVE
// Vidrio de la ventana
const windowGlass=new T.Mesh(new T.PlaneGeometry(5.5,2.8),new T.MeshBasicMaterial({color:0x172b48}));
windowGlass.position.set(-13.88,2.6,7);
windowGlass.rotation.y=Math.PI/2;
scene.add(windowGlass);

// Panel inferior (desde suelo hasta ventana)
const windowBottomPanel=new T.Mesh(
  new T.BoxGeometry(WALL_THICKNESS,1.2,5.5),
  wallM
);
windowBottomPanel.position.set(-14,0.6,7);
scene.add(windowBottomPanel);
cameraBlockers.push(windowBottomPanel);

// Panel superior (desde ventana hasta techo)
const windowTopPanel=new T.Mesh(
  new T.BoxGeometry(WALL_THICKNESS,1.2,5.5),
  wallM
);
windowTopPanel.position.set(-14,4.6,7);
scene.add(windowTopPanel);
cameraBlockers.push(windowTopPanel);

// Marcos de la ventana
for(const [z,y,w,h] of [[4.25,2.6,.1,3],[9.75,2.6,.1,3],[7,1.1,5.6,.1],[7,4.1,5.6,.1],[7,2.6,.08,2.9]]){
  const f=new T.Mesh(new T.BoxGeometry(.14,h,w),trim);f.position.set(-13.82,y,z);scene.add(f);
}
function furniture(x,z,w,h,d,color){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color,{roughness:.75}));m.position.set(x,h/2,z);scene.add(m);addFurnitureSolid(x,z,w/2,d/2,h);floorTargets.push(m);cameraBlockers.push(m);
  return m;
}
// furniture(-11,3.5,4,.9,1.2,0x46525b); // ELIMINADO - estorbaba junto a la chimenea
furniture(-4.2,7,2,.42,1.1,0x765d49);
// furniture(10.5,7,4,1,1.2,0x50565c); // ELIMINADO - estorbaba frente al sofá/TV
furniture(7,3.4,2.4,.8,1.6,0x765d49);
furniture(-9,-8,4,.55,2.8,0xc0b29d);
furniture(9,-8,4,.55,2.8,0xc0b29d);
furniture(-2.4,-9,2.5,.75,1,0xe3e5e2);

// ============================================
// MUEBLES INTERACTIVOS - SALA DE ESTAR
// ============================================

// CHIMENEA DECORATIVA empotrada en la pared sur (sala del árbol)
const chimenea=new T.Group();
chimenea.position.set(-7,0,11.9); // Pared sur, empotrada
scene.add(chimenea);

// Fondo de ladrillo de la chimenea (empotrada en la pared)
const fondoLadrillo=new T.Mesh(new T.BoxGeometry(3,2.5,0.2),mat(0x8b4830,{roughness:.9}));
fondoLadrillo.position.set(0,1.25,0);
chimenea.add(fondoLadrillo);

// Hogar/cavidad donde va el fuego (sin fondo negro, para ver mejor las llamas)
// const hogar=new T.Mesh(new T.BoxGeometry(2.4,1.4,0.5),mat(0x1a1410,{roughness:.95}));
// hogar.position.set(0,0.7,-0.1);
// chimenea.add(hogar);

// Troncos de leña en la base (ardiendo)
const logMat=mat(0x4a2f1a,{roughness:.85});
const burntLogMat=mat(0x1a0f08,{roughness:.95}); // Madera quemada
for(let i=0;i<4;i++){
  const log=new T.Mesh(new T.CylinderGeometry(0.1,0.1,1.4,8),i===1||i===2?burntLogMat:logMat);
  log.rotation.z=Math.PI/2;
  log.position.set(-0.6+i*0.4,0.12+i*0.06,-0.2+Math.sin(i)*0.1);
  log.rotation.y=i*0.3;
  chimenea.add(log);
}

// Brasas rojas debajo de los troncos
for(let i=0;i<8;i++){
  const brasa=new T.Mesh(
    new T.BoxGeometry(0.15,0.08,0.15),
    new T.MeshBasicMaterial({color:0xff2200})
  );
  brasa.position.set(Math.random()*1.2-0.6,0.05,-0.2+Math.random()*0.2);
  chimenea.add(brasa);
}

// Marco/moldura izquierda
const marcoIzq=new T.Mesh(new T.BoxGeometry(0.25,2.5,0.3),mat(0x8b4830,{roughness:.9}));
marcoIzq.position.set(-1.45,1.25,-0.15);
chimenea.add(marcoIzq);

// Marco/moldura derecha
const marcoDer=new T.Mesh(new T.BoxGeometry(0.25,2.5,0.3),mat(0x8b4830,{roughness:.9}));
marcoDer.position.set(1.45,1.25,-0.15);
chimenea.add(marcoDer);

// Repisa/manto superior (más ancha y prominente)
const repisa=new T.Mesh(new T.BoxGeometry(3.5,0.2,0.5),mat(0x3d2a1f,{roughness:.7}));
repisa.position.set(0,2.5,-0.2);
chimenea.add(repisa);

// Fuego con forma de llamas (efecto tradicional)
const fireParticles=[];
// Llamas base (naranjas y rojas)
for(let i=0;i<20;i++){
  const p=new T.Mesh(
    new T.ConeGeometry(0.1+Math.random()*0.08,0.3+Math.random()*0.25,6),
    new T.MeshBasicMaterial({
      color:i%2===0?0xff4400:0xff1100,
      transparent:true,
      opacity:0.85
    })
  );
  p.position.set(Math.random()*1.2-0.6,0.25+Math.random()*0.15,-0.2+Math.random()*0.15);
  p.userData.fireOffset=Math.random()*Math.PI*2;
  p.userData.fireSpeed=1+Math.random()*1.5;
  p.userData.baseY=p.position.y;
  chimenea.add(p);
  fireParticles.push(p);
}

// Llamas superiores (amarillas y naranjas, más altas)
for(let i=0;i<15;i++){
  const p=new T.Mesh(
    new T.ConeGeometry(0.08+Math.random()*0.06,0.35+Math.random()*0.3,6),
    new T.MeshBasicMaterial({
      color:i%3===0?0xffaa00:i%3===1?0xff8800:0xff6600,
      transparent:true,
      opacity:0.75
    })
  );
  p.position.set(Math.random()*1-0.5,0.4+Math.random()*0.2,-0.2+Math.random()*0.1);
  p.userData.fireOffset=Math.random()*Math.PI*2;
  p.userData.fireSpeed=1.2+Math.random()*1.8;
  p.userData.baseY=p.position.y;
  chimenea.add(p);
  fireParticles.push(p);
}

// Resplandor del fuego (luz cálida y parpadeante)
const fireGlow=new T.PointLight(0xff5500,2,10);
fireGlow.position.set(0,0.5,-0.1);
chimenea.add(fireGlow);

// ============================================
// PESEBRE NAVIDEÑO (Belén completo y mejorado)
// ============================================
const pesebre=new T.Group();
pesebre.position.set(-12,0,10.5); // Esquina suroeste, cerca de la ventana
pesebre.rotation.y=Math.PI*0.75; // Rotado 135° para mirar hacia el árbol (de frente)
scene.add(pesebre);

// ESTRUCTURA DEL ESTABLO mejorada
// Pared trasera de ladrillo rústico
const backWall=new T.Mesh(
  new T.BoxGeometry(2,1.6,0.1),
  mat(0x8b4830,{roughness:.9})
);
backWall.position.set(0,0.8,-0.5);
pesebre.add(backWall);

// Paredes laterales de ladrillo
const sideWallL=new T.Mesh(
  new T.BoxGeometry(0.1,1.6,1.2),
  mat(0x8b4830,{roughness:.9})
);
sideWallL.position.set(-1,0.8,0);
pesebre.add(sideWallL);

const sideWallR=new T.Mesh(
  new T.BoxGeometry(0.1,1.6,1.2),
  mat(0x8b4830,{roughness:.9})
);
sideWallR.position.set(1,0.8,0);
pesebre.add(sideWallR);

// Techo de paja/madera mejorado
const techo=new T.Mesh(
  new T.ConeGeometry(1.5,1,4),
  mat(0xdaa520,{roughness:.95})
);
techo.position.set(0,2.1,0);
techo.rotation.y=Math.PI/4;
pesebre.add(techo);

// Vigas de madera del establo
const vigaMat=mat(0x3d2a1f,{roughness:.9});
const vigas=[
  [-1,0.8,0.55], [1,0.8,0.55],      // Columnas delanteras
  [-1,0.8,-0.55], [1,0.8,-0.55]     // Columnas traseras
];
vigas.forEach(([x,y,z])=>{
  const viga=new T.Mesh(new T.CylinderGeometry(0.07,0.08,1.6,8),vigaMat);
  viga.position.set(x,y,z);
  pesebre.add(viga);
});

// Paja en el suelo (más densa y realista)
for(let i=0;i<25;i++){
  const paja=new T.Mesh(
    new T.CylinderGeometry(0.015,0.015,0.2,6),
    mat(0xf4a460,{roughness:.95})
  );
  paja.position.set(
    Math.random()*1.6-0.8,
    0.01,
    Math.random()*0.8-0.2
  );
  paja.rotation.set(
    Math.random()*0.5,
    Math.random()*Math.PI*2,
    Math.random()*0.5
  );
  pesebre.add(paja);
}

// NIÑO JESÚS en el pesebre mejorado (centro, adelante)
const cuna=new T.Mesh(
  new T.BoxGeometry(0.3,0.12,0.4),
  mat(0x654321,{roughness:.85})
);
cuna.position.set(0,0.06,0.2);
pesebre.add(cuna);

// Paja dentro de la cuna
for(let i=0;i<8;i++){
  const straw=new T.Mesh(
    new T.CylinderGeometry(0.01,0.01,0.1,6),
    mat(0xf4a460,{roughness:.95})
  );
  straw.position.set(
    Math.random()*0.2-0.1,
    0.08,
    0.2+Math.random()*0.2-0.1
  );
  straw.rotation.set(Math.random(),Math.random()*Math.PI*2,Math.random());
  pesebre.add(straw);
}

const babyJesus=new T.Mesh(
  new T.SphereGeometry(0.09,10,10),
  mat(0xffdab9,{roughness:.6})
);
babyJesus.position.set(0,0.22,0.2);
babyJesus.scale.set(1,1.1,0.9);
pesebre.add(babyJesus);

// Manta del bebé (blanca con detalles)
const blanket=new T.Mesh(
  new T.BoxGeometry(0.22,0.06,0.28),
  mat(0xfffaf0,{roughness:.5})
);
blanket.position.set(0,0.15,0.2);
pesebre.add(blanket);

// Resplandor sobre el niño Jesús
const halo=new T.Mesh(
  new T.RingGeometry(0.08,0.12,16),
  new T.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:0.6,side:T.DoubleSide})
);
halo.position.set(0,0.35,0.15);
halo.rotation.x=-Math.PI/2;
pesebre.add(halo);

// MARÍA (a la izquierda del bebé, arrodillada mirando al niño)
const maria=new T.Group();
maria.position.set(-0.4,0,0.25);
maria.rotation.y=0.4; // Mirando hacia el bebé
pesebre.add(maria);

// Cuerpo de María (vestido azul celeste)
const mariaBody=new T.Mesh(
  new T.ConeGeometry(0.18,0.55,10),
  mat(0x4682b4,{roughness:.75})
);
mariaBody.position.y=0.28;
maria.add(mariaBody);

// Cabeza de María
const mariaHead=new T.Mesh(
  new T.SphereGeometry(0.09,10,10),
  mat(0xffdab9,{roughness:.6})
);
mariaHead.position.y=0.6;
maria.add(mariaHead);

// Velo/manto de María (azul claro)
const veil=new T.Mesh(
  new T.ConeGeometry(0.11,0.2,10),
  mat(0x87ceeb,{roughness:.7})
);
veil.position.set(0,0.68,0);
maria.add(veil);

// Manos de María (orando)
const mariaHands=new T.Mesh(
  new T.BoxGeometry(0.12,0.06,0.05),
  mat(0xffdab9,{roughness:.6})
);
mariaHands.position.set(0,0.4,0.12);
maria.add(mariaHands);

// JOSÉ (a la derecha del bebé, de pie mirando al niño)
const jose=new T.Group();
jose.position.set(0.4,0,0.25);
jose.rotation.y=-0.4; // Mirando hacia el bebé
pesebre.add(jose);

// Cuerpo de José (túnica café/terracota)
const joseBody=new T.Mesh(
  new T.ConeGeometry(0.18,0.65,10),
  mat(0xa0522d,{roughness:.85})
);
joseBody.position.y=0.33;
jose.add(joseBody);

// Cabeza de José
const joseHead=new T.Mesh(
  new T.SphereGeometry(0.09,10,10),
  mat(0xd2b48c,{roughness:.65})
);
joseHead.position.y=0.7;
jose.add(joseHead);

// Barba de José
const beard=new T.Mesh(
  new T.ConeGeometry(0.08,0.12,8),
  mat(0x654321,{roughness:.9})
);
beard.position.set(0,0.63,0.06);
beard.rotation.x=0.3;
jose.add(beard);

// Manto de José
const joseCape=new T.Mesh(
  new T.BoxGeometry(0.3,0.5,0.1),
  mat(0x8b4513,{roughness:.8})
);
joseCape.position.set(0,0.35,-0.08);
jose.add(joseCape);

// Bastón de José (pastor)
const staff=new T.Mesh(
  new T.CylinderGeometry(0.02,0.02,0.75,8),
  mat(0x654321,{roughness:.85})
);
staff.position.set(0.15,0.38,-0.05);
staff.rotation.z=-0.2;
jose.add(staff);

// Curva del bastón
const staffCurve=new T.Mesh(
  new T.TorusGeometry(0.06,0.02,8,12,Math.PI),
  mat(0x654321,{roughness:.85})
);
staffCurve.position.set(0.15,0.72,-0.05);
staffCurve.rotation.z=Math.PI/2;
jose.add(staffCurve);

// BUEY (atrás a la izquierda)
const ox=new T.Group();
ox.position.set(-0.5,0,-0.15);
ox.rotation.y=0.3;
pesebre.add(ox);

const oxBody=new T.Mesh(
  new T.BoxGeometry(0.3,0.25,0.4),
  mat(0x8b4513,{roughness:.85})
);
oxBody.position.y=0.25;
oxBody.scale.set(1,0.9,1.1);
ox.add(oxBody);

const oxHead=new T.Mesh(
  new T.BoxGeometry(0.18,0.18,0.22),
  mat(0x8b4513,{roughness:.85})
);
oxHead.position.set(0,0.26,0.28);
ox.add(oxHead);

// Cuernos del buey
[-0.08,0.08].forEach(x=>{
  const horn=new T.Mesh(
    new T.ConeGeometry(0.025,0.12,8),
    mat(0xf5deb3,{roughness:.6})
  );
  horn.position.set(x,0.36,0.28);
  horn.rotation.x=-0.4;
  horn.rotation.z=x<0?-0.3:0.3;
  ox.add(horn);
});

// Orejas del buey
[-0.1,0.1].forEach(x=>{
  const ear=new T.Mesh(
    new T.BoxGeometry(0.08,0.12,0.02),
    mat(0x654321,{roughness:.8})
  );
  ear.position.set(x,0.32,0.28);
  ear.rotation.y=x<0?-0.5:0.5;
  ox.add(ear);
});

// BURRO (atrás a la derecha)
const donkey=new T.Group();
donkey.position.set(0.5,0,-0.15);
donkey.rotation.y=-0.3;
pesebre.add(donkey);

const donkeyBody=new T.Mesh(
  new T.BoxGeometry(0.26,0.22,0.35),
  mat(0x696969,{roughness:.85})
);
donkeyBody.position.y=0.22;
donkey.add(donkeyBody);

const donkeyHead=new T.Mesh(
  new T.BoxGeometry(0.14,0.16,0.18),
  mat(0x696969,{roughness:.85})
);
donkeyHead.position.set(0,0.24,0.24);
donkey.add(donkeyHead);

// Orejas largas del burro
[-0.06,0.06].forEach(x=>{
  const ear=new T.Mesh(
    new T.ConeGeometry(0.04,0.16,8),
    mat(0x696969,{roughness:.85})
  );
  ear.position.set(x,0.36,0.24);
  ear.rotation.x=-0.3;
  ear.rotation.z=x<0?-0.2:0.2;
  donkey.add(ear);
});

// Hocico del burro
const snout=new T.Mesh(
  new T.BoxGeometry(0.08,0.06,0.08),
  mat(0xdcdcdc,{roughness:.8})
);
snout.position.set(0,0.2,0.32);
donkey.add(snout);

// LOS TRES REYES MAGOS (atrás, en fila)
const reyes=[
  {x:-0.65,z:-0.3,color:0xdc143c,giftColor:0xffd700,name:'Melchor'}, // Rojo, oro
  {x:0,z:-0.4,color:0x191970,giftColor:0xffffff,name:'Gaspar'},      // Azul marino, incienso
  {x:0.65,z:-0.3,color:0x2f4f4f,giftColor:0x8b4513,name:'Baltasar'}  // Verde oscuro, mirra
];

reyes.forEach((rey,idx)=>{
  const mago=new T.Group();
  mago.position.set(rey.x,0,rey.z);
  mago.rotation.y=(idx-1)*0.2; // Ligeramente mirando al centro
  pesebre.add(mago);
  
  // Túnica del rey
  const robe=new T.Mesh(
    new T.ConeGeometry(0.15,0.55,10),
    mat(rey.color,{roughness:.7})
  );
  robe.position.y=0.28;
  mago.add(robe);
  
  // Cabeza
  const skin=idx===2?0x8b4513:0xffdab9; // Baltasar con piel más oscura
  const head=new T.Mesh(
    new T.SphereGeometry(0.08,10,10),
    mat(skin,{roughness:.65})
  );
  head.position.y=0.6;
  mago.add(head);
  
  // Corona dorada elaborada
  const crownBase=new T.Mesh(
    new T.CylinderGeometry(0.08,0.09,0.06,8),
    mat(0xffd700,{roughness:.2})
  );
  crownBase.position.y=0.68;
  mago.add(crownBase);
  
  // Puntas de la corona
  for(let i=0;i<5;i++){
    const spike=new T.Mesh(
      new T.ConeGeometry(0.02,0.06,6),
      mat(0xffd700,{roughness:.2})
    );
    const angle=(i/5)*Math.PI*2;
    spike.position.set(
      Math.sin(angle)*0.08,
      0.74,
      Math.cos(angle)*0.08
    );
    mago.add(spike);
  }
  
  // Barba
  if(idx!==1){ // Melchor y Baltasar tienen barba
    const mageBeard=new T.Mesh(
      new T.ConeGeometry(0.08,0.14,8),
      mat(idx===2?0x1a1a1a:0x808080,{roughness:.9})
    );
    mageBeard.position.set(0,0.52,0.06);
    mageBeard.rotation.x=0.3;
    mago.add(mageBeard);
  }
  
  // Manto real
  const cape=new T.Mesh(
    new T.BoxGeometry(0.28,0.45,0.08),
    mat(rey.color===0xdc143c?0x8b0000:rey.color===0x191970?0x000080:0x006400,{roughness:.6})
  );
  cape.position.set(0,0.3,-0.08);
  mago.add(cape);
  
  // Regalo en las manos
  const gift=new T.Mesh(
    new T.BoxGeometry(0.1,0.1,0.1),
    mat(rey.giftColor,{roughness:.4})
  );
  gift.position.set(0.12,0.4,0.08);
  mago.add(gift);
  
  // Lazo del regalo
  const ribbon=new T.Mesh(
    new T.BoxGeometry(0.12,0.02,0.02),
    mat(0xff0000,{roughness:.5})
  );
  ribbon.position.set(0.12,0.45,0.08);
  mago.add(ribbon);
});

// ÁNGEL sobre el establo (más detallado)
const angel=new T.Group();
angel.position.set(0,2.3,0);
pesebre.add(angel);

const angelBody=new T.Mesh(
  new T.ConeGeometry(0.12,0.3,10),
  mat(0xffffff,{roughness:.3})
);
angelBody.position.y=0.15;
angel.add(angelBody);

const angelHead=new T.Mesh(
  new T.SphereGeometry(0.07,10,10),
  mat(0xffdab9,{roughness:.5})
);
angelHead.position.y=0.35;
angel.add(angelHead);

// Aureola del ángel
const angelHalo=new T.Mesh(
  new T.TorusGeometry(0.08,0.015,8,16),
  mat(0xffd700,{roughness:.2})
);
angelHalo.position.y=0.45;
angelHalo.rotation.x=Math.PI/2;
angel.add(angelHalo);

// Alas grandes del ángel
[-0.12,0.12].forEach(x=>{
  const wing=new T.Mesh(
    new T.BoxGeometry(0.22,0.28,0.03),
    mat(0xffffff,{roughness:.2})
  );
  wing.position.set(x,0.18,-0.08);
  wing.rotation.y=x<0?-0.6:0.6;
  wing.rotation.z=x<0?0.3:-0.3;
  angel.add(wing);
  
  // Detalles de plumas
  for(let i=0;i<3;i++){
    const feather=new T.Mesh(
      new T.BoxGeometry(0.06,0.08,0.01),
      mat(0xf0f0f0,{roughness:.3})
    );
    feather.position.set(x+(x<0?-0.08:0.08),0.18-i*0.08,-0.09);
    feather.rotation.y=x<0?-0.6:0.6;
    angel.add(feather);
  }
});

// Trompeta del ángel
const trumpet=new T.Mesh(
  new T.ConeGeometry(0.04,0.15,8),
  mat(0xffd700,{roughness:.3})
);
trumpet.position.set(-0.1,0.25,0.08);
trumpet.rotation.set(0,0,Math.PI/3);
angel.add(trumpet);

// ESTRELLA DE BELÉN brillante y grande
const starGroup=new T.Group();
starGroup.position.set(0,2.8,-0.3);
pesebre.add(starGroup);

// Núcleo de la estrella
const starCore=new T.Mesh(
  new T.SphereGeometry(0.1,12,12),
  new T.MeshBasicMaterial({color:0xffff00})
);
starGroup.add(starCore);

// Rayos de la estrella (8 puntas)
for(let i=0;i<8;i++){
  const ray=new T.Mesh(
    new T.ConeGeometry(0.03,0.2,6),
    new T.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:0.9})
  );
  const angle=(i/8)*Math.PI*2;
  ray.position.set(Math.sin(angle)*0.12,Math.cos(angle)*0.12,0);
  ray.rotation.z=-angle+Math.PI/2;
  starGroup.add(ray);
}

// Luz brillante de la estrella
const starLight=new T.PointLight(0xffff00,1.5,8);
starLight.position.set(0,2.8,-0.3);
pesebre.add(starLight);

// OVEJAS (tres ovejas pequeñas adelante)
[-0.5,0,0.5].forEach((xPos,i)=>{
  const sheep=new T.Group();
  sheep.position.set(xPos+Math.random()*0.1,0,0.45+Math.random()*0.1);
  sheep.rotation.y=(i-1)*0.3;
  pesebre.add(sheep);
  
  // Cuerpo esponjoso
  const body=new T.Mesh(
    new T.SphereGeometry(0.11,10,10),
    mat(0xfffaf0,{roughness:.95})
  );
  body.position.y=0.12;
  body.scale.set(1,0.85,1.3);
  sheep.add(body);
  
  // Cabeza negra
  const head=new T.Mesh(
    new T.SphereGeometry(0.07,8,8),
    mat(0x2f2f2f,{roughness:.85})
  );
  head.position.set(0,0.12,0.16);
  head.scale.set(0.9,1,1);
  sheep.add(head);
  
  // Orejas
  [-0.04,0.04].forEach(x=>{
    const ear=new T.Mesh(
      new T.BoxGeometry(0.03,0.04,0.02),
      mat(0x2f2f2f,{roughness:.85})
    );
    ear.position.set(x,0.15,0.16);
    sheep.add(ear);
  });
  
  // Patas
  [-0.05,0.05].forEach(x=>{
    [-0.05,0.05].forEach(z=>{
      const leg=new T.Mesh(
        new T.CylinderGeometry(0.015,0.015,0.12,6),
        mat(0x2f2f2f,{roughness:.85})
      );
      leg.position.set(x,0.06,z);
      sheep.add(leg);
    });
  });
});

console.log('🌟 Pesebre navideño mejorado - todos mirando hacia el árbol de Navidad');

// SOFÁ mirando hacia el TV (interactivo con 3 asientos)
const sofa=new T.Group();
sofa.position.set(10,0,8); // Distancia cómoda del TV
sofa.rotation.y=Math.PI/2; // Rotado para mirar hacia el este (TV)
scene.add(sofa);

// Base del sofá
const sofaBase=new T.Mesh(new T.BoxGeometry(3.5,0.5,1.2),mat(0x4a3f3a,{roughness:.8}));
sofaBase.position.set(0,0.25,0);
sofa.add(sofaBase);

// Respaldo del sofá
const sofaBack=new T.Mesh(new T.BoxGeometry(3.5,0.8,0.3),mat(0x4a3f3a,{roughness:.8}));
sofaBack.position.set(0,0.75,-0.45);
sofa.add(sofaBack);

// Cojines del sofá
for(let i=-1;i<=1;i++){
  const cojin=new T.Mesh(new T.BoxGeometry(0.6,0.3,0.6),mat(0xe04444,{roughness:.6}));
  cojin.position.set(i*1,0.65,0);
  sofa.add(cojin);
}

// Marcar sofá como interactivo (sentarse) - 3 asientos
sofa.userData.kind='seat';
sofa.userData.label='sofá';
sofa.userData.seatPositions=[
  {x:10,z:7.4}, // Asiento izquierdo
  {x:10,z:8},   // Asiento centro
  {x:10,z:8.6}  // Asiento derecho
];
addFurnitureSolid(10,8,1.75,0.6,0.5);
interactables.push(sofa);

// TELEVISOR en mueble (interactivo) - Cocina contra pared este
const tvStand=furniture(13,8,0.6,0.5,1.2,0x2f2a26);
const tv=new T.Group();
tv.position.set(13.4,1.5,8); // Altura ajustada para TV grande pero razonable
scene.add(tv);

// Pantalla del TV (marco negro) - Tamaño perfecto
const tvScreen=new T.Mesh(
  new T.BoxGeometry(0.15,2.0,3.0), // 2.5x el tamaño original (perfecto para ver bien)
  new T.MeshBasicMaterial({color:0x0a0a0a})
);
tv.add(tvScreen);

// Crear elemento de video para el TV
const tvVideo=document.createElement('video');

// BIBLIOTECA DE PELÍCULAS GRATUITAS (Solo video local por defecto)
// NOTA: Para agregar videos en streaming, necesitas URLs HTTPS compatibles
const peliculasDisponibles=[
  {
    id:'navidad',
    titulo:'Navidad Sin Ti',
    url:'/videos/navidad_sin_ti.mp4',
    duracion:'4:03',
    descripcion:'Video musical navideño'
  },
  {
    id:'corto1',
    titulo:'Cortometraje 1',
    url:'/videos/cortometraje_1.mp4',
    duracion:'~10:00',
    descripcion:'Cortometraje - 33.84 MB'
  },
  {
    id:'corto2',
    titulo:'Cortometraje 2',
    url:'/videos/cortometraje_2.mp4',
    duracion:'~6:00',
    descripcion:'Cortometraje - 20.71 MB'
  },
  {
    id:'corto3',
    titulo:'Cortometraje 3',
    url:'/videos/cortometraje_3.mp4',
    duracion:'~2:30',
    descripcion:'Cortometraje - 7.17 MB'
  },
  {
    id:'corto4',
    titulo:'Cortometraje 4',
    url:'/videos/cortometraje_4.mp4',
    duracion:'~5:00',
    descripcion:'Cortometraje - 16.17 MB'
  },
  {
    id:'corto5',
    titulo:'Cortometraje 5',
    url:'/videos/cortometraje_5.mp4',
    duracion:'~15:00',
    descripcion:'Cortometraje - 48.21 MB'
  },
  {
    id:'corto6',
    titulo:'Cortometraje 6',
    url:'/videos/cortometraje_6.mp4',
    duracion:'~10:00',
    descripcion:'Cortometraje - Nuevo'
  }
];

let peliculaActualIndex=0; // Índice de la película actual

// Configurar video inicial
tvVideo.src=peliculasDisponibles[peliculaActualIndex].url;
tvVideo.loop=false; // No loop para películas completas
tvVideo.muted=false; // Con sonido
tvVideo.playsInline=true;
tvVideo.preload='metadata';

// Agregar video al DOM (oculto)
tvVideo.style.display='none';
tvVideo.id='tvVideoElement';
document.body.appendChild(tvVideo);

console.log('📺 Sistema de películas configurado:', peliculasDisponibles.length, 'disponibles');

// Funciones para controlar las películas
function cambiarPelicula(direccion){
  const estabaReproduciendo=!tvVideo.paused;
  
  // Cambiar índice
  peliculaActualIndex+=direccion;
  if(peliculaActualIndex<0)peliculaActualIndex=peliculasDisponibles.length-1;
  if(peliculaActualIndex>=peliculasDisponibles.length)peliculaActualIndex=0;
  
  const pelicula=peliculasDisponibles[peliculaActualIndex];
  
  // Cambiar video
  tvVideo.src=pelicula.url;
  tvVideo.load();
  
  console.log('🎬 Película cambiada:', pelicula.titulo);
  msg('📺 '+pelicula.titulo+' ('+pelicula.duracion+')',3000);
  
  // Si estaba reproduciendo, reproducir la nueva
  if(estabaReproduciendo){
    tvVideo.play().catch(err=>console.error('Error al reproducir:',err));
  }
  
  return pelicula;
}

function obtenerPeliculaActual(){
  return peliculasDisponibles[peliculaActualIndex];
}

function mostrarMenuPeliculas(){
  const menu=document.getElementById('tvMenu');
  const movieList=document.getElementById('tvMovieList');
  
  // Limpiar lista
  movieList.innerHTML='';
  
  // Crear items de películas
  peliculasDisponibles.forEach((pelicula,index)=>{
    const item=document.createElement('div');
    item.className='tv-movie-item';
    if(index===peliculaActualIndex)item.classList.add('active');
    
    item.innerHTML=`
      <div class="tv-movie-title">
        ${pelicula.titulo}
        <span class="tv-movie-duration">${pelicula.duracion}</span>
      </div>
      <div class="tv-movie-description">${pelicula.descripcion}</div>
    `;
    
    item.addEventListener('click',()=>{
      const estabaReproduciendo=!tvVideo.paused;
      peliculaActualIndex=index;
      const p=peliculasDisponibles[index];
      tvVideo.src=p.url;
      tvVideo.load();
      console.log('🎬 Película seleccionada:',p.titulo);
      
      if(estabaReproduciendo){
        tvVideo.play().catch(err=>console.error('Error:',err));
      }
      
      // Actualizar UI
      document.querySelectorAll('.tv-movie-item').forEach(i=>i.classList.remove('active'));
      item.classList.add('active');
      
      msg(`📺 ${p.titulo} seleccionada`,2000);
    });
    
    movieList.appendChild(item);
  });
  
  // Mostrar menú
  menu.style.display='block';
  
  // Click fuera del contenido para cerrar
  setTimeout(()=>{
    const clickOutsideHandler=(e)=>{
      if(e.target.id==='tvMenu'){
        cerrarMenuPeliculas();
        menu.removeEventListener('click',clickOutsideHandler);
      }
    };
    menu.addEventListener('click',clickOutsideHandler);
  },100);
  
  console.log('📺 Menú de películas mostrado');
}

// Cerrar menú de películas
function cerrarMenuPeliculas(){
  const menu=document.getElementById('tvMenu');
  if(menu){
    menu.style.display='none';
    console.log('📺 Menú de películas cerrado');
  }
}

// Configurar botón de cerrar cuando el DOM esté listo
setTimeout(()=>{
  const closeBtn=document.getElementById('closeTvMenu');
  if(closeBtn){
    closeBtn.addEventListener('click',cerrarMenuPeliculas);
    console.log('✅ Botón de cerrar menú configurado');
  }
},100);

// Eventos de debugging para el video
tvVideo.addEventListener('loadedmetadata', () => {
  console.log('✅ Video metadata cargada. Duración:', tvVideo.duration, 'segundos');
});
tvVideo.addEventListener('canplay', () => {
  console.log('✅ Video listo para reproducir');
});
tvVideo.addEventListener('error', (e) => {
  console.error('❌ Error al cargar video:', e);
  console.error('Video src:', tvVideo.src);
  console.error('Error code:', tvVideo.error ? tvVideo.error.code : 'unknown');
});
tvVideo.addEventListener('loadstart', () => {
  console.log('⏳ Iniciando carga del video...');
});

// Crear textura de video
const tvVideoTexture=new T.VideoTexture(tvVideo);
tvVideoTexture.minFilter=T.LinearFilter;
tvVideoTexture.magFilter=T.LinearFilter;
tvVideoTexture.format=T.RGBAFormat; // Cambiado a RGBA para mejor compatibilidad

// Contenido de TV con video - Tamaño perfecto
const tvContent=new T.Mesh(
  new T.PlaneGeometry(2.75,1.75), // 2.5x el tamaño original (se ve bien sin ser gigante)
  new T.MeshBasicMaterial({
    map:tvVideoTexture,
    visible:false,
    side:T.DoubleSide, // Visible desde ambos lados
    transparent:false
  })
);
tvContent.position.set(-0.09,0,0); // Ajustado para el nuevo tamaño
tvContent.rotation.y=-Math.PI/2;
tv.add(tvContent);

tv.userData.kind='tv';
tv.userData.label='televisor';
tv.userData.on=false;
tv.userData.screen=tvContent;
tv.userData.video=tvVideo;
interactables.push(tv);

// MESA DE COMEDOR con sillas en la cocina
const mesa=furniture(7,8,1.6,0.75,1.2,0x5a4a3c);
mesa.userData.kind='table';
mesa.userData.label='mesa';

// Sillas alrededor de la mesa (interactivas)
const chairPositions=[
  {x:7,z:6.8,rot:0},           // Norte
  {x:7,z:9.2,rot:Math.PI},     // Sur
  {x:5.8,z:8,rot:Math.PI/2},   // Oeste
  {x:8.2,z:8,rot:-Math.PI/2}   // Este
];

chairPositions.forEach((pos,idx)=>{
  const silla=new T.Group();
  silla.position.set(pos.x,0,pos.z);
  silla.rotation.y=pos.rot;
  scene.add(silla);
  
  // Asiento
  const seat=new T.Mesh(new T.BoxGeometry(0.45,0.08,0.45),mat(0x5a4a3c,{roughness:.7}));
  seat.position.y=0.45;
  silla.add(seat);
  
  // Patas
  for(let px of [-0.18,0.18]){
    for(let pz of [-0.18,0.18]){
      const leg=new T.Mesh(new T.BoxGeometry(0.06,0.45,0.06),mat(0x3d2f24,{roughness:.8}));
      leg.position.set(px,0.225,pz);
      silla.add(leg);
    }
  }
  
  // Respaldo
  const back=new T.Mesh(new T.BoxGeometry(0.45,0.5,0.06),mat(0x5a4a3c,{roughness:.7}));
  back.position.set(0,0.75,-0.195);
  silla.add(back);
  
  silla.userData.kind='seat';
  silla.userData.label='silla '+(idx+1);
  silla.userData.seatPos={x:pos.x,z:pos.z};
  addFurnitureSolid(pos.x,pos.z,0.23,0.23,0.45);
  interactables.push(silla);
});

// ============================================
// CENA NAVIDEÑA EN LA MESA
// ============================================
(function crearCenaNavideña(){
  const cenaGroup=new T.Group();
  cenaGroup.position.set(7,0.75,8); // Sobre la mesa
  scene.add(cenaGroup);
  
  // PAVO ASADO en el centro
  const pavo=new T.Group();
  pavo.position.set(0,0.15,0);
  
  // Cuerpo del pavo
  const pavoBody=new T.Mesh(
    new T.SphereGeometry(0.25,16,12),
    mat(0xd4a574,{roughness:0.4})
  );
  pavoBody.scale.set(1,0.7,1.2);
  pavo.add(pavoBody);
  
  // Patas del pavo
  for(let i of [-0.15,0.15]){
    const leg=new T.Mesh(
      new T.CylinderGeometry(0.02,0.03,0.12,8),
      mat(0xc49563,{roughness:0.6})
    );
    leg.position.set(i,-0.17,0.08);
    pavo.add(leg);
  }
  
  // Bandeja dorada
  const bandeja=new T.Mesh(
    new T.CylinderGeometry(0.35,0.37,0.03,32),
    mat(0xd4a042,{roughness:0.3,metalness:0.6})
  );
  bandeja.position.set(0,-0.02,0);
  pavo.add(bandeja);
  
  cenaGroup.add(pavo);
  
  // PLATOS en las 4 posiciones
  const platoPositions=[
    {x:0,z:-0.5},    // Norte
    {x:0,z:0.5},     // Sur
    {x:-0.5,z:0},    // Oeste
    {x:0.5,z:0}      // Este
  ];
  
  platoPositions.forEach(pos=>{
    // Plato
    const plato=new T.Mesh(
      new T.CylinderGeometry(0.12,0.11,0.02,24),
      mat(0xf5f5f5,{roughness:0.2})
    );
    plato.position.set(pos.x,0.01,pos.z);
    cenaGroup.add(plato);
    
    // Comida en el plato (mezcla de colores navideños)
    const comida=new T.Mesh(
      new T.SphereGeometry(0.06,12,8),
      mat(0xc45530,{roughness:0.6})
    );
    comida.scale.set(1.2,0.5,1);
    comida.position.set(pos.x,0.04,pos.z);
    cenaGroup.add(comida);
    
    // Tenedor
    const tenedor=new T.Mesh(
      new T.BoxGeometry(0.01,0.01,0.09),
      mat(0xc0c0c0,{roughness:0.1,metalness:0.8})
    );
    tenedor.position.set(pos.x-0.09,0.01,pos.z);
    cenaGroup.add(tenedor);
    
    // Cuchillo
    const cuchillo=new T.Mesh(
      new T.BoxGeometry(0.01,0.01,0.1),
      mat(0xc0c0c0,{roughness:0.1,metalness:0.8})
    );
    cuchillo.position.set(pos.x+0.09,0.01,pos.z);
    cenaGroup.add(cuchillo);
  });
  
  // COPAS DE VINO
  platoPositions.forEach(pos=>{
    const copa=new T.Group();
    copa.position.set(pos.x+0.08,0,pos.z-0.08);
    
    // Copa (cáliz)
    const caliz=new T.Mesh(
      new T.CylinderGeometry(0.03,0.02,0.08,16),
      new T.MeshStandardMaterial({
        color:0xffcccc,
        transparent:true,
        opacity:0.7,
        roughness:0.1
      })
    );
    caliz.position.y=0.08;
    copa.add(caliz);
    
    // Vino dentro
    const vino=new T.Mesh(
      new T.CylinderGeometry(0.025,0.022,0.05,16),
      mat(0x8b0000,{roughness:0.3})
    );
    vino.position.y=0.07;
    copa.add(vino);
    
    // Tallo
    const tallo=new T.Mesh(
      new T.CylinderGeometry(0.008,0.008,0.05,8),
      mat(0xcccccc,{roughness:0.1})
    );
    tallo.position.y=0.025;
    copa.add(tallo);
    
    // Base
    const base=new T.Mesh(
      new T.CylinderGeometry(0.025,0.025,0.005,16),
      mat(0xcccccc,{roughness:0.1})
    );
    base.position.y=0.0025;
    copa.add(base);
    
    cenaGroup.add(copa);
  });
  
  // VELAS navideñas decorativas (3 velas rojas)
  for(let i=0;i<3;i++){
    const velaPos=[
      {x:-0.25,z:-0.25},
      {x:0.3,z:-0.2},
      {x:-0.2,z:0.3}
    ][i];
    
    // Vela
    const vela=new T.Mesh(
      new T.CylinderGeometry(0.02,0.022,0.12,12),
      mat(0xcc2222,{roughness:0.4})
    );
    vela.position.set(velaPos.x,0.06,velaPos.z);
    cenaGroup.add(vela);
    
    // Mecha negra
    const mecha=new T.Mesh(
      new T.CylinderGeometry(0.003,0.003,0.015,6),
      mat(0x1a1a1a,{roughness:0.9})
    );
    mecha.position.set(velaPos.x,0.13,velaPos.z);
    cenaGroup.add(mecha);
    
    // Llama de la vela
    const llama=new T.PointLight(0xffaa33,0.5,1.5);
    llama.position.set(velaPos.x,0.14,velaPos.z);
    cenaGroup.add(llama);
    
    const llamaSprite=new T.Mesh(
      new T.SphereGeometry(0.015,8,8),
      new T.MeshBasicMaterial({color:0xffdd44})
    );
    llamaSprite.position.copy(llama.position);
    cenaGroup.add(llamaSprite);
  }
  
  // Marcar todos los objetos de la cena como NO interactuables
  // Esto permite que el raycast "atraviese" la comida y detecte las sillas debajo
  cenaGroup.traverse((obj)=>{
    if(obj.isMesh){
      obj.userData.ignorarRaycast=true;
    }
  });
  
  console.log('🍽️ Cena navideña agregada a la mesa del comedor');
})();

console.log('🪑 Muebles interactivos agregados: sofá, chimenea, TV, mesa con 4 sillas');
const tub=new T.Mesh(new T.BoxGeometry(3,.62,1.5),mat(0xe6e8e5,{roughness:.35}));tub.position.set(1.9,.31,-9.2);scene.add(tub);addFurnitureSolid(1.9,-9.2,1.5,.75,.62);floorTargets.push(tub);cameraBlockers.push(tub);
const tubWell=new T.Mesh(new T.BoxGeometry(2.55,.12,1.08),mat(0xb9c9cc,{roughness:.25}));tubWell.position.set(1.9,.63,-9.2);scene.add(tubWell);

// ESPEJO en la pared del baño (interactivo)
const espejo=new T.Group();
espejo.position.set(-2,1.8,-11.85); // Pared norte del baño
scene.add(espejo);

// Marco del espejo (madera oscura)
const marcoEspejo=new T.Mesh(
  new T.BoxGeometry(1.8,2.2,0.08),
  mat(0x3d2a1f,{roughness:.6})
);
espejo.add(marcoEspejo);

// Superficie reflectante del espejo (gris brillante con efecto metalico)
const superficie=new T.Mesh(
  new T.BoxGeometry(1.6,2.0,0.02),
  mat(0xc0d0e0,{metalness:.95,roughness:.05})
);
superficie.position.z=0.05;
espejo.add(superficie);

// Hacer el espejo interactivo
espejo.userData.kind='mirror';
espejo.userData.label='espejo';
interactables.push(espejo);

console.log('🪞 Espejo agregado en el baño - Presiona E para verte');
const toilet=new T.Mesh(new T.CylinderGeometry(.24,.3,.42,18),mat(0xf0f0eb,{roughness:.3}));toilet.position.set(-2.2,.21,-7.2);scene.add(toilet);addSolid(-2.2,-7.2,.36,.36);
const toiletTank=new T.Mesh(new T.BoxGeometry(.52,.65,.25),mat(0xf0f0eb,{roughness:.3}));toiletTank.position.set(-2.2,.33,-7.55);scene.add(toiletTank);
// ============================================
// SISTEMA DE NIEVE EXTERIOR (NAVIDAD)
// ============================================
const snow=[];
const sg=new T.SphereGeometry(.04,8,8);
const sm=new T.MeshBasicMaterial({color:0xffffff});

// Función para verificar si una posición está fuera de la casa
function estaFueraDeCasa(x, z){
  // Casa interior: x entre -14 y 14, z entre -12 y 12
  // Si está fuera de estos límites, está en el exterior
  return x < -14 || x > 14 || z < -12 || z > 12;
}

// Nieve cayendo SOLO en el jardín exterior (500 copos)
for(let i=0;i<500;i++){
  const s=new T.Mesh(sg,sm);
  
  // Generar posición inicial FUERA de la casa
  let x, z;
  do {
    x = -25 + Math.random() * 50;  // x: de -25 a 25
    z = -20 + Math.random() * 50;  // z: de -20 a 30
  } while (!estaFueraDeCasa(x, z)); // Repetir hasta que esté fuera
  
  s.position.set(
    x,
    1 + Math.random() * 15,     // y: altura de 1 a 16 metros
    z
  );
  
  // Velocidad de caída variable
  s.userData.v = 0.15 + Math.random() * 0.35;
  
  // Movimiento horizontal suave (viento)
  s.userData.drift = (Math.random() - 0.5) * 0.1;
  
  scene.add(s);
  snow.push(s);
}

// Nieve adicional visible desde la ventana oeste (60 copos FUERA de la casa)
for(let i=0;i<60;i++){
  const s=new T.Mesh(sg,sm);
  // Estos copos están FUERA, visibles por la ventana
  s.position.set(-16 + Math.random() * -4, 1.2+Math.random()*2.8, 4.3+Math.random()*5.4);
  s.userData.v=.2+Math.random()*.4;
  s.userData.drift=0;
  scene.add(s);
  snow.push(s);
}

console.log('❄️ Sistema de nieve navideña activado - 560 copos cayendo SOLO afuera');

// Árbol
const tree=new T.Group();tree.position.set(-7,0,6);scene.add(tree);
const treeParts=[];
const trunk=new T.Mesh(new T.CylinderGeometry(.22,.28,.7,12),mat(0x5a3a22));trunk.position.y=.35;tree.add(trunk);
[[1.8,1.6,1.4,0x1f6b3f],[1.45,1.5,2.3,0x1a5c37],[1.1,1.4,3.1,0x1f6b3f],[.75,1.3,3.8,0x1a5c37]].forEach(([r,h,y,c])=>{
  const m=new T.Mesh(new T.ConeGeometry(r,h,28),mat(c));m.position.y=y;tree.add(m);treeParts.push(m);
});
// Regalos decorativos no; solo los del jugador
const items=[];
const COL={rojo:0xe0443e,oro:0xf5c542,azul:0x4a90e2,plata:0xdfe7f0,morado:0xa05bd6};
const ORNAMENT_RADIUS=.13;
const TOOLS=[['bola','rojo'],['bola','oro'],['bola','azul'],['bola','plata'],['bola','morado'],['luz'],['estrella'],['regalo']];
const NOMBRE=['Bola roja','Bola dorada','Bola azul','Bola plata','Bola morada','Luces','Estrella','Regalo'];
const METAS={bola:10,luz:15,estrella:1,regalo:3};
const ENCARGOS=['Busca la caja de adornos en el dormitorio oeste','Recoge el chocolate caliente en la cocina','Lleva el chocolate a la mesa de la sala'];
let encargo=0,chocolateEnMano=null;
const missionUI=document.getElementById('mission');
const questObjects={};
function actualizarEncargos(){
  missionUI.innerHTML='<strong>Encargos navideños</strong>'+ENCARGOS.map((t,i)=>'<div class="'+(i<encargo?'ok':i===encargo?'current':'')+'">'+(i<encargo?'✓':i+1+'.')+' '+t+'</div>').join('');
}
actualizarEncargos();
function objetoEncargo(id,label,x,y,z){
  const root=new T.Group();root.position.set(x,y,z);root.userData.kind='quest';root.userData.id=id;root.userData.label=label;
  const gold=mat(0xf5c542,{metalness:.5,roughness:.35});
  if(id==='ornaments'){
    const box=new T.Mesh(new T.BoxGeometry(.72,.5,.56),mat(0x9b3435,{roughness:.55}));box.position.y=.25;root.add(box);
    const ribbon1=new T.Mesh(new T.BoxGeometry(.1,.52,.58),gold);ribbon1.position.y=.25;root.add(ribbon1);
    const ribbon2=new T.Mesh(new T.BoxGeometry(.74,.52,.1),gold);ribbon2.position.y=.25;root.add(ribbon2);
  }else if(id==='cocoa'){
    const cup=new T.Mesh(new T.CylinderGeometry(.13,.11,.25,14),mat(0xf0eee8,{roughness:.35}));cup.position.y=.13;root.add(cup);
    const cocoa=new T.Mesh(new T.CylinderGeometry(.105,.105,.012,14),mat(0x523323));cocoa.position.y=.26;root.add(cocoa);
    const handle=new T.Mesh(new T.TorusGeometry(.08,.025,8,14),mat(0xf0eee8));handle.position.set(.13,.14,0);root.add(handle);
  }else{
    const tray=new T.Mesh(new T.CylinderGeometry(.34,.34,.06,24),mat(0xd3c6aa,{metalness:.15,roughness:.6}));tray.position.y=.03;root.add(tray);
    const marker=new T.Mesh(new T.SphereGeometry(.08,12,10),gold);marker.position.y=.11;root.add(marker);
  }
  root.userData.prompt=id==='ornaments'?'E · Recoger la caja':id==='cocoa'?'E · Recoger el chocolate':'E · Dejar el chocolate';
  scene.add(root);interactables.push(root);questObjects[id]=root;return root;
}
objetoEncargo('ornaments','caja de adornos',-10,.56,-8);
objetoEncargo('cocoa','chocolate caliente',7,.81,3.4);
objetoEncargo('delivery','bandeja de la sala',-4.2,.42,7);
let sel=0,lucesOn=true;
let viewMode='first'; // 'first', 'third', 'selfie'
let selfieTimeout=null; // Timer para volver a vista normal
const playerOptions={name:'Jugador',gender:'female',hat:'red',shirtColor:0x3a7bd6,shirtStyle:'lisa',pantsColor:0x303b4b,pantsStyle:'largo',shoeColor:0x252321,shoeStyle:'clasico',glasses:'ninguna',scarf:'ninguna'};
const EMOTES={
  dance:{label:'Bailar',emoji:'💃',key:'G'},
  laugh:{label:'Reír',emoji:'😂',key:'H'},
  kiss:{label:'Beso',emoji:'😘',key:'J'},
  wave:{label:'Saludar',emoji:'👋',key:'K'},
  eat:{label:'Comer',emoji:'🍽️',key:'N'}
};
const EMOTE_KEYS={KeyG:'dance',KeyH:'laugh',KeyJ:'kiss',KeyK:'wave',KeyN:'eat'};
// Personaje estilo Roblox: cuerpo por bloques, manos visibles y look configurable
function crearAvatar(opciones){
  const o=Object.assign({name:'Jugador',gender:'female',hat:'red',shirtColor:0x3a7bd6,shirtStyle:'lisa',pantsColor:0x303b4b,pantsStyle:'largo',shoeColor:0x252321,shoeStyle:'clasico',glasses:'ninguna',scarf:'ninguna'},opciones||{});
  const root=new T.Group();
  const femenino=o.gender==='female';
  const ropa=mat(o.shirtColor,{roughness:.78});
  const piel=mat(0xc78d68,{roughness:.85});
  const pantalon=mat(o.pantsColor,{roughness:.82});
  const peloMat=mat(femenino?0x5a3220:0x3b2b1e,{roughness:.9});
  const zapato=mat(o.shoeColor,{roughness:.8});
  const ojosMat=new T.MeshBasicMaterial({color:0x24201d});
  const bocaMat=new T.MeshBasicMaterial({color:femenino?0xc4455f:0x70392b});
  const brazos=[],piernas=[];
  // Torso: más ancho en hombre, más estilizado en mujer
  const ancho=femenino?.5:.62;
  const cuerpo=new T.Group();cuerpo.position.y=1.07;root.add(cuerpo);
  cuerpo.add(new T.Mesh(new T.BoxGeometry(ancho,.7,.32),ropa));
  if(o.shirtStyle==='rayas')for(const y of [.2,.04,-.12]){
    const franja=new T.Mesh(new T.BoxGeometry(ancho+.012,.07,.332),mat(0xf5f0e6,{roughness:.7}));franja.position.y=y;cuerpo.add(franja);
  }
  if(o.shirtStyle==='sudadera'){
    const bolsillo=new T.Mesh(new T.BoxGeometry(ancho*.5,.16,.05),ropa);bolsillo.position.set(0,-.14,-.17);cuerpo.add(bolsillo);
    const capucha=new T.Mesh(new T.BoxGeometry(.3,.18,.14),ropa);capucha.position.set(0,.4,.2);cuerpo.add(capucha);
  }
  if(femenino){
    const cintura=new T.Mesh(new T.BoxGeometry(ancho*.84,.14,.3),mat(0xffffff,{roughness:.6}));cintura.position.y=-.3;cuerpo.add(cintura);
  }else{
    const cinturon=new T.Mesh(new T.BoxGeometry(ancho+.02,.1,.34),zapato);cinturon.position.y=-.3;cuerpo.add(cinturon);
  }
  const cuello=new T.Mesh(new T.BoxGeometry(.16,.14,.16),piel);cuello.position.y=1.5;root.add(cuello);
  // Cabeza bloque con cara plana al frente
  const cabeza=new T.Group();cabeza.position.y=1.74;root.add(cabeza);
  const fondoCara=femenino?.2:.21;
  cabeza.add(new T.Mesh(new T.BoxGeometry(femenino?.44:.48,.42,femenino?.4:.42),piel));
  for(const x of [-.1,.1]){const eye=new T.Mesh(new T.BoxGeometry(.07,.09,.02),ojosMat);eye.position.set(x,.04,-fondoCara-.005);cabeza.add(eye);}
  const boca=new T.Mesh(new T.BoxGeometry(femenino?.16:.2,.035,.02),bocaMat);boca.position.set(0,-.12,-fondoCara-.005);cabeza.add(boca);
  if(femenino)for(const x of [-.1,.1]){const lash=new T.Mesh(new T.BoxGeometry(.1,.025,.015),ojosMat);lash.position.set(x,.1,-fondoCara-.01);cabeza.add(lash);}
  // Peinado: melena continua pegada a la cabeza en mujer, cabello corto en hombre
  if(femenino){
    // Corona que envuelve la parte alta del cráneo (w .5 / d .46 > cabeza .44 / .4)
    const corona=new T.Mesh(new T.BoxGeometry(.5,.16,.46),peloMat);corona.position.y=.18;cabeza.add(corona);
    // Flequillo sobre la frente, alineado con la corona
    const flequillo=new T.Mesh(new T.BoxGeometry(.5,.1,.1),peloMat);flequillo.position.set(0,.14,-.17);cabeza.add(flequillo);
    // Cortinas laterales: nacen dentro de la corona y bajan junto a la cara
    for(const x of [-.25,.25]){const cortina=new T.Mesh(new T.BoxGeometry(.1,.5,.34),peloMat);cortina.position.set(x,-.1,-.02);cabeza.add(cortina);}
    // Masa trasera: baja desde la corona cubriendo nuca y cuello
    const melena=new T.Mesh(new T.BoxGeometry(.5,.6,.18),peloMat);melena.position.set(0,-.08,.14);cabeza.add(melena);
    // Coleta anclada a la masa trasera
    const coleta=new T.Mesh(new T.BoxGeometry(.18,.4,.18),peloMat);coleta.position.set(0,-.02,.3);cabeza.add(coleta);
  }else{
    const cap=new T.Mesh(new T.BoxGeometry(.5,.1,.46),peloMat);cap.position.y=.24;cabeza.add(cap);
    const flequillo=new T.Mesh(new T.BoxGeometry(.5,.08,.1),peloMat);flequillo.position.set(0,.18,-.19);cabeza.add(flequillo);
  }
  // Gorro navideño apoyado sobre la cabeza
  if(o.hat!=='none'){
    const colorGorro=o.hat==='gold'?0xd1a62e:0xb93439;
    const ala=new T.Mesh(new T.CylinderGeometry(.27,.27,.08,14),mat(colorGorro,{roughness:.8}));ala.position.y=.32;cabeza.add(ala);
    const cono=new T.Mesh(new T.ConeGeometry(.21,.4,14),mat(colorGorro,{roughness:.8}));cono.position.y=.55;cabeza.add(cono);
    const pomp=new T.Mesh(new T.SphereGeometry(.07,8,8),mat(0xfff1d8));pomp.position.y=.78;cabeza.add(pomp);
  }
  // Gafas: de sol o con marco (redondas/cuadradas) sobre la cara
  if(o.glasses==='sol'){
    const lente=new T.Mesh(new T.BoxGeometry(.42,.12,.03),new T.MeshBasicMaterial({color:0x1a1a1f}));lente.position.set(0,.05,-fondoCara-.03);cabeza.add(lente);
    for(const x of [-.22,.22]){const patilla=new T.Mesh(new T.BoxGeometry(.04,.03,.14),mat(0x24201d));patilla.position.set(x,.05,.05);cabeza.add(patilla);}
  }else if(o.glasses==='redondas'||o.glasses==='cuadradas'){
    const marco=mat(0x24201d,{roughness:.5});
    const lenteMat=new T.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.4});
    const w=o.glasses==='cuadradas'?.12:.1,h=o.glasses==='cuadradas'?.1:.09;
    for(const x of [-.1,.1]){
      const aro=new T.Mesh(new T.BoxGeometry(w,h,.02),marco);aro.position.set(x,.04,-fondoCara-.028);cabeza.add(aro);
      const cristal=new T.Mesh(new T.BoxGeometry(w-.03,h-.03,.012),lenteMat);cristal.position.set(x,.04,-fondoCara-.034);cabeza.add(cristal);
    }
    const puente=new T.Mesh(new T.BoxGeometry(.05,.02,.02),marco);puente.position.set(0,.045,-fondoCara-.028);cabeza.add(puente);
  }
  // Bufanda navideña alrededor del cuello
  if(o.scarf!=='ninguna'){
    const mBuf=mat(o.scarf==='verde'?0x2e7d4f:0xb93439,{roughness:.85});
    const anillo=new T.Mesh(new T.BoxGeometry(.27,.12,.27),mBuf);anillo.position.y=1.53;root.add(anillo);
    const punta=new T.Mesh(new T.BoxGeometry(.12,.3,.05),mBuf);punta.position.set(.05,1.33,-.15);root.add(punta);
  }
  // Extremidades con pivote en cadera/hombro y manos al final de cada brazo
  const largoPantalon=o.pantsStyle==='corto'?.3:o.pantsStyle==='falda'?.16:.6;
  const altoZapato=o.shoeStyle==='botas'?.26:.12;
  for(const lado of [-1,1]){
    const pierna=new T.Group();pierna.position.set(lado*.14,.72,0);root.add(pierna);
    const muslo=new T.Mesh(new T.BoxGeometry(.2,largoPantalon,.24),pantalon);muslo.position.y=-.1-largoPantalon/2;pierna.add(muslo);
    const pielTop=-.1-largoPantalon-.02,pielBottom=o.shoeStyle==='botas'?-.46:-.58,pielAlto=pielTop-pielBottom;
    if(pielAlto>0){const pantorrilla=new T.Mesh(new T.BoxGeometry(.19,pielAlto,.23),piel);pantorrilla.position.y=(pielTop+pielBottom)/2;pierna.add(pantorrilla);}
    const pie=new T.Mesh(new T.BoxGeometry(.22,altoZapato,.32),zapato);pie.position.set(0,pielBottom-altoZapato/2,-.04);pierna.add(pie);
    if(o.shoeStyle==='deportivo'){const suela=new T.Mesh(new T.BoxGeometry(.23,.05,.33),mat(0xf5f0e6));suela.position.set(0,-.695,-.04);pierna.add(suela);}
    piernas.push(pierna);
    
    // CREACIÓN DEL BRAZO CON ARTICULACIÓN DE CODO
    const brazo = new T.Group();
    
    // Posición del hombro
    brazo.position.set(lado * (ancho / 2 + 0.1), 1.36, 0);
    
    // Guardar orientación del brazo
    brazo.userData.lado = lado;
    
    // Manga (brazo superior)
    const manga = new T.Mesh(
      new T.BoxGeometry(o.shirtStyle==='sudadera'?.18:.16, 0.44, 0.2),
      ropa
    );
    manga.position.y = -0.2;
    brazo.add(manga);
    
    // Articulación del codo
    const codo = new T.Group();
    codo.position.y = -0.42;
    brazo.add(codo);
    
    // Antebrazo
    const antebrazo = new T.Mesh(
      new T.BoxGeometry(0.15, 0.22, 0.18),
      piel
    );
    antebrazo.position.y = -0.11;
    codo.add(antebrazo);
    
    // Mano
    const mano = new T.Mesh(
      new T.BoxGeometry(0.18, 0.16, 0.2),
      piel
    );
    mano.position.y = -0.28;
    codo.add(mano);
    
    // Guardar referencia al codo
    brazo.userData.codo = codo;
    
    // Agregar brazo al personaje
    root.add(brazo);
    brazos.push(brazo);
  }
  if(o.pantsStyle==='falda'){
    const falda=new T.Mesh(new T.BoxGeometry(ancho+.16,.3,.44),pantalon);falda.position.y=.6;root.add(falda);
  }
  const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=64;
  const ctx=labelCanvas.getContext('2d');ctx.fillStyle='#0b1220cc';ctx.beginPath();ctx.roundRect(4,4,248,56,16);ctx.fill();
  ctx.fillStyle='#fff4dc';ctx.font='bold 30px Arial';ctx.textAlign='center';ctx.fillText(o.name.slice(0,18),128,43);
  const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(labelCanvas),transparent:true,depthTest:false}));
  label.position.y=2.72;label.scale.set(1.7,.43,1);root.add(label);
  const emoteCanvas=document.createElement('canvas');emoteCanvas.width=128;emoteCanvas.height=128;
  const emoteContext=emoteCanvas.getContext('2d');
  const emoteTexture=new T.CanvasTexture(emoteCanvas);
  const emoteIcon=new T.Sprite(new T.SpriteMaterial({map:emoteTexture,transparent:true,depthTest:false}));
  emoteIcon.position.y=3;emoteIcon.scale.set(.72,.72,1);emoteIcon.visible=false;root.add(emoteIcon);
  root.userData.limbs={arms:brazos,legs:piernas,body:cuerpo,head:cabeza,emoteIcon,emoteContext,emoteTexture};
  return root;
}
function animarAvatar(personaje,tiempo,activo){
  const limbs=personaje.userData.limbs,emote=personaje.userData.emote;
  const elapsed=emote?tiempo-emote.startedAt:0,emoteActive=!!emote&&elapsed<5;
  if(emote&&!emoteActive)personaje.userData.emote=null;
  limbs.emoteIcon.visible=emoteActive;
  limbs.body.rotation.set(0,0,0);
  limbs.head.rotation.set(0,0,0);
  limbs.arms.forEach((arm, index) => {
    arm.rotation.set(0, 0, 0);
    if (arm.userData.codo) {
      arm.userData.codo.rotation.set(0, 0, 0);
    }
  });

  // SEGUIMIENTO DE CABEZA CON EL MOUSE (solo si es el avatar del jugador y no hay emote)
  if(personaje === avatar && !emoteActive && locked){
    // Rotación vertical de la cabeza (pitch - arriba/abajo)
    limbs.head.rotation.x = pitch * 0.5;
    
    // Rotación horizontal de la cabeza (seguir cambios rápidos del mouse)
    // Inicializar última rotación si no existe
    if(!personaje.userData.lastYaw) personaje.userData.lastYaw = yaw;
    
    const yawDelta = yaw - personaje.userData.lastYaw;
    
    // Acumular rotación de cabeza pero con límites
    if(!personaje.userData.headYaw) personaje.userData.headYaw = 0;
    personaje.userData.headYaw += yawDelta * 2; // Multiplicar para que responda más rápido
    
    // Decaer la rotación de cabeza hacia 0 (volver al centro)
    personaje.userData.headYaw *= 0.9;
    
    // Limitar la rotación de la cabeza
    personaje.userData.headYaw = Math.max(-0.78, Math.min(0.78, personaje.userData.headYaw));
    
    limbs.head.rotation.y = personaje.userData.headYaw;
    
    personaje.userData.lastYaw = yaw;
  }
  
  // Si está sentado, aplicar postura de sentado
  if(personaje.userData.sentado){
    limbs.legs[0].rotation.x=1.57; // Piernas a 90° (sentado)
    limbs.legs[1].rotation.x=1.57;
    limbs.body.rotation.x=-0.1; // Inclinar ligeramente el torso hacia adelante
    
    // Si NO hay emote activo, brazos descansan sobre las piernas
    if(!emoteActive){
      limbs.arms[0].rotation.x=0.5;
      limbs.arms[1].rotation.x=0.5;
      limbs.arms[0].rotation.z=0;
      limbs.arms[1].rotation.z=0;
      return; // Solo salir si no hay emote
    }
    // Si hay emote activo, continuar para aplicar la animación del emote
  }else{
    // Solo aplicar swing de caminar si NO está sentado y NO hay emote
    const swing=activo?Math.sin(tiempo*8)*.42:0;
    limbs.arms[0].rotation.x=swing;limbs.arms[1].rotation.x=-swing;
    limbs.legs[0].rotation.x=-swing;limbs.legs[1].rotation.x=swing;
  }
  
  if(!emoteActive)return;
  const beat=Math.sin(elapsed*10),pulse=Math.sin(elapsed*16);
  if(emote.type==='dance'){
    limbs.arms[0].rotation.z=-1.05+beat*.2;limbs.arms[1].rotation.z=1.05-beat*.2;
    limbs.arms[0].rotation.x=beat*.45;limbs.arms[1].rotation.x=-beat*.45;
    limbs.legs[0].rotation.x=beat*.55;limbs.legs[1].rotation.x=-beat*.55;
    limbs.body.rotation.z=beat*.12;
  }else if(emote.type==='laugh'){
    limbs.arms[0].rotation.z=.9;limbs.arms[1].rotation.z=-.9;
    limbs.arms[0].rotation.x=.45;limbs.arms[1].rotation.x=.45;
    limbs.body.rotation.x=pulse*.09;limbs.head.rotation.x=-.12+Math.abs(pulse)*.12;
  }else if(emote.type==='kiss'){
    // Brazo derecho (index 1) adelante enviando beso
    limbs.arms[1].rotation.z=.85;  // Positivo para brazo adelante
    limbs.arms[1].rotation.x=-.65;
    limbs.head.rotation.x=-.18+Math.max(0,beat)*.08;
    limbs.body.rotation.z=.04;  // Leve inclinación hacia el brazo
  }else if(emote.type==='wave'){
    // Brazo derecho (index 1) adelante saludando
    limbs.arms[1].rotation.z=1.48+beat*.16;  // Positivo para brazo adelante
    limbs.arms[1].rotation.x=-.15;
    limbs.arms[0].rotation.x=0;
  }else if(emote.type === 'eat') {
    const eatCycle = Math.sin(elapsed * 8);
    const movimiento = Math.abs(eatCycle);

    limbs.arms.forEach((arm, index) => {
      // Identificar lado del brazo
      const lado = arm.userData.lado ?? (index === 0 ? -1 : 1);

      // Levantar el brazo hacia la boca
      arm.rotation.z = -lado * (2.05 + movimiento * 0.08);

      // Acercar el brazo hacia el frente
      arm.rotation.x = -0.25;

      // Flexionar el codo para subir la mano
      const codo = arm.userData.codo;
      if (codo) {
        codo.rotation.z = -lado * (0.65 + movimiento * 0.12);
        codo.rotation.x = -0.15;
      }
    });

    // Cabeza inclinada hacia la comida
    limbs.head.rotation.x = -0.20 + movimiento * 0.06;

    // Movimiento suave del torso
    limbs.body.rotation.x = -0.05 + eatCycle * 0.025;
  }
}
function mostrarEmote(personaje,type,startedAt=clock.elapsedTime){
  const definition=EMOTES[type];if(!definition)return;
  const {emoteContext,emoteTexture}=personaje.userData.limbs;
  emoteContext.clearRect(0,0,128,128);
  emoteContext.fillStyle='#fff9e8';emoteContext.beginPath();emoteContext.roundRect(8,8,112,104,28);emoteContext.fill();
  emoteContext.strokeStyle='#d2aa4f';emoteContext.lineWidth=5;emoteContext.stroke();
  emoteContext.beginPath();emoteContext.moveTo(76,108);emoteContext.lineTo(96,124);emoteContext.lineTo(99,105);emoteContext.fill();
  emoteContext.font='72px "Segoe UI Emoji", sans-serif';emoteContext.textAlign='center';emoteContext.textBaseline='middle';
  emoteContext.fillText(definition.emoji,64,62);
  emoteTexture.needsUpdate=true;
  personaje.userData.emote={type,startedAt};
}
let jugador=new T.Vector3(-7,0,10.5);
let avatar=crearAvatar(playerOptions);scene.add(avatar);avatar.visible=false;avatar.userData.sentado=false;

// ============================================
// SISTEMA DE PREVISUALIZACIÓN DE AVATAR
// ============================================
const previewCanvas=document.getElementById('previewCanvas');
if(!previewCanvas){
  console.error('❌ ERROR: No se encontró el elemento previewCanvas en el DOM');
}else{
  console.log('✅ Canvas de preview encontrado:',previewCanvas);
}

const previewScene=new T.Scene();
previewScene.background=new T.Color(0x1a2a40);

const previewCam=new T.PerspectiveCamera(45,320/400,0.1,10);
previewCam.position.set(0,1.6,3);
previewCam.lookAt(0,1.3,0);

const previewRenderer=new T.WebGLRenderer({canvas:previewCanvas,antialias:true,alpha:false});
previewRenderer.setSize(320,400);
previewRenderer.setPixelRatio(Math.min(devicePixelRatio,2));
console.log('✅ Renderer de preview creado - Tamaño:',previewRenderer.domElement.width,'x',previewRenderer.domElement.height);

// Iluminación para la previsualización
const previewLight1=new T.DirectionalLight(0xffffff,0.8);
previewLight1.position.set(2,3,3);
previewScene.add(previewLight1);

const previewLight2=new T.DirectionalLight(0xffeedd,0.4);
previewLight2.position.set(-2,2,2);
previewScene.add(previewLight2);

const previewAmbient=new T.AmbientLight(0xffffff,0.5);
previewScene.add(previewAmbient);

// Avatar de previsualización
let previewAvatar=crearAvatar(playerOptions);
previewAvatar.position.set(0,0,0);
previewAvatar.rotation.y=Math.PI; // Iniciar mirando hacia adelante (180 grados)
previewScene.add(previewAvatar);
console.log('✅ Avatar agregado a la escena de preview');

// Variables para rotación con mouse
let previewRotating=false;
let previewLastX=0;
let previewRotation=Math.PI; // Iniciar en PI para que esté de frente

previewCanvas.addEventListener('mousedown',(e)=>{
  previewRotating=true;
  previewLastX=e.clientX;
  console.log('🖱️ Mouse down en preview');
});

document.addEventListener('mouseup',()=>{
  previewRotating=false;
});

previewCanvas.addEventListener('mousemove',(e)=>{
  if(previewRotating){
    const deltaX=e.clientX-previewLastX;
    previewRotation+=deltaX*0.01;
    previewLastX=e.clientX;
  }
});

// Función para actualizar la previsualización
function actualizarPreviewAvatar(){
  previewScene.remove(previewAvatar);
  previewAvatar=crearAvatar(playerOptions);
  previewAvatar.position.set(0,0,0);
  previewAvatar.rotation.y=previewRotation; // Mantener la rotación actual
  previewScene.add(previewAvatar);
  console.log('🎨 Preview actualizado');
  // Forzar un render inmediato
  renderPreview();
}

// Renderizar previsualización en loop
function renderPreview(){
  // Rotación automática suave cuando no se está arrastrando
  if(!previewRotating){
    previewRotation+=0.005; // Rotación lenta automática
  }
  previewAvatar.rotation.y=previewRotation;
  animarAvatar(previewAvatar,clock.elapsedTime,false);
  previewRenderer.render(previewScene,previewCam);
}

// Hacer un primer render inmediato para asegurar que se muestre
setTimeout(()=>{
  renderPreview();
  console.log('🎬 Primer render de preview ejecutado');
},100);

console.log('👁️ Sistema de previsualización de avatar inicializado');

// ============================================
// FIN SISTEMA DE PREVISUALIZACIÓN
// ============================================

let networkSocket=null,networkId=null,currentRoom='',remotePlayers=new Map(),applyingRemote=false,conectandoSala=false,isRoomHost=false;
const connectionUI=document.getElementById('connection');
// Autochequeo de interfaz: detecta caché mezclada (HTML nuevo con JS viejo o al revés)
(function auditarUI(){
  const requeridos=['playerName','avatarGender','avatarHat','shirtStyle','shirtColor','pantsStyle','pantsColor','shoeStyle','shoeColor','glasses','scarf','roomCode','createRoom','joinRoom','offlineStart','connection','chat','chatLog','chatInput','emotes','bar','prog','mission','room','hint','msg','ov','cross'];
  const faltan=requeridos.filter(id=>!document.getElementById(id));
  if(faltan.length){
    connectionUI.textContent='La página quedó a medio actualizar ('+faltan.join(', ')+'). Recarga con Ctrl+F5.';
    console.error('Elementos faltantes en el DOM:',faltan);
  }
})();
// Calentar la instancia del servidor mientras el jugador arma su personaje
fetch('/health').catch(()=>{});
const emotePanel=document.getElementById('emotes');
for(const [type,emote] of Object.entries(EMOTES)){
  const button=document.createElement('button');
  button.type='button';button.title=emote.label+' ('+emote.key+')';button.setAttribute('aria-label',emote.label+' ('+emote.key+')');
  const icon=document.createElement('span');icon.textContent=emote.emoji;
  button.append(icon,document.createTextNode(emote.label));
  button.addEventListener('click',()=>lanzarEmote(type));
  emotePanel.appendChild(button);
}

// Chat de sala: panel de mensajes, entrada con Enter y burbuja sobre el avatar
const chatUI=document.getElementById('chat'),chatLog=document.getElementById('chatLog'),chatInput=document.getElementById('chatInput');
let chatAbierto=false;
function agregarChat(nombre,texto){
  const div=document.createElement('div');div.className='chat-msg';
  const quien=document.createElement('span');quien.className='chat-name';quien.textContent=nombre+': ';
  div.append(quien,document.createTextNode(texto));
  chatLog.appendChild(div);
  
  // Mantener máximo 15 mensajes (aumentado de 8)
  while(chatLog.children.length>15)chatLog.removeChild(chatLog.firstChild);
  
  // Scroll automático al último mensaje
  setTimeout(() => {
    chatLog.scrollTop = chatLog.scrollHeight;
  }, 10);
  
  console.log('💬 Chat:', nombre, '-', texto);
}
function retirarChatBubble(personaje){
  const icono=personaje.userData.chatIcon;
  if(!icono)return;
  personaje.remove(icono);icono.material.map.dispose();icono.material.dispose();
  personaje.userData.chatIcon=null;
}
function mostrarChat(personaje,texto){
  retirarChatBubble(personaje);clearTimeout(personaje.userData.chatTimer);
  const lienzo=document.createElement('canvas');lienzo.width=512;lienzo.height=96;
  const g=lienzo.getContext('2d');
  g.fillStyle='#fff9e8';g.beginPath();g.roundRect(6,6,500,66,18);g.fill();
  g.strokeStyle='#d2aa4f';g.lineWidth=4;g.stroke();
  g.beginPath();g.moveTo(428,70);g.lineTo(446,92);g.lineTo(458,68);g.closePath();g.fillStyle='#fff9e8';g.fill();
  g.fillStyle='#2a1d00';g.font='26px Arial';g.textAlign='center';g.textBaseline='middle';
  g.fillText(texto.slice(0,40),256,40);
  const spr=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(lienzo),transparent:true,depthTest:false}));
  spr.position.y=3.12;spr.scale.set(2.5,.47,1);
  personaje.add(spr);personaje.userData.chatIcon=spr;
  personaje.userData.chatTimer=setTimeout(()=>retirarChatBubble(personaje),4200);
}
function abrirChat(){
  chatAbierto=true;chatUI.classList.add('open');
  chatInput.value='';chatInput.focus();
}
function cerrarChat(){
  chatAbierto=false;chatUI.classList.remove('open');
  chatInput.blur();
}
function enviarChat(){
  const text=chatInput.value.trim().slice(0,120);
  cerrarChat();
  if(!text)return;
  agregarChat(playerOptions.name,text);
  mostrarChat(avatar,text);
  enviarRed({type:'chat',text});
}
chatInput.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.code==='Enter')enviarChat();
  else if(e.code==='Escape')cerrarChat();
});
function leerOpcionesJugador(){
  const valor=id=>document.getElementById(id).value;
  playerOptions.name=(valor('playerName').trim()||'Jugador').slice(0,18);
  playerOptions.gender=valor('avatarGender');
  playerOptions.hat=valor('avatarHat');
  playerOptions.shirtColor=parseInt(valor('shirtColor').slice(1),16);
  playerOptions.shirtStyle=valor('shirtStyle');
  playerOptions.pantsColor=parseInt(valor('pantsColor').slice(1),16);
  playerOptions.pantsStyle=valor('pantsStyle');
  playerOptions.shoeColor=parseInt(valor('shoeColor').slice(1),16);
  playerOptions.shoeStyle=valor('shoeStyle');
  playerOptions.glasses=valor('glasses');
  playerOptions.scarf=valor('scarf');
  
  console.log('🔄 Opciones actualizadas:',{
    gender:playerOptions.gender,
    hat:playerOptions.hat,
    shirtStyle:playerOptions.shirtStyle,
    pantsStyle:playerOptions.pantsStyle
  });
  
  scene.remove(avatar);avatar=crearAvatar(playerOptions);scene.add(avatar);avatar.visible=viewMode==='third';
  
  // Actualizar previsualización
  actualizarPreviewAvatar();
}
function enviarRed(message){
  if(networkSocket?.readyState===WebSocket.OPEN)networkSocket.send(JSON.stringify(message));
}
function lanzarEmote(type){
  if(!EMOTES[type])return;
  mostrarEmote(avatar,type);
  msg(EMOTES[type].label+' · '+EMOTES[type].emoji,1200);
  enviarRed({type:'event',event:{action:'emote',emote:type}});
}

// Función para activar vista selfie (mirarse a sí mismo)
function activarVistaSelfie(){
  if(selfieTimeout)clearTimeout(selfieTimeout);
  viewMode='selfie';
  avatar.visible=true;
  msg('🪞 Vista Selfie activada (Presiona F para volver a primera persona)',3000);
  console.log('🪞 Activada vista selfie');
  
  // Volver automáticamente a primera persona después de 15 segundos
  selfieTimeout=setTimeout(()=>{
    if(viewMode==='selfie'){
      desactivarVistaSelfie();
    }
  },15000);
}

function desactivarVistaSelfie(){
  if(selfieTimeout){
    clearTimeout(selfieTimeout);
    selfieTimeout=null;
  }
  viewMode='first';
  avatar.visible=false;
  msg('Vista en primera persona',1500);
  console.log('👁️ Vuelta a primera persona');
}
function crearRemoto(player){
  let other=remotePlayers.get(player.id);
  if(!other){
    other={avatar:crearAvatar(player),state:player.state||{x:-7,y:0,z:10.5,yaw:0}};
    scene.add(other.avatar);remotePlayers.set(player.id,other);
  }
  if(player.state)other.state=player.state;
  return other;
}
function aplicarItemCompartido(data){
  if(items.some(item=>item.userData.id===data.id))return;
  const tool=TOOLS[data.tool];if(!tool)return;
  const p=new T.Vector3(data.position.x,data.position.y,data.position.z);
  const n=data.normal?new T.Vector3(data.normal.x,data.normal.y,data.normal.z):null;
  const branch=Number.isInteger(data.branchIndex)?treeParts[data.branchIndex]:null;
  crear(tool,p,n,branch,true,data.id);
}
function aplicarPasoEncargo(step,local=false){
  encargo=Math.max(encargo,Math.min(3,step));actualizarEncargos();
  for(const [id,done] of [['ornaments',encargo>=1],['cocoa',encargo>=2],['delivery',encargo>=3]]){
    const obj=questObjects[id];if(!obj)continue;
    if(id==='cocoa'&&encargo>=3){obj.visible=true;scene.add(obj);obj.position.set(-4.2,.46,7);continue;}
    if(done&&obj.parent===scene){obj.visible=false;const index=interactables.indexOf(obj);if(index>=0)interactables.splice(index,1);}
  }
  if(local)enviarRed({type:'event',event:{action:'mission',step:encargo}});
}
function manejarMensajeRed(message){
  if(message.type==='error'){connectionUI.textContent=message.message;return;}
  if(message.type==='joined'){
    networkId=message.id;currentRoom=message.room;isRoomHost=message.isHost||false;
    console.log('🎮 Unido a sala:', currentRoom, '| Soy host:', isRoomHost);
    document.getElementById('roomCode').value=currentRoom;
    connectionUI.textContent='Conectado a la sala '+currentRoom+' · '+message.players.length+' jugador(es)'+(isRoomHost?' · Eres el anfitrión':'');
    
    // Ocultar botones de crear/unirse, mostrar botones de reanudar/salir
    document.getElementById('createRoom').style.display='none';
    document.getElementById('joinRoom').style.display='none';
    document.getElementById('offlineStart').style.display='none';
    document.getElementById('resumeGame').style.display='inline-block';
    document.getElementById('leaveRoom').style.display='inline-block';
    
    for(const player of message.players)if(player.id!==networkId)crearRemoto(player);
    for(const door of doors)door.userData.open=!!message.game.doors[door.userData.label];
    for(const item of message.game.items)aplicarItemCompartido(item);
    aplicarPasoEncargo(message.game.mission,false);
    if(message.spawn){jugador.set(message.spawn.x,message.spawn.y,message.spawn.z);sueloJugador=message.spawn.y;}
    comenzarPartida();
  }else if(message.type==='player-joined'){
    crearRemoto(message.player);
    connectionUI.textContent='Sala '+currentRoom+' · '+(remotePlayers.size+1)+' jugador(es)';
  }else if(message.type==='player-state'){
    const other=remotePlayers.get(message.id);if(other)other.state=message.state;
  }else if(message.type==='chat'){
    agregarChat(message.name||'Jugador',message.text);
    const other=remotePlayers.get(message.id);
    if(other)mostrarChat(other.avatar,message.text);
  }else if(message.type==='player-left'){
    const other=remotePlayers.get(message.id);if(other){scene.remove(other.avatar);remotePlayers.delete(message.id);}
    connectionUI.textContent=currentRoom?'Sala '+currentRoom+' · '+(remotePlayers.size+1)+' jugador(es)':'';
  }else if(message.type==='event'){
    const event=message.event;applyingRemote=true;
    if(event.action==='door'){
      const door=doors.find(d=>d.userData.label===event.label);if(door)door.userData.open=event.open;
    }else if(event.action==='mission')aplicarPasoEncargo(event.step,false);
    else if(event.action==='item-add')aplicarItemCompartido(event.item);
    else if(event.action==='item-remove'){
      const item=items.find(i=>i.userData.id===event.id);if(item){retirar(item,true);progreso();}
    }else if(event.action==='emote'){
      const other=remotePlayers.get(event.playerId);
      if(other)mostrarEmote(other.avatar,event.emote);
    }else if(event.action==='music-control'){
      // Solo el host puede controlar la música, aplicar cambios sincronizados
      if(event.enabled!==undefined){
        applyMusicControl(event.enabled);
      }
    }
    applyingRemote=false;
  }else if(message.type==='voice-offer'){
    // Recibir oferta WebRTC de otro jugador
    if(voiceEnabled){
      const player=remotePlayers.get(message.fromId);
      handleOffer(message.fromId,player?player.name:'Jugador',message.offer);
    }
  }else if(message.type==='voice-answer'){
    // Recibir respuesta WebRTC
    if(voiceEnabled){
      handleAnswer(message.fromId,message.answer);
    }
  }else if(message.type==='voice-ice-candidate'){
    // Recibir candidato ICE
    if(voiceEnabled){
      handleIceCandidate(message.fromId,message.candidate);
    }
  }else if(message.type==='voice-enabled'){
    // Otro jugador activó su voz
    if(voiceEnabled){
      createOffer(message.fromId,remotePlayers.get(message.fromId)?.name||'Jugador');
    }
  }else if(message.type==='voice-disabled'){
    // Otro jugador desactivó su voz
    closePeerConnection(message.fromId);
  }else if(message.type==='voice-speaking'){
    // Otro jugador está hablando
    const player=remotePlayers.get(message.fromId);
    if(player){
      player.speaking=message.speaking;
      // TODO: Agregar indicador visual sobre el avatar
    }
  }
}

// UI
const bar=document.getElementById('bar');
TOOLS.forEach((t,i)=>{const d=document.createElement('div');d.className='slot';
  const sw=t[0]==='bola'?'#'+COL[t[1]].toString(16).padStart(6,'0'):t[0]==='luz'?'#ffd86b':t[0]==='estrella'?'#f5c542':'#d63a3a';
  d.innerHTML='<i style="background:'+sw+';border-radius:'+(t[0]==='regalo'?'3px':'50%')+'"></i><b>'+(i+1)+'</b><span>'+NOMBRE[i]+'</span>';
  bar.appendChild(d);});
function marcar(){[...bar.children].forEach((d,i)=>d.classList.toggle('sel',i===sel));}
marcar();
function conteo(t){return items.filter(i=>i.userData.t===t).length;}
function progreso(){
  const n={bola:'Bolas',luz:'Luces',estrella:'Estrella',regalo:'Regalos'};let ok=true,h='';
  for(const t in METAS){const c=Math.min(conteo(t),METAS[t]);const f=c>=METAS[t];if(!f)ok=false;h+='<div class="'+(f?'ok':'')+'">'+n[t]+' '+c+'/'+METAS[t]+(f?' ✓':'')+'</div>';}
  document.getElementById('prog').innerHTML=h;
  if(ok)msg('¡Feliz Navidad! Tu árbol está completo.',6000);
}
let tm;function msg(t,ms){const m=document.getElementById('msg');m.textContent=t;m.style.opacity=1;clearTimeout(tm);tm=setTimeout(()=>m.style.opacity=0,ms||1800);}
progreso();

// Crear piezas
function retirar(o,desdeRed=false){
  if(!desdeRed&&!applyingRemote&&o.userData.id)enviarRed({type:'event',event:{action:'item-remove',id:o.userData.id}});
  if(o.parent)o.parent.remove(o);
  const i=items.indexOf(o);if(i>=0)items.splice(i,1);
}
function crear(tool,p,n,branch,desdeRed=false,id=null){
  const t=tool[0];let o;
  if(t==='bola'){
    o=new T.Group();
    const b=new T.Mesh(new T.SphereGeometry(ORNAMENT_RADIUS,16,12),mat(COL[tool[1]],{metalness:.6,roughness:.2}));o.add(b);
    const c=new T.Mesh(new T.CylinderGeometry(.035,.035,.05,8),mat(0xc9a227,{metalness:.8}));c.position.y=ORNAMENT_RADIUS+.01;o.add(c);
  }else if(t==='luz'){
    const cols=[0xffd86b,0xff6b6b,0x6bd0ff,0x9dff8a];
    o=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshBasicMaterial({color:cols[conteo('luz')%4],transparent:true}));
    o.userData.ph=Math.random()*6;
  }else if(t==='estrella'){
    items.filter(i=>i.userData.t==='estrella').forEach(retirar);
    const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.12:.3,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
    o=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),mat(0xf5c542,{emissive:0xc08a00,metalness:.5}));
  }else{
    const w=.35+Math.random()*.35,h=.3+Math.random()*.35,d=.35+Math.random()*.35,c=[0xd63a3a,0x3a7bd6,0x2fa36b,0xa05bd6][Math.random()*4|0],rb=Math.random()<.5?0xf5c542:0xfff4dc;
    o=new T.Group();
    o.add(new T.Mesh(new T.BoxGeometry(w,h,d),mat(c)));
    const r1=new T.Mesh(new T.BoxGeometry(.07,h+.01,d+.01),mat(rb));o.add(r1);
    const r2=new T.Mesh(new T.BoxGeometry(w+.01,h+.01,.07),mat(rb));o.add(r2);
    const bw=new T.Mesh(new T.SphereGeometry(.09,10,8),mat(rb));bw.position.y=h/2+.05;bw.scale.set(1.4,.8,1);o.add(bw);
    o.position.set(p.x,p.y+h/2,p.z);o.rotation.y=Math.random()*Math.PI;
  }
  let parent=scene;
  if(t==='bola'||t==='luz'){
    parent=branch;parent.updateWorldMatrix(true,false);
    const radio=t==='bola'?.09:.05;
    const centro=p.clone().addScaledVector(n,radio);
    const centroLocal=parent.worldToLocal(centro.clone());
    o.position.copy(centroLocal);
    if(t==='bola'){
      const tangente=new T.Vector3(0,1,0).addScaledVector(n,-n.y).normalize();
      const ancla=p.clone().addScaledVector(tangente,.22);
      const puntoArriba=centro.clone().add(new T.Vector3(0,ORNAMENT_RADIUS,0));
      const medioMundo=puntoArriba.clone().lerp(ancla,.5).addScaledVector(n,.06);
      const arriba=parent.worldToLocal(puntoArriba).sub(centroLocal);
      const anclaLocal=parent.worldToLocal(ancla).sub(centroLocal);
      const medio=parent.worldToLocal(medioMundo).sub(centroLocal);
      const curva=new T.CatmullRomCurve3([arriba,medio,anclaLocal]);
      o.add(new T.Mesh(new T.TubeGeometry(curva,8,.018,6,false),new T.MeshBasicMaterial({color:0xffd86b})));
    }
  }else if(t==='estrella'){
    parent=tree;o.position.set(0,4.62,-.04);
  }
  o.userData.t=t;o.userData.id=id||crypto.randomUUID();parent.add(o);items.push(o);progreso();
  if(!desdeRed&&!applyingRemote){
    enviarRed({type:'event',event:{action:'item-add',item:{id:o.userData.id,tool:TOOLS.indexOf(tool),position:{x:p.x,y:p.y,z:p.z},normal:n?{x:n.x,y:n.y,z:n.z}:null,branchIndex:branch?treeParts.indexOf(branch):null}}});
  }
}

// Control
const ray=new T.Raycaster();ray.far=8;
let yaw=0,pitch=0,locked=false,playing=false;const keys={};
const aim={x:0,y:0};
const alturaJugador=1.78;
let velocidadVertical=0, enSuelo=true, sueloJugador=0;
let corriendo=false; // Estado de correr (toggle con Shift)
let sentado=false; // Estado de sentado
let seatObject=null; // Referencia al objeto en el que está sentado
const ov=document.getElementById('ov');
const hint=document.getElementById('hint');
function modoCursor(){if(!playing||locked)return;ov.style.display='none';msg('Modo cursor: mueve el mouse para apuntar; Q/R gira la vista.',4500);}
function comenzarPartida(intentarBloqueo=true){
  playing=true;ov.style.display='none';
  emotePanel.style.display='flex';
  document.getElementById('cross').style.display='block';
  if(!intentarBloqueo){modoCursor();return;}
  try{
    const request=ren.domElement.requestPointerLock();
    if(request&&typeof request.catch==='function')request.catch(modoCursor);
  }catch{modoCursor();}
}
function entrarSinConexion(){leerOpcionesJugador();comenzarPartida();}
function conectarSala(action){
  // PREVENIR DUPLICADOS: Si ya está en una sala, advertir al usuario
  if(currentRoom&&networkSocket&&networkSocket.readyState===WebSocket.OPEN){
    connectionUI.textContent='⚠️ Ya estás conectado a la sala '+currentRoom+'. Sal primero para unirte a otra.';
    msg('Ya estás en una sala. Presiona Esc y cierra sesión antes de reconectar.',4000);
    console.warn('🚫 Intento de conexión duplicada prevenido');
    return;
  }
  
  if(conectandoSala)return;
  try{leerOpcionesJugador();}catch(error){connectionUI.textContent='No se pudo leer tu personaje: '+error.message;return;}
  if(!location.host){connectionUI.textContent='Abre el juego desde el servidor Node con npm start para conectarte en línea.';return;}
  conectandoSala=true;
  connectionUI.textContent='Conectando… (la primera conexión puede tardar unos segundos)';
  const protocol=location.protocol==='https:'?'wss:':'ws:';
  const socketActual=new WebSocket(`${protocol}//${location.host}/multiplayer`);
  networkSocket=socketActual;
  let salaLista=false;
  const reloj=setTimeout(()=>{
    if(salaLista)return;
    try{socketActual.close();}catch{}
    conectandoSala=false;
    connectionUI.textContent='El servidor tardó en responder (posible arranque en frío). Vuelve a intentarlo.';
  },30000);
  socketActual.addEventListener('open',()=>{
    socketActual.send(JSON.stringify({type:'join',action,room:document.getElementById('roomCode').value,...playerOptions}));
  });
  socketActual.addEventListener('message',event=>{
    try{
      const mensaje=JSON.parse(event.data);
      if(mensaje.type==='joined'){salaLista=true;clearTimeout(reloj);conectandoSala=false;}
      manejarMensajeRed(mensaje);
    }catch(error){connectionUI.textContent='Error procesando la respuesta del servidor: '+error.message;}
  });
  socketActual.addEventListener('error',()=>{
    if(salaLista)return;
    clearTimeout(reloj);conectandoSala=false;
    connectionUI.textContent='No se pudo conectar. Verifica tu conexión e inténtalo de nuevo.';
  });
  socketActual.addEventListener('close',()=>{
    clearTimeout(reloj);conectandoSala=false;
    networkId=null;currentRoom='';isRoomHost=false;
    for(const other of remotePlayers.values())scene.remove(other.avatar);
    remotePlayers.clear();
    connectionUI.textContent=salaLista?'Desconectado de la sala.':'Conexión cerrada antes de entrar. Vuelve a intentarlo.';
    if(playing&&salaLista)msg('Se perdió la conexión con la sala.');
  });
}
document.getElementById('offlineStart').addEventListener('click',entrarSinConexion);
document.getElementById('createRoom').addEventListener('click',()=>conectarSala('create'));
document.getElementById('joinRoom').addEventListener('click',()=>conectarSala('join'));

// Botón para reanudar juego
document.getElementById('resumeGame').addEventListener('click',()=>{
  playing=true;
  ov.style.display='none';
  emotePanel.style.display='flex';
  try{
    const request=ren.domElement.requestPointerLock();
    if(request&&typeof request.catch==='function')request.catch(()=>{});
  }catch{}
});

// Botón para salir de la sala
document.getElementById('leaveRoom').addEventListener('click',()=>{
  if(networkSocket){
    networkSocket.close();
    networkSocket=null;
  }
  currentRoom='';
  networkId=null;
  isRoomHost=false;
  for(const other of remotePlayers.values())scene.remove(other.avatar);
  remotePlayers.clear();
  
  // Resetear UI
  connectionUI.textContent='Desconectado. Puedes crear o unirte a una sala.';
  document.getElementById('createRoom').style.display='inline-block';
  document.getElementById('joinRoom').style.display='inline-block';
  document.getElementById('offlineStart').style.display='inline-block';
  document.getElementById('resumeGame').style.display='none';
  document.getElementById('leaveRoom').style.display='none';
  
  msg('Desconectado de la sala',2000);
  console.log('🚪 Desconectado voluntariamente de la sala');
});
document.getElementById('playerName').addEventListener('change',leerOpcionesJugador);
for(const id of ['shirtColor','pantsColor','shoeColor']){const el=document.getElementById(id);if(el)el.addEventListener('input',leerOpcionesJugador);}
for(const id of ['avatarGender','avatarHat','shirtStyle','pantsStyle','shoeStyle','glasses','scarf']){const el=document.getElementById(id);if(el)el.addEventListener('change',leerOpcionesJugador);}
document.addEventListener('pointerlockchange',()=>{
  const wasLocked=locked;
  locked=document.pointerLockElement===ren.domElement;
  if(locked){playing=true;ov.style.display='none';document.getElementById('cross').style.display='block';}
  else if(wasLocked&&playing){playing=false;ov.style.display='flex';emotePanel.style.display='none';}
});
document.addEventListener('pointerlockerror',modoCursor);
function actualizarAim(clientX,clientY){
  const rect=ren.domElement.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  aim.x=((clientX-rect.left)/rect.width)*2-1;
  aim.y=1-((clientY-rect.top)/rect.height)*2;
}
document.addEventListener('mousemove',e=>{
  if(locked){
    yaw-=e.movementX*.0022;
    const maxPitch=viewMode==='selfie'?1.0:(viewMode==='third'?.7:1.4);
    const minPitch=viewMode==='selfie'?-1.0:(viewMode==='third'?-.5:-1.4);
    pitch=Math.max(minPitch,Math.min(maxPitch,pitch-e.movementY*.0022));
    return;
  }
  if(!playing)return;
  actualizarAim(e.clientX,e.clientY);
  const cross=document.getElementById('cross');cross.style.left=e.clientX+'px';cross.style.top=e.clientY+'px';
});
document.addEventListener('keydown',e=>{
  if(chatAbierto)return;
  if(e.code==='Enter'&&playing){e.preventDefault();abrirChat();return;}
  keys[e.code]=true;
  if(e.code==='Space'){e.preventDefault();if(playing&&enSuelo){velocidadVertical=6.2;enSuelo=false;}}
  if(e.code==='KeyV'&&!e.repeat){viewMode=viewMode==='first'?'third':'first';avatar.visible=viewMode==='third';msg(viewMode==='third'?'Vista en tercera persona':'Vista en primera persona');}
  if(e.code==='KeyF'&&!e.repeat){
    if(viewMode==='selfie'){
      desactivarVistaSelfie();
    }else{
      activarVistaSelfie();
    }
  }
  if(!e.repeat&&EMOTE_KEYS[e.code])lanzarEmote(EMOTE_KEYS[e.code]);
  const n=parseInt(e.key);if(n>=1&&n<=TOOLS.length){sel=n-1;marcar();}
  if(e.code==='KeyE'&&!e.repeat)interactuar();
  if(e.code==='Escape'){
    // Cerrar menú de películas si está abierto
    const tvMenu=document.getElementById('tvMenu');
    if(tvMenu&&tvMenu.style.display==='block'){
      cerrarMenuPeliculas();
      return;
    }
    // Si no, pausar el juego
    if(playing&&!locked){
      playing=false;
      ov.style.display='flex';
      emotePanel.style.display='none';
      
      // Actualizar mensaje de conexión para evitar duplicados
      if(currentRoom&&networkSocket&&networkSocket.readyState===WebSocket.OPEN){
        connectionUI.textContent='⚠️ Ya estás conectado a la sala '+currentRoom+'. No vuelvas a unirte o crearás duplicados.';
      }
    }
  }
  if(e.code==='KeyL'){lucesOn=!lucesOn;msg(lucesOn?'Luces encendidas':'Luces apagadas');}
  if(e.code==='KeyT'&&!e.repeat){
    if(!currentRoom){msg('Únete a una sala para usar el chat de voz',2500);return;}
    toggleVoice();
  }
  if(e.code==='KeyM'&&!e.repeat){
    toggleMusic();
  }
  // Controles de TV: flechas izquierda/derecha para cambiar película
  if((e.code==='ArrowLeft'||e.code==='ArrowRight')&&!e.repeat){
    const hit=apunta(interactables,3.4)[0];
    if(hit){
      const o=rootInteractivo(hit);
      if(o.userData.kind==='tv'){
        const direccion=e.code==='ArrowLeft'?-1:1;
        cambiarPelicula(direccion);
        return;
      }
    }
  }
  // Tecla C: Abrir catálogo de películas cerca del TV
  if(e.code==='KeyC'&&!e.repeat){
    const hit=apunta(interactables,3.4)[0];
    if(hit){
      const o=rootInteractivo(hit);
      if(o.userData.kind==='tv'){
        mostrarMenuPeliculas();
        return;
      }
    }
  }
  if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat){
    corriendo=!corriendo;
    msg(corriendo?'Modo correr activado 🏃':'Modo caminar activado 🚶',1500);
  }
});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('wheel',e=>{if(!locked)return;sel=(sel+(e.deltaY>0?1:TOOLS.length-1))%TOOLS.length;marcar();});
document.addEventListener('contextmenu',e=>e.preventDefault());
function apunta(obj,max=8){
  ray.far=max;scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  ray.setFromCamera(locked?{x:0,y:0}:aim,cam);
  const hits=ray.intersectObjects(obj,true);
  
  // Filtrar objetos marcados como ignorarRaycast (como la comida en la mesa)
  const hitsValidos=hits.filter(hit=>{
    let o=hit.object;
    while(o){
      if(o.userData.ignorarRaycast)return false;
      o=o.parent;
    }
    return true;
  });
  
  if(!hitsValidos.length)return hitsValidos;
  const blocker=ray.intersectObjects(cameraBlockers,true)[0];
  return blocker&&blocker.distance<hitsValidos[0].distance?[]:hitsValidos;
}
function rootInteractivo(hit){
  let o=hit.object;while(!interactables.includes(o))o=o.parent;return o;
}
function interactuar(){
  if(!playing)return;
  const hit=apunta(interactables,3.4)[0];
  if(!hit){msg('Acércate y apunta a una puerta u objeto.');return;}
  const o=rootInteractivo(hit);
  
  // Interacción con puertas
  if(o.userData.kind==='door'){
    o.userData.open=!o.userData.open;
    enviarRed({type:'event',event:{action:'door',label:o.userData.label,open:o.userData.open}});
    msg((o.userData.open?'Abriendo: ':'Cerrando: ')+o.userData.label);
    return;
  }
  
  // Interacción con asientos (sofá y sillas)
  if(o.userData.kind==='seat'){
    if(sentado){
      // Levantarse
      sentado=false;
      seatObject=null;
      avatar.userData.sentado=false;
      msg('Te levantaste');
    }else{
      // Sentarse
      sentado=true;
      seatObject=o;
      avatar.userData.sentado=true;
      
      // Determinar posición de asiento
      let seatPos;
      if(o.userData.seatPositions){
        // Sofá con múltiples asientos - elegir el más cercano
        seatPos=o.userData.seatPositions[0]; // Por ahora, siempre el primero
        for(const pos of o.userData.seatPositions){
          const dist=Math.hypot(jugador.x-pos.x,jugador.z-pos.z);
          const currentDist=Math.hypot(jugador.x-seatPos.x,jugador.z-seatPos.z);
          if(dist<currentDist)seatPos=pos;
        }
      }else if(o.userData.seatPos){
        // Silla individual
        seatPos=o.userData.seatPos;
      }
      
      if(seatPos){
        jugador.x=seatPos.x;
        jugador.z=seatPos.z;
      }
      msg('Te sentaste en '+o.userData.label+' 🪑 (Presiona E para levantarte)');
    }
    return;
  }
  
  // Interacción con TV (con sistema de películas)
  if(o.userData.kind==='tv'){
    o.userData.on=!o.userData.on;
    o.userData.screen.material.visible=o.userData.on;
    
    const pelicula=obtenerPeliculaActual();
    
    // Reproducir o pausar el video
    if(o.userData.on){
      console.log('📺 Intentando reproducir:', pelicula.titulo);
      o.userData.video.play()
        .then(()=>{
          console.log('✅ Reproduciendo:', pelicula.titulo);
          msg(`📺 ${pelicula.titulo}\\n${pelicula.descripcion}\\nUsa ← → para cambiar película`,4000);
        })
        .catch(err=>{
          console.error('❌ Error al reproducir:', err);
          msg('📺 Cargando película...',2000);
        });
    }else{
      o.userData.video.pause();
      console.log('⏸️ TV apagado');
      msg('Televisor apagado');
    }
    return;
  }
  
  // Interacción con ESPEJO (vista selfie)
  if(o.userData.kind==='mirror'){
    activarVistaSelfie();
    msg('🪞 Mirándote en el espejo (Presiona F para salir de la vista)');
    return;
  }
  
  // Interacciones de encargos existentes
  const id=o.userData.id;
  if(id==='ornaments'&&encargo===0){
    o.visible=false;interactables.splice(interactables.indexOf(o),1);aplicarPasoEncargo(1,true);
    msg('¡Caja de adornos recogida! Busca el chocolate en la cocina.');
  }else if(id==='cocoa'&&encargo===1){
    interactables.splice(interactables.indexOf(o),1);o.parent.remove(o);o.position.set(.32,-.32,-.65);cam.add(o);chocolateEnMano=o;
    aplicarPasoEncargo(2,true);
    msg('Chocolate recogido. Llévalo a la bandeja de la sala.');
  }else if(id==='delivery'&&encargo===2){
    if(chocolateEnMano){cam.remove(chocolateEnMano);chocolateEnMano.position.set(-4.2,.46,7);scene.add(chocolateEnMano);chocolateEnMano=null;}
    o.visible=false;interactables.splice(interactables.indexOf(o),1);aplicarPasoEncargo(3,true);
    msg('¡Encargos completados! Ahora termina de decorar el árbol.',4500);
  }else{
    msg('Ese objeto no corresponde al encargo actual.');
  }
}
function superficieBajo(x,z){
  let top=0;
  for(const s of furnitureSolids)if(x>s.minX+.3&&x<s.maxX-.3&&z>s.minZ+.3&&z<s.maxZ-.3)top=Math.max(top,s.top);
  return top;
}
function bloqueado(x,z,pies=0){
  const radio=.3;
  // Límites ampliados para el jardín exterior (60x60 metros)
  if(x<-30||x>30||z<-30||z>30)return true;
  if(Math.hypot(x-tree.position.x,z-tree.position.z)<2.15)return true;
  if(wallSolids.some(s=>x>s.minX-radio&&x<s.maxX+radio&&z>s.minZ-radio&&z<s.maxZ+radio))return true;
  if(furnitureSolids.some(s=>pies<s.top-.05&&x>s.minX-radio&&x<s.maxX+radio&&z>s.minZ-radio&&z<s.maxZ+radio))return true;
  return doors.some(d=>!d.userData.open&&x>d.userData.solid.minX-radio&&x<d.userData.solid.maxX+radio&&z>d.userData.solid.minZ-radio&&z<d.userData.solid.maxZ+radio);
}
function nombreHabitacion(x,z){
  if(z>12)return 'Patio';
  if(z>0)return x<0?'Sala':'Cocina y comedor';
  if(x<-4)return 'Dormitorio oeste';
  if(x>4)return 'Dormitorio este';
  if(z>-5)return 'Pasillo';
  return 'Baño';
}
function actualizarPista(){
  const hit=apunta(interactables,3.4)[0];
  if(!hit){hint.textContent='';hint.style.opacity=0;return;}
  const o=rootInteractivo(hit);
  if(o.userData.kind==='door'){
    hint.textContent='E · '+(o.userData.open?'Cerrar ':'Abrir ')+o.userData.label;
  }else if(o.userData.kind==='seat'){
    if(sentado && o===seatObject){
      hint.textContent='E · Levantarse';
    }else if(!sentado){
      hint.textContent='E · Sentarse en '+o.userData.label;
    }else{
      hint.textContent=''; // Ya estás sentado en otro lugar
    }
  }else if(o.userData.kind==='tv'){
    const pelicula=obtenerPeliculaActual();
    const estado=o.userData.on?'Apagar':'Encender';
    hint.textContent=`E · ${estado} TV | ← → Cambiar | C · Catálogo (${pelicula.titulo})`;
  }else if(o.userData.kind==='mirror'){
    hint.textContent='E · Mirarte en el '+o.userData.label+' 🪞';
  }else{
    hint.textContent=o.userData.prompt;
  }
  hint.style.opacity=hint.textContent?1:0;
}
document.addEventListener('mousedown',e=>{
  if(!playing)return;
  if(e.target.closest('#emotes'))return;
  if(!locked)actualizarAim(e.clientX,e.clientY);
  if(e.button===2){
    const h=apunta(items)[0];
    if(h){let o=h.object;while(!items.includes(o))o=o.parent;retirar(o);progreso();}
    return;}
  if(e.button!==0)return;
  const tool=TOOLS[sel];
  if(tool[0]==='regalo'){
    const h=apunta(floorTargets)[0];
    if(!h){msg('Apunta a una superficie para colocar el regalo.');return;}
    const normal=h.face.normal.clone().transformDirection(h.object.matrixWorld);
    if(normal.y<.7){msg('El regalo debe quedar apoyado sobre una superficie horizontal.');return;}
    const distancia=Math.hypot(h.point.x-tree.position.x,h.point.z-tree.position.z);
    if(distancia<2.15||distancia>9.5){msg('Coloca el regalo en una superficie a una distancia razonable del árbol.');return;}
    crear(tool,h.point,null,null);return;}
  const h=apunta(treeParts)[0];
  if(!h){msg('Apunta al árbol para colocar.');return;}
  if(tool[0]==='estrella'){crear(tool,h.point,null,null);return;}
  const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);
  crear(tool,h.point,n,h.object);
});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight);});

// Bucle
const clock=new T.Clock();
let netAccumulator=0;
function loop(){
  const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  if(playing){
    // Si está sentado, no puede moverse
    if(!sentado){
      const v=(corriendo?4:2.4)*dt;
      // Q/R para girar vista (funciona siempre)
      if(keys.KeyQ){
        yaw+=1.8*dt;
        if(!window.qPressed){
          console.log('🔄 Girando vista a la IZQUIERDA con Q');
          window.qPressed=true;
          setTimeout(()=>window.qPressed=false,500);
        }
      }
      if(keys.KeyR){
        yaw-=1.8*dt;
        if(!window.rPressed){
          console.log('🔄 Girando vista a la DERECHA con R');
          window.rPressed=true;
          setTimeout(()=>window.rPressed=false,500);
        }
      }
      const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
      const m=Math.hypot(f,s)||1,dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*v/m,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*v/m;
      const nx=jugador.x+dx,nz=jugador.z+dz;
      const pies=jugador.y;
      if(!bloqueado(nx,jugador.z,pies))jugador.x=nx;
      if(!bloqueado(jugador.x,nz,pies))jugador.z=nz;
    const piesAntes=jugador.y;
    const soporte=superficieBajo(jugador.x,jugador.z);
    if(enSuelo){
      if(soporte<sueloJugador-.05){sueloJugador=soporte;enSuelo=false;velocidadVertical=0;}
      else{sueloJugador=soporte;jugador.y=sueloJugador;}
    }
    if(!enSuelo){
      velocidadVertical-=14*dt;
      const piesDespues=piesAntes+velocidadVertical*dt;
      if(velocidadVertical<=0&&piesAntes>=soporte&&piesDespues<=soporte){
        sueloJugador=soporte;jugador.y=soporte;velocidadVertical=0;enSuelo=true;
      }else if(velocidadVertical<=0&&piesAntes>=0&&piesDespues<=0){
        sueloJugador=0;jugador.y=0;velocidadVertical=0;enSuelo=true;
      }else jugador.y=piesDespues;
    }
    } // Cierre del if(!sentado)
    
    // Cuando está sentado, mantener altura y posición fija
    if(sentado){
      jugador.y = -0.27; // Para que cadera (0.72m) quede a altura de asiento (0.45m)
      enSuelo=true;
      velocidadVertical=0;
    }
    
    actualizarPista();
    netAccumulator+=dt;
    if(netAccumulator>=.066){
      netAccumulator=0;
      enviarRed({type:'state',state:{x:jugador.x,y:jugador.y,z:jugador.z,yaw,view:viewMode,sentado}});
    }
  }else{
    hint.style.opacity=0;
  }
  doors.forEach(d=>{const target=d.userData.open?d.userData.angle:0;d.rotation.y+=(target-d.rotation.y)*Math.min(1,dt*7);});
  document.getElementById('room').textContent=nombreHabitacion(jugador.x,jugador.z)+(currentRoom?' · Sala '+currentRoom:'');
  // Posicionar avatar
  avatar.position.copy(jugador);
  avatar.rotation.y=yaw; // Rotación del avatar completo (necesaria para movimiento)
  
  animarAvatar(avatar,t,playing&&(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight));
  
  // Sistema de cámara con 3 modos: primera persona, tercera persona, y selfie
  if(viewMode==='selfie'){
    // Vista SELFIE - Cámara frontal mirando al jugador (como un espejo o foto selfie)
    const distance=2.5; // Distancia de la cámara
    const target=new T.Vector3(jugador.x,jugador.y+1.3,jugador.z); // Mirar a la cara
    
    // Posicionar cámara FRENTE al jugador (opuesto a donde mira)
    const camX=jugador.x-Math.sin(yaw)*distance;
    const camY=jugador.y+1.6; // A la altura de los ojos
    const camZ=jugador.z-Math.cos(yaw)*distance;
    
    cam.position.set(camX,camY,camZ);
    cam.lookAt(target);
    cam.updateMatrixWorld(true);
  }else if(viewMode==='third'){
    const distance=4,orbitOffsets=[0,.45,-.45,.85,-.85,1.25,-1.25];
    const target=new T.Vector3(jugador.x,jugador.y+1.1,jugador.z);
    scene.updateMatrixWorld(true);
    let bestPosition=target.clone(),bestLength=0;
    for(const offset of orbitOffsets){
      const heading=yaw+offset;
      const desired=new T.Vector3(jugador.x+Math.sin(heading)*distance,jugador.y+1.9+pitch*2,jugador.z+Math.cos(heading)*distance);
      const boom=desired.clone().sub(target),boomLength=boom.length(),boomDirection=boom.normalize();
      const cameraRay=new T.Raycaster(target,boomDirection,0,boomLength);
      const obstruction=cameraRay.intersectObjects(cameraBlockers,true)[0];
      const clearLength=obstruction?Math.max(.35,obstruction.distance-.2):boomLength;
      if(clearLength>bestLength){
        bestLength=clearLength;bestPosition.copy(target).addScaledVector(boomDirection,clearLength);
      }
      if(!obstruction)break;
    }
    cam.position.copy(bestPosition);
    cam.lookAt(target);cam.updateMatrixWorld(true);
  }else{
    // Vista primera persona
    cam.position.set(jugador.x,jugador.y+alturaJugador,jugador.z);
    cam.rotation.set(pitch,yaw,0);
  }
  for(const other of remotePlayers.values()){
    const state=other.state,dx=state.x-other.avatar.position.x,dz=state.z-other.avatar.position.z;
    other.avatar.position.lerp(new T.Vector3(state.x,state.y,state.z),Math.min(1,dt*10));
    other.avatar.rotation.y=state.yaw||0;
    other.avatar.userData.sentado=state.sentado||false;
    animarAvatar(other.avatar,t,Math.hypot(dx,dz)>.04);
  }
  items.forEach(o=>{if(o.userData.t==='luz')o.material.opacity=lucesOn?.55+.45*Math.sin(t*3+o.userData.ph):.15;});
  
  // Animar nieve (caída + movimiento horizontal por viento)
  snow.forEach(s=>{
    s.position.y -= s.userData.v * dt;
    s.position.x += s.userData.drift * dt;
    
    // Reiniciar nieve cuando llega al suelo (SOLO AFUERA de la casa)
    if(s.position.y < 0){
      s.position.y = 15 + Math.random() * 5;
      
      // Generar nueva posición FUERA de la casa
      let newX, newZ;
      do {
        newX = -25 + Math.random() * 50;
        newZ = -20 + Math.random() * 50;
      } while (!(newX < -14 || newX > 14 || newZ < -12 || newZ > 12)); // Fuera de casa
      
      s.position.x = newX;
      s.position.z = newZ;
    }
  });
  
  // Animar fuego de chimenea (llamas realistas)
  fireParticles.forEach(p=>{
    // Movimiento vertical oscilante (llamas suben y bajan)
    p.position.y=p.userData.baseY+Math.abs(Math.sin(t*p.userData.fireSpeed+p.userData.fireOffset))*0.4;
    // Opacidad parpadeante
    p.material.opacity=0.6+Math.abs(Math.sin(t*p.userData.fireSpeed*2.5))*0.3;
    // Rotación de las llamas
    p.rotation.z=Math.sin(t*p.userData.fireSpeed*0.8+p.userData.fireOffset)*0.15;
    // Escala pulsante
    const scale=0.9+Math.abs(Math.sin(t*p.userData.fireSpeed*1.5))*0.2;
    p.scale.set(scale,scale,scale);
  });
  
  // Actualizar textura de video del TV si está reproduciéndose
  if(tvVideo.readyState>=tvVideo.HAVE_CURRENT_DATA&&!tvVideo.paused){
    tvVideoTexture.needsUpdate=true;
    // Debug: mostrar una vez que la textura se está actualizando
    if(!window.tvTextureLogged){
      console.log('🎬 Actualizando textura de video del TV', {
        width: tvVideo.videoWidth,
        height: tvVideo.videoHeight,
        time: tvVideo.currentTime
      });
      window.tvTextureLogged=true;
    }
  }
  
  ren.render(scene,cam);
  
  // Renderizar previsualización de avatar si el overlay está visible
  if(ov.style.display==='flex'){
    renderPreview();
  }
  
  requestAnimationFrame(loop);
}

// ============================================
// SISTEMA DE MÚSICA NAVIDEÑA
// ============================================
const musicElement = document.getElementById('christmasMusic');
const musicControl = document.getElementById('musicControl');

// Lista de villancicos navideños - Usar archivos locales o URLs según disponibilidad
const christmasSongs = [
  '/canciones/01.mp3' // Agregar más archivos MP3 en la carpeta /canciones/
];

let currentSongIndex = 0;
let musicEnabled = false;
let musicVolume = 0.3; // Volumen 30%
let isChangingSong = false;

// Función para cargar y reproducir canción
function playSong(index) {
  if (isChangingSong) return;
  isChangingSong = true;
  
  currentSongIndex = index % christmasSongs.length;
  musicElement.src = christmasSongs[currentSongIndex];
  musicElement.volume = musicVolume;
  
  console.log(`🎄 Reproduciendo villancico ${currentSongIndex + 1}/${christmasSongs.length}`);
  
  musicElement.play()
    .then(() => {
      console.log(`✅ Villancico navideño sonando: canción ${currentSongIndex + 1}`);
      updateMusicControl();
      isChangingSong = false;
    })
    .catch((error) => {
      console.error('❌ Error al reproducir:', error);
      isChangingSong = false;
      // Mostrar mensaje de error
      msg('No se pudo reproducir la canción. Verifica los archivos en /canciones/', 3000);
      musicEnabled = false;
      updateMusicControl();
    });
}

// Actualizar visual del control
function updateMusicControl() {
  if (musicEnabled && !musicElement.paused) {
    musicControl.classList.add('playing');
    musicControl.classList.remove('muted');
    musicControl.textContent = '🎵';
  } else {
    musicControl.classList.remove('playing');
    musicControl.classList.add('muted');
    musicControl.textContent = '🔇';
  }
}

// Toggle de música
function toggleMusic() {
  console.log('🎵 toggleMusic llamado | currentRoom:', currentRoom, '| isRoomHost:', isRoomHost);
  
  // En modo multijugador, solo el host puede controlar la música
  if (currentRoom && !isRoomHost) {
    msg('Solo el anfitrión de la sala puede controlar la música 🎵', 2500);
    console.log('❌ Acceso denegado: no eres el host');
    return;
  }
  
  musicEnabled = !musicEnabled;
  console.log('🎵 Cambiando estado de música a:', musicEnabled);
  
  if (musicEnabled) {
    // Activar música
    if (!musicElement.src || musicElement.paused) {
      playSong(currentSongIndex);
    } else {
      musicElement.play();
    }
    msg('Villancicos navideños activados 🎄', 2000);
    console.log('🎄 Villancicos activados');
  } else {
    // Desactivar música
    musicElement.pause();
    updateMusicControl();
    msg('Música desactivada 🔇', 2000);
    console.log('🔇 Música desactivada');
  }
  
  // Sincronizar con otros jugadores si está en una sala
  if (currentRoom && networkSocket && networkSocket.readyState === WebSocket.OPEN) {
    networkSocket.send(JSON.stringify({
      type: 'event',
      event: { action: 'music-control', enabled: musicEnabled }
    }));
  }
}

// Función para aplicar control de música sincronizado desde el host
function applyMusicControl(enabled) {
  musicEnabled = enabled;
  
  if (enabled) {
    if (!musicElement.src || musicElement.paused) {
      playSong(currentSongIndex);
    } else {
      musicElement.play();
    }
    msg('El anfitrión activó la música 🎄', 2000);
    console.log('🎄 Música sincronizada: activada');
  } else {
    musicElement.pause();
    updateMusicControl();
    msg('El anfitrión desactivó la música 🔇', 2000);
    console.log('🔇 Música sincronizada: desactivada');
  }
  
  updateMusicControl();
}

// Click en el control
musicControl.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMusic();
});

// Cuando termina una canción, reproducir la siguiente
musicElement.addEventListener('ended', () => {
  if (musicEnabled) {
    console.log('🔄 Villancico terminado, reproduciendo siguiente...');
    // Si hay más de una canción, ir a la siguiente; si no, repetir la misma
    const nextIndex = christmasSongs.length > 1 ? (currentSongIndex + 1) % christmasSongs.length : currentSongIndex;
    playSong(nextIndex);
  }
});

// Actualizar visual cuando cambia el estado de reproducción
musicElement.addEventListener('play', () => {
  if (musicEnabled) updateMusicControl();
});

musicElement.addEventListener('pause', () => {
  if (!musicEnabled) updateMusicControl();
});

// Cuando se carga correctamente
musicElement.addEventListener('loadeddata', () => {
  console.log('✅ Villancico cargado correctamente');
});

// Error en reproducción
musicElement.addEventListener('error', (e) => {
  const error = musicElement.error;
  console.error('❌ Error al cargar villancico. Código:', error ? error.code : 'desconocido');
  if (musicEnabled && currentSongIndex < christmasSongs.length - 1) {
    console.log('🔄 Intentando siguiente villancico...');
    setTimeout(() => playSong(currentSongIndex + 1), 1500);
  }
});

// Inicializar visual
updateMusicControl();
console.log('🎄 Sistema de villancicos navideños inicializado con', christmasSongs.length, 'canciones');
console.log('💡 Reemplaza los archivos en /canciones/ con villancicos navideños colombianos');

// ============================================
// SISTEMA DE CHAT DE VOZ EN TIEMPO REAL
// ============================================
const voiceControl = document.getElementById('voiceControl');
const voiceIcon = document.getElementById('voiceIcon');
const voiceStatus = document.getElementById('voiceStatus');

let voiceEnabled = false;
let localStream = null;
let peerConnections = new Map(); // Map de conexiones WebRTC por jugador
let audioContext = null;
let analyser = null;

// Configuración de WebRTC
const rtcConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

// Inicializar micrófono
async function initMicrophone() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }, 
      video: false 
    });
    
    // Crear analizador de audio para detectar cuando habla
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(localStream);
    source.connect(analyser);
    analyser.fftSize = 256;
    
    console.log('🎤 Micrófono inicializado correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error al acceder al micrófono:', error);
    msg('No se pudo acceder al micrófono. Verifica los permisos.', 3000);
    return false;
  }
}

// Detener micrófono
function stopMicrophone() {
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }
  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }
}

// Crear conexión WebRTC con un peer
async function createPeerConnection(peerId, playerName) {
  if (peerConnections.has(peerId)) {
    return peerConnections.get(peerId);
  }
  
  const pc = new RTCPeerConnection(rtcConfiguration);
  peerConnections.set(peerId, pc);
  
  // Agregar stream local al peer
  if (localStream) {
    localStream.getTracks().forEach(track => {
      pc.addTrack(track, localStream);
    });
  }
  
  // Recibir stream remoto
  pc.ontrack = (event) => {
    console.log('🔊 Recibiendo audio de:', playerName);
    const remoteAudio = new Audio();
    remoteAudio.srcObject = event.streams[0];
    remoteAudio.play().catch(e => console.error('Error reproduciendo audio:', e));
    
    // Guardar referencia para control de volumen
    pc.remoteAudio = remoteAudio;
  };
  
  // Manejar candidatos ICE
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      enviarRed({
        type: 'voice-ice-candidate',
        targetId: peerId,
        candidate: event.candidate
      });
    }
  };
  
  // Detectar desconexión
  pc.onconnectionstatechange = () => {
    console.log('Estado conexión con', playerName, ':', pc.connectionState);
    if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
      closePeerConnection(peerId);
    }
  };
  
  return pc;
}

// Cerrar conexión WebRTC
function closePeerConnection(peerId) {
  const pc = peerConnections.get(peerId);
  if (pc) {
    if (pc.remoteAudio) {
      pc.remoteAudio.pause();
      pc.remoteAudio.srcObject = null;
    }
    pc.close();
    peerConnections.delete(peerId);
    console.log('🔇 Conexión de voz cerrada con:', peerId);
  }
}

// Crear oferta para conectar con un peer
async function createOffer(peerId, playerName) {
  const pc = await createPeerConnection(peerId, playerName);
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  
  enviarRed({
    type: 'voice-offer',
    targetId: peerId,
    offer: offer
  });
}

// Manejar oferta recibida
async function handleOffer(fromId, fromName, offer) {
  const pc = await createPeerConnection(fromId, fromName);
  await pc.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  
  enviarRed({
    type: 'voice-answer',
    targetId: fromId,
    answer: answer
  });
}

// Manejar respuesta recibida
async function handleAnswer(fromId, answer) {
  const pc = peerConnections.get(fromId);
  if (pc) {
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
  }
}

// Manejar candidato ICE recibido
async function handleIceCandidate(fromId, candidate) {
  const pc = peerConnections.get(fromId);
  if (pc) {
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  }
}

// Toggle de chat de voz
async function toggleVoice() {
  voiceEnabled = !voiceEnabled;
  
  if (voiceEnabled) {
    // Activar micrófono
    const success = await initMicrophone();
    if (!success) {
      voiceEnabled = false;
      return;
    }
    
    voiceControl.classList.add('active');
    voiceControl.classList.remove('muted');
    voiceIcon.textContent = '🎤';
    voiceStatus.textContent = 'Activo';
    
    // Notificar a todos que activamos voz
    enviarRed({ type: 'voice-enabled' });
    
    // Conectar con todos los jugadores remotos
    remotePlayers.forEach((player, id) => {
      createOffer(id, player.name);
    });
    
    msg('Chat de voz activado 🎤', 2000);
    console.log('🎤 Chat de voz activado');
  } else {
    // Desactivar micrófono
    stopMicrophone();
    
    // Cerrar todas las conexiones
    peerConnections.forEach((pc, peerId) => {
      closePeerConnection(peerId);
    });
    
    voiceControl.classList.remove('active');
    voiceControl.classList.add('muted');
    voiceIcon.textContent = '🔇';
    voiceStatus.textContent = 'Desactivado';
    
    // Notificar que desactivamos voz
    enviarRed({ type: 'voice-disabled' });
    
    msg('Chat de voz desactivado 🔇', 2000);
    console.log('🔇 Chat de voz desactivado');
  }
}

// Click en control de voz (opcional, también funciona con tecla T)
voiceControl.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!currentRoom) {
    msg('Únete a una sala para usar el chat de voz', 2500);
    return;
  }
  toggleVoice();
});

// Detectar cuando un jugador habla (visualización)
function detectSpeaking() {
  if (!voiceEnabled || !analyser) return;
  
  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);
  
  // Calcular nivel de audio promedio
  const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
  
  // Si está hablando (threshold de 30)
  if (average > 30) {
    // Enviar evento de que estás hablando
    if (!avatar.userData.speaking) {
      avatar.userData.speaking = true;
      enviarRed({ type: 'voice-speaking', speaking: true });
    }
  } else {
    if (avatar.userData.speaking) {
      avatar.userData.speaking = false;
      enviarRed({ type: 'voice-speaking', speaking: false });
    }
  }
  
  requestAnimationFrame(detectSpeaking);
}

// Iniciar detección de voz cuando se active
if (voiceEnabled) {
  detectSpeaking();
}

// Inicializar estado visual
voiceControl.classList.add('muted');
voiceIcon.textContent = '🔇';
voiceStatus.textContent = 'Desactivado';

console.log('🎤 Sistema de chat de voz inicializado (Tecla T para activar/desactivar)');

loop();
})();
