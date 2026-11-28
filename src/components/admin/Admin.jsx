// Panel del dueño: productos, categorías, cinta y delivery.
import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { LazyMotion, domAnimation, AnimatePresence, m } from 'motion/react';
import { UtensilsCrossed, LayoutGrid, Settings2, Calculator, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { db, salir } from '../../lib/firebase.js';
import SoloDueno from '../SoloDueno.jsx';
import Productos from './Productos.jsx';
import Categorias from './Categorias.jsx';
import Ajustes from './Ajustes.jsx';
import { ProveedorAvisos, useAvisos } from './ui.jsx';

const SECCIONES = [
  { id: 'productos', titulo: 'Productos', bajada: 'Precios, fotos y stock del menú.', Icono: UtensilsCrossed },
  { id: 'categorias', titulo: 'Categorías', bajada: 'Cómo se agrupa el menú en la web.', Icono: LayoutGrid },
  { id: 'ajustes', titulo: 'Cinta y delivery', bajada: 'Anuncio de la portada y costo de envío.', Icono: Settings2 },
];

export default function Admin() {
  return (
    <LazyMotion features={domAnimation} strict>
      <ProveedorAvisos>
        <SoloDueno>{usuario => <Panel usuario={usuario} />}</SoloDueno>
      </ProveedorAvisos>
    </LazyMotion>
  );
}

function Panel({ usuario }) {
  const { confirmar } = useAvisos();
  const [seccion, setSeccion] = useState('productos');
  const [menuMovil, setMenuMovil] = useState(false);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ajustes, setAjustes] = useState({});
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fuera = [
      onSnapshot(collection(db, 'products'), s => { setProductos(s.docs.map(d => ({ id: d.id, ...d.data() }))); setCargando(false); }),
      onSnapshot(collection(db, 'categories'), s => setCategorias(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99)))),
      onSnapshot(doc(db, 'settings', 'main_settings'), d => setAjustes(d.data() || {})),
    ];
    return () => fuera.forEach(f => f());
  }, []);

  const cerrarSesion = async () => {
    if (!(await confirmar({ titulo: '¿Cerrar sesión?', boton: 'Cerrar sesión' }))) return;
    await salir();
    window.location.replace('/login');
  };

  const actual = SECCIONES.find(s => s.id === seccion);
  const inicial = (usuario.email || '?')[0].toUpperCase();
  const enlace = 'flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors';

  const barra = (
    <div className="flex h-full flex-col overflow-y-auto p-4">
      <div className="mb-8 flex items-center justify-between px-2 pt-2 bajo:mb-5">
        <a href="/" className="titulo text-xl text-white">CONTRE<span className="text-mostaza">ADMIN</span></a>
        <button onClick={() => setMenuMovil(false)} className="grid h-9 w-9 place-items-center rounded-full text-white/60 hover:bg-white/10 lg:hidden" aria-label="Cerrar menú"><X size={18} /></button>
      </div>
      <p className="etiqueta mb-2 px-3.5 text-white/35">Menú</p>
      <nav className="space-y-1">
        {SECCIONES.map(({ id, titulo, Icono }) => (
          <button key={id} onClick={() => { setSeccion(id); setMenuMovil(false); }} aria-current={seccion === id ? 'page' : undefined}
            className={`${enlace} ${seccion === id ? 'bg-mostaza text-carbon' : 'text-white/65 hover:bg-white/5 hover:text-white'}`}>
            <Icono size={18} /> {titulo}
          </button>
        ))}
      </nav>
      <p className="etiqueta mb-2 mt-8 px-3.5 text-white/35 bajo:mt-5">Herramientas</p>
      <nav className="space-y-1">
        <a href="/calculadora" className={`${enlace} text-white/65 hover:bg-white/5 hover:text-white`}><Calculator size={18} /> Calculadora de costos</a>
        <a href="/" target="_blank" rel="noreferrer" className={`${enlace} text-white/65 hover:bg-white/5 hover:text-white`}><ExternalLink size={18} /> Ver la tienda</a>
      </nav>
      <div className="mt-auto rounded-2xl bg-white/5 p-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mostaza font-bold text-carbon">{inicial}</span>
          <div className="min-w-0"><p className="text-sm font-semibold text-white">Dueño</p><p className="truncate text-xs text-white/50">{usuario.email}</p></div>
        </div>
        <button onClick={cerrarSesion} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-sm font-semibold text-white/70 hover:border-ketchup hover:bg-ketchup hover:text-white"><LogOut size={16} /> Cerrar sesión</button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] bg-crema">
      <aside className="sticky top-0 hidden h-[100dvh] w-72 shrink-0 bg-carbon lg:block">{barra}</aside>

      <AnimatePresence>
        {menuMovil && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <m.div className="absolute inset-0 bg-carbon/60" onClick={() => setMenuMovil(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <m.aside className="absolute inset-y-0 left-0 w-72 bg-carbon" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>{barra}</m.aside>
          </div>
        )}
      </AnimatePresence>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-linea bg-crema/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-[var(--gutter)] py-4 md:py-6 bajo:md:py-4">
            <button onClick={() => setMenuMovil(true)} className="grid h-11 w-11 place-items-center rounded-xl border border-linea bg-white lg:hidden" aria-label="Abrir menú"><Menu size={20} /></button>
            <div>
              <h1 className="titulo text-[clamp(1.75rem,3vw+.5rem,2.5rem)]">{actual.titulo}</h1>
              <p className="hidden text-sm text-humo sm:block">{actual.bajada}</p>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <m.div key={seccion} className="mx-auto max-w-6xl px-[var(--gutter)] py-6 pb-24 md:py-8"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            {seccion === 'productos' && <Productos productos={productos} categorias={categorias} cargando={cargando} />}
            {seccion === 'categorias' && <Categorias categorias={categorias} productos={productos} />}
            {seccion === 'ajustes' && <Ajustes ajustes={ajustes} />}
          </m.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
