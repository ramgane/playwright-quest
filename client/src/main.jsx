import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { mount3dIcons } from './icons3d';
import { rolePage } from './rolePage';
import { mountDemos } from './demos';
import { mountArt } from './art3d';
import { contactPage, mountForms } from './forms';
import './role.css';

// Every link is a normal page load, so each route starts clean and Stitch scripts never run twice.
const path = location.pathname.replace(/\/+$/, '') || '/';
const practice = path === '/practice-ui' || path === '/practice-ui/get-by-role';
const slug = path.match(/^\/practice\/ui-testing\/get-by-role\/([\w-]+)$/)?.[1];
const START = ['Start Your Journey', 'Get Started'];

const get = (name) => fetch(`/api/content/${name}`).then((r) => (r.ok ? r.json() : Promise.reject()));

// Pages without a Stitch screen reuse the landing header and footer
function infoPage(home, info) {
  const doc = new DOMParser().parseFromString(home.html, 'text/html');
  const main = doc.querySelector('main');
  main.innerHTML = '<section class="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-10 items-center"><div><h1 class="text-4xl font-bold mb-4"></h1><p class="text-lg mb-4"></p><ul class="list-disc pl-5 space-y-2"></ul></div><img class="rounded-3xl w-full" alt=""></section>';
  main.querySelector('h1').textContent = info?.title || 'Page not found';
  main.querySelector('p').textContent = info?.text || 'These exercises are coming soon, or the address is wrong.';
  (info?.items || []).forEach((t) => main.querySelector('ul').appendChild(doc.createElement('li')).textContent = t);
  if (info) main.querySelector('img').src = `/img/${info.img}.webp`; else main.querySelector('img').remove();
  return { ...home, html: doc.body.innerHTML };
}

function App() {
  const ref = useRef();
  const [error, setError] = useState(false);
  useEffect(() => {
    const load = path === '/' ? get('home') : practice ? get('practice')
      : slug ? Promise.all([get('practice'), get('roles')]).then(([hub, roles]) => {
        if (!Object.hasOwn(roles, slug)) return infoPage(hub, undefined);
        document.title = `${roles[slug].title} · Playwright Quest`;
        // Keep only the mobile menu part of the hub script; the rest is for the hub list
        const script = hub.script.slice(0, hub.script.indexOf('// Mobile sidebar')) + '})();';
        return { ...rolePage(hub, slug, roles[slug]), script };
      })
      : path === '/contact' ? get('home').then(contactPage)
      : Promise.all([get('home'), get('pages')]).then(([h, p]) => infoPage(h, p[path.slice(1)]));
    load.then((page) => {
      document.body.className = page.bodyClass;
      document.head.appendChild(document.createElement('style')).textContent = page.css;
      ref.current.innerHTML = page.html;
      const script = document.createElement('script');
      script.textContent = page.script;
      document.body.appendChild(script);
      if (slug) { mountDemos(ref.current); mountArt(ref.current); }
      if (practice || slug) mount3dIcons(ref.current);
      mountForms(ref.current);
    }).catch(() => setError(true));
  }, []);
  const start = (e) => {
    const el = e.target.closest('button');
    if (el && !el.closest('.demo') && START.some((t) => el.textContent.includes(t))) location.assign('/practice-ui/get-by-role');
  };
  if (error) return <p style={{ padding: 32 }}>Could not load this page. Check the API server and reload.</p>;
  return <div ref={ref} onClick={start} style={{ display: 'contents' }} />;
}
createRoot(document.getElementById('root')).render(<App />);
