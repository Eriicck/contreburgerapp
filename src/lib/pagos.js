// Habla con las funciones de Firebase que manejan MercadoPago (carpeta functions/).
// Usa el protocolo "callable" de Firebase con un fetch común: no hace falta cargar el SDK.
import { tecnico } from '../datos-del-local.js';

async function llamar(nombre, data) {
  const r = await fetch(`${tecnico.urlFunciones}/${nombre}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error?.message || `Error ${r.status}`);
  return j.result;
}

/** Pide el link de pago. Sólo mandamos qué producto y cuántos: el precio lo pone el servidor. */
export function crearLinkDePago({ carrito, tipo, nombre }) {
  return llamar('createPreference', {
    cart: carrito.map(i => ({ id: i.id, quantity: i.quantity })),
    customerInfo: { name: nombre, type: tipo },
    origen: window.location.origin, // el servidor decide si puede volver acá (sólo direcciones tuyas)
  });
}

/** Le pregunta a MercadoPago (vía nuestro servidor) si el pago está aprobado de verdad. */
export function verificarPago(paymentId) {
  return llamar('verificarPago', { paymentId: String(paymentId) });
}
