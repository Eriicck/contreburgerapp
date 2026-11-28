// Menú que se usa al PUBLICAR la web (lo usan la página principal y la carta).
// Trae el menú actual de Firebase; si no responde, usa la copia de respaldo.
import { traerMenu } from './menu.js';
import { tecnico } from '../datos-del-local.js';
import menuRespaldo from '../data/menu-respaldo.json';

let cache = null;

export async function menuPublicado() {
  if (cache) return cache;
  try {
    cache = await traerMenu(tecnico.firebase.projectId);
  } catch (e) {
    console.warn('⚠️  Firebase no respondió, uso src/data/menu-respaldo.json', e.message);
    cache = menuRespaldo;
  }
  return cache;
}
