// Inicio = la vidriera: categorías + "Los más pedidos" + entrada a la carta completa.
// El menú completo vive en /carta. El pedido (carrito, checkout, MercadoPago) es el mismo
// en las dos páginas: está en usePedido.js.
import { useMemo } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import { BookOpen, ArrowRight } from 'lucide-react';
import Categorias from './Categorias.jsx';
import TarjetaProducto from './TarjetaProducto.jsx';
import CapaPedido from './CapaPedido.jsx';
import { usePedido } from './usePedido.js';
import { IconoCategoria } from '../../lib/iconos.jsx';

const MAXIMO = 8;

export default function Tienda({ menuInicial }) {
  const pedido = usePedido(menuInicial);
  const { menu, categoriasVisibles, productosVisibles } = pedido;

  const categoriaDe = useMemo(() => Object.fromEntries(menu.categorias.map(c => [c.id, c])), [menu]);

  // Los que el dueño marcó como "Destacado" en el panel. Si no marcó ninguno, los primeros disponibles.
  const destacados = useMemo(() => {
    const disponibles = productosVisibles.filter(p => !p.outOfStock && !p.comingSoon);
    const marcados = productosVisibles.filter(p => p.featured);
    return (marcados.length ? marcados : disponibles.slice(0, 4)).slice(0, MAXIMO);
  }, [productosVisibles]);

  const irALaCarta = id => { window.location.href = id && id !== 'all' ? `/carta#${id}` : '/carta'; };

  return (
    <LazyMotion features={domAnimation} strict>
      <Categorias categorias={categoriasVisibles} elegir={irALaCarta} />

      <section id="destacados" className="bg-crema pb-[calc(var(--seccion)+3rem)] pt-[var(--seccion)]" aria-labelledby="titulo-destacados">
        <div className="contenedor">
          <div className="mb-[clamp(1.5rem,5svh,3rem)]">
            <p className="etiqueta mb-4 text-humo" data-reveal="fade">Los más pedidos</p>
            <h2 id="titulo-destacados" className="titulo t-seccion" data-reveal="fade" style={{ '--d': '.1s' }}>Hecho para <span className="text-mostaza">disfrutar.</span></h2>
          </div>

          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {destacados.map((p, i) => (
              <TarjetaProducto key={p.id} producto={p} indice={i} categoria={categoriaDe[p.category]}
                cantidad={pedido.cantidadDe(p.id)} agregar={pedido.agregar} cambiar={pedido.cambiarCantidad} />
            ))}
          </div>

          {/* Entrada a la carta completa */}
          <a href="/carta" data-reveal="zoom"
            className="group relative mt-[clamp(2.5rem,7svh,4.5rem)] flex flex-col gap-8 overflow-hidden rounded-[2rem] bg-carbon p-[clamp(1.5rem,4vw,3rem)] text-crema md:flex-row md:items-center md:justify-between">
            <div className="grano pointer-events-none absolute inset-0 opacity-[.06] mix-blend-overlay" aria-hidden="true" />
            <div className="relative">
              <p className="etiqueta mb-3 flex items-center gap-2 text-mostaza"><BookOpen size={14} aria-hidden="true" /> {productosVisibles.length} productos · {categoriasVisibles.length} secciones</p>
              <p className="titulo text-[clamp(2.25rem,5vw,4rem)]">La carta <span className="text-mostaza">completa.</span></p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-hidden="true">
                {categoriasVisibles.map(c => (
                  <li key={c.id} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-crema/70">
                    <IconoCategoria clave={c.icon} size={13} className="text-mostaza" /> {c.label}
                  </li>
                ))}
              </ul>
            </div>
            <span className="btn btn-marca relative h-14 shrink-0 self-start px-8 text-base md:self-auto">
              Ver la carta <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </a>
        </div>
      </section>

      <CapaPedido pedido={pedido} />
    </LazyMotion>
  );
}
