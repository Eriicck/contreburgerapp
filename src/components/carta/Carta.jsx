// La carta: el menú completo ordenado por categoría, con estética de carta impresa.
// Comparte el pedido con la página principal (usePedido), así el carrito es el mismo.
import { useEffect, useMemo, useRef, useState } from 'react';
import { LazyMotion, domAnimation, m, AnimatePresence } from 'motion/react';
import { Plus, Minus, Clock, PackageX } from 'lucide-react';
import CapaPedido from '../tienda/CapaPedido.jsx';
import { usePedido } from '../tienda/usePedido.js';
import { IconoCategoria } from '../../lib/iconos.jsx';
import { pesos } from '../../lib/whatsapp.js';

export default function Carta({ menuInicial }) {
  const pedido = usePedido(menuInicial);
  const { categoriasVisibles, productosVisibles } = pedido;
  const [activa, setActiva] = useState(categoriasVisibles[0]?.id);
  const indice = useRef(null);

  // Secciones con sus platos, en el orden del panel
  const secciones = useMemo(() => categoriasVisibles
    .map(c => ({ ...c, platos: productosVisibles.filter(p => p.category === c.id) }))
    .filter(s => s.platos.length > 0), [categoriasVisibles, productosVisibles]);

  // Marca en el índice la sección que se está viendo
  useEffect(() => {
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(e => { if (e.isIntersecting) setActiva(e.target.dataset.seccion); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('[data-seccion]').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [secciones]);

  // El botón activo del índice siempre queda a la vista (en celular el índice se desliza).
  // Sólo se mueve el índice de costado: la página no se toca.
  useEffect(() => {
    const fila = indice.current?.firstElementChild;
    const boton = fila?.querySelector(`[data-ir="${activa}"]`);
    if (fila && boton && fila.scrollWidth > fila.clientWidth) {
      fila.scrollTo({ left: boton.offsetLeft - (fila.clientWidth - boton.clientWidth) / 2, behavior: 'smooth' });
    }
  }, [activa]);

  // Si se llegó con una sección en el link (/carta#tequenos), ir ahí
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const destino = id && document.getElementById(id);
    if (destino) requestAnimationFrame(() => destino.scrollIntoView({ block: 'start', behavior: 'instant' }));
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      {/* Índice de categorías */}
      <nav ref={indice} aria-label="Secciones de la carta" className="sticky top-[var(--enc)] z-30 border-y border-white/10 bg-carbon/90 backdrop-blur-xl print:hidden">
        <div className="contenedor scrollbar-hide flex gap-1 overflow-x-auto py-2.5 md:justify-center">
          {secciones.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} data-ir={s.id} aria-current={activa === s.id ? 'true' : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${activa === s.id ? 'bg-mostaza text-carbon' : 'text-crema/60 hover:text-crema'}`}>
              <span className="tabular-nums opacity-60">{String(i + 1).padStart(2, '0')}</span> {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="contenedor pb-[calc(var(--seccion)+3rem)]">
        {secciones.map((s, i) => (
          <section key={s.id} id={s.id} data-seccion={s.id} className="scroll-mt-[calc(var(--enc)+4.5rem)] pt-[var(--seccion)]" aria-labelledby={`titulo-${s.id}`}>
            {/* Encabezado de la sección */}
            <header className="mb-[clamp(1.5rem,5svh,3rem)] grid grid-cols-[auto_1fr] items-end gap-x-5 gap-y-3 md:grid-cols-[auto_1fr_auto]" data-reveal="fade">
              <span className="titulo text-[clamp(3rem,8vw,6rem)] leading-none text-mostaza/90 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <div className="pb-2">
                <p className="etiqueta mb-2 flex items-center gap-2 text-crema/50"><IconoCategoria clave={s.icon} size={14} className="text-mostaza" /> Contreburger</p>
                <h2 id={`titulo-${s.id}`} className="titulo text-[clamp(2rem,5vw,3.75rem)] text-crema">{s.label}</h2>
              </div>
              {(s.outOfStock || s.comingSoon) && (
                <p className="col-span-2 inline-flex items-center gap-2 self-center justify-self-start rounded-full border border-mostaza/40 px-4 py-2 text-sm font-semibold text-mostaza md:col-span-1">
                  {s.comingSoon ? <><Clock size={15} aria-hidden="true" /> Muy pronto</> : <><PackageX size={15} aria-hidden="true" /> Sin stock hoy</>}
                </p>
              )}
              <div className="col-span-full h-px bg-gradient-to-r from-mostaza/60 via-crema/15 to-transparent" />
            </header>

            {/* Platos */}
            <ul className="grid gap-x-16 gap-y-2 lg:grid-cols-2">
              {s.platos.map((p, j) => (
                <Plato key={p.id} plato={p} indice={j} cantidad={pedido.cantidadDe(p.id)} agregar={pedido.agregar} cambiar={pedido.cambiarCantidad}
                  noDisponible={p.outOfStock || p.comingSoon || s.outOfStock || s.comingSoon} pronto={(p.comingSoon || s.comingSoon) && !p.outOfStock} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <CapaPedido pedido={pedido} />
    </LazyMotion>
  );
}

function Plato({ plato, indice, cantidad, agregar, cambiar, noDisponible, pronto }) {
  const enPedido = cantidad > 0;
  return (
    <li data-reveal="fade" style={{ '--d': `${(indice % 2) * 0.08}s` }}
      className={`group flex gap-4 rounded-3xl p-3 transition-colors md:gap-5 md:p-4 ${enPedido ? 'bg-white/[.06]' : 'hover:bg-white/[.03]'}`}>
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-carbon-2 md:h-24 md:w-24">
        <img src={plato.image} alt="" loading="lazy" decoding="async" draggable="false"
          className={`h-full w-full object-cover transition-transform duration-700 ${noDisponible ? 'grayscale brightness-50' : 'group-hover:scale-110'}`} />
      </div>

      <div className="min-w-0 flex-1 py-1">
        {/* Nombre ····· precio */}
        <div className="flex items-baseline gap-3">
          <h3 className={`titulo text-[clamp(1.15rem,1.4vw+.6rem,1.45rem)] leading-tight ${noDisponible ? 'text-crema/40' : 'text-crema'}`}>{plato.name}</h3>
          <span className="mb-1.5 min-w-6 flex-1 border-b-2 border-dotted border-crema/20" aria-hidden="true" />
          <span className={`titulo shrink-0 text-xl tabular-nums ${noDisponible ? 'text-crema/30 line-through decoration-1' : 'text-mostaza'}`}>{pesos(plato.price)}</span>
        </div>
        {plato.description && <p className="mt-1.5 text-sm leading-relaxed text-crema/55">{plato.description}</p>}

        <div className="mt-3 flex items-center gap-3 print:hidden">
          {noDisponible ? (
            <span className="etiqueta inline-flex items-center gap-1.5 text-[10px] text-crema/45">
              {pronto ? <><Clock size={12} aria-hidden="true" /> Muy pronto</> : <><PackageX size={12} aria-hidden="true" /> Sin stock hoy</>}
            </span>
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              {enPedido ? (
                <m.div key="cantidad" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1 rounded-full bg-mostaza p-1 text-carbon" role="group" aria-label={`Cantidad de ${plato.name}`}>
                  <button onClick={() => cambiar(plato.id, -1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-carbon/10" aria-label="Quitar uno"><Minus size={15} /></button>
                  <span className="min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">{cantidad}</span>
                  <button onClick={() => cambiar(plato.id, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-carbon text-mostaza hover:bg-black" aria-label="Agregar uno"><Plus size={15} /></button>
                </m.div>
              ) : (
                <m.button key="agregar" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  onClick={() => agregar(plato)} aria-label={`Agregar ${plato.name} al pedido`}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-crema/20 px-4 text-sm font-semibold text-crema transition-colors hover:border-mostaza hover:bg-mostaza hover:text-carbon">
                  <Plus size={16} strokeWidth={2.5} aria-hidden="true" /> Agregar
                </m.button>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </li>
  );
}
