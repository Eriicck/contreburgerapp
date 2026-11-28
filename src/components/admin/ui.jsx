// Piezas compartidas del panel: interruptor, ventanas, confirmación, avisos y subida de fotos.
import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { X, TriangleAlert, CircleCheck, CircleAlert, ImageUp } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../lib/firebase.js';

export function Switch({ activo, cambiar, colorOn = 'bg-ketchup', etiqueta }) {
  return (
    <label className="inline-flex flex-col items-center gap-1.5">
      <button type="button" role="switch" aria-checked={!!activo} aria-label={etiqueta} onClick={cambiar}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${activo ? colorOn : 'bg-linea'}`}>
        <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${activo ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-humo">{etiqueta}</span>
    </label>
  );
}

/** Ventana centrada con animación. */
export function Ventana({ abierta, cerrar, titulo, ancho = 'max-w-2xl', children }) {
  return (
    <AnimatePresence>
      {abierta && (
        <div className="fixed inset-x-0 top-0 z-50 grid h-[100dvh] place-items-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label={titulo}>
          <m.div className="fixed inset-0 bg-carbon/60 backdrop-blur-sm" onClick={cerrar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <m.div className={`relative my-4 w-full ${ancho} overflow-hidden rounded-3xl bg-papel shadow-2xl`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}>
            <header className="flex items-center justify-between border-b border-linea px-6 py-5">
              <h2 className="titulo text-2xl">{titulo}</h2>
              <button onClick={cerrar} className="grid h-10 w-10 place-items-center rounded-full border border-linea bg-white hover:bg-carbon hover:text-white" aria-label="Cerrar"><X size={18} /></button>
            </header>
            {children}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Avisos y confirmaciones (reemplazan alert() y confirm()) ---------- */
const Contexto = createContext(null);
export const useAvisos = () => useContext(Contexto);

export function ProveedorAvisos({ children }) {
  const [aviso, setAviso] = useState(null);
  const [pregunta, setPregunta] = useState(null);

  const avisar = useCallback((texto, tipo = 'ok') => {
    const id = Date.now();
    setAviso({ id, texto, tipo });
    setTimeout(() => setAviso(a => (a?.id === id ? null : a)), 3500);
  }, []);

  const confirmar = useCallback((opciones) => new Promise(resolver => setPregunta({ ...opciones, resolver })), []);
  const responder = valor => { pregunta?.resolver(valor); setPregunta(null); };

  return (
    <Contexto.Provider value={{ avisar, confirmar }}>
      {children}

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {aviso && (
            <m.div key={aviso.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
              className="flex items-center gap-3 rounded-full bg-carbon py-2.5 pl-2.5 pr-5 text-sm font-semibold text-white shadow-2xl">
              <span className={`grid h-7 w-7 place-items-center rounded-full ${aviso.tipo === 'error' ? 'bg-ketchup' : 'bg-albahaca'}`}>
                {aviso.tipo === 'error' ? <CircleAlert size={16} /> : <CircleCheck size={16} />}
              </span>
              {aviso.texto}
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {pregunta && (
          <div className="fixed inset-0 z-[80] grid place-items-center p-4" role="alertdialog" aria-modal="true" aria-label={pregunta.titulo}>
            <m.div className="fixed inset-0 bg-carbon/60 backdrop-blur-sm" onClick={() => responder(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <m.div className="relative w-full max-w-sm rounded-3xl bg-papel p-7 text-center shadow-2xl"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
              <span className={`mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full ${pregunta.peligro ? 'bg-ketchup/10 text-ketchup' : 'bg-mostaza-3 text-carbon'}`}><TriangleAlert size={26} /></span>
              <h3 className="titulo text-2xl">{pregunta.titulo}</h3>
              {pregunta.texto && <p className="mt-2 text-humo">{pregunta.texto}</p>}
              <div className="mt-7 grid grid-cols-2 gap-3">
                <button onClick={() => responder(false)} className="btn h-12 border border-linea bg-white hover:bg-crema">Cancelar</button>
                <button autoFocus onClick={() => responder(true)} className={`btn h-12 text-white ${pregunta.peligro ? 'bg-ketchup hover:brightness-110' : 'bg-carbon hover:bg-black'}`}>{pregunta.boton || 'Confirmar'}</button>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </Contexto.Provider>
  );
}

/** Achica la foto en el navegador (máx. 1400 px, formato webp) y la sube a Firebase Storage. */
export async function subirFoto(archivo, carpeta) {
  if (!archivo.type.startsWith('image/')) throw new Error('El archivo no es una imagen.');
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, 1400 / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(r => canvas.toBlob(r, 'image/webp', 0.8));
  const nombre = archivo.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const destino = ref(storage, `${carpeta}/${Date.now()}_${nombre}.webp`);
  await uploadBytes(destino, blob, { contentType: 'image/webp' });
  return getDownloadURL(destino);
}

/** Selector de foto con vista previa. */
export function ElegirFoto({ vista, alElegir, alto = 'aspect-[4/3]' }) {
  return (
    <label className={`group relative flex ${alto} w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-linea bg-white transition-colors hover:border-mostaza`}>
      {vista ? <img src={vista} alt="Vista previa" className="h-full w-full object-cover" /> : null}
      <span className={`absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-semibold transition-opacity ${vista ? 'bg-carbon/55 text-white opacity-0 group-hover:opacity-100' : 'text-humo'}`}>
        <ImageUp size={26} strokeWidth={1.8} aria-hidden="true" /> {vista ? 'Cambiar foto' : 'Subir foto'}
      </span>
      <input type="file" accept="image/*" className="sr-only" onChange={e => { const f = e.target.files[0]; if (f) alElegir(f); }} />
    </label>
  );
}
