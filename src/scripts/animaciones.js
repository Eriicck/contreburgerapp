// Efectos de la web pública: entradas al ir bajando, títulos palabra por palabra,
// encabezado que se vuelve sólido, parallax de la portada y fotos que se alternan.
// Sin librerías: sólo el navegador. Respeta "reducir movimiento" del sistema.

const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* 1. Títulos: separar en palabras para que entren una por una */
function partirTitulos(raiz = document) {
  $$('[data-split]:not(.is-split)', raiz).forEach(el => {
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    let i = 0;
    const recorrer = nodo => {
      [...nodo.childNodes].forEach(hijo => {
        if (hijo.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          hijo.textContent.split(/(\s+)/).forEach(parte => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.append(' '); return; }
            const caja = document.createElement('span');
            caja.className = 'pal';
            caja.setAttribute('aria-hidden', 'true');
            const dentro = document.createElement('span');
            dentro.style.setProperty('--i', String(i++));
            dentro.textContent = parte;
            caja.append(dentro);
            frag.append(caja);
          });
          hijo.replaceWith(frag);
        } else if (hijo.nodeType === Node.ELEMENT_NODE) recorrer(hijo);
      });
    };
    recorrer(el);
    el.classList.add('is-split');
  });
}

/* 2. Entradas al aparecer en pantalla (también para lo que la tienda dibuja después) */
const observador = 'IntersectionObserver' in window && !quieto
  ? new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (e.isIntersecting) { e.target.setAttribute('data-visto', ''); observador.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
  : null;

function vigilar(raiz = document) {
  partirTitulos(raiz);
  $$('[data-reveal]:not([data-visto]), [data-split]:not([data-visto])', raiz).forEach(el => {
    if (observador) observador.observe(el); else el.setAttribute('data-visto', '');
  });
}
vigilar();
new MutationObserver(cambios => {
  for (const c of cambios) c.addedNodes.forEach(n => { if (n.nodeType === 1) vigilar(n.parentElement || document); });
}).observe(document.body, { childList: true, subtree: true });

/* 3. Encabezado sólido al bajar + parallax de la portada */
const encabezado = document.querySelector('[data-encabezado]');
const parallax = $$('[data-parallax]');
let pendiente = false;
function alScrollear() {
  const y = window.scrollY;
  encabezado?.classList.toggle('is-solido', y > 40);
  if (!quieto && y < window.innerHeight * 1.2) {
    parallax.forEach(el => el.style.setProperty('--py', `${(y * parseFloat(el.dataset.parallax || '0')).toFixed(1)}px`));
  }
  pendiente = false;
}
window.addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alScrollear); } }, { passive: true });
alScrollear();

/* 4. Al volver con "atrás" (por ejemplo desde la carta), quedar donde estabas */
const claveScroll = 'cb_scroll:' + location.pathname;
window.addEventListener('pagehide', () => {
  try { sessionStorage.setItem(claveScroll, String(window.scrollY)); } catch { /* sin memoria */ }
});
try {
  const nav = performance.getEntriesByType('navigation')[0];
  const guardado = Number(sessionStorage.getItem(claveScroll));
  if (nav?.type === 'back_forward' && guardado > 0) {
    history.scrollRestoration = 'manual';
    const ir = () => window.scrollTo({ top: guardado, behavior: 'instant' });
    ir();
    requestAnimationFrame(() => requestAnimationFrame(ir));
    window.addEventListener('load', ir, { once: true });
  }
} catch { /* navegador viejo: no pasa nada */ }

/* 5. Fotos de portada que se alternan cada 6 segundos */
const fotos = $$('.portada');
if (fotos.length > 1 && !quieto) {
  let actual = 0;
  setInterval(() => {
    fotos[actual].classList.remove('is-activa', 'opacity-100');
    fotos[actual].classList.add('opacity-0');
    actual = (actual + 1) % fotos.length;
    fotos[actual].classList.remove('opacity-0');
    fotos[actual].classList.add('is-activa', 'opacity-100');
  }, 6000);
}
