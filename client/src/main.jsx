import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { mount3dIcons } from './icons3d';
import { rolePage, mountCode, mountPicks } from './rolePage';
import { hubPage } from './hubPage';
import { selectorPage, mountSelectors } from './selectorPage';
import { METHODS, SELECTORS } from './methods';
import { mountDemos } from './demos';
import { mountArt } from './art3d';
import { contactPage, mountForms } from './forms';
import './role.css';
import './detail.css';
import './menu.css';
import { projectsPage, mountProjects } from './projectsPage';
import { PROJECTS } from './projectDocs';
import { ajvPage, mountAjv } from './ajvPage';
import { mountNav } from './tabs';
import { frontendPage, mountFrontend } from './frontendPage';
import { mountBddShop } from './bddShop';

// Every link is a normal page load, so each route starts clean and Stitch scripts never run twice.
const path = location.pathname.replace(/\/+$/, '') || '/';
const practice = path === '/practice-ui' || path === '/practice-ui/get-by-role';
const slug = path.match(/^\/practice\/ui-testing\/get-by-role\/([\w-]+)$/)?.[1];
// The other locator methods: a hub at /practice-ui/<method> and pages under /practice/ui-testing/<method>
// Practice API uses the same layout; its categories all start with "api-"
const apiHome = path === '/practice-api';
const [, hubKey] = apiHome ? [, 'api-http-methods'] : path.match(/^\/practice-(?:ui|api)\/([\w-]+)$/) || [];
const [, pageKey, pageSlug] = path.match(/^\/practice\/(?:ui|api)-testing\/([\w-]+)(?:\/([\w-]+))?$/) || [];
const own = (set, key) => (Object.hasOwn(set, key ?? '') ? set[key] : undefined);
const START = ['Start Your Journey', 'Get Started'];
// /practice-api/projects and one page per exercise
const [, projectSlug] = path.match(/^\/practice-api\/projects(?:\/([\w-]+))?$/) || [];
const projectKey = /^\/practice-api\/projects(\/|$)/.test(path) ? (Object.hasOwn(PROJECTS, projectSlug ?? '') ? projectSlug : 'users') : undefined;

const isAjv = path === '/practice-api/ajv';

const get = (name) => fetch(`/api/content/${name}`).then((r) => (r.ok ? r.json() : Promise.reject()));

const notFound = (hub) => infoPage(hub, undefined);
const titled = (title) => { document.title = `${title} · Playwright Quest`; };
// Keep only the mobile menu part of the hub script; the rest is for the hub list
const menuOnly = (script) => script.slice(0, script.indexOf('// Mobile sidebar')) + '})();';

// Returns the page for a GetBy method, or for the CSS / XPath / Filtering layout
function methodPage(key, slug, isHub) {
  const method = own(METHODS, key);
  if (method) {
    return Promise.all([get('practice'), get(key)]).then(([hub, entries]) => {
      if (isHub) { titled(method.name); return { ...hubPage(hub, method, entries), icons: true }; }
      const entry = own(entries, slug);
      if (!entry) return notFound(hub);
      titled(entry.title);
      return { ...rolePage(hub, slug, entry, method, entries), script: menuOnly(hub.script), icons: true,
        mount: (root) => { mountCode(root, entry); mountDemos(root); mountPicks(root); mountArt(root); } };
    });
  }
  const info = own(SELECTORS, key);
  if (!info) return undefined;
  return Promise.all([get('practice'), get(key), get('css-target')]).then(([hub, data, target]) => {
    if (isHub) { titled(info.name); return { ...hubPage(hub, info, data), icons: true }; }
    // CSS also has a playground with every group at /practice/ui-testing/css-selector
    const all = !slug && key === 'css-selector';
    if (!all && !own(data, slug)) return notFound(hub);
    titled(all ? info.name : data[slug].title);
    return { ...selectorPage(hub, info, data, slug), script: menuOnly(hub.script), icons: true,
      mount: (root) => { mountSelectors(root, key, data, slug, target.html); mountArt(root); } };
  });
}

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
    const load = path === '/' ? get('home') : isAjv ? get('practice').then((hub) => {
      titled('AJV Testing');
      return { ...ajvPage(hub), script: menuOnly(hub.script), mount: mountAjv };
    }) : projectKey ? get('practice').then((hub) => {
      titled(PROJECTS[projectKey].title);
      return { ...projectsPage(hub, projectKey), script: menuOnly(hub.script), mount: mountProjects };
    }) : path === '/practice-ui/projects' ? get('practice').then((hub) => {
      titled('Frontend Projects');
      return { ...frontendPage(hub), script: menuOnly(hub.script), mount: mountFrontend };
    }) : practice ? get('practice').then((hub) => ({ ...hub, icons: true }))
      : slug ? Promise.all([get('practice'), get('roles')]).then(([hub, roles]) => {
        if (!Object.hasOwn(roles, slug)) return notFound(hub);
        titled(roles[slug].title);
        return { ...rolePage(hub, slug, roles[slug]), script: menuOnly(hub.script), icons: true,
          mount: (root) => { mountDemos(root); mountPicks(root); mountArt(root); } };
      })
      : methodPage(hubKey || pageKey, pageSlug, Boolean(hubKey))
      || (path === '/contact' ? get('home').then(contactPage)
      : Promise.all([get('home'), get('pages')]).then(([h, p]) => infoPage(h, p[path.slice(1)])));
    load.then((page) => {
      document.body.className = page.bodyClass;
      document.head.appendChild(document.createElement('style')).textContent = page.css;
      ref.current.innerHTML = page.html;
      const script = document.createElement('script');
      script.textContent = page.script;
      document.body.appendChild(script);
      page.mount?.(ref.current);
      if (page.icons) mount3dIcons(ref.current);
      mountForms(ref.current);
      if (/^\/practice(-ui|-api|\/(ui|api)-testing)/.test(path)) mountNav(ref.current, isAjv ? 'api-ajv' : path === '/practice-ui/projects' ? 'frontend' : projectKey ? 'api-projects' : METHODS[hubKey || pageKey]?.group || (METHODS[hubKey || pageKey]?.fn === 'action' ? 'action' : 'locator'));
    }).catch(() => setError(true));
  }, []);
  const start = (e) => {
    const el = e.target.closest('button');
    if (el && !el.closest('.demo, #target') && START.some((t) => el.textContent.includes(t))) location.assign('/practice-ui/get-by-role');
  };
  if (error) return <p style={{ padding: 32 }}>Could not load this page. Check the API server and reload.</p>;
  return <div ref={ref} onClick={start} style={{ display: 'contents' }} />;
}
const bdd = path.match(/^\/(?:practice-ui|practice\/ui-testing)\/bdd\/(login|products|cart|checkout)$/);
if (bdd) mountBddShop(document.getElementById('root'), bdd[1]);
else createRoot(document.getElementById('root')).render(<App />);
