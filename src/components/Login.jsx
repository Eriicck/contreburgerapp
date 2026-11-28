import { useEffect, useState } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail, signOut, onAuthStateChanged } from 'firebase/auth';
import { Mail, LockKeyhole, Eye, EyeOff, ArrowRight, ArrowLeft, Loader2, CircleAlert, CircleCheck, ShieldCheck } from 'lucide-react';
import { auth, esDueno } from '../lib/firebase.js';
import { local } from '../datos-del-local.js';

const mensajes = {
  'auth/invalid-email': 'El email no es válido.',
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/user-not-found': 'Email o contraseña incorrectos.',
  'auth/wrong-password': 'Email o contraseña incorrectos.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
  'no-autorizado': 'Esta cuenta no tiene permiso para entrar al panel.',
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('error')) setError(mensajes[q.get('error')] || 'No se pudo entrar.');
    // Si el dueño ya está logueado, directo al panel
    return onAuthStateChanged(auth, async u => { if (u && await esDueno()) window.location.replace('/admin'); });
  }, []);

  const entrar = async e => {
    e.preventDefault();
    setCargando(true); setError(''); setAviso('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), clave);
      if (!(await esDueno())) { await signOut(auth); throw { code: 'no-autorizado' }; }
      window.location.replace('/admin');
    } catch (err) {
      setError(mensajes[err.code] || 'Error al iniciar sesión. Intentá de nuevo.');
      setCargando(false);
    }
  };

  const olvide = async () => {
    setError(''); setAviso('');
    if (!email.trim()) { setError('Escribí tu email y tocá de nuevo "Olvidé mi contraseña".'); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); } catch { /* no revelamos si el email existe */ }
    setAviso('Si ese email es del dueño, te llegó un correo para cambiar la contraseña.');
  };

  return (
    <div className="grid min-h-[100dvh] bg-crema lg:grid-cols-2">
      {/* Lado de la foto */}
      <div className="relative hidden overflow-hidden bg-carbon lg:block">
        <img src="/img/portada/portada-2.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/30 to-transparent" />
        <div className="absolute inset-x-12 bottom-12 text-white">
          <p className="etiqueta mb-4 text-mostaza">Panel del local</p>
          <p className="titulo t-seccion">Tu menú, <span className="text-mostaza">al día.</span></p>
          <p className="mt-4 max-w-md text-white/70">Cambiá precios, fotos y stock desde el celular. La web se actualiza al instante.</p>
        </div>
      </div>

      {/* Formulario */}
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <a href="/" className="inline-flex items-center gap-2 self-start text-sm font-semibold text-humo hover:text-tinta"><ArrowLeft size={16} /> Volver a la tienda</a>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-[clamp(1.5rem,6svh,3rem)]">
          <span className="mb-[clamp(1rem,4svh,2rem)] grid h-14 w-14 place-items-center rounded-2xl bg-carbon text-mostaza"><ShieldCheck size={26} /></span>
          <h1 className="titulo text-4xl sm:text-5xl">CONTRE<span className="text-mostaza">ADMIN</span></h1>
          <p className="mt-3 text-humo">Acceso exclusivo para el dueño de {local.nombre}.</p>

          <form onSubmit={entrar} className="mt-[clamp(1.5rem,5svh,2.5rem)] space-y-5 bajo:space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Email</span>
              <span className="relative block">
                <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-humo" />
                <input type="email" required autoComplete="username" placeholder="tu@correo.com" className="campo h-13 pl-12" value={email} onChange={e => setEmail(e.target.value)} />
              </span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Contraseña</span>
              <span className="relative block">
                <LockKeyhole size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-humo" />
                <input type={verClave ? 'text' : 'password'} required autoComplete="current-password" placeholder="••••••••" className="campo h-13 pl-12 pr-12" value={clave} onChange={e => setClave(e.target.value)} />
                <button type="button" onClick={() => setVerClave(!verClave)} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-humo hover:bg-crema" aria-label={verClave ? 'Ocultar contraseña' : 'Ver contraseña'}>
                  {verClave ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && <p role="alert" className="flex items-start gap-2 rounded-2xl border border-ketchup/25 bg-ketchup/5 p-3 text-sm text-ketchup"><CircleAlert size={18} className="shrink-0" /> {error}</p>}
            {aviso && <p role="status" className="flex items-start gap-2 rounded-2xl border border-albahaca/25 bg-albahaca/5 p-3 text-sm text-albahaca"><CircleCheck size={18} className="shrink-0" /> {aviso}</p>}

            <button disabled={cargando} type="submit" className="btn btn-oscuro h-14 w-full text-base disabled:opacity-60">
              {cargando ? <><Loader2 size={18} className="animate-spin" /> Verificando…</> : <>Ingresar <ArrowRight size={18} /></>}
            </button>
            <button type="button" onClick={olvide} className="w-full text-sm font-semibold text-humo hover:text-tinta">Olvidé mi contraseña</button>
          </form>
        </div>
        <p className="text-center text-xs text-humo">© {new Date().getFullYear()} {local.nombre}</p>
      </div>
    </div>
  );
}
