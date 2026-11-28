// Funciones de pago con MercadoPago (corren en los servidores de Firebase, no en el navegador).
// El token de MercadoPago está guardado como secreto: MP_ACCESS_TOKEN.
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { MercadoPagoConfig, Preference, Payment } = require("mercadopago");

const mpAccessToken = defineSecret("MP_ACCESS_TOKEN");

// A dónde vuelve el cliente después de pagar.
// Vuelve a la misma dirección desde donde pagó, SÓLO si es una dirección tuya.
// Si no, vuelve a SITIO (la web publicada en Netlify).
// Cuando compres un dominio propio, cambiá SITIO y agregalo a la lista.
const SITIO = "https://contreburgerapp.netlify.app";
const PROYECTO_FIREBASE = "contreburger-web";
const SITIO_NETLIFY = "contreburgerapp";
const DIRECCIONES_PERMITIDAS = [
  SITIO,
  `https://${PROYECTO_FIREBASE}.web.app`,
  `https://${PROYECTO_FIREBASE}.firebaseapp.com`,
];
const DIRECCIONES_DE_PRUEBA = [
  // Vistas previas de Netlify: https://deploy-preview-1--contreburgerapp.netlify.app
  new RegExp(`^https://[a-z0-9-]+--${SITIO_NETLIFY}\\.netlify\\.app$`),
  // Direcciones de prueba de Firebase: https://contreburger-web--prueba-xxxx.web.app
  new RegExp(`^https://${PROYECTO_FIREBASE}--[a-z0-9-]+\\.web\\.app$`),
];
function direccionDeVuelta(origen) {
  const o = String(origen || "");
  if (DIRECCIONES_PERMITIDAS.includes(o)) return o;
  if (DIRECCIONES_DE_PRUEBA.some(r => r.test(o))) return o;
  return SITIO;
}

const clienteMP = () => new MercadoPagoConfig({ accessToken: mpAccessToken.value(), options: { timeout: 8000 } });

/**
 * Lee un documento del menú por la API pública de Firestore (la misma que usa la web).
 * Así el servidor no necesita permisos especiales: el menú ya es público para leer,
 * y el precio sale de la base, nunca del navegador. Devuelve null si no existe.
 */
async function leerDocumento(ruta) {
  const url = `https://firestore.googleapis.com/v1/projects/${PROYECTO_FIREBASE}/databases/(default)/documents/${ruta}`;
  const r = await fetch(url);
  if (r.status === 404) return null;
  if (!r.ok) throw new HttpsError("unavailable", "No pudimos leer el menú. Probá de nuevo en un momento.");
  const doc = await r.json();
  const o = { id: doc.name.split("/").pop() };
  for (const [k, v] of Object.entries(doc.fields || {})) {
    if ("stringValue" in v) o[k] = v.stringValue;
    else if ("integerValue" in v) o[k] = Number(v.integerValue);
    else if ("doubleValue" in v) o[k] = Number(v.doubleValue);
    else if ("booleanValue" in v) o[k] = v.booleanValue;
  }
  return o;
}

/**
 * Crea el link de pago.
 * Recibe sólo { id, quantity } de cada producto: el PRECIO lo busca acá en la base,
 * así nadie puede cambiarlo desde el navegador.
 */
exports.createPreference = onCall({ secrets: [mpAccessToken] }, async (request) => {
  const { cart, customerInfo = {} } = request.data || {};
  if (!Array.isArray(cart) || cart.length === 0 || cart.length > 40) {
    throw new HttpsError("invalid-argument", "El carrito está vacío.");
  }

  const productos = await Promise.all(cart.map((i) => leerDocumento(`products/${encodeURIComponent(String(i.id))}`)));

  const items = productos.map((p, idx) => {
    const cantidad = Math.floor(Number(cart[idx].quantity));
    if (!p) throw new HttpsError("not-found", "Un producto del carrito ya no existe. Recargá la página.");
    if (p.outOfStock || p.comingSoon) throw new HttpsError("failed-precondition", `"${p.name}" no está disponible hoy.`);
    if (!(cantidad >= 1 && cantidad <= 50)) throw new HttpsError("invalid-argument", "Cantidad inválida.");
    const precio = Number(p.price);
    if (!(precio > 0)) throw new HttpsError("failed-precondition", `"${p.name}" no tiene precio cargado.`);
    return { id: p.id, title: p.name, unit_price: precio, quantity: cantidad, currency_id: "ARS" };
  });

  if (customerInfo.type === "delivery") {
    const ajustes = await leerDocumento("settings/main_settings");
    const envio = Number(ajustes?.deliveryCost || 0);
    if (envio > 0) items.push({ id: "envio", title: "Costo de Envío 🛵", unit_price: envio, quantity: 1, currency_id: "ARS" });
  }

  const referencia = "CB-" + Date.now().toString(36).toUpperCase();
  const vuelta = direccionDeVuelta(request.data?.origen);
  try {
    const respuesta = await new Preference(clienteMP()).create({
      body: {
        items,
        payer: { name: String(customerInfo.name || "").slice(0, 80) },
        external_reference: referencia,
        back_urls: { success: vuelta + "/", failure: vuelta + "/", pending: vuelta + "/" },
        auto_return: "approved",
      },
    });
    return { id: respuesta.id, init_point: respuesta.init_point };
  } catch (error) {
    console.error("Error de MercadoPago al crear el pago:", error);
    throw new HttpsError("internal", "No se pudo generar el link de pago.");
  }
});

/**
 * Le pregunta a MercadoPago si un pago está aprobado de verdad.
 * La web sólo muestra "¡Pago exitoso!" si esto dice "approved".
 */
exports.verificarPago = onCall({ secrets: [mpAccessToken] }, async (request) => {
  const id = String(request.data?.paymentId || "");
  if (!/^\d{5,25}$/.test(id)) throw new HttpsError("invalid-argument", "Comprobante inválido.");
  try {
    const pago = await new Payment(clienteMP()).get({ id });
    return { status: pago.status, total: pago.transaction_amount, referencia: pago.external_reference || null };
  } catch (error) {
    console.error("No se pudo consultar el pago", id, error?.message);
    throw new HttpsError("not-found", "No encontramos ese pago.");
  }
});
