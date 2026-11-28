import { useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { Megaphone, Bike, Save, Asterisk } from 'lucide-react';
import { db } from '../../lib/firebase.js';
import { sinEmojis } from '../../lib/iconos.jsx';
import { useAvisos } from './ui.jsx';

// Cinta de anuncios de la web y costo del delivery
export default function Ajustes({ ajustes }) {
  const { avisar } = useAvisos();
  const [cinta, setCinta] = useState('');
  const [envio, setEnvio] = useState('');

  useEffect(() => {
    setCinta(ajustes.marqueeText || '');
    setEnvio(ajustes.deliveryCost ?? '');
  }, [ajustes.marqueeText, ajustes.deliveryCost]);

  const guardar = async (datos, ok) => {
    try { await setDoc(doc(db, 'settings', 'main_settings'), datos, { merge: true }); avisar(ok); }
    catch (e) { avisar('No se pudo guardar: ' + e.message, 'error'); }
  };

  const guardarEnvio = () => {
    const costo = Number(envio);
    if (envio === '' || isNaN(costo) || costo < 0) { avisar('Ingresá un monto válido', 'error'); return; }
    guardar({ deliveryCost: costo }, 'Costo de delivery actualizado');
  };


  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Tarjeta Icono={Megaphone} titulo="Cinta de anuncios" texto="La franja amarilla que se desplaza debajo de la portada.">
        <label htmlFor="cinta" className="mb-1.5 block text-sm font-semibold">Texto</label>
        <textarea id="cinta" rows="3" className="campo resize-none" value={cinta} onChange={e => setCinta(e.target.value)} />
        <p className="mb-2 mt-5 text-sm font-semibold">Así se ve</p>
        <div className="overflow-hidden rounded-xl bg-mostaza px-4 py-3 text-carbon">
          <p className="etiqueta flex items-center gap-3 whitespace-nowrap">{sinEmojis(cinta)} <Asterisk size={14} strokeWidth={3} /></p>
        </div>
        <button onClick={() => guardar({ marqueeText: cinta }, 'Cinta actualizada')} className="btn btn-oscuro mt-6 h-12 w-full"><Save size={17} /> Guardar cinta</button>
      </Tarjeta>

      <Tarjeta Icono={Bike} titulo="Costo de delivery" texto="Se suma al total cuando el cliente elige envío (también en MercadoPago).">
        <label htmlFor="envio" className="mb-1.5 block text-sm font-semibold">Precio del envío</label>
        <div className="relative">
          <span className="titulo absolute left-4 top-1/2 -translate-y-1/2 text-xl text-humo">$</span>
          <input id="envio" type="number" min="0" inputMode="numeric" placeholder="1500" className="campo titulo py-4 pl-9 text-2xl" value={envio} onChange={e => setEnvio(e.target.value)} />
        </div>
        <p className="mt-3 text-sm text-humo">Retiro en el local: siempre gratis.</p>
        <button onClick={guardarEnvio} className="btn btn-oscuro mt-6 h-12 w-full"><Save size={17} /> Guardar costo</button>
      </Tarjeta>
    </div>
  );
}

function Tarjeta({ Icono, titulo, texto, children }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-linea bg-white">
      <header className="flex items-start gap-4 border-b border-linea p-6">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-carbon text-mostaza"><Icono size={22} /></span>
        <div><h3 className="titulo text-2xl">{titulo}</h3><p className="mt-1 text-sm text-humo">{texto}</p></div>
      </header>
      <div className="p-6">{children}</div>
    </section>
  );
}
