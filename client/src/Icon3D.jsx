import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// One shared WebGL renderer draws every icon into its own 2D canvas (browsers limit WebGL contexts)
const SIZE = 192;
let gl;
const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.15 });
const BLUE = 0x2468f2, SUN = 0xf7be1d, GREEN = 0x1ca64d, WHITE = 0xffffff;

function build(name) {
  const g = new THREE.Group();
  const add = (geo, color, x = 0, y = 0, z = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat(color));
    m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const torus = (r, t) => new THREE.TorusGeometry(r, t, 16, 48);
  const ball = (r) => new THREE.SphereGeometry(r, 32, 24);
  const disc = (r, h) => new THREE.CylinderGeometry(r, r, h, 48).rotateX(Math.PI / 2);
  const shapes = {
    button: () => { add(box(2.4, 1.1, 0.5), BLUE); add(box(1.2, 0.2, 0.15), WHITE, 0, 0, 0.3); },
    checkbox: () => { add(box(1.8, 1.8, 0.4), GREEN); add(box(0.6, 0.22, 0.2), WHITE, -0.35, -0.1, 0.3, -0.8); add(box(1.1, 0.22, 0.2), WHITE, 0.25, 0.05, 0.3, 0.8); },
    radio: () => { add(torus(0.95, 0.2), BLUE); add(ball(0.48), SUN); },
    textbox: () => { add(box(2.5, 1.1, 0.3), WHITE); add(box(0.12, 0.7, 0.2), BLUE, -0.85, 0, 0.2); add(box(1, 0.15, 0.1), SUN, -0.1, 0, 0.2); },
    link: () => { add(torus(0.65, 0.2), BLUE, -0.45, -0.3); add(torus(0.65, 0.2), SUN, 0.45, 0.3); },
    heading: () => { add(box(0.35, 2, 0.4), BLUE, -0.65); add(box(0.35, 2, 0.4), BLUE, 0.65); add(box(1.3, 0.35, 0.4), SUN); },
    combobox: () => { add(box(2.5, 1, 0.35), WHITE); add(new THREE.ConeGeometry(0.3, 0.45, 3), BLUE, 0.75, 0, 0.3, Math.PI); },
    slider: () => { add(box(2.6, 0.22, 0.22), BLUE); add(ball(0.45), SUN, 0.35); },
    book: () => { add(box(1.2, 1.7, 0.2), BLUE, -0.6, 0, 0, 0.1); add(box(1.2, 1.7, 0.2), GREEN, 0.6, 0, 0, -0.1); add(box(0.12, 1.8, 0.35), SUN); },
    medal: () => { add(box(0.4, 1.1, 0.15), BLUE, -0.3, 0.7, -0.1, 0.4); add(box(0.4, 1.1, 0.15), GREEN, 0.3, 0.7, -0.1, -0.4); add(disc(0.85, 0.3), SUN, 0, -0.35); add(ball(0.3), WHITE, 0, -0.35, 0.15); },
  };
  (shapes[name] || shapes.button)();
  return g;
}

export default function Icon3D({ name, size = 72 }) {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    try { gl ||= new THREE.WebGLRenderer({ alpha: true, antialias: true }); } catch { return; }
    gl.setSize(SIZE, SIZE, false);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 0.1, 20), icon = build(name);
    const light = new THREE.DirectionalLight(WHITE, 2);
    light.position.set(2, 3, 4); cam.position.z = 5.2;
    scene.add(icon, light, new THREE.AmbientLight(WHITE, 1.4));
    let frame, visible = false;
    const draw = (t = 0) => {
      icon.rotation.set(0.15, Math.sin(t / 900) * 0.55, 0);
      gl.render(scene, cam); ctx.clearRect(0, 0, SIZE, SIZE); ctx.drawImage(gl.domElement, 0, 0);
      if (visible && !matchMedia('(prefers-reduced-motion: reduce)').matches) frame = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(frame); draw(); });
    io.observe(canvas);
    return () => { io.disconnect(); cancelAnimationFrame(frame); icon.children.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); };
  }, [name]);
  return <canvas ref={ref} width={SIZE} height={SIZE} style={{ width: size, height: size }} aria-hidden="true" />;
}
