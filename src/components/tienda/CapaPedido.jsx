// Lo que flota sobre la página: barra "Ver mi pedido", aviso al agregar,
// panel del pedido (carrito + checkout) y resultado de MercadoPago.
import { m, AnimatePresence } from 'motion/react';
import { ShoppingBag, ArrowRight, Check } from 'lucide-react';
import Panel from './Panel.jsx';
import ResultadoPago from './ResultadoPago.jsx';
import { pesos } from '../../lib/whatsapp.js';

export default function CapaPedido({ pedido }) {
  const p = pedido;
  return (
    <>
      <AnimatePresence>
        {p.unidades > 0 && !p.panelAbierto && (
          <m.div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:bottom-4 md:left-auto md:right-6 md:px-0"
            initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
            <button onClick={p.abrirPanel} className="flex w-full items-center gap-4 rounded-full bg-carbon py-2.5 pl-2.5 pr-6 text-white shadow-[0_20px_50px_-15px_rgb(17_14_12/.7)] ring-1 ring-white/10 transition-transform hover:-translate-y-0.5 md:w-auto">
              <span className="relative grid h-11 w-11 place-items-center rounded-full bg-mostaza text-carbon">
                <ShoppingBag size={19} aria-hidden="true" />
                <m.span key={p.unidades} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-carbon">{p.unidades}</m.span>
              </span>
              <span className="flex-1 text-left text-sm font-semibold">Ver mi pedido</span>
              <span className="titulo text-lg tabular-nums">{pesos(p.subtotal)}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </m.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[45] flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {p.aviso && (
            <m.div key={p.aviso.id} initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }}
              className="flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-sm font-semibold text-tinta shadow-[0_15px_40px_-15px_rgb(17_14_12/.5)]">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-albahaca text-white"><Check size={15} strokeWidth={3} /></span>
              {p.aviso.texto}
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <Panel
        abierto={p.panelAbierto} paso={p.paso} setPaso={p.setPaso} cerrar={() => p.setPanelAbierto(false)}
        carrito={p.carrito} subtotal={p.subtotal} envio={p.envio}
        cambiarCantidad={p.cambiarCantidad} cambiarNota={p.cambiarNota} quitar={p.quitar}
        datos={p.datos} setDatos={p.setDatos} procesando={p.procesando} error={p.error} confirmar={p.confirmar}
        reabrirWhatsApp={p.reabrirWhatsApp} nuevoPedido={p.nuevoPedido}
      />

      <AnimatePresence>
        {p.resultadoPago && <ResultadoPago resultado={p.resultadoPago} cerrar={() => p.setResultadoPago(null)} />}
      </AnimatePresence>
    </>
  );
}
