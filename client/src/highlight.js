// A small syntax colouring helper for the JavaScript, cURL and JSON samples
const esc = (v) => v.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const TOKENS = /(\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)(\s*:)?|\b(await|for|if|return|of)\b|\b(const|let|var|async|new|true|false|null)\b|(\b\d+(?:\.\d+)?\b)|((?<![\w-])-[A-Za-z]\b|\bcurl\b)|([A-Za-z_$][\w$]*)(?=\()|([A-Za-z_$][\w$]*)(?=\s*:)|([A-Za-z_$][\w$]*)/g;
const KINDS = { 1: 'comment', 2: 'string', 4: 'flow', 5: 'keyword', 6: 'number', 7: 'flag', 8: 'fn', 9: 'prop', 10: 'name' };
const span = (kind, text) => `<span class="tk-${kind}">${esc(text)}</span>`;

export function highlight(code) {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TOKENS)) {
    out += esc(code.slice(last, m.index));
    last = m.index + m[0].length;
    // A quoted string followed by a colon is an object or JSON key
    if (m[2]) out += span(m[3] ? 'prop' : 'string', m[2]) + (m[3] || '');
    else { const i = Object.keys(KINDS).find((k) => m[k] !== undefined); out += span(KINDS[i], m[i]); }
  }
  return out + esc(code.slice(last));
}
