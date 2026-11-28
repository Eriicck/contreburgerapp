// Todos los mensajes de WhatsApp se arman acá (antes estaban repetidos 3 veces).
import { local } from '../datos-del-local.js';

export const pesos = n => '$' + Number(n || 0).toLocaleString('es-AR');

const EMOJI_CATEGORIA = {
  burger: '🍔', hotdog: '🌭', tequeno: '🧀', empanada: '🥟', drink: '🥤',
  dessert: '🍰', pizza: '🍕', salad: '🥗', combo: '🎁', snack: '🍟',
};

function datosEntrega(c) {
  if (c.type === 'delivery') {
    let t = `🛵 *DELIVERY*\n👤 *Nombre:* ${c.name}\n📍 *Dirección:* ${c.address} ${c.number}\n`;
    if (c.crossStreets) t += `🛣 *Entre calles:* ${c.crossStreets}\n`;
    return t;
  }
  return `🏪 *RETIRO EN EL LOCAL*\n👤 *Nombre:* ${c.name}\n`;
}

function renglon(item) {
  let t = `  - ${item.quantity}x ${item.name} (${pesos(item.price * item.quantity)})`;
  if (item.note && item.note.trim()) t += ` _(${item.note.trim()})_`;
  return t + '\n';
}

/** Pedido que se paga en efectivo: va agrupado por categoría. */
export function mensajeEfectivo({ carrito, datos, categorias, subtotal, envio, total }) {
  const grupos = {};
  for (const item of carrito) (grupos[item.category || 'otros'] ||= []).push(item);

  let m = `*🍔 HOLA ${local.nombre.toUpperCase()}!*\n\nQuiero hacer un pedido 📋\n\n*MI PEDIDO:*\n`;
  for (const [catId, items] of Object.entries(grupos)) {
    const cat = categorias.find(c => c.id === catId);
    m += `\n*${EMOJI_CATEGORIA[cat?.icon] || '🍽'} ${cat?.label || 'Otros'}:*\n`;
    items.forEach(i => { m += renglon(i); });
  }
  m += `\n*SUBTOTAL: ${pesos(subtotal)}*\n`;
  if (datos.type === 'delivery') m += `🛵 *ENVÍO: ${pesos(envio)}*\n`;
  m += `*TOTAL: ${pesos(total)}*\n----------------------------\n`;
  m += datosEntrega(datos);
  m += `\n💳 *PAGO CON:* Efectivo`;
  if (datos.type === 'delivery' && datos.cashAmount) m += `\n💵 *ABONO CON:* ${pesos(datos.cashAmount)} (Calcular vuelto)`;
  return m;
}

/** Pedido ya pagado con MercadoPago (el total viene confirmado por MercadoPago). */
export function mensajePagado({ pedido, orden, paymentId, totalPagado }) {
  let m = `🍔 *¡Hola ${local.nombre}!* 👋\n\nAcabo de realizar un pedido y ya realicé el pago online. ✅\n\n`;
  m += `📍 *Orden:* ${orden}\n💳 *Comprobante MP:* ${paymentId}\n-----------------------------------\n`;
  pedido.carrito.forEach(i => {
    m += `• ${i.quantity}x ${i.name} (${pesos(i.price * i.quantity)})\n`;
    if (i.note && i.note.trim()) m += `   _(${i.note.trim()})_\n`;
  });
  m += `-----------------------------------\n💰 *TOTAL PAGADO:* ${pesos(totalPagado)}\n\n`;
  m += datosEntrega(pedido.datos);
  m += `\n🙏 *¡Muchas gracias!*`;
  return m;
}

export function abrirWhatsApp(mensaje) {
  window.open(`https://wa.me/${local.whatsapp}?text=${encodeURIComponent(mensaje)}`, '_blank');
}
