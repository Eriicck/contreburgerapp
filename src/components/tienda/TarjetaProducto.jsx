import { m, AnimatePresence } from 'motion/react';
import { Plus, Minus, Clock, PackageX } from 'lucide-react';
import { pesos } from '../../lib/whatsapp.js';
import { IconoCategoria } from '../../lib/iconos.jsx';

export default function TarjetaProducto({ producto, categoria, cantidad, agregar, cambiar, indice }) {
  const sinStock = producto.outOfStock;
  const pronto = producto.comingSoon && !sinStock;
  const noDisponible = sinStock || pronto;
  const enPedido = cantidad > 0;

  return (
    <article
      data-reveal="zoom"
      style={{ '--d': `${(indice % 4) * 0.07}s` }}
      className={`group relative flex h-full flex-col rounded-[1.75rem] bg-white p-2 ring-1 transition-all duration-500 ${enPedido ? 'ring-2 ring-mostaza' : 'ring-linea'} ${noDisponible ? '' : 'hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(17_14_12/.4)]'}`}
    >
      {/* Foto */}
      <div className="relative aspect-[5/4] max-h-[45svh] overflow-hidden rounded-[1.35rem] bg-crema">
        <img
          src={producto.image}
          alt={producto.name}
          loading="lazy"
          decoding="async"
          width="600"
          height="480"
          draggable="false"
          className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-suave)] ${noDisponible ? 'brightness-[.65]' : 'group-hover:scale-[1.07]'} ${sinStock ? 'grayscale' : ''}`}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-carbon/35 to-transparent" />

        {categoria && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 py-1.5 pl-2 pr-3 text-[11px] font-semibold text-tinta backdrop-blur">
            <IconoCategoria clave={categoria.icon} size={13} className="text-mostaza" /> {categoria.label}
          </span>
        )}

        {/* Precio tipo etiqueta */}
        <span className={`titulo absolute bottom-3 right-3 -rotate-3 rounded-2xl px-3.5 py-2 text-xl tabular-nums shadow-[0_10px_25px_-10px_rgb(17_14_12/.6)] transition-transform duration-500 ${noDisponible ? 'bg-white/85 text-humo line-through decoration-1' : 'bg-mostaza text-carbon group-hover:rotate-0 group-hover:scale-105'}`}>
          {pesos(producto.price)}
        </span>

        {noDisponible && (
          <span className={`etiqueta absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] backdrop-blur-md ${pronto ? 'bg-mostaza text-carbon' : 'bg-carbon/85 text-white'}`}>
            {pronto ? <><Clock size={12} aria-hidden="true" /> Muy pronto</> : <><PackageX size={12} aria-hidden="true" /> Sin stock hoy</>}
          </span>
        )}
      </div>

      {/* Texto */}
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <h3 className={`titulo text-[1.45rem] leading-[1.05] ${noDisponible ? 'text-humo' : ''}`}>{producto.name}</h3>
        {producto.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-humo" title={producto.description}>{producto.description}</p>
        )}
      </div>

      {/* Acción */}
      <div className="h-12">
        {noDisponible ? (
          <div className="flex h-full items-center justify-center rounded-[1.1rem] bg-crema text-sm font-semibold text-humo">
            {pronto ? 'Muy pronto en la carta' : 'Volvemos pronto'}
          </div>
        ) : (
          <AnimatePresence mode="popLayout" initial={false}>
            {enPedido ? (
              <m.div key="cantidad" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                className="flex h-12 items-center justify-between rounded-[1.1rem] bg-carbon p-1 text-white" role="group" aria-label={`Cantidad de ${producto.name}`}>
                <button onClick={() => cambiar(producto.id, -1)} className="grid h-10 w-10 place-items-center rounded-[0.85rem] transition-colors hover:bg-white/15" aria-label="Quitar uno"><Minus size={17} aria-hidden="true" /></button>
                <span className="text-sm font-semibold" aria-live="polite"><span className="titulo text-lg tabular-nums text-mostaza">{cantidad}</span> en tu pedido</span>
                <button onClick={() => cambiar(producto.id, 1)} className="grid h-10 w-10 place-items-center rounded-[0.85rem] bg-mostaza text-carbon transition-colors hover:bg-mostaza-2" aria-label="Agregar uno"><Plus size={17} aria-hidden="true" /></button>
              </m.div>
            ) : (
              <m.button key="agregar" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                onClick={() => agregar(producto)} aria-label={`Agregar ${producto.name} al pedido`}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[1.1rem] bg-crema text-sm font-bold transition-colors hover:bg-carbon hover:text-white">
                <Plus size={17} strokeWidth={2.5} aria-hidden="true" /> Agregar al pedido
              </m.button>
            )}
          </AnimatePresence>
        )}
      </div>
    </article>
  );
}
