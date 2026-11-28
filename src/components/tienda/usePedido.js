// Todo el estado del pedido en un solo lugar: menú en vivo, carrito, datos del cliente,
// checkout y vuelta de MercadoPago. Lo usan la página principal y la carta (/carta),
// así el carrito es el mismo en las dos.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sinEmojis } from '../../lib/iconos.jsx';
import { traerMenu } from '../../lib/menu.js';
import { abrirWhatsApp, mensajeEfectivo } from '../../lib/whatsapp.js';
import { crearLinkDePago, verificarPago } from '../../lib/pagos.js';
import { respaldo, tecnico } from '../../datos-del-local.js';

const CLAVE_CARRITO = 'cb_carrito';
const CLAVE_PEDIDO_MP = 'cb_pedido_mp';
const CLAVE_DATOS = 'cb_datos';
const guardar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin memoria: no pasa nada */ } };
const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

const DATOS_VACIOS = { type: 'delivery', paymentMethod: '', cashAmount: '', name: '', address: '', number: '', crossStreets: '' };

export function usePedido(menuInicial) {
  const [menu, setMenu] = useState(menuInicial);
  const [carrito, setCarrito] = useState([]);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [paso, setPaso] = useState('carrito');
  const [datos, setDatos] = useState(DATOS_VACIOS);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [resultadoPago, setResultadoPago] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [ultimoMensaje, setUltimoMensaje] = useState('');
  const listo = useRef(false);

  const envio = menu.ajustes.deliveryCost ?? respaldo.costoEnvio;
  const categoriasVisibles = useMemo(() => menu.categorias.filter(c => !c.hidden), [menu]);
  const ocultas = useMemo(() => new Set(menu.categorias.filter(c => c.hidden).map(c => c.id)), [menu]);
  const productosVisibles = useMemo(() => menu.productos.filter(p => !ocultas.has(p.category)), [menu, ocultas]);

  // Menú en vivo (por si el dueño cambió algo después de publicar)
  useEffect(() => {
    traerMenu(tecnico.firebase.projectId).then(setMenu).catch(() => { /* seguimos con el menú publicado */ });
  }, []);

  // La cinta de anuncios (si la página la tiene) se actualiza sin emojis
  useEffect(() => {
    const texto = sinEmojis(menu.ajustes.marqueeText || '');
    if (texto) document.querySelectorAll('[data-cinta]').forEach(el => { el.textContent = texto; });
  }, [menu]);

  // Carrito y datos del cliente guardados en el navegador
  useEffect(() => {
    const c = leer(CLAVE_CARRITO);
    if (Array.isArray(c)) setCarrito(c);
    const d = leer(CLAVE_DATOS);
    if (d) setDatos(prev => ({ ...prev, ...d, paymentMethod: '', cashAmount: '' }));
    listo.current = true;
  }, []);
  useEffect(() => { if (listo.current) guardar(CLAVE_CARRITO, carrito); }, [carrito]);
  useEffect(() => {
    if (!listo.current) return;
    const { type, name, address, number, crossStreets } = datos;
    guardar(CLAVE_DATOS, { type, name, address, number, crossStreets });
  }, [datos]);

  // Si cambia el menú, el carrito toma los precios nuevos y suelta lo que ya no está disponible
  useEffect(() => {
    setCarrito(prev => prev.flatMap(item => {
      const p = menu.productos.find(x => x.id === item.id);
      if (!p || p.outOfStock || p.comingSoon) return [];
      return [{ ...item, name: p.name, price: p.price, image: p.image, category: p.category }];
    }));
  }, [menu]);

  // Vuelta de MercadoPago: preguntamos al servidor si el pago es real
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const paymentId = q.get('payment_id') || q.get('collection_id');
    if (!q.has('status') && !q.has('collection_status') && !paymentId) return;
    window.history.replaceState({}, document.title, window.location.pathname);
    const pedido = leer(CLAVE_PEDIDO_MP);

    if (!paymentId || paymentId === 'null') { setResultadoPago({ estado: 'rechazado' }); return; }
    setResultadoPago({ estado: 'verificando', paymentId });
    verificarPago(paymentId)
      .then(r => {
        const estado = r.status === 'approved' ? 'aprobado'
          : ['pending', 'in_process', 'authorized'].includes(r.status) ? 'pendiente' : 'rechazado';
        setResultadoPago({ estado, paymentId, pedido, total: r.total });
        if (estado === 'aprobado') { setCarrito([]); guardar(CLAVE_PEDIDO_MP, null); }
      })
      .catch(() => setResultadoPago({ estado: 'desconocido', paymentId, pedido }));
  }, []);

  // Botones "Tu pedido" que están fuera de React (encabezados)
  const abrirPanel = useCallback(() => { setPaso(p => (p === 'enviado' ? 'carrito' : p)); setPanelAbierto(true); }, []);
  useEffect(() => {
    const clic = e => { if (e.target.closest('[data-abrir-carrito]')) abrirPanel(); };
    document.addEventListener('click', clic);
    return () => document.removeEventListener('click', clic);
  }, [abrirPanel]);

  const unidades = carrito.reduce((t, i) => t + i.quantity, 0);
  const subtotal = carrito.reduce((t, i) => t + i.price * i.quantity, 0);

  useEffect(() => {
    document.querySelectorAll('[data-cantidad-carrito]').forEach(el => { el.textContent = unidades; el.hidden = unidades === 0; });
  }, [unidades]);

  // Si se vacía el carrito a mitad del checkout, volvemos al primer paso
  useEffect(() => { if (carrito.length === 0 && (paso === 'entrega' || paso === 'pago')) setPaso('carrito'); }, [carrito.length, paso]);

  // No dejar scrollear el fondo con una ventana abierta
  useEffect(() => {
    document.documentElement.style.overflow = panelAbierto || resultadoPago ? 'hidden' : '';
  }, [panelAbierto, resultadoPago]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 2200);
    return () => clearTimeout(t);
  }, [aviso]);

  const agregar = producto => {
    setCarrito(prev => {
      const ya = prev.find(i => i.id === producto.id);
      if (ya) return prev.map(i => i.id === producto.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { id: producto.id, name: producto.name, price: producto.price, image: producto.image, category: producto.category, quantity: 1, note: null }];
    });
    setAviso({ id: Date.now(), texto: `${producto.name} se sumó a tu pedido` });
  };
  const cambiarCantidad = (id, d) => setCarrito(prev => prev.map(i => i.id === id ? { ...i, quantity: i.quantity + d } : i).filter(i => i.quantity > 0));
  const cambiarNota = (id, note) => setCarrito(prev => prev.map(i => i.id === id ? { ...i, note } : i));
  const quitar = id => setCarrito(prev => prev.filter(i => i.id !== id));
  const cantidadDe = id => carrito.find(i => i.id === id)?.quantity || 0;

  const confirmar = async () => {
    setError('');
    const esDelivery = datos.type === 'delivery';
    const total = esDelivery ? subtotal + envio : subtotal;

    if (datos.paymentMethod === 'efectivo') {
      const mensaje = mensajeEfectivo({ carrito, datos, categorias: menu.categorias, subtotal, envio, total });
      setUltimoMensaje(mensaje);
      abrirWhatsApp(mensaje);
      setPaso('enviado');
      return;
    }

    setProcesando(true);
    try {
      guardar(CLAVE_PEDIDO_MP, { carrito, datos });
      const r = await crearLinkDePago({ carrito, tipo: datos.type, nombre: datos.name });
      if (!r?.init_point) throw new Error('Sin link de pago');
      window.location.href = r.init_point;
    } catch (e) {
      setError(e.message && !e.message.startsWith('Error') && e.message !== 'Sin link de pago' && !e.message.includes('fetch')
        ? e.message : 'No pudimos conectar con MercadoPago. Probá de nuevo o elegí efectivo.');
      setProcesando(false);
    }
  };

  const nuevoPedido = () => {
    setCarrito([]);
    setDatos(d => ({ ...d, paymentMethod: '', cashAmount: '' }));
    setPaso('carrito');
    setPanelAbierto(false);
  };

  return {
    menu, categoriasVisibles, productosVisibles, envio,
    carrito, unidades, subtotal, cantidadDe, agregar, cambiarCantidad, cambiarNota, quitar,
    panelAbierto, setPanelAbierto, abrirPanel, paso, setPaso,
    datos, setDatos, procesando, error, confirmar, nuevoPedido,
    reabrirWhatsApp: () => abrirWhatsApp(ultimoMensaje),
    resultadoPago, setResultadoPago, aviso,
  };
}
