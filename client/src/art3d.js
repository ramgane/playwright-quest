import * as THREE from 'three';

// The right-hand stage: the role's own icon as a thick 3D object, floating over a platform
// with small shapes in orbit. Drag it to turn it.
const PX = 1024;
const COLORS = [0x22c58b, 0x3b9ee8, 0xffc943, 0x8b6cf0];

async function iconTexture(svg) {
  const copy = svg.cloneNode(true);
  copy.removeAttribute('style'); // the title icon is hidden once it turns 3D
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', PX);
  copy.setAttribute('height', PX);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  await img.decode();
  const c = document.createElement('canvas');
  c.width = c.height = PX;
  c.getContext('2d').drawImage(img, 0, 0, PX, PX);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export async function mountArt(root) {
  const stage = root.querySelector('.stage');
  const svg = root.querySelector('.role-title svg');
  if (!stage || !svg) return;
  const source = svg.cloneNode(true);
  let gl, map;
  try {
    map = await iconTexture(source);
    gl = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch { // no WebGL: show the flat icon
    source.removeAttribute('style');
    source.setAttribute('class', 'stage-flat');
    stage.prepend(source);
    return;
  }
  map.anisotropy = gl.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 4 / 3, 0.1, 40);
  camera.position.set(0, 0.7, 7.1);
  camera.lookAt(0, -0.3, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb4d6, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(2, 4, 3);
  scene.add(sun);

  const solid = (geometry, color) => new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.45 }));

  // The icon: many slices stacked close together read as one solid piece
  const icon = new THREE.Group();
  const plane = new THREE.PlaneGeometry(2.5, 2.5);
  const SLICES = 36;
  for (let i = 0; i < SLICES; i++) {
    const color = i === SLICES - 1 ? 0xffffff : i === 0 ? 0xbbbbbb : 0x7d7d7d;
    const slice = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map, color, alphaTest: 0.45, side: THREE.DoubleSide }));
    slice.position.z = (i / (SLICES - 1) - 0.5) * 0.34;
    icon.add(slice);
  }
  scene.add(icon);

  const platform = new THREE.Group();
  [[1.55, 0.2, 0xffffff, -1.62], [1.85, 0.16, 0xc9d8ec, -1.8]].forEach(([r, h, color, y]) => {
    const disc = solid(new THREE.CylinderGeometry(r, r, h, 64), color);
    disc.position.y = y;
    platform.add(disc);
  });
  const ring = solid(new THREE.TorusGeometry(1.25, 0.035, 12, 80), 0x22c58b);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.5;
  platform.add(ring);
  scene.add(platform);

  const shapes = [new THREE.OctahedronGeometry(0.15), new THREE.BoxGeometry(0.19, 0.19, 0.19),
    new THREE.TorusGeometry(0.12, 0.048, 12, 28), new THREE.SphereGeometry(0.1, 24, 16)];
  const orbit = Array.from({ length: 9 }, (_, i) => {
    const m = solid(shapes[i % shapes.length], COLORS[i % COLORS.length]);
    scene.add(m);
    return { m, angle: (i / 9) * Math.PI * 2, height: [-0.7, 0.15, 1][i % 3], radius: 1.95 + (i % 2) * 0.25 };
  });

  const canvas = gl.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  stage.prepend(canvas);

  let drag = null, turnY = 0, turnX = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, turnY, turnX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    turnY = drag.turnY + (e.clientX - drag.x) * 0.012;
    turnX = THREE.MathUtils.clamp(drag.turnX + (e.clientY - drag.y) * 0.008, -0.6, 0.6);
  });
  ['pointerup', 'pointercancel'].forEach((type) => canvas.addEventListener(type, () => { drag = null; }));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  const draw = (now) => {
    if (!canvas.isConnected) return;
    requestAnimationFrame(draw);
    const box = canvas.getBoundingClientRect();
    if (!box.width || box.bottom < 0 || box.top > innerHeight) return;
    const px = Math.min(1600, Math.ceil(box.width * devicePixelRatio * (window.visualViewport?.scale || 1)));
    if (px !== width) gl.setSize((width = px), Math.round(px * 0.75), false);
    const t = still ? 0 : now / 1000;
    if (!drag) { turnY *= 0.95; turnX *= 0.95; } // ease back after a drag
    icon.rotation.set(turnX + Math.sin(t * 0.7) * 0.07, turnY + Math.sin(t * 0.9) * 0.55 + (still ? 0.35 : 0), 0);
    icon.position.y = Math.sin(t * 1.6) * 0.09;
    ring.scale.setScalar(1 + Math.sin(t * 1.6) * 0.05);
    for (const o of orbit) {
      const a = o.angle + t * 0.45;
      o.m.position.set(Math.cos(a) * o.radius, o.height + Math.sin(t * 1.3 + o.angle) * 0.14, Math.sin(a) * o.radius * 0.6);
      o.m.rotation.set(t + o.angle, t * 0.8, 0);
    }
    gl.render(scene, camera);
  };
  requestAnimationFrame(draw);
}
