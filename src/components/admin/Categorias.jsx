import { useState } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { Plus, Pencil, Trash2, Eye, EyeOff, ChevronUp, ChevronDown, ImageOff, Check, Loader2 } from 'lucide-react';
import { db } from '../../lib/firebase.js';
import { fotoLocal } from '../../lib/menu.js';
import { ICONOS_CATEGORIA, IconoCategoria } from '../../lib/iconos.jsx';
import { Switch, Ventana, ElegirFoto, subirFoto, useAvisos } from './ui.jsx';

export default function Categorias({ categorias, productos }) {
  const { avisar, confirmar } = useAvisos();
  const [editando, setEditando] = useState(null);
  const cuenta = id => productos.filter(p => p.category === id).length;

  const alternar = async (c, campo) => {
    try { await updateDoc(doc(db, 'categories', c.id), { [campo]: !c[campo] }); }
    catch (e) { avisar('No se pudo guardar: ' + e.message, 'error'); }
  };

  const borrar = async c => {
    if (cuenta(c.id) > 0) {
      await confirmar({ titulo: `"${c.label}" tiene productos`, texto: `Tiene ${cuenta(c.id)} producto(s). Pasalos a otra categoría o eliminalos primero.`, boton: 'Entendido' });
      return;
    }
    const ok = await confirmar({ titulo: `¿Eliminar "${c.label}"?`, texto: 'La categoría se borra para siempre.', boton: 'Eliminar', peligro: true });
    if (!ok) return;
    try { await deleteDoc(doc(db, 'categories', c.id)); avisar('Categoría eliminada'); }
    catch (e) { avisar('No se pudo eliminar: ' + e.message, 'error'); }
  };

  // Mueve una categoría y renumera todas (así el orden nunca queda repetido)
  const mover = async (i, d) => {
    const j = i + d;
    if (j < 0 || j >= categorias.length) return;
    const lista = [...categorias];
    [lista[i], lista[j]] = [lista[j], lista[i]];
    const lote = writeBatch(db);
    lista.forEach((c, n) => lote.update(doc(db, 'categories', c.id), { order: n + 1 }));
    try { await lote.commit(); } catch (e) { avisar('No se pudo reordenar: ' + e.message, 'error'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-humo">El orden de acá es el orden en la web. Usá las flechas para moverlas.</p>
        <button onClick={() => setEditando({ label: '', icon: 'burger', image: '' })} className="btn btn-oscuro h-12 px-5"><Plus size={18} /> Nueva categoría</button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {categorias.map((c, i) => (
          <article key={c.id} className={`overflow-hidden rounded-3xl border border-linea bg-white transition-opacity ${c.hidden ? 'opacity-60' : ''}`}>
            <div className="relative aspect-[16/10] bg-crema">
              {c.image ? <img src={fotoLocal(c.image)} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-humo"><ImageOff size={28} /></div>}
              <div className="absolute inset-0 bg-gradient-to-t from-carbon/80 to-transparent" />
              <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white text-sm font-bold">{i + 1}</span>
              <div className="absolute right-3 top-3 flex flex-col gap-1">
                <button onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${c.label}`} className="grid h-8 w-8 place-items-center rounded-full bg-white/90 hover:bg-mostaza disabled:opacity-30"><ChevronUp size={16} /></button>
                <button onClick={() => mover(i, 1)} disabled={i === categorias.length - 1} aria-label={`Bajar ${c.label}`} className="grid h-8 w-8 place-items-center rounded-full bg-white/90 hover:bg-mostaza disabled:opacity-30"><ChevronDown size={16} /></button>
              </div>
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-white">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-mostaza text-carbon"><IconoCategoria clave={c.icon} size={20} /></span>
                <div>
                  <h3 className="titulo text-xl leading-none">{c.label}</h3>
                  <p className="mt-1 text-xs text-white/70">{cuenta(c.id)} productos{c.hidden ? ' · Oculta' : ''}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="flex gap-4">
                <Switch activo={c.outOfStock} cambiar={() => alternar(c, 'outOfStock')} etiqueta="Sin stock" />
                <Switch activo={c.comingSoon} cambiar={() => alternar(c, 'comingSoon')} colorOn="bg-mostaza" etiqueta="Pronto" />
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => alternar(c, 'hidden')} aria-label={c.hidden ? `Mostrar ${c.label}` : `Ocultar ${c.label}`} title={c.hidden ? 'Oculta en la web' : 'Visible en la web'}
                  className={`grid h-10 w-10 place-items-center rounded-xl border ${c.hidden ? 'border-carbon bg-carbon text-white' : 'border-linea hover:border-carbon'}`}>{c.hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                <button onClick={() => setEditando({ ...c })} aria-label={`Editar ${c.label}`} className="grid h-10 w-10 place-items-center rounded-xl border border-linea hover:border-carbon hover:bg-carbon hover:text-white"><Pencil size={16} /></button>
                <button onClick={() => borrar(c)} aria-label={`Eliminar ${c.label}`} className="grid h-10 w-10 place-items-center rounded-xl border border-linea text-humo hover:border-ketchup hover:bg-ketchup hover:text-white"><Trash2 size={16} /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Ventana abierta={!!editando} cerrar={() => setEditando(null)} titulo={editando?.id ? 'Editar categoría' : 'Nueva categoría'} ancho="max-w-lg">
        {editando && <FormCategoria inicial={editando} siguienteOrden={categorias.length + 1} cerrar={() => setEditando(null)} />}
      </Ventana>
    </div>
  );
}

function FormCategoria({ inicial, siguienteOrden, cerrar }) {
  const { avisar } = useAvisos();
  const [c, setC] = useState(inicial);
  const [archivo, setArchivo] = useState(null);
  const [vista, setVista] = useState(fotoLocal(inicial.image));
  const [guardando, setGuardando] = useState(false);

  const guardar = async e => {
    e.preventDefault();
    if (!c.label.trim()) return;
    setGuardando(true);
    try {
      const image = archivo ? await subirFoto(archivo, 'categories') : (c.image || '');
      const datos = { label: c.label.trim(), icon: c.icon || 'burger', image };
      if (c.id) await updateDoc(doc(db, 'categories', c.id), datos);
      else await addDoc(collection(db, 'categories'), { ...datos, order: siguienteOrden });
      avisar('Categoría guardada');
      cerrar();
    } catch (err) { avisar('No se pudo guardar: ' + err.message, 'error'); setGuardando(false); }
  };

  return (
    <form onSubmit={guardar}>
      <div className="space-y-5 p-6">
        <label className="block"><span className="mb-1.5 block text-sm font-semibold">Nombre</span>
          <input required className="campo" placeholder="Ej: Hamburguesas" value={c.label} onChange={e => setC({ ...c, label: e.target.value })} /></label>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Ícono</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {ICONOS_CATEGORIA.map(({ key, label, Icono }) => {
              const activo = c.icon === key;
              return (
                <button key={key} type="button" onClick={() => setC({ ...c, icon: key })} aria-pressed={activo} title={label}
                  className={`relative flex flex-col items-center gap-1.5 rounded-2xl border-2 px-1 py-3 transition-all ${activo ? 'border-mostaza bg-mostaza-3' : 'border-transparent bg-white hover:border-linea'}`}>
                  <Icono size={22} aria-hidden="true" />
                  <span className="text-[10px] font-semibold text-humo">{label}</span>
                  {activo && <Check size={12} strokeWidth={3} className="absolute right-1.5 top-1.5 text-carbon" />}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div>
          <span className="mb-2 block text-sm font-semibold">Foto de portada</span>
          <ElegirFoto vista={vista} alto="aspect-[16/9]" alElegir={f => { setArchivo(f); setVista(URL.createObjectURL(f)); }} />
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
