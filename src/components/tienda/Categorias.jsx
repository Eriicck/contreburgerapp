import { ArrowUpRight, Clock, PackageX } from 'lucide-react';
import { IconoCategoria } from '../../lib/iconos.jsx';

export default function Categorias({ categorias, elegir }) {
  return (
    <section id="categorias" className="seccion-y bg-carbon text-white" aria-labelledby="titulo-categorias">
      <div className="contenedor">
        <div className="mb-[clamp(1.75rem,5svh,3rem)] flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="etiqueta mb-4 text-mostaza" data-reveal="fade">Categorías</p>
            <h2 id="titulo-categorias" className="titulo t-seccion" data-reveal="fade" style={{ '--d': '.1s' }}>
              ¿Qué te provoca <span className="text-mostaza">hoy?</span>
            </h2>
          </div>
          <button onClick={() => elegir('all')} className="group inline-flex items-center gap-2 self-start text-sm font-semibold text-white/60 transition-colors hover:text-white md:self-auto" data-reveal="fade">
            Ver la carta <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>

        <div className="scrollbar-hide -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-5">
          {categorias.map((cat, i) => {
            const noDisponible = cat.outOfStock || cat.comingSoon;
            return (
              <button
                key={cat.id}
                onClick={() => !noDisponible && elegir(cat.id)}
                aria-disabled={noDisponible}
                aria-label={`${cat.label}${cat.comingSoon ? ', muy pronto' : cat.outOfStock ? ', sin stock hoy' : ''}`}
                data-reveal="cortina"
                style={{ '--d': `${(i % 5) * 0.08}s` }}
                className={`group relative aspect-[3/4] w-[min(70vw,42svh)] shrink-0 snap-start overflow-hidden rounded-3xl text-left sm:w-[min(42vw,42svh)] md:aspect-auto md:h-[clamp(15rem,55svh,27rem)] md:w-auto ${noDisponible ? 'cursor-default' : ''}`}
              >
                <img src={cat.image} alt="" loading="lazy" decoding="async" draggable="false"
                  className={`asentar absolute inset-0 h-full w-full object-cover ${noDisponible ? 'grayscale brightness-50' : ''}`} />
                <div className={`absolute inset-0 bg-gradient-to-t from-carbon via-carbon/30 to-transparent transition-opacity duration-500 ${noDisponible ? '' : 'group-hover:opacity-80'}`} />
                <div className={`absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10 transition-all duration-500 ${noDisponible ? '' : 'group-hover:ring-2 group-hover:ring-mostaza'}`} />

                <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-mostaza backdrop-blur-md">
                  <IconoCategoria clave={cat.icon} size={20} />
                </span>
                {!noDisponible && (
                  <span className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-carbon transition-all duration-500 group-hover:rotate-45 group-hover:bg-mostaza">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                )}
                {noDisponible && (
                  <span className={`etiqueta absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] backdrop-blur-md ${cat.comingSoon ? 'bg-mostaza/90 text-carbon' : 'bg-white/15 text-white'}`}>
                    {cat.comingSoon ? <><Clock size={12} aria-hidden="true" /> Muy pronto</> : <><PackageX size={12} aria-hidden="true" /> Sin stock</>}
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="titulo break-words text-2xl leading-none lg:text-xl xl:text-[1.6rem]">{cat.label}</h3>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
