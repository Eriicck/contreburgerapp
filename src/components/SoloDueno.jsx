// Envoltorio para pantallas privadas: muestra el contenido sólo si entró el dueño.
// (Es la "recepción". La cerradura de verdad son las reglas de Firestore.)
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { vigilarDueno } from '../lib/firebase.js';

export default function SoloDueno({ children }) {
  const [sesion, setSesion] = useState({ estado: 'cargando' });

  useEffect(() => vigilarDueno(setSesion), []);

  useEffect(() => {
    if (sesion.estado === 'afuera') window.location.replace('/login');
    if (sesion.estado === 'no-autorizado') window.location.replace('/login?error=no-autorizado');
  }, [sesion.estado]);

  if (sesion.estado !== 'dueno') {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-carbon text-white/60">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={30} className="animate-spin text-mostaza" aria-hidden="true" />
          <p className="text-sm">Verificando acceso…</p>
        </div>
      </div>
    );
  }
  return typeof children === 'function' ? children(sesion.usuario) : children;
}
