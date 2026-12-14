import * as THREE from '../vendor/three.module.min.js';

// One shared, self-contained scene for the Keep Family seasonal landings.
// No remote textures, fonts, requests, or user data are needed by this module.
const mounted = new WeakMap();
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
  scene.add(island);
  const textures = [];
  const materials = new Set();
  const geometries = new Set();
  const material = (color, options = {}) => {
    const value = new THREE.MeshStandardMaterial({ color, roughness: .63, metalness: .06, ...options });
    materials.add(value);
    return value;
  };
  const basic = options => {
    const value = new THREE.MeshBasicMaterial(options);
    materials.add(value);
    return value;
  };
  const mesh = (geometry, mat, x = 0, y = 0, z = 0, parent = island) => {
    geometries.add(geometry);
    const value = new THREE.Mesh(geometry, mat);
    value.position.set(x, y, z);
    parent.add(value);
    return value;
  };
  const box = (w, h, d, mat, x, y, z, parent = island) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
  const white = material('#fffaf0', { roughness: .88 });
  const gold = material(colors.accent, { metalness: .5, roughness: .27 });
  const red = material(colors.gift, { roughness: .32, metalness: .19 });
  const evergreen = material(colors.tree, { roughness: .61 });
  const sage = material(colors.light, { roughness: .67 });
  const wood = material('#8e6550', { roughness: .9 });
  const ribbon = material('#fff1d0', { roughness: .38, metalness: .14 });
  const warmWindow = material('#ffd88a', { emissive: '#efb24d', emissiveIntensity: .65, roughness: .4 });

  scene.add(new THREE.HemisphereLight('#fff8e7', '#c4d3ce', 2.2));
  const key = new THREE.DirectionalLight('#fff0d2', 3.1);
  key.position.set(-3, 7, 6); scene.add(key);
  const fill = new THREE.DirectionalLight('#d7edf2', 1.3);
  fill.position.set(5, 3, -4); scene.add(fill);

  // Ceramic base, a thin gilded edge, and a soft mound of snow.
  mesh(new THREE.CylinderGeometry(2.38, 2.21, .27, 64), material('#dce8df'), 0, -.03, 0);
  mesh(new THREE.CylinderGeometry(2.4, 2.4, .055, 64), gold, 0, .085, 0);
  mesh(new THREE.CylinderGeometry(2.45, 2.4, .16, 64), white, 0, .18, 0);
  const ground = mesh(new THREE.SphereGeometry(2.43, 48, 16), white, 0, .26, 0);
  ground.scale.y = .055;

  const shadowTexture = softTexture(64, 'rgba(37,77,64,.44)', 'rgba(37,77,64,0)');
  textures.push(shadowTexture);
  const shade = basic({ map: shadowTexture, transparent: true, depthWrite: false, opacity: .46 });
  const shadow = (x, z, sx, sz) => {
    const value = mesh(new THREE.PlaneGeometry(sx, sz), shade, x, .405, z);
    value.rotation.x = -Math.PI / 2;
    return value;
  };
  shadow(-.35, -.12, 3, 2.8);
  shadow(1.15, -.1, 1.75, 1.7);
  shadow(-.55, 1.1, 2.2, 1.2);

  const tree = new THREE.Group();
  tree.position.set(-.3, .15, -.3);
  island.add(tree);
  mesh(new THREE.CylinderGeometry(.13, .18, .62, 16), wood, 0, .47, 0, tree);
  const layers = [
    [1.15, 1.3, 1.02], [.96, 1.18, 1.66], [.74, 1.1, 2.24], [.52, 1.03, 2.79], [.3, .77, 3.25]
  ];
  for (let i = 0; i < layers.length; i++) {
    const [r, h, y] = layers[i];
    mesh(new THREE.ConeGeometry(r, h, 48), i % 2 ? sage : evergreen, 0, y, 0, tree);
    // Rounded skirt edges give each tier the feel of a handmade ornament.
    const edge = mesh(new THREE.TorusGeometry(r * .985, .025, 6, 48), i % 2 ? sage : evergreen, 0, y - h / 2 + .015, 0, tree);
    edge.rotation.x = Math.PI / 2;
  }
  const star = mesh(starGeometry(.29), gold, 0, 3.88, 0, tree);
  star.rotation.y = .48;
  mesh(new THREE.CylinderGeometry(.018, .018, .23, 8), gold, 0, 3.64, 0, tree);

  // One mesh per bauble color, instead of one draw call per ornament.
  const ballGeometry = new THREE.SphereGeometry(.087, 12, 8);
  geometries.add(ballGeometry);
  const dummy = new THREE.Object3D();
  const baubleMaterials = [gold, red, white];
  const baublePositions = [[], [], []];
  for (let row = 0; row < 4; row++) {
    const [r, h, y] = layers[row];
    const n = 9 - row;
    for (let i = 0; i < n; i++) {
      const theta = i / n * Math.PI * 2 + row * .65;
      const distance = r * .78;
      baublePositions[(i + row) % 3].push([Math.cos(theta) * distance, y - h * .27, Math.sin(theta) * distance]);
    }
  }
  for (let i = 0; i < baubleMaterials.length; i++) {
    const balls = new THREE.InstancedMesh(ballGeometry, baubleMaterials[i], baublePositions[i].length);
    for (let j = 0; j < baublePositions[i].length; j++) {
      dummy.position.set(...baublePositions[i][j]); dummy.updateMatrix(); balls.setMatrixAt(j, dummy.matrix);
    }
    tree.add(balls);
  }

  // A spiral of warm lights follows the tree's silhouette.
  const helix = [];
  const lightPositions = [];
  for (let i = 0; i <= 112; i++) {
    const t = i / 112;
    const theta = t * Math.PI * 2 * 3.65 + .4;
    const r = 1.12 * (1 - t) + .055;
    const position = new THREE.Vector3(Math.cos(theta) * r, .55 + 2.94 * t, Math.sin(theta) * r);
    helix.push(position);
    if (i % 2 === 0) lightPositions.push(position);
  }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 112, .012, 4, false), gold, 0, 0, 0, tree);
  const bulbMaterial = material('#fff0b1', { emissive: '#ffd67c', emissiveIntensity: 1.1, roughness: .23 });
  const bulbGeometry = new THREE.SphereGeometry(.033, 8, 6);
  geometries.add(bulbGeometry);
  const bulbs = new THREE.InstancedMesh(bulbGeometry, bulbMaterial, lightPositions.length);
  lightPositions.forEach((position, i) => { dummy.position.copy(position); dummy.updateMatrix(); bulbs.setMatrixAt(i, dummy.matrix); });
  tree.add(bulbs);

  function present(x, z, size, mat, angle) {
    const group = new THREE.Group();
    group.position.set(x, .4, z); group.rotation.y = angle; island.add(group);
    box(size, size * .78, size * .82, mat, 0, size * .39, 0, group);
    box(size * 1.05, .1, size * .87, mat, 0, size * .8, 0, group);
    box(size * .18, size * .91, size * .88, ribbon, 0, size * .45, 0, group);
    box(size * 1.06, size * .91, size * .14, ribbon, 0, size * .45, 0, group);
    for (const direction of [-1, 1]) {
      const bow = mesh(new THREE.TorusGeometry(size * .14, size * .026, 5, 14), ribbon, direction * size * .13, size * .96, 0, group);
      bow.scale.y = .6; bow.rotation.y = direction * .22; bow.rotation.z = direction * .35;
    }
  }
  present(-.75, 1.18, .65, red, -.16);
  present(.05, 1.45, .48, material(colors.light), .22);
  present(-1.52, .64, .41, gold, -.28);

  // A small, warmly lit home keeps the scene human and welcoming.
  const cabin = new THREE.Group();
  cabin.position.set(1.1, .36, -.05); cabin.rotation.y = -.15; island.add(cabin);
  box(.92, .88, .78, material(colors.house), 0, .44, 0, cabin);
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-.56, 0); roofShape.lineTo(.56, 0); roofShape.lineTo(0, .48); roofShape.closePath();
  const roofGeometry = new THREE.ExtrudeGeometry(roofShape, { depth: .98, bevelEnabled: false });
  roofGeometry.translate(0, 0, -.49);
  mesh(roofGeometry, material(colors.gift, { roughness: .8 }), 0, .88, 0, cabin);
  for (const side of [-1, 1]) {
    const snowCap = box(.77, .07, 1.06, white, side * .28, 1.16, 0, cabin);
    snowCap.rotation.z = -side * Math.atan2(.48, .56);
  }
  box(.17, .34, .19, material('#a16b62'), -.23, 1.38, -.16, cabin);
  box(.22, .07, .24, white, -.23, 1.58, -.16, cabin);
  box(.23, .46, .035, wood, -.21, .23, .41, cabin);
  box(.05, .055, .045, gold, -.15, .25, .445, cabin);
  box(.29, .3, .035, wood, .23, .51, .412, cabin);
  box(.23, .24, .04, warmWindow, .23, .51, .435, cabin);
  box(.025, .25, .045, ribbon, .23, .51, .458, cabin);
  box(.25, .025, .045, ribbon, .23, .51, .46, cabin);
  const wreath = mesh(new THREE.TorusGeometry(.12, .034, 7, 20), evergreen, -.21, .54, .44, cabin);
  wreath.rotation.z = .15;
  mesh(new THREE.SphereGeometry(.038, 8, 6), red, -.21, .435, .48, cabin);

  // A small service emblem hangs in the snow, without changing the family CI.
  const badge = new THREE.Group();
  badge.position.set(1.32, .72, 1.24); badge.rotation.y = .35; island.add(badge);
  const token = mesh(new THREE.CylinderGeometry(.25, .25, .065, 32), gold, 0, 0, 0, badge);
  token.rotation.x = Math.PI / 2;
  if (variant === 'mentor') {
    box(.24, .065, .035, ribbon, 0, 0, .06, badge);
    box(.065, .24, .035, ribbon, 0, 0, .06, badge);
  } else if (variant === 'signal' || variant === 'trend') {
    for (let i = 0; i < 3; i++) box(.045, .09 + i * .055, .035, ribbon, -.09 + i * .085, -.055 + i * .027, .06, badge);
  } else if (variant === 'trip') {
    const circle = mesh(new THREE.TorusGeometry(.09, .025, 6, 20), ribbon, 0, .035, .06, badge);
    const point = mesh(new THREE.ConeGeometry(.065, .13, 3), ribbon, 0, -.09, .06, badge);
    point.rotation.z = Math.PI;
    circle.rotation.z = .1;
  } else {
    mesh(starGeometry(.115), ribbon, 0, 0, .045, badge);
  }

  // A subtle glass dome and slender white highlights suggest a snow globe.
  const glass = basic({ color: '#e7fff3', transparent: true, opacity: .055, side: THREE.BackSide, depthWrite: false });
  mesh(new THREE.SphereGeometry(2.8, 48, 28, 0, Math.PI * 2, 0, 2.115), glass, 0, 1.65, 0);
  const glassRim = mesh(new THREE.TorusGeometry(2.4, .017, 6, 72), basic({ color: '#ffffff', transparent: true, opacity: .75, depthWrite: false }), 0, .205, 0);
  glassRim.rotation.x = Math.PI / 2;
  const sheen = basic({ color: '#ffffff', transparent: true, opacity: .48, depthWrite: false });
  const glints = [
    [[-2.07, 2.5, 1.55], [-1.88, 3.03, 1.45], [-1.55, 3.53, 1.22], [-1.1, 3.93, .94]],
    [[1.8, 2.86, 1.43], [1.56, 3.38, 1.25], [1.25, 3.75, .93]]
  ];
  glints.forEach((points, i) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 20, i ? .018 : .028, 5, false), sheen));

  const snowCount = compact ? 95 : 155;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSeeds = [];
  // Fixed seed avoids visually jumping snow when a landing mounts twice in development.
  let seed = 2041;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < snowCount; i++) snowSeeds.push({ y: .5 + rand() * 3.6, radius: Math.sqrt(rand()) * .88, angle: rand() * Math.PI * 2, speed: .13 + rand() * .17 });
  const snowGeometry = new THREE.BufferGeometry();
  geometries.add(snowGeometry);
  snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const flakeTexture = softTexture(32, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  textures.push(flakeTexture);
  const snowMaterial = new THREE.PointsMaterial({ color: '#ffffff', size: .054, map: flakeTexture, transparent: true, opacity: .88, depthWrite: false, sizeAttenuation: true });
  materials.add(snowMaterial);
  const snow = new THREE.Points(snowGeometry, snowMaterial);
  island.add(snow);
  function updateSnow(delta, time) {
    for (let i = 0; i < snowCount; i++) {
      const flake = snowSeeds[i];
      flake.y -= delta * flake.speed;
      if (flake.y < .43) flake.y = 4.14;
      const radius = Math.sqrt(Math.max(0, 2.8 ** 2 - (flake.y - 1.65) ** 2)) * flake.radius;
      snowPositions[i * 3] = Math.cos(flake.angle) * radius + Math.sin(time * .3 + i) * .035;
      snowPositions[i * 3 + 1] = flake.y;
      snowPositions[i * 3 + 2] = Math.sin(flake.angle) * radius;
    }
    snowGeometry.attributes.position.needsUpdate = true;
  }
  updateSnow(0, 0);

  const lighting = [
    { label: '따뜻한 골드', color: '#ffd67c', bulb: '#fff0b1', window: '#efb24d', key: '#fff0d2' },
    { label: '은은한 로즈', color: '#ffaeaf', bulb: '#ffd1cf', window: '#f3ac95', key: '#ffdfda' },
    { label: '겨울빛 민트', color: '#a7f6e1', bulb: '#ddfff2', window: '#c6dba0', key: '#e3fff4' }
  ];
  function setLighting(index) {
    const theme = lighting[index % lighting.length];
    bulbMaterial.emissive.set(theme.color); bulbMaterial.color.set(theme.bulb);
    warmWindow.emissive.set(theme.window); key.color.set(theme.key);
    return theme.label;
  }
  function dispose() {
    for (const geometry of geometries) geometry.dispose();
    for (const mat of materials) mat.dispose();
    for (const texture of textures) texture.dispose();
    scene.clear();
  }
  return { scene, island, updateSnow, setLighting, dispose };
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
  const hint = document.createElement('span');
  hint.className = 'kh-hint';
  hint.textContent = '드래그해 둘러보세요';
  controls.append(motionButton, lightButton);
  host.append(canvas);
  element.append(host, controls, hint, status);
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'group');
  canvas.setAttribute('aria-label', '크리스마스 스노 글로브. 좌우 방향키 또는 드래그로 돌려볼 수 있습니다.');

  const events = new AbortController();
  const opts = { signal: events.signal };
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, world, resizeObserver, intersection;
  let dead = false, ready = false, visible = true, raf = 0, last = 0, time = 0;
  let automatic = !media.matches, angle = -.16, anchorAngle = angle, rotationTime = 0, drag = null;
  let lightIndex = 0, initStage = 'webgl-context';
  const camera = new THREE.OrthographicCamera(-3.3, 3.3, 2.9, -2.9, .1, 50);
  camera.position.set(5.5, 4.6, 9);
  camera.lookAt(0, 1.9, 0);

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
    try { renderer.render(world.scene, camera); }
    catch (error) { useFallback('render-error', error); }
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; syncState(); }
  function frame(now) {
    raf = 0;
    if (!canMove()) { syncState(); return; }
    if (now - last >= 1000 / 30) {
      const delta = Math.min((now - last) / 1000, .08);
      time += delta; rotationTime += delta; last = now;
      angle = anchorAngle + Math.sin(rotationTime * .17) * .23;
      world.island.rotation.y = angle;
      world.updateSnow(delta, time);
      render();
    }
    raf = requestAnimationFrame(frame);
  }
  function run() {
    syncState();
    if (!raf && canMove()) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function pause() {
    automatic = false; anchorAngle = angle; rotationTime = 0; stop();
  }
  function resize() {
    if (!ready || dead) return;
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) { stop(); return; }
    element.classList.toggle('kh-narrow', width <= 270);
    const compact = width < 500;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact ? 1.5 : 2, Math.sqrt(1500000 / (width * height))));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(2.76, 3.02 / aspect);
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
    ready = true;
    controls.hidden = false;
    fallback.hidden = true;
    element.dataset.holidayReady = 'true';
    delete element.dataset.holidayFallback;
    delete element.dataset.holidayError;
    delete element.dataset.holidayStage;
    element.removeAttribute('aria-description');
    initStage = 'controls';

    motionButton.addEventListener('click', () => {
      if (media.matches) return;
      automatic = !automatic; anchorAngle = angle; rotationTime = 0;
      status.textContent = automatic ? '크리스마스 장면이 천천히 움직입니다.' : '크리스마스 장면의 움직임을 멈췄습니다.';
      automatic ? run() : stop();
    }, opts);
    lightButton.addEventListener('click', () => {
      lightIndex = (lightIndex + 1) % 3;
      const name = world.setLighting(lightIndex);
      lightButton.setAttribute('aria-label', '크리스마스 조명 색상 바꾸기. 현재 ' + name);
      element.dataset.holidayLight = String(lightIndex);
      status.textContent = name + ' 조명으로 바꿨습니다.'; render();
    }, opts);
    canvas.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
      event.preventDefault(); pause();
      angle = event.key === 'Home' ? -.16 : angle + (event.key === 'ArrowLeft' ? -.17 : .17);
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

if (typeof window !== 'undefined') {
  window.KeepHoliday3D = { mount: mountHolidayScene, scan: bootHolidayScenes };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => bootHolidayScenes(), { once: true });
  else bootHolidayScenes();
}
