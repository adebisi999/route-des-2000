// Petit outil pour fabriquer l'interface sans framework.
// h('button.btn.primary', { onclick }, 'Texte') crée <button class="btn primary">Texte</button>.

export function h(tag, props, ...children) {
  const [name, ...classes] = tag.split('.');
  const node = document.createElement(name);
  if (classes.length) node.className = classes.join(' ');
  if (props && (typeof props !== 'object' || props instanceof Node || Array.isArray(props))) {
    children.unshift(props);
    props = null;
  }
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) node[k] = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'class') node.className += ' ' + v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) node.append(c);
  return node;
}

/** Message bref en bas de l'écran. */
export function toast(text) {
  let t = document.getElementById('toast');
  if (!t) document.body.append((t = h('div.toast', { id: 'toast', role: 'status' })));
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2500);
}

/** Barre de progression (valeur entre 0 et 1). */
export const progressBar = (v, label) =>
  h('div.progress', { role: 'progressbar', 'aria-valuenow': Math.round(v * 100), 'aria-label': label ?? '' }, h('div.progress-fill', { style: `width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` }));
