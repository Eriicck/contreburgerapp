// ============================================================
//  DATOS DEL LOCAL — este es el único archivo que hace falta
//  tocar para cambiar teléfono, dirección, horarios o redes.
//
//  Reglas para no romper nada:
//   • Cambiá sólo lo que está entre comillas '...'
//   • No borres las comas del final de cada línea
//   • Guardá el archivo y volvé a publicar (ver LEEME.md)
//
//  Productos, precios, stock, la cinta de arriba y el costo
//  de envío se cambian desde el panel: contreburgerapp.netlify.app/admin
//  (lo que está acá abajo de eso es sólo un respaldo).
// ============================================================

export const local = {
  nombre: 'Contreburger',
  descripcion: 'Las mejores hamburguesas de Moreno. Pedí por delivery o retirá en el local.',
  // Texto grande de la portada y el renglón que va debajo
  tituloPortada: 'Sabor que hace historia.',
  presentacion: 'Medallones jugosos, pan de verdad y salsas de la casa.',

  // WhatsApp donde llegan los pedidos: código de país + área + número, sin espacios ni "+"
  whatsapp: '5491176612886',
  // Cómo se muestra el teléfono en la página
  telefonoVisible: '11 7661-2886',

  // Dirección del local (completá la calle y la altura)
  direccion: 'Moreno, Buenos Aires',
  // Link de Google Maps (opcional; dejalo en '' si no tenés)
  linkMapa: '',

  // Horarios: un renglón por cada franja
  horarios: [
    { dias: 'Jueves a Domingo', horas: '19:00 a 23:00' },
  ],

  zonasDeEnvio: 'Moreno y Paso del Rey',

  redes: {
    instagram: 'contreburger', // sin @
    tiktok: '',                // dejalo en '' para ocultar el botón
  },

  // Dirección de la página (sin barra al final). Si comprás un dominio propio, cambialo acá,
  // en astro.config.mjs (site) y en functions/index.js (SITIO).
  dominio: 'https://contreburgerapp.netlify.app',
};

// --- Respaldo: se usa sólo si el panel/Firebase no responde ---
export const respaldo = {
  costoEnvio: 2000,
  textoCinta: '🕰 Jue a Dom | 19:00 a 23:00 hrs • Delivery en Moreno y Paso del Rey • Pedí por WhatsApp y retirá en local',
};

// --- Cosas técnicas (normalmente no se tocan) ---
export const tecnico = {
  metaPixelId: '1501909817932969',
  facebookDomainVerification: 'znzvhltevef9vlp94n3i1xxs5p8c7u',
  // Configuración pública de Firebase (no es secreta: la seguridad está en firestore.rules)
  firebase: {
    apiKey: 'AIzaSyCKSw-8lQFDrSUfSgE3uE6gPXH4KjwqRAs',
    authDomain: 'contreburger-web.firebaseapp.com',
    projectId: 'contreburger-web',
    storageBucket: 'contreburger-web.firebasestorage.app',
    messagingSenderId: '108203474204',
    appId: '1:108203474204:web:b55475b2e2bf5cd46a4ed9',
  },
  // Dónde viven las funciones de pago (MercadoPago)
  urlFunciones: 'https://us-central1-contreburger-web.cloudfunctions.net',
};
