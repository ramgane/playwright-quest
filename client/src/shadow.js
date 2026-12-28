import codeCss from './code.css?inline';
import { copy } from './copyToast';

// Page furniture that repeats the practice texts goes in a CLOSED shadow root, so a learner's
// locator can only match the practice elements. Playwright pierces open roots, never closed ones.
export function closed(host, html, css = '') {
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `<style>*{box-sizing:border-box;margin:0;padding:0}${codeCss}${css}</style>${html}`;
  root.addEventListener('click', (e) => {
    const button = e.target.closest('[data-copy-code]');
    if (button) copy(button.getAttribute('data-copy-code'));
  });
  return root;
}
