import { useState } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { Search, Plus, Pencil, Trash2, Package, CircleCheck, PackageX, Clock, Star, Loader2, ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import { db } from '../../lib/firebase.js';
import { fotoLocal } from '../../lib/menu.js';
import { IconoCategoria } from '../../lib/iconos.jsx';
import { Switch, Ventana, ElegirFoto, subirFoto, useAvisos } from './ui.jsx';

const POR_PAGINA = 8;
const pesos = n => '$' + Number(n || 0).toLocaleString('es-AR');

export default function Productos({ productos, categorias, cargando }) {
  const { avisar, confirmar } = useAvisos();
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('all');
  const [pagina, setPagina] = useState(1);
  const [editando, setEditando] = useState(null);

  const cat = id => categorias.find(c => c.id === id);
  const filtrados = productos.filter(p =>
    (p.name || '').toLowerCase().includes(busqueda.toLowerCase()) && (filtro === 'all' || p.category === filtro));
  const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const stats = [
    { Icono: Package, texto: 'Productos', valor: productos.length, color: 'bg-carbon text-mostaza' },
    { Icono: CircleCheck, texto: 'Disponibles', valor: productos.filter(p => !p.outOfStock && !p.comingSoon).length, color: 'bg-albahaca/10 text-albahaca' },
    { Icono: PackageX, texto: 'Sin stock', valor: productos.filter(p => p.outOfStock).length, color: 'bg-ketchup/10 text-ketchup' },
    { Icono: Clock, texto: 'Próximamente', valor: productos.filter(p => p.comingSoon).length, color: 'bg-mostaza-3 text-carbon' },
    { Icono: Star, texto: 'Destacados', valor: productos.filter(p => p.featured).length, color: 'bg-albahaca/10 text-albahaca' },
  ];

  const alternar = async (p, campo) => {
    try { await updateDoc(doc(db, 'products', p.id), { [campo]: !p[campo] }); }
    catch (e) { avisar('No se pudo guardar: ' + e.message, 'error'); }
  };
  const borrar = async p => {
    const ok = await confirmar({ titulo: `¿Eliminar "${p.name}"?`, texto: 'Se borra del menú para siempre.', boton: 'Eliminar', peligro: true });
    if (!ok) return;
    try { await deleteDoc(doc(db, 'products', p.id)); avisar('Producto eliminado'); }
    catch (e) { avisar('No se pudo eliminar: ' + e.message, 'error'); }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(({ Icono, texto, valor, color }) => (
          <div key={texto} className="flex items-center gap-4 rounded-2xl border border-linea bg-white p-4">
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${color}`}><Icono size={20} /></span>
            <div><p className="titulo text-2xl leading-none">{valor}</p><p className="mt-1 text-xs font-semibold text-humo">{texto}</p></div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative md:w-80">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-humo" />
          <input type="search" placeholder="Buscar producto" aria-label="Buscar producto" className="campo rounded-full pl-11"
            value={busqueda} onChange={e => { setBusqueda(e.target.value); setPagina(1); }} />
        </div>
        <button onClick={() => setEditando({ name: '', price: '', category: categorias[0]?.id || '', description: '', image: '' })} className="btn btn-oscuro h-12 px-5">
          <Plus size={18} /> Nuevo producto
        </button>
      </div>

      <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filtrar por categoría">
        {[{ id: 'all', label: 'Todos' }, ...categorias].map(c => {
          const activo = filtro === c.id;
          const cuenta = c.id === 'all' ? productos.length : productos.filter(p => p.category === c.id).length;
          return (
            <button key={c.id} onClick={() => { setFiltro(c.id); setPagina(1); }} aria-pressed={activo}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all ${activo ? 'border-carbon bg-carbon text-white' : 'border-linea bg-white text-humo hover:border-carbon hover:text-tinta'}`}>
              {c.id !== 'all' && <IconoCategoria clave={c.icon} size={15} className={activo ? 'text-mostaza' : ''} />}
              {c.label}
              <span className={`rounded-full px-1.5 text-xs ${activo ? 'bg-white/15' : 'bg-crema'}`}>{cuenta}</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl border border-linea bg-white">
        {cargando ? (
          <div className="flex flex-col items-center gap-3 p-16 text-humo"><Loader2 size={28} className="animate-spin text-mostaza" /> Cargando productos…</div>
        ) : visibles.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-16 text-center text-humo"><SearchX size={30} strokeWidth={1.5} /> No hay productos {filtro !== 'all' ? 'en esta categoría' : 'con ese nombre'}.</div>
        ) : (
          <ul className="divide-y divide-linea">
            {visibles.map(p => {
              const c = cat(p.category);
              return (
                <li key={p.id} className="flex flex-col gap-4 p-4 transition-colors hover:bg-crema/50 md:flex-row md:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <img src={fotoLocal(p.image)} alt="" className="h-16 w-16 shrink-0 rounded-2xl bg-crema object-cover" />
                    <div className="min-w-0">
                      <p className="truncate font-bold">{p.name}</p>
                      <p className="truncate text-sm text-humo">{p.description || 'Sin descripción'}</p>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-humo"><IconoCategoria clave={c?.icon} size={13} /> {c?.label || 'Sin categoría'}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 md:flex-nowrap md:justify-end">
                    <p className="titulo w-24 text-xl md:text-right">{pesos(p.price)}</p>
                    <div className="flex gap-4">
                      <Switch activo={p.outOfStock} cambiar={() => alternar(p, 'outOfStock')} etiqueta="Sin stock" />
                      <Switch activo={p.comingSoon} cambiar={() => alternar(p, 'comingSoon')} colorOn="bg-mostaza" etiqueta="Pronto" />
                      <Switch activo={p.featured} cambiar={() => alternar(p, 'featured')} colorOn="bg-albahaca" etiqueta="Destacado" />
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditando(p)} aria-label={`Editar ${p.name}`} className="grid h-10 w-10 place-items-center rounded-xl border border-linea hover:border-carbon hover:bg-carbon hover:text-white"><Pencil size={16} /></button>
                      <button onClick={() => borrar(p)} aria-label={`Eliminar ${p.name}`} className="grid h-10 w-10 place-items-center rounded-xl border border-linea text-humo hover:border-ketchup hover:bg-ketchup hover:text-white"><Trash2 size={16} /></button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {paginas > 1 && (
        <div className="flex items-center justify-between">
          <button onClick={() => setPagina(p => Math.max(p - 1, 1))} disabled={pagina === 1} className="btn h-11 border border-linea bg-white px-4 text-sm disabled:opacity-40"><ChevronLeft size={16} /> Anterior</button>
          <span className="text-sm text-humo">Página <strong className="text-tinta">{pagina}</strong> de {paginas}</span>
          <button onClick={() => setPagina(p => Math.min(p + 1, paginas))} disabled={pagina === paginas} className="btn h-11 border border-linea bg-white px-4 text-sm disabled:opacity-40">Siguiente <ChevronRight size={16} /></button>
        </div>
      )}

      <Ventana abierta={!!editando} cerrar={() => setEditando(null)} titulo={editando?.id ? 'Editar producto' : 'Nuevo producto'}>
        {editando && <FormProducto inicial={editando} categorias={categorias} cerrar={() => setEditando(null)} />}
      </Ventana>
    </div>
  );
}

function FormProducto({ inicial, categorias, cerrar }) {
  const { avisar } = useAvisos();
  const [p, setP] = useState(inicial);
  const [archivo, setArchivo] = useState(null);
  const [vista, setVista] = useState(fotoLocal(inicial.image));
  const [guardando, setGuardando] = useState(false);

  const guardar = async e => {
    e.preventDefault();
    setGuardando(true);
    try {
      const image = archivo ? await subirFoto(archivo, 'products') : p.image;
      const datos = {
        name: p.name.trim(), price: Number(p.price), category: p.category,
        description: (p.description || '').trim(), image: image || '',
        outOfStock: !!p.outOfStock, comingSoon: !!p.comingSoon, featured: !!p.featured,
      };
      if (p.id) await updateDoc(doc(db, 'products', p.id), datos);
      else await addDoc(collection(db, 'products'), datos);
      avisar('Producto guardado. Ya se ve en la web.');
      cerrar();
    } catch (err) { avisar('No se pudo guardar: ' + err.message, 'error'); setGuardando(false); }
  };

  return (
    <form onSubmit={guardar}>
      <div className="grid gap-6 p-6 md:grid-cols-[220px_1fr]">
        <div>
          <span className="mb-2 block text-sm font-semibold">Foto</span>
          <ElegirFoto vista={vista} alto="aspect-square" alElegir={f => { setArchivo(f); setVista(URL.createObjectURL(f)); }} />
          <p className="mt-2 text-xs text-humo">Se achica sola antes de subirse.</p>
        </div>
        <div className="space-y-4">
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Nombre</span>
            <input required className="campo" value={p.name} onChange={e => setP({ ...p, name: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">Precio</span>
              <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-humo">$</span>
                <input required type="number" min="0" step="1" inputMode="numeric" className="campo pl-8" value={p.price} onChange={e => setP({ ...p, price: e.target.value })} /></div></label>
            <label className="block"><span className="mb-1.5 block text-sm font-semibold">Categoría</span>
              <select className="campo" value={p.category} onChange={e => setP({ ...p, category: e.target.value })}>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select></label>
          </div>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Descripción</span>
            <textarea rows="4" className="campo resize-none" value={p.description} onChange={e => setP({ ...p, description: e.target.value })} /></label>
        </div>
      </div>
      <footer className="flex justify-end gap-3 border-t border-linea bg-crema/60 px-6 py-4">
        <button type="button" onClick={cerrar} className="btn h-12 border border-linea bg-white px-6 hover:bg-crema">Cancelar</button>
        <button type="submit" disabled={guardando} className="btn btn-marca h-12 px-8 disabled:opacity-60">
          {guardando ? <><Loader2 size={18} className="animate-spin" /> Guardando…</> : 'Guardar'}
        </button>
      </footer>
    </form>
  );
}
