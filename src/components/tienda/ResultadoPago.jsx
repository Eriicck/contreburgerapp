import { m } from 'motion/react';
import { Loader2, CircleCheckBig, Clock, CircleX, TriangleAlert } from 'lucide-react';
import { local } from '../../datos-del-local.js';
import { abrirWhatsApp, mensajePagado, pesos } from '../../lib/whatsapp.js';
import { Marca } from '../../lib/iconos.jsx';

// Cartel que aparece cuando el cliente vuelve de MercadoPago.
// "aprobado" sólo se muestra si nuestro servidor le preguntó a MercadoPago y dijo que sí.
export default function ResultadoPago({ resultado, cerrar }) {
  const { estado, paymentId, pedido, total } = resultado;
  const orden = paymentId ? `ORD-${String(paymentId).slice(-6).toUpperCase()}` : '';

  const c = {
    verificando: { Icono: Loader2, fondo: 'bg-crema text-humo', giro: true, titulo: 'Confirmando tu pago…', texto: 'Estamos consultando con MercadoPago. Un momento.' },
    aprobado: { Icono: CircleCheckBig, fondo: 'bg-albahaca text-white', titulo: '¡Pago aprobado!', texto: <>Tu orden <strong>{orden}</strong> está confirmada. Pagaste <strong>{pesos(total)}</strong>.</> },
    pendiente: { Icono: Clock, fondo: 'bg-mostaza text-carbon', titulo: 'Pago pendiente', texto: 'MercadoPago todavía no aprobó el pago. Cuando se acredite, avisanos por WhatsApp con tu comprobante.' },
    rechazado: { Icono: CircleX, fondo: 'bg-ketchup text-white', titulo: 'El pago no se completó', texto: 'No se cobró nada. Podés intentar de nuevo o pagar en efectivo.' },
    desconocido: { Icono: TriangleAlert, fondo: 'bg-mostaza text-carbon', titulo: 'No pudimos confirmar el pago', texto: 'Si MercadoPago te cobró, escribinos por WhatsApp con el número de comprobante.' },
  }[estado];

  const enviar = () => { abrirWhatsApp(mensajePagado({ pedido, orden, paymentId, totalPagado: total })); cerrar(); };
  const avisoSimple = `https://wa.me/${local.whatsapp}?text=${encodeURIComponent(`Hola! Hice un pago por MercadoPago. Comprobante: ${paymentId || '-'}`)}`;

  return (
    <div className="fixed inset-x-0 top-0 z-[60] grid h-[100dvh] place-items-center overflow-y-auto bg-carbon/70 p-4 backdrop-blur-sm">
      <m.div role="dialog" aria-modal="true" aria-label={c.titulo}
        initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className="my-auto w-full max-w-sm rounded-[2rem] bg-papel p-8 text-center text-tinta shadow-2xl bajo:p-6">
        <span className={`mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full ${c.fondo}`}>
          <c.Icono size={36} className={c.giro ? 'animate-spin' : ''} aria-hidden="true" />
        </span>
        <h2 className="titulo text-3xl">{c.titulo}</h2>
        <p className="mt-3 text-humo">{c.texto}</p>
        {paymentId && <p className="mt-4 text-xs text-humo/70">Comprobante MP: {paymentId}</p>}

        {estado === 'aprobado' && pedido ? (
          <button onClick={enviar} className="btn mt-7 h-14 w-full bg-[#25D366] text-white hover:brightness-95"><Marca nombre="whatsapp" size={18} /> Enviar pedido al local</button>
        ) : ['aprobado', 'pendiente', 'desconocido'].includes(estado) ? (
          <a href={avisoSimple} target="_blank" rel="noreferrer" onClick={cerrar} className="btn mt-7 h-14 w-full bg-[#25D366] text-white hover:brightness-95"><Marca nombre="whatsapp" size={18} /> Escribir al local</a>
        ) : null}

        {estado !== 'verificando' && (
          <button onClick={cerrar} className="mt-3 w-full py-2 text-sm font-semibold text-humo hover:text-tinta">Cerrar</button>
        )}
      </m.div>
    </div>
  );
}
