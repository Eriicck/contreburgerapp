// Firebase completo (login, base de datos y fotos). Sólo se carga en /login, /admin y /calculadora:
// los clientes de la tienda no lo descargan.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { tecnico } from '../datos-del-local.js';

const app = getApps().length ? getApp() : initializeApp(tecnico.firebase);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/**
 * ¿El usuario logueado es el dueño?
 * No lo decide la página: intentamos leer un documento que las reglas de Firestore
 * (firestore.rules) sólo le dejan leer al dueño. Si Firebase dice que no, no es el dueño.
 */
export async function esDueno() {
  if (!auth.currentUser) return false;
  try {
    await getDoc(doc(db, 'admin', 'acceso'));
    return true;
  } catch {
    return false;
  }
}

/** Espera a saber si hay alguien logueado y si es el dueño. */
export function vigilarDueno(callback) {
  return onAuthStateChanged(auth, async usuario => {
    if (!usuario) return callback({ estado: 'afuera' });
    if (await esDueno()) return callback({ estado: 'dueno', usuario });
    await signOut(auth);
    callback({ estado: 'no-autorizado' });
  });
}

export const salir = () => signOut(auth);
