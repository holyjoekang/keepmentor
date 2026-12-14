import * as THREE from '../vendor/three.module.min.js';

// One shared, self-contained scene for the Keep Family seasonal landings.
// No remote textures, fonts, requests, or user data are needed by this module.
const mounted = new WeakMap();
const inspections = new WeakMap();
const palettes = {
  home:   { tree: '#216b56', light: '#71a78c', gift: '#b64f59', accent: '#d5a354', house: '#e8ba8c' },
  signal: { tree: '#235b63', light: '#639a96', gift: '#b44c59', accent: '#efb65d', house: '#a6bdd3' },
  expert: { tree: '#2b6158', light: '#799c84', gift: '#695183', accent: '#d7ad66', house: '#d3b4c5' },
  news:   { tree: '#2c6954', light: '#82a48b', gift: '#b73c51', accent: '#e6ad5c', house: '#dfac99' },
  trend:  { tree: '#286b60', light: '#73aca0', gift: '#c45f66', accent: '#edbd61', house: '#bed2ba' },
  mentor: { tree: '#2d6a55', light: '#8caf91', gift: '#bb6378', accent: '#d9b06b', house: '#dfbaaa' },
  trip:   { tree: '#216b66', light: '#7db8ac', gift: '#c4615c', accent: '#e9b86c', house: '#a7c7dc' },
  jokes:  { tree: '#3c7054', light: '#8aad80', gift: '#ca7251', accent: '#e6b751', house: '#e8c489' }
};

const fallbackMarkup = '<span class="kh-fallback-star">✦</span><span class="kh-fallback-tree"></span><span class="kh-fallback-gift"></span><span class="kh-fallback-snow"></span>';

function fallbackFor(element) {
  let fallback = element.querySelector('.kh-fallback');
  if (!fallback) {
    fallback = document.createElement('div');
    fallback.className = 'kh-fallback';
    fallback.setAttribute('aria-hidden', 'true');
    fallback.innerHTML = fallbackMarkup;
    element.append(fallback);
  }
  return fallback;
}

function softTexture(size, inner, outer) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function starGeometry(radius = .3) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 ? radius * .45 : radius;
    const x = Math.cos(angle) * r, y = Math.sin(angle) * r;
    if (!i) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: .08, bevelEnabled: true, bevelSegments: 2, steps: 1,
    bevelSize: .025, bevelThickness: .025
  });
  geometry.translate(0, 0, -.04);
  return geometry;
}

function makeWorld(variant, compact) {
  const colors = palettes[variant] || palettes.home;
  const scene = new THREE.Scene();
  const island = new THREE.Group();
  island.name = 'holiday-globe';
  scene.add(island);
  const scenery = new THREE.Group();
  island.add(scenery);
  const textures = new Set(), materials = new Set(), geometries = new Set(), instances = new Set();
  const material = (color, options = {}) => {
    const value = new THREE.MeshStandardMaterial({color, roughness: .53, metalness: .08, ...options});
    materials.add(value); return value;
  };
  const basic = options => {
    const value = new THREE.MeshBasicMaterial(options); materials.add(value); return value;
  };
  const geometry = value => { geometries.add(value); return value; };
  const ballGeometry = geometry(new THREE.SphereGeometry(1, compact ? 14 : 18, 12));
  const boxGeometry = geometry(new THREE.BoxGeometry(1, 1, 1));
  const rodGeometry = geometry(new THREE.CylinderGeometry(1, 1, 1, 12));
  const up = new THREE.Vector3(0, 1, 0);
  const mesh = (shape, mat, x = 0, y = 0, z = 0, parent = scenery) => {
    geometries.add(shape);
    const value = new THREE.Mesh(shape, mat);
    value.position.set(x, y, z); parent.add(value); return value;
  };
  const group = (name, parent = scenery) => {
    const value = new THREE.Group(); value.name = name; parent.add(value); return value;
  };
  const ball = (mat, x, y, z, sx, sy = sx, sz = sx, parent = scenery) => {
    const value = mesh(ballGeometry, mat, x, y, z, parent); value.scale.set(sx, sy, sz); return value;
  };
  const box = (w, h, d, mat, x, y, z, parent = scenery) => {
    const value = mesh(boxGeometry, mat, x, y, z, parent); value.scale.set(w, h, d); return value;
  };
  const rod = (a, b, radius, mat, parent = scenery) => {
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
    const direction = to.sub(from);
    const value = mesh(rodGeometry, mat, from.x + direction.x / 2, from.y + direction.y / 2, from.z + direction.z / 2, parent);
    value.scale.set(radius, direction.length(), radius);
    value.quaternion.setFromUnitVectors(up, direction.normalize()); return value;
  };
  const tube = (points, radius, mat, parent = scenery, segments = 24) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(curve, segments, radius, 6, false), mat, 0, 0, 0, parent);
  };
  const ring = (radius, thickness, mat, x, y, z, parent = scenery) => mesh(new THREE.TorusGeometry(radius, thickness, 8, 48), mat, x, y, z, parent);
  const white = material('#fff8e8', {roughness: .85});
  const pearl = material('#fff7d9', {roughness: .24, metalness: .24});
  const gold = material('#e6b252', {roughness: .25, metalness: .65});
  const goldLight = material('#f9d992', {roughness: .28, metalness: .4});
  const crimson = material('#a21835', {roughness: .28, metalness: .2});
  const scarlet = material('#cc2842', {roughness: .49});
  const burgundy = material('#66182c', {roughness: .65});
  const evergreen = material(colors.tree, {roughness: .59});
  const sage = material(colors.light, {roughness: .61});
  const darkGreen = material('#174c3d', {roughness: .6});
  const giftColor = material(colors.gift, {roughness: .35, metalness: .16});
  const wood = material('#81533b', {roughness: .8});
  const ribbon = material('#ffdf9b', {roughness: .4, metalness: .3});
  const skin = material('#f2bb91', {roughness: .72});
  const blush = material('#e99686', {roughness: .73});
  const dark = material('#392d31', {roughness: .61});
  const deerBrown = material('#aa6e3b', {roughness: .64});
  const deerCream = material('#e4bf83', {roughness: .72});
  const antlerMat = material('#d7ab69', {roughness: .53});
  const noseMaterial = material('#f52f42', {emissive: '#e3152b', emissiveIntensity: .35, roughness: .25});
  const warmWindow = material('#ffe29c', {emissive: '#efb24d', emissiveIntensity: .7, roughness: .4});

  scene.add(new THREE.HemisphereLight('#fff6df', '#97b6b4', 2.2));
  const key = new THREE.DirectionalLight('#fff1d4', 3.3);
  key.position.set(-3, 7, 7); scene.add(key);
  const fill = new THREE.DirectionalLight('#d6f2f2', 1.55);
  fill.position.set(5, 4, -4); scene.add(fill);
  const front = new THREE.DirectionalLight('#fff5e4', .7);
  front.position.set(1, 3, 8); scene.add(front);

  // Turned crimson enamel and gold: a recognisable heirloom snow-globe stand.
  const baseProfile = [[0,-.42],[2.2,-.42],[2.38,-.35],[2.46,-.26],[2.44,.18],[2.5,.29],[2.5,.35],[0,.35]];
  mesh(new THREE.LatheGeometry(baseProfile.map(p => new THREE.Vector2(...p)), 64), crimson);
  mesh(new THREE.CylinderGeometry(2.48, 2.43, .085, 64), gold, 0, -.31, 0);
  mesh(new THREE.CylinderGeometry(2.5, 2.5, .075, 64), goldLight, 0, .27, 0);
  mesh(new THREE.CylinderGeometry(2.46, 2.46, .035, 64), ribbon, 0, -.10, 0);
  mesh(new THREE.CylinderGeometry(2.42, 2.42, .13, 64), white, 0, .39, 0);
  ball(white, 0, .46, 0, 2.4, .085, 2.4);
  const baseBeads = new THREE.InstancedMesh(ballGeometry, goldLight, 48);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 48; i++) {
    const theta = i / 48 * Math.PI * 2;
    dummy.position.set(Math.cos(theta) * 2.45, .13, Math.sin(theta) * 2.45);
    dummy.scale.setScalar(.025); dummy.updateMatrix(); baseBeads.setMatrixAt(i, dummy.matrix);
  }
  instances.add(baseBeads); scenery.add(baseBeads);
  const seal = group('holiday-service-seal');
  seal.position.set(.88, -.02, 2.29); seal.rotation.y = .37;
  const sealGold = mesh(new THREE.CylinderGeometry(.28, .28, .065, 36), goldLight, 0, 0, 0, seal);
  sealGold.rotation.x = Math.PI / 2;
  const sealRed = mesh(new THREE.CylinderGeometry(.225, .225, .075, 36), crimson, 0, 0, .02, seal);
  sealRed.rotation.x = Math.PI / 2;
  if (variant === 'mentor') {
    box(.24, .065, .03, ribbon, 0, 0, .08, seal); box(.065, .24, .03, ribbon, 0, 0, .08, seal);
  } else if (variant === 'signal' || variant === 'trend') {
    for (let i = 0; i < 3; i++) box(.045, .09 + i * .055, .03, ribbon, -.09 + i * .085, -.055 + i * .027, .08, seal);
  } else if (variant === 'trip') {
    ring(.09, .025, ribbon, 0, .04, .09, seal);
    const point = mesh(new THREE.ConeGeometry(.065, .13, 3), ribbon, 0, -.085, .085, seal); point.rotation.z = Math.PI;
  } else mesh(starGeometry(.135), ribbon, 0, 0, .08, seal);

  const shadowTexture = softTexture(64, 'rgba(22,52,44,.55)', 'rgba(22,52,44,0)');
  textures.add(shadowTexture);
  const shadowMat = basic({map: shadowTexture, transparent: true, opacity: .55, depthWrite: false});
  const shadow = (x, z, w, d, y = .55, parent = scenery) => {
    const value = mesh(new THREE.PlaneGeometry(w, d), shadowMat, x, y, z, parent);
    value.rotation.x = -Math.PI / 2; return value;
  };
  shadow(-.15, -.15, 2.8, 2.6);
  shadow(0, 0, 6.2, 5.6, -.46);

  // Curved foliage skirts, snow at the edges, enamel baubles and a luminous garland.
  const tree = group('holiday-christmas-tree');
  tree.position.set(-.12, .52, -.18);
  mesh(new THREE.CylinderGeometry(.12, .17, .62, 16), wood, 0, .25, 0, tree);
  const layers = [[1.08,1.15,.12],[.91,1.10,.77],[.69,1.0,1.40],[.48,.95,1.96],[.28,.76,2.52]];
  for (let i = 0; i < layers.length; i++) {
    const [r, h, y] = layers[i];
    const profile = [[r,0],[r*.99,.045],[r*.86,h*.18],[r*.57,h*.50],[r*.24,h*.82],[0,h]];
    mesh(new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 40), i % 2 ? sage : evergreen, 0, y, 0, tree);
    const edgeProfile = [[r*.99,-.006],[r*1.01,.012],[r*.99,.041],[r*.96,.068]];
    mesh(new THREE.LatheGeometry(edgeProfile.map(p => new THREE.Vector2(...p)), 40), white, 0, y, 0, tree);
  }
  const treeStar = mesh(starGeometry(.32), goldLight, 0, 3.59, 0, tree);
  treeStar.rotation.y = .35;
  rod([0,3.24,0],[0,3.40,0],.017,gold,tree);
  const haloTexture = softTexture(64, 'rgba(255,240,168,.8)', 'rgba(255,218,118,0)');
  textures.add(haloTexture);
  const haloMaterial = new THREE.SpriteMaterial({map: haloTexture, color:'#ffe4a4', transparent:true, opacity:.5, depthWrite:false, blending:THREE.AdditiveBlending});
  materials.add(haloMaterial);
  const starHalo = new THREE.Sprite(haloMaterial);
  starHalo.position.set(0,3.59,0); starHalo.scale.set(1.05,1.05,1); tree.add(starHalo);
  const ornamentGeometry = geometry(new THREE.SphereGeometry(.08, 12, 8));
  const ornamentSets = [[],[],[]];
  for (let row = 0; row < 4; row++) {
    const [r,h,y] = layers[row], count = 11 - row;
    for (let i = 0; i < count; i++) {
      const theta = i / count * Math.PI * 2 + row*.68;
      ornamentSets[(i+row)%3].push([Math.cos(theta)*r*.82,y+h*.24,Math.sin(theta)*r*.82]);
    }
  }
  [gold,giftColor,pearl].forEach((mat,index) => {
    const balls = new THREE.InstancedMesh(ornamentGeometry,mat,ornamentSets[index].length);
    ornamentSets[index].forEach((p,i) => {dummy.position.set(...p);dummy.scale.setScalar(1);dummy.updateMatrix();balls.setMatrixAt(i,dummy.matrix);});
    instances.add(balls); tree.add(balls);
  });
  const helix = [], bulbPositions = [], ribbonPositions = [], ribbonIndices = [];
  for (let i = 0; i <= 144; i++) {
    const t = i / 144, theta = t * Math.PI * 7.6 + .4, r = 1.04*(1-t)+.055;
    const p = new THREE.Vector3(Math.cos(theta)*r,.24+2.93*t,Math.sin(theta)*r);
    helix.push(p);
    ribbonPositions.push(p.x,p.y-.026,p.z,p.x,p.y+.026,p.z);
    if (i < 144) {const a=i*2;ribbonIndices.push(a,a+1,a+2,a+1,a+3,a+2);}
    if (i % 2 === 0) bulbPositions.push(p);
  }
  const ribbonGeometry = geometry(new THREE.BufferGeometry());
  ribbonGeometry.setAttribute('position',new THREE.Float32BufferAttribute(ribbonPositions,3));
  ribbonGeometry.setIndex(ribbonIndices); ribbonGeometry.computeVertexNormals();
  mesh(ribbonGeometry,material('#e4b459',{roughness:.33,metalness:.45,side:THREE.DoubleSide}),0,0,0,tree);
  const bulbMaterial = material('#fff0b1',{emissive:'#ffd67c',emissiveIntensity:1.35,roughness:.25});
  const redBulbMaterial = material('#ffd1c8',{emissive:'#ff705b',emissiveIntensity:.95,roughness:.25});
  const bulbGeometry = geometry(new THREE.SphereGeometry(.034,8,6));
  [bulbMaterial,redBulbMaterial].forEach((mat,index) => {
    const positions = bulbPositions.filter((_,i) => (i%4===0 ? 1 : 0)===index);
    const bulbs = new THREE.InstancedMesh(bulbGeometry,mat,positions.length);
    positions.forEach((p,i)=>{dummy.position.copy(p);dummy.scale.setScalar(1);dummy.updateMatrix();bulbs.setMatrixAt(i,dummy.matrix);});
    instances.add(bulbs);tree.add(bulbs);
  });
  const glowGeometry = geometry(new THREE.BufferGeometry().setFromPoints(bulbPositions));
  const glowMaterial = new THREE.PointsMaterial({color:'#ffe3a0',size:.15,map:haloTexture,transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending});
  materials.add(glowMaterial);tree.add(new THREE.Points(glowGeometry,glowMaterial));

  function present(x,z,size,mat,angle,parent=scenery,y=.55) {
    const gift=group('holiday-present',parent);gift.position.set(x,y,z);gift.rotation.y=angle;
    box(size,size*.76,size*.82,mat,0,size*.38,0,gift);
    box(size*1.06,.085,size*.87,mat,0,size*.78,0,gift);
    box(size*.14,size*.89,size*.89,ribbon,0,size*.44,0,gift);
    box(size*1.07,size*.89,size*.13,ribbon,0,size*.44,0,gift);
    for(const side of [-1,1]) {
      const bow=ring(size*.14,size*.026,ribbon,side*size*.13,size*.97,0,gift);
      bow.scale.y=.6;bow.rotation.y=side*.22;bow.rotation.z=side*.35;
    }
    return gift;
  }
  present(-.86,.08,.42,giftColor,-.22);
  present(.48,.35,.36,sage,.25);
  present(-.64,-.75,.31,gold,.16);

  const cabin=group('holiday-cabin');cabin.position.set(.78,.55,-.63);cabin.scale.setScalar(.53);cabin.rotation.y=-.12;
  box(.92,.88,.78,material(colors.house),0,.44,0,cabin);
  const roofShape=new THREE.Shape();roofShape.moveTo(-.56,0);roofShape.lineTo(.56,0);roofShape.lineTo(0,.48);roofShape.closePath();
  const roofGeometry=new THREE.ExtrudeGeometry(roofShape,{depth:.98,bevelEnabled:false});roofGeometry.translate(0,0,-.49);
  mesh(roofGeometry,crimson,0,.88,0,cabin);
  for(const side of [-1,1]){const cap=box(.77,.07,1.06,white,side*.28,1.16,0,cabin);cap.rotation.z=-side*Math.atan2(.48,.56);}
  box(.17,.34,.19,wood,-.23,1.38,-.16,cabin);box(.22,.07,.24,white,-.23,1.58,-.16,cabin);
  box(.23,.46,.035,wood,-.21,.23,.41,cabin);
  box(.27,.29,.04,warmWindow,.23,.51,.43,cabin);
  box(.025,.30,.045,ribbon,.23,.51,.46,cabin);box(.28,.025,.045,ribbon,.23,.51,.46,cabin);
  const smallFir=group('holiday-small-fir');smallFir.position.set(-.85,.55,-.70);
  mesh(new THREE.ConeGeometry(.31,.9,24),sage,0,.55,0,smallFir);
  mesh(new THREE.ConeGeometry(.23,.7,24),white,0,.68,0,smallFir);

  // Santa's whole sleigh team follows its own orbit. The jar and tree stay still.
  const flight=group('holiday-sleigh-orbit',island);
  const sleigh=group('holiday-sleigh',flight);sleigh.position.set(-.68,.08,0);
  const hullShape=new THREE.Shape();
  [[-.60,.10],[-.65,.48],[-.48,.62],[-.35,.46],[.32,.34],[.60,.49],[.68,.57],[.60,.15],[.34,.05],[-.44,.05]].forEach((p,i)=>i?hullShape.lineTo(...p):hullShape.moveTo(...p));
  hullShape.closePath();
  const hull=new THREE.ExtrudeGeometry(hullShape,{depth:.61,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,steps:1});
  hull.translate(0,0,-.305);mesh(hull,scarlet,0,0,0,sleigh);
  box(.66,.09,.48,burgundy,-.15,.44,0,sleigh);box(.10,.32,.48,burgundy,-.45,.62,0,sleigh);
  for(const side of [-1,1]) {
    tube([[-.66,.05,side*.28],[-.48,-.10,side*.28],[.10,-.11,side*.28],[.57,.02,side*.28],[.72,.25,side*.28],[.66,.33,side*.28]],.043,goldLight,sleigh,28);
    tube([[-.58,.42,side*.335],[-.25,.25,side*.335],[.25,.24,side*.335],[.56,.39,side*.335]],.023,goldLight,sleigh,20);
    rod([-.38,.02,side*.27],[-.38,.2,side*.27],.025,gold,sleigh);
    rod([.35,.02,side*.27],[.35,.2,side*.27],.025,gold,sleigh);
  }
  ball(darkGreen,-.45,.78,-.03,.23,.29,.23,sleigh);
  ring(.08,.025,ribbon,-.45,1.05,-.03,sleigh).rotation.x=Math.PI/2;
  present(-.44,-.18,.22,giftColor,.12,sleigh,.85);

  // Large white beard, red cap, smile, rosy cheeks and an unmistakable waving hand.
  const santa=group('holiday-santa',sleigh);santa.position.set(-.10,.48,.025);
  ball(scarlet,0,.28,0,.30,.36,.25,santa);
  const belt=ring(.279,.035,dark,0,.21,0,santa);belt.rotation.x=Math.PI/2;belt.scale.y=.9;
  box(.035,.12,.15,goldLight,.285,.21,.015,santa);
  box(.04,.067,.085,dark,.31,.21,.015,santa);
  for(const side of [-1,1]) {
    ball(scarlet,.17,.02,side*.13,.15,.11,.095,santa);
    ball(dark,.29,-.04,side*.13,.16,.09,.10,santa);
  }
  ball(goldLight,.27,.37,.075,.026,.026,.026,santa);
  ball(goldLight,.24,.49,.075,.026,.026,.026,santa);
  const head=group('holiday-santa-face',santa);head.position.set(0,.72,.015);head.rotation.y=.69;
  ball(skin,0,.02,0,.218,.23,.205,head);
  ball(white,0,-.13,.10,.245,.235,.155,head);
  for(let i=0;i<7;i++){
    const a=Math.PI*(.12+.76*i/6);
    ball(white,Math.cos(a)*.18,-.12-Math.sin(a)*.13,.17,.065,.075,.055,head);
  }
  ball(blush,-.143,.015,.153,.044,.038,.028,head);ball(blush,.143,.015,.153,.044,.038,.028,head);
  ball(skin,0,.033,.222,.058,.05,.055,head);
  for(const side of [-1,1]) {
    ball(white,side*.074,-.031,.209,.096,.035,.035,head).rotation.z=side*.16;
    ball(dark,side*.082,.091,.187,.018,.022,.014,head);
    tube([[side*.045,.133,.183],[side*.08,.146,.177],[side*.116,.134,.168]],.012,white,head,8);
  }
  tube([[-.047,-.087,.234],[0,-.108,.245],[.047,-.087,.234]],.009,burgundy,head,10);
  const hatGeometry=new THREE.ConeGeometry(.24,.50,24,5);
  const hatPoints=hatGeometry.attributes.position;
  for(let i=0;i<hatPoints.count;i++) {
    const y=hatPoints.getY(i),t=(y+.25)/.5;
    hatPoints.setXYZ(i,hatPoints.getX(i)+.25*t*t,y+.45,hatPoints.getZ(i)-.045*t*t);
  }
  hatGeometry.computeVertexNormals();mesh(hatGeometry,scarlet,0,0,0,head);
  ring(.225,.047,white,0,.205,0,head).rotation.x=Math.PI/2;
  ball(white,.25,.70,-.045,.083,.083,.083,head);
  rod([.20,.45,-.18],[.45,.29,-.18],.079,scarlet,santa);
  ball(white,.46,.27,-.18,.088,.077,.075,santa);
  const wavingArm=group('holiday-santa-wave',santa);wavingArm.position.set(.055,.47,.23);
  rod([0,0,0],[.13,.21,.015],.083,scarlet,wavingArm);
  rod([.13,.21,.015],[.18,.39,.025],.071,scarlet,wavingArm);
  ball(white,.175,.385,.025,.085,.055,.082,wavingArm);
  ball(white,.18,.48,.025,.085,.09,.075,wavingArm);
  ball(white,.25,.455,.03,.037,.058,.04,wavingArm);

  // Rudolph is proportioned for recognition even in a narrow mobile hero.
  const rudolph=group('holiday-rudolph',flight);rudolph.position.set(.96,.08,0);
  ball(deerBrown,0,.55,0,.35,.235,.19,rudolph);
  ball(deerCream,.08,.48,.025,.26,.15,.17,rudolph);
  rod([.20,.59,0],[.34,.98,0],.135,deerBrown,rudolph);
  ball(deerCream,.32,.78,.045,.10,.24,.105,rudolph).rotation.z=-.24;
  ball(deerBrown,.43,1.035,0,.22,.235,.17,rudolph).rotation.z=-.26;
  ball(deerCream,.635,.955,.005,.19,.115,.13,rudolph);
  ball(noseMaterial,.80,.977,.005,.09,.083,.087,rudolph);
  for(const side of [-1,1]) {
    ball(deerBrown,.26,1.19,side*.19,.15,.069,.075,rudolph).rotation.x=side*.25;
    ball(blush,.27,1.198,side*.225,.095,.037,.035,rudolph);
    ball(white,.48,1.085,side*.153,.052,.059,.023,rudolph);
    ball(dark,.498,1.085,side*.174,.028,.034,.015,rudolph);
    ball(white,.507,1.101,side*.187,.009,.011,.007,rudolph);
    const z=side*.115;
    rod([.32,1.20,z],[.245,1.47,side*.17],.031,antlerMat,rudolph);
    rod([.245,1.47,side*.17],[.36,1.68,side*.19],.025,antlerMat,rudolph);
    rod([.26,1.41,side*.16],[.10,1.53,side*.21],.020,antlerMat,rudolph);
    rod([.29,1.55,side*.18],[.48,1.58,side*.25],.019,antlerMat,rudolph);
    rod([.35,1.64,side*.19],[.31,1.79,side*.20],.018,antlerMat,rudolph);
  }
  tube([[.57,.917,.116],[.63,.901,.123],[.68,.919,.109]],.008,wood,rudolph,10);
  const tail=ball(deerCream,-.37,.69,0,.14,.075,.07,rudolph);tail.rotation.z=-.35;
  rod([.29,.78,0],[.315,.86,0],.148,crimson,rudolph);
  ball(goldLight,.33,.75,.15,.052,.06,.052,rudolph);
  const legs=[];
  for(let i=0;i<4;i++) {
    const leg=group('holiday-rudolph-leg-'+i,rudolph);leg.position.set(i<2?.22:-.22,.52,i%2?.13:-.13);
    rod([0,0,0],[.035,-.22,0],.047,deerBrown,leg);
    rod([.035,-.22,0],[.10,-.43,0],.035,deerCream,leg);
    ball(dark,.105,-.46,0,.078,.065,.062,leg);legs.push(leg);
  }
  const noseGlowMaterial=new THREE.SpriteMaterial({map:haloTexture,color:'#ff3f4d',transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending});
  materials.add(noseGlowMaterial);
  const noseGlow=new THREE.Sprite(noseGlowMaterial);noseGlow.position.set(.81,.98,.005);noseGlow.scale.set(.29,.29,1);rudolph.add(noseGlow);
  for(const side of [-1,1]) tube([[-.29,.83,side*.18],[.23,.70,side*.22],[.79,.79,side*.20],[1.25,.92,side*.13]],.012,goldLight,flight,26);
  const flightShadow=shadow(0,0,3.2,1.0,.556,island);

  // Glass with a visible Fresnel edge, a clear neck and broad curved reflections.
  // This inexpensive shader avoids a full-screen transmission/post-processing pass.
  const glassProfile=[[2.41,.43],[2.47,.57],[2.60,1.02],[2.71,1.62],[2.74,2.22],[2.61,2.95],[2.33,3.64],[1.85,4.25],[1.25,4.68],[.59,4.93],[0,5.01]];
  const glassMaterial=new THREE.ShaderMaterial({
    uniforms:{tint:{value:new THREE.Color('#78b9b2')}},
    vertexShader:'varying vec3 vN; varying vec3 vEye; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vEye=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 tint; varying vec3 vN; varying vec3 vEye; void main(){vec3 n=normalize(vN);float rim=pow(1.0-abs(dot(n,normalize(vEye))),3.0);float shine=pow(max(0.0,dot(n,normalize(vec3(-0.6,0.55,0.7)))),48.0);vec3 c=mix(tint,vec3(1.0),0.20+shine*0.8);gl_FragColor=vec4(c,0.018+rim*0.43+shine*0.15);}',
    transparent:true,depthWrite:false,side:THREE.FrontSide
  });
  materials.add(glassMaterial);
  const glass=mesh(new THREE.LatheGeometry(glassProfile.map(p=>new THREE.Vector2(...p)),64),glassMaterial,0,0,0,island);
  glass.name='holiday-glass';glass.renderOrder=10;
  const clearRim=basic({color:'#e5fff5',transparent:true,opacity:.7,depthWrite:false});
  ring(2.42,.043,clearRim,0,.47,0,island).rotation.x=Math.PI/2;
  ring(2.46,.019,goldLight,0,.405,0,island).rotation.x=Math.PI/2;
  const glint=basic({color:'#ffffff',transparent:true,opacity:.72,depthWrite:false});
  tube([[-2.13,1.10,1.49],[-2.16,1.87,1.63],[-1.99,2.69,1.63],[-1.64,3.46,1.51],[-1.26,4.01,1.22]],.043,glint,island,36);
  tube([[2.25,1.04,1.17],[2.32,1.74,1.27],[2.17,2.66,1.32],[1.82,3.40,1.26]],.022,glint,island,30);
  tube([[-.94,4.49,.96],[-.45,4.73,.78],[.06,4.86,.59],[.48,4.81,.47]],.026,glint,island,22);
  const sparkleMaterial=basic({color:'#fff1be',transparent:true,opacity:.83,depthWrite:false});
  for(const [x,y,z,size] of [[1.44,3.35,.68,.085],[-1.5,3.65,.38,.06],[.78,4.23,.65,.055]]) {
    mesh(starGeometry(size),sparkleMaterial,x,y,z,island).rotation.y=.35;
  }

  // Two particle sizes fall at different speeds. All positions stay inside the jar.
  let seed=2041;
  const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
  function radiusAt(y) {
    for(let i=1;i<glassProfile.length;i++)if(y<=glassProfile[i][1]){
      const a=glassProfile[i-1],b=glassProfile[i],t=(y-a[1])/(b[1]-a[1]);return a[0]+(b[0]-a[0])*t;
    }
    return 0;
  }
  const flakeTexture=softTexture(32,'rgba(255,255,255,1)','rgba(255,255,255,0)');textures.add(flakeTexture);
  const snowBatches=[];
  for(let layer=0;layer<2;layer++) {
    const count=layer?(compact?48:72):(compact?145:240);
    const positions=new Float32Array(count*3),seeds=[];
    for(let i=0;i<count;i++)seeds.push({y:.64+rand()*4.12,radius:Math.sqrt(rand())*.88,angle:rand()*Math.PI*2,speed:(layer?.20:.11)+rand()*(layer?.18:.16),drift:rand()*Math.PI*2});
    const shape=geometry(new THREE.BufferGeometry());shape.setAttribute('position',new THREE.BufferAttribute(positions,3));
    // Orthographic scenes need explicit pixel-sized flakes to keep the snowfall visible.
    const mat=new THREE.PointsMaterial({color:layer?'#fffdf5':'#ffffff',size:layer?3.0:1.8,map:flakeTexture,transparent:true,opacity:layer?.88:.76,depthWrite:false,sizeAttenuation:false});
    materials.add(mat);
    const points=new THREE.Points(shape,mat);points.name='holiday-snow-'+layer;points.frustumCulled=false;island.add(points);
    snowBatches.push({points,positions,seeds,shape});
  }
  let orbitAngle=0,shakeEnergy=0,shakeCount=0,animationTime=0;
  function placeSnow(delta,time) {
    for(const batch of snowBatches) {
      batch.seeds.forEach((flake,i)=>{
        flake.y-=delta*flake.speed*(1+shakeEnergy*5.0);
        if(flake.y<.60)flake.y=4.77;
        flake.angle+=delta*(.035+shakeEnergy*.9);
        const drift=Math.sin(time*.6+flake.drift)*.045;
        const r=radiusAt(flake.y)*Math.min(.91,flake.radius+drift*.20);
        batch.positions[i*3]=Math.cos(flake.angle+drift)*r;
        batch.positions[i*3+1]=flake.y;
        batch.positions[i*3+2]=Math.sin(flake.angle+drift)*r;
      });
      batch.shape.attributes.position.needsUpdate=true;
    }
  }
  function pose(time) {
    flight.position.set(Math.sin(orbitAngle)*1.64,.65+Math.sin(time*2.6)*.025,Math.cos(orbitAngle)*1.64);
    flight.rotation.y=orbitAngle;
    flight.rotation.z=Math.sin(time*2.6)*.012;
    sleigh.rotation.z=Math.sin(time*2.6+.5)*.014;
    rudolph.position.y=.08+Math.sin(time*5.3)*.032;
    legs.forEach((leg,i)=>{leg.rotation.z=Math.sin(time*5.3+(i===0||i===3?0:Math.PI))*.30;});
    wavingArm.rotation.z=-.14+Math.sin(time*2.5)*.16;
    flightShadow.position.x=flight.position.x;flightShadow.position.z=flight.position.z;
    flightShadow.rotation.z=-orbitAngle;
    bulbMaterial.emissiveIntensity=1.2+Math.sin(time*1.2)*.16;
    redBulbMaterial.emissiveIntensity=.9+Math.sin(time*1.1+.7)*.12;
    haloMaterial.opacity=.48+Math.sin(time*.9)*.07;
  }
  function update(delta,time) {
    animationTime=time;orbitAngle=(orbitAngle+delta*.23)%(Math.PI*2);
    shakeEnergy=Math.max(0,shakeEnergy-delta*.34);
    placeSnow(delta,time);pose(time);
  }
  function reset() {
    orbitAngle=0;shakeEnergy=0;animationTime=0;
    seed=2041;
    for(const batch of snowBatches)for(const flake of batch.seeds){flake.y=.64+rand()*4.12;flake.radius=Math.sqrt(rand())*.88;flake.angle=rand()*Math.PI*2;flake.speed=(batch===snowBatches[1]?.20:.11)+rand()*(batch===snowBatches[1]?.18:.16);flake.drift=rand()*Math.PI*2;}
    placeSnow(0,0);pose(0);
  }
  function shake(animate) {
    shakeCount++;shakeEnergy=animate?1:0;
    for(const batch of snowBatches)for(const flake of batch.seeds){flake.y=.72+rand()*3.98;flake.angle=rand()*Math.PI*2;flake.radius=.20+Math.sqrt(rand())*.68;}
    placeSnow(0,animationTime);
  }
  placeSnow(0,0);pose(0);

  // Merge static character parts by material; keep only the waving arm and four legs separate.
  // This preserves smooth silhouettes while avoiding hundreds of mobile draw calls.
  function batchStatic(root,exclude=new Set()) {
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert(),sets=new Map(),remove=[];
    function visit(node) {
      if(exclude.has(node))return;
      if(node.isMesh&&!node.isInstancedMesh&&!Array.isArray(node.material)&&!node.material.transparent&&!node.material.map&&!node.material.isShaderMaterial){
        const source=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
        source.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,node.matrixWorld));
        const p=source.getAttribute('position'),n=source.getAttribute('normal');
        if(p&&n){
          if(!sets.has(node.material))sets.set(node.material,{positions:[],normals:[]});
          const set=sets.get(node.material);for(const value of p.array)set.positions.push(value);for(const value of n.array)set.normals.push(value);remove.push(node);
        }
        source.dispose();
      }
      for(const child of node.children)visit(child);
    }
    for(const child of root.children)visit(child);
    for(const node of remove)node.removeFromParent();
    for(const [mat,data]of sets){
      const shape=geometry(new THREE.BufferGeometry());shape.setAttribute('position',new THREE.Float32BufferAttribute(data.positions,3));shape.setAttribute('normal',new THREE.Float32BufferAttribute(data.normals,3));
      mesh(shape,mat,0,0,0,root);
    }
  }
  batchStatic(scenery);
  batchStatic(sleigh,new Set([santa]));
  batchStatic(santa,new Set([wavingArm]));
  batchStatic(wavingArm);
  batchStatic(rudolph,new Set(legs));
  for(const leg of legs)batchStatic(leg);

  const lighting=[
    {label:'따뜻한 골드',color:'#ffd67c',bulb:'#fff0b1',window:'#efb24d',key:'#fff1d4'},
    {label:'은은한 로즈',color:'#ffaeaf',bulb:'#ffd1cf',window:'#f3ac95',key:'#ffdfda'},
    {label:'겨울빛 민트',color:'#a7f6e1',bulb:'#ddfff2',window:'#c6dba0',key:'#e3fff4'}
  ];
  function setLighting(index){const theme=lighting[index%lighting.length];bulbMaterial.emissive.set(theme.color);bulbMaterial.color.set(theme.bulb);glowMaterial.color.set(theme.color);warmWindow.emissive.set(theme.window);key.color.set(theme.key);return theme.label;}
  function inspect(){
    island.updateWorldMatrix(true,true);
    const first=snowBatches[0];
    const flake=new THREE.Vector3().fromArray(first.positions).applyMatrix4(first.points.matrixWorld);
    return {design:'snowglobe-sleigh',glass:glass.isMesh&&glass.parent===island,santa:scene.getObjectByName('holiday-santa')===santa,rudolph:scene.getObjectByName('holiday-rudolph')===rudolph,snowCount:snowBatches.reduce((sum,b)=>sum+b.seeds.length,0),orbitAngle:flight.rotation.y,snow:flake.toArray(),santaPosition:santa.getWorldPosition(new THREE.Vector3()).toArray(),rudolphPosition:rudolph.getWorldPosition(new THREE.Vector3()).toArray(),shakeCount,shakeEnergy};
  }
  function dispose(){for(const instance of instances)instance.dispose();for(const shape of geometries)shape.dispose();for(const mat of materials)mat.dispose();for(const texture of textures)texture.dispose();scene.clear();}
  return {scene,island,update,reset,shake,inspect,setLighting,dispose};
}

/** Mount on a vanilla or React-owned element. Calling the returned disposer is safe twice. */
export function mountHolidayScene(element, { variant = element?.dataset.holidayScene || 'home' } = {}) {
  if (!element || element.nodeType !== 1) return () => {};
  if (mounted.has(element)) return mounted.get(element);
  element.classList.add('kh-scene');
  element.dataset.holidayScene = variant;
  const fallback = fallbackFor(element);
  const host = document.createElement('div');
  host.className = 'kh-viewport';
  const canvas = document.createElement('canvas');
  const controls = document.createElement('div');
  controls.className = 'kh-controls';
  controls.hidden = true;
  const status = document.createElement('span');
  status.className = 'kh-sr-only';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const motionButton = document.createElement('button');
  motionButton.type = 'button';
  motionButton.className = 'kh-motion';
  const lightButton = document.createElement('button');
  lightButton.type = 'button';
  lightButton.className = 'kh-light';
  lightButton.textContent = '조명 바꾸기';
  lightButton.title = '조명 바꾸기';
  lightButton.setAttribute('aria-label', '크리스마스 조명 색상 바꾸기');
  const shakeButton = document.createElement('button');
  shakeButton.type = 'button';
  shakeButton.className = 'kh-shake';
  shakeButton.textContent = '흔들기';
  shakeButton.title = '스노볼 흔들어 눈 내리기';
  shakeButton.setAttribute('aria-label', '스노볼 흔들어 눈 내리기');
  const hint = document.createElement('span');
  hint.className = 'kh-hint';
  hint.textContent = '드래그해 둘러보세요';
  controls.append(motionButton, lightButton, shakeButton);
  host.append(canvas);
  element.append(host, controls, hint, status);
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'group');
  canvas.setAttribute('aria-label', '눈 내리는 유리 스노볼 안의 크리스마스 트리, 썰매를 탄 산타와 루돌프. 좌우 방향키 또는 드래그로 둘러보고 Home 키로 정면을 볼 수 있습니다.');

  const events = new AbortController();
  const opts = { signal: events.signal };
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, world, resizeObserver, intersection;
  let dead = false, ready = false, visible = true, raf = 0, last = 0, time = 0;
  let automatic = !media.matches, angle = 0, drag = null;
  let frames = 0;
  let lightIndex = 0, initStage = 'webgl-context';
  const camera = new THREE.OrthographicCamera(-3.3, 3.3, 3, -3, .1, 50);
  camera.position.set(4.2, 4.1, 10);
  camera.lookAt(0, 2.18, 0);

  function canMove() { return ready && !dead && visible && !document.hidden && automatic && !media.matches; }
  function syncState() {
    element.dataset.holidayMotion = canMove() ? 'playing' : 'paused';
    motionButton.disabled = media.matches;
    motionButton.textContent = media.matches ? '움직임 줄임' : automatic ? '움직임 멈추기' : '움직임 켜기';
    motionButton.setAttribute('aria-pressed', String(!automatic || media.matches));
    motionButton.title = media.matches ? '기기의 움직임 줄이기 설정이 켜져 있습니다.' : motionButton.textContent;
    motionButton.setAttribute('aria-label', motionButton.textContent);
  }
  function render() {
    if (!ready || dead) return;
    try { renderer.render(world.scene, camera); frames++; }
    catch (error) { useFallback('render-error', error); }
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; syncState(); }
  function frame(now) {
    raf = 0;
    if (!canMove()) { syncState(); return; }
    if (now - last >= 1000 / 30) {
      const delta = Math.min((now - last) / 1000, .08);
      time += delta; last = now;
      world.update(delta, time);
      render();
    }
    if (canMove()) raf = requestAnimationFrame(frame);
  }
  function run() {
    syncState();
    if (!raf && canMove()) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function pause() {
    automatic = false; stop();
  }
  function resize() {
    if (!ready || dead) return;
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) { stop(); return; }
    element.classList.toggle('kh-narrow', width <= 360);
    const compact = width < 500;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact ? 1.5 : 2, Math.sqrt(1500000 / (width * height))));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(2.97, 3.05 / aspect);
    camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect;
    camera.top = halfHeight; camera.bottom = -halfHeight;
    camera.updateProjectionMatrix(); render(); run();
  }
  function dispose() {
    if (dead) return;
    dead = true; ready = false; cancelAnimationFrame(raf); raf = 0;
    events.abort(); resizeObserver?.disconnect(); intersection?.disconnect();
    world?.dispose();
    renderer?.dispose(); renderer?.forceContextLoss();
    host.remove(); controls.remove(); hint.remove(); status.remove();
    fallback.hidden = false;
    element.dataset.holidayReady = 'fallback';
    element.dataset.holidayMotion = 'paused';
    mounted.delete(element);
    inspections.delete(element);
  }
  mounted.set(element, dispose);
  function useFallback(reason = 'initialization-error', error) {
    dispose();
    element.dataset.holidayReady = 'fallback';
    element.dataset.holidayFallback = reason;
    element.dataset.holidayStage = initStage;
    if (error) {
      const description = String(error.message || error).slice(0, 180);
      element.dataset.holidayError = description;
      console.warn('Keep holiday 3D fallback:', reason, initStage, description);
    } else delete element.dataset.holidayError;
    element.setAttribute('aria-description', '크리스마스 장식이 표시됩니다. 서비스 메뉴와 본문을 이용할 수 있습니다.');
  }

  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) { useFallback('webgl2-unavailable'); return dispose; }
    initStage = 'renderer';
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    initStage = 'scene-model';
    world = makeWorld(variant, (element.clientWidth || innerWidth) < 500);
    world.island.rotation.y = angle;
    inspections.set(element, () => ({...world.inspect(), ready: ready && !dead && frames > 0, motion: element.dataset.holidayMotion, frames}));
    ready = true;
    controls.hidden = false;
    fallback.hidden = true;
    element.dataset.holidayReady = 'true';
    element.dataset.holidayDesign = 'snowglobe-sleigh';
    delete element.dataset.holidayFallback;
    delete element.dataset.holidayError;
    delete element.dataset.holidayStage;
    element.removeAttribute('aria-description');
    initStage = 'controls';

    motionButton.addEventListener('click', () => {
      if (media.matches) return;
      automatic = !automatic;
      status.textContent = automatic ? '눈이 내리고 산타와 루돌프가 트리 주위를 돕니다.' : '눈과 산타, 루돌프의 움직임을 멈췄습니다.';
      automatic ? run() : stop();
    }, opts);
    lightButton.addEventListener('click', () => {
      lightIndex = (lightIndex + 1) % 3;
      const name = world.setLighting(lightIndex);
      lightButton.setAttribute('aria-label', '크리스마스 조명 색상 바꾸기. 현재 ' + name);
      element.dataset.holidayLight = String(lightIndex);
      status.textContent = name + ' 조명으로 바꿨습니다.'; render();
    }, opts);
    shakeButton.addEventListener('click', () => {
      world.shake(canMove());
      status.textContent = canMove() ? '스노볼 속 눈송이가 반짝이며 흩날립니다.' : '눈송이를 새롭게 채웠습니다.';
      render();
    }, opts);
    canvas.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
      event.preventDefault(); pause();
      if (event.key === 'Home') { angle = 0; time = 0; world.reset(); }
      else angle += event.key === 'ArrowLeft' ? -.17 : .17;
      world.island.rotation.y = angle; render();
    }, opts);
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      pause(); drag = { id: event.pointerId, x: event.clientX, y: event.clientY, active: event.pointerType !== 'touch' };
      canvas.setPointerCapture(event.pointerId);
    }, opts);
    canvas.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active) {
        // Keep vertical scrolling native on touchscreens.
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { drag = null; return; }
        if (Math.abs(dx) < 5) return;
        drag.active = true;
      }
      angle += dx * .008;
      drag.x = event.clientX; drag.y = event.clientY;
      world.island.rotation.y = angle; render();
    }, opts);
    const release = event => {
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      drag = null;
    };
    canvas.addEventListener('pointerup', release, opts);
    canvas.addEventListener('pointercancel', release, opts);
    canvas.addEventListener('lostpointercapture', () => { drag = null; }, opts);
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); useFallback('context-lost'); }, opts);
    media.addEventListener('change', () => {
      if (media.matches) pause();
      syncState(); render();
    }, opts);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : run(), opts);
    window.addEventListener('pagehide', event => event.persisted ? stop() : dispose(), opts);
    window.addEventListener('pageshow', run, opts);
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);
    } else window.addEventListener('resize', resize, opts);
    if ('IntersectionObserver' in window) {
      intersection = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        visible ? run() : stop();
      }, { threshold: .03 });
      intersection.observe(element);
    }
    initStage = 'first-render';
    resize(); syncState(); run();
    if (ready) initStage = 'running';
  } catch (error) {
    useFallback('initialization-error', error);
  }
  return dispose;
}

export function bootHolidayScenes(root = document) {
  const elements = root.matches?.('[data-holiday-scene]') ? [root] : [];
  elements.push(...root.querySelectorAll('[data-holiday-scene]'));
  return elements.map(element => mountHolidayScene(element));
}

/** A detached snapshot of the actual rendered scene, for QA and diagnostics. */
export function inspectHolidayScene(element) {
  return inspections.get(element)?.() || null;
}

if (typeof window !== 'undefined') {
  window.KeepHoliday3D = { mount: mountHolidayScene, scan: bootHolidayScenes, inspect: inspectHolidayScene };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => bootHolidayScenes(), { once: true });
  else bootHolidayScenes();
}
