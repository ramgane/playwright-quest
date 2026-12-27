import * as THREE from 'three';

// Turns each flat icon into a 3D one by stacking copies of it in depth.
// One WebGL renderer draws them all, because browsers limit WebGL contexts.
const PX = 512; // source artwork size
const MAX = 1024; // largest render size, enough for heavy zoom

async function flat(el) {
  const c = document.createElement('canvas');
  c.width = c.height = PX;
  const g = c.getContext('2d');
  if (el.tagName.toLowerCase() === 'svg') {
    const svg = el.cloneNode(true);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', PX);
    svg.setAttribute('height', PX);
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML);
    await img.decode();
    g.drawImage(img, 0, 0, PX, PX);
  } else {
    await document.fonts.load(`${PX}px "Material Symbols Outlined"`);
    g.font = `${PX}px "Material Symbols Outlined"`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = getComputedStyle(el).color;
    g.fillText(el.textContent.trim(), PX / 2, PX / 2);
  }
  return c;
}

export async function mount3dIcons(root) {
  let gl;
  try { gl = new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; } // keep flat icons
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.z = 4.3;
  const geometry = new THREE.PlaneGeometry(2, 2);
  const targets = [
    ...[...root.querySelectorAll('.role-title svg[width="24"]')].map((el) => [el, 44]),
    ...[...root.querySelectorAll('.role-card svg[width="24"]')].map((el) => [el, 46]),
    ...[...root.querySelectorAll('aside button .material-symbols-outlined, aside a:not(.type-row) .material-symbols-outlined')].map((el) => [el, 28]),
  ];
  const icons = [];
  for (const [el, size] of targets) {
    try {
      const texture = new THREE.CanvasTexture(await flat(el));
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = gl.capabilities.getMaxAnisotropy();
      const scene = new THREE.Scene();
      const group = new THREE.Group();
      for (let i = 0; i < 12; i++) {
        const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.4, color: i === 11 ? 0xffffff : 0x8a8a8a }));
        mesh.position.z = (i - 6) * 0.035;
        group.add(mesh);
      }
      scene.add(group);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size * 2; // resized to match the zoom level while drawing
      canvas.style.cssText = `width:${size}px;height:${size}px;flex-shrink:0`;
      canvas.setAttribute('aria-hidden', 'true');
      el.style.display = 'none';
      el.after(canvas);
      const ctx = canvas.getContext('2d');
      icons.push({ scene, group, canvas, ctx, phase: icons.length * 0.6 });
    } catch { /* keep this icon flat */ }
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = (t) => {
    for (const icon of icons) {
      const box = icon.canvas.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
      icon.group.rotation.set(0.18, still ? 0.3 : Math.sin(t / 800 + icon.phase) * 0.45, 0);
      // Match the real on-screen pixels, including browser zoom and pinch zoom
      const zoom = Math.max(2, devicePixelRatio * (window.visualViewport?.scale || 1));
      const px = Math.min(MAX, Math.ceil(box.width * zoom));
      if (icon.canvas.width !== px) icon.canvas.width = icon.canvas.height = px;
      const r = Math.min(MAX, px * 2); // render larger, then scale down for clean edges
      if (gl.domElement.width < r || gl.domElement.height < r) gl.setSize(r, r, false);
      gl.setViewport(0, 0, r, r);
      gl.render(icon.scene, camera);
      icon.ctx.imageSmoothingQuality = 'high';
      icon.ctx.clearRect(0, 0, px, px);
      icon.ctx.drawImage(gl.domElement, 0, gl.domElement.height - r, r, r, 0, 0, px, px);
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
