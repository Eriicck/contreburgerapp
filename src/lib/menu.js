// Lee el menú (productos, categorías y ajustes) de Firestore por su API pública,
// sin cargar todo el SDK de Firebase. Funciona igual en la compu (al publicar)
// y en el navegador del cliente.
import mapaImagenes from '../data/mapa-imagenes.json' with { type: 'json' };

// Convierte el formato de Firestore ({ stringValue: 'x' }) a valores comunes
function valor(campo) {
  if (!campo) return undefined;
  if ('stringValue' in campo) return campo.stringValue;
  if ('integerValue' in campo) return Number(campo.integerValue);
  if ('doubleValue' in campo) return Number(campo.doubleValue);
  if ('booleanValue' in campo) return campo.booleanValue;
  if ('nullValue' in campo) return null;
  return undefined;
}

function documento(doc) {
  const o = { id: doc.name.split('/').pop() };
  for (const [k, v] of Object.entries(doc.fields || {})) o[k] = valor(v);
  return o;
}

/** Si la foto es de Firebase Storage y ya la tenemos bajada, usamos la copia local. */
export function fotoLocal(url) {
  if (!url) return '';
  const m = String(url).match(/\/v0\/b\/([^/]+)\/o\/([^?]+)/);
  if (!m) return url;
  const bucket = m[1].replace('.firebasestorage.app', '').replace('.appspot.com', '');
  const nombre = decodeURIComponent(m[2]).replace(/[^a-zA-Z0-9._/-]/g, '_');
  return mapaImagenes[`${bucket}/${nombre}`] || url;
}

async function coleccion(projectId, nombre) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${nombre}?pageSize=300`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Firestore ${nombre}: ${r.status}`);
  const j = await r.json();
  return (j.documents || []).map(documento);
}

/** Deja los datos prolijos y con las fotos locales. */
export function normalizar({ productos, categorias, ajustes }) {
  const cats = categorias
    .map(c => ({
      id: c.id, label: c.label || c.id, image: fotoLocal(c.image), icon: c.icon || '',
      order: Number(c.order ?? 99), hidden: c.hidden === true,
      outOfStock: c.outOfStock === true, comingSoon: c.comingSoon === true,
    }))
    .sort((a, b) => a.order - b.order);
  const orden = Object.fromEntries(cats.map((c, i) => [c.id, i]));
  const prods = productos
    .map(p => ({
      id: p.id, name: (p.name || '').trim(), description: p.description || '',
      price: Number(p.price) || 0, category: p.category || '', image: fotoLocal(p.image),
      outOfStock: p.outOfStock === true, comingSoon: p.comingSoon === true,
      featured: p.featured === true, // "Destacado": aparece en la vidriera del inicio
    }))
    .sort((a, b) => (orden[a.category] ?? 99) - (orden[b.category] ?? 99));
  return {
    productos: prods,
    categorias: cats,
    ajustes: {
      marqueeText: ajustes?.marqueeText ?? null,
      deliveryCost: ajustes?.deliveryCost != null ? Number(ajustes.deliveryCost) : null,
    },
  };
}

/** Trae el menú en vivo desde Firestore. Si falla, tira error (el que llama decide el respaldo). */
export async function traerMenu(projectId) {
  const [productos, categorias, ajustesLista] = await Promise.all([
    coleccion(projectId, 'products'),
    coleccion(projectId, 'categories'),
    coleccion(projectId, 'settings'),
  ]);
  const ajustes = ajustesLista.find(a => a.id === 'main_settings') || ajustesLista[0] || {};
  return normalizar({ productos, categorias, ajustes });
}
