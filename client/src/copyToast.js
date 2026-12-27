// One toast for the whole site, plus the handler for every "Copy" button
let toast, timer;
export function show(message, ok) {
  if (!toast) {
    toast = document.body.appendChild(document.createElement('div'));
    toast.className = 'copy-toast';
    toast.setAttribute('role', 'status');
  }
  toast.textContent = `${ok ? '✓' : '✕'} ${message}`;
  toast.dataset.ok = ok;
  toast.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove('show'), 2000);
}

async function write(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const area = document.body.appendChild(document.createElement('textarea'));
  area.value = text;
  area.select();
  const ok = document.execCommand('copy');
  area.remove();
  if (!ok) throw new Error('copy failed');
}

// Capture phase, because the hub script stops the click from bubbling
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-copy-code]');
  if (!button) return;
  write(button.getAttribute('data-copy-code')).then(
    () => show('Copied successfully!', true),
    () => show('Copy failed. Select the code and copy it manually.', false));
}, true);
