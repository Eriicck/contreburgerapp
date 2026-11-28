// Panel lateral del pedido: carrito → entrega → pago → enviado.
import { useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  X, Plus, Minus, Trash2, ShoppingBag, ArrowLeft, ArrowRight, Bike, Store, Banknote,
  MessageSquarePlus, Check, CircleCheckBig, Loader2, Lock, AlertCircle, RotateCcw,
} from 'lucide-react';
import { pesos } from '../../lib/whatsapp.js';
import { Marca } from '../../lib/iconos.jsx';

const PASOS = [
  { id: 'carrito', titulo: 'Tu pedido' },
  { id: 'entrega', titulo: 'Entrega' },
  { id: 'pago', titulo: 'Pago' },
];

export default function Panel({
  abierto, paso, setPaso, cerrar, carrito, subtotal, envio, cambiarCantidad, cambiarNota, quitar,
  datos, setDatos, procesando, error, confirmar, reabrirWhatsApp, nuevoPedido,
}) {
  const cuerpo = useRef(null);
  const indice = PASOS.findIndex(p => p.id === paso);
  const esDelivery = datos.type === 'delivery';
  const total = esDelivery ? subtotal + envio : subtotal;
  const unidades = carrito.reduce((t, i) => t + i.quantity, 0);
  const entregaLista = datos.name.trim() && (!esDelivery || (datos.address.trim() && datos.number.trim()));

  // Cerrar con Escape y volver arriba al cambiar de paso
  useEffect(() => {
    if (!abierto) return;
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [abierto, cerrar]);
  useEffect(() => { cuerpo.current?.scrollTo({ top: 0 }); }, [paso]);

  const set = (k, v) => setDatos({ ...datos, [k]: v });

  return (
    <AnimatePresence>
      {abierto && (
        <div className="fixed inset-x-0 top-0 z-50 h-[100dvh]" role="dialog" aria-modal="true" aria-label="Tu pedido">
          <m.div className="absolute inset-0 bg-carbon/60 backdrop-blur-sm" onClick={cerrar}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />

          <m.aside
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-crema text-tinta shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            {/* Encabezado + progreso */}
            <header className="border-b border-linea bg-papel px-5 pb-4 pt-5 bajo:pb-3 bajo:pt-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {indice > 0 && paso !== 'enviado' && (
                    <button onClick={() => setPaso(PASOS[indice - 1].id)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-crema" aria-label="Volver al paso anterior"><ArrowLeft size={18} /></button>
                  )}
                  <h2 className="titulo text-2xl">{paso === 'enviado' ? '¡Listo!' : PASOS[indice]?.titulo}</h2>
                  {paso === 'carrito' && unidades > 0 && <span className="rounded-full bg-carbon px-2.5 py-0.5 text-xs font-bold text-white">{unidades}</span>}
                </div>
                <button onClick={cerrar} className="grid h-10 w-10 place-items-center rounded-full border border-linea bg-white transition-colors hover:bg-carbon hover:text-white" aria-label="Cerrar"><X size={18} /></button>
              </div>
              {paso !== 'enviado' && carrito.length > 0 && (
                <ol className="mt-4 grid grid-cols-3 gap-2 bajo:mt-2" aria-label="Pasos del pedido">
                  {PASOS.map((p, i) => (
                    <li key={p.id} className="flex flex-col gap-1.5" aria-current={i === indice ? 'step' : undefined}>
                      <span className="h-1 overflow-hidden rounded-full bg-linea">
                        <m.span className="block h-full rounded-full bg-mostaza" initial={false} animate={{ width: i <= indice ? '100%' : '0%' }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
                      </span>
                      <span className={`text-[11px] font-semibold ${i <= indice ? 'text-tinta' : 'text-humo/70'}`}>{i + 1}. {p.titulo}</span>
                    </li>
                  ))}
                </ol>
              )}
            </header>

            {/* Contenido del paso */}
            <div ref={cuerpo} className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={paso} className="p-5 bajo:p-4"
                  initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>

                  {paso === 'carrito' && (carrito.length === 0 ? (
                    <div className="flex flex-col items-center py-16 text-center">
                      <span className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-white text-humo"><ShoppingBag size={32} strokeWidth={1.5} /></span>
                      <p className="titulo text-2xl">Tu pedido está vacío</p>
                      <p className="mt-2 text-humo">Sumá algo rico del menú.</p>
                      <button onClick={cerrar} className="btn btn-oscuro mt-6 px-6 py-3">Ver el menú</button>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      <AnimatePresence initial={false}>
                        {carrito.map(item => (
                          <m.li key={item.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40, height: 0, marginTop: 0 }}
                            className="overflow-hidden rounded-2xl border border-linea bg-white p-3">
                            <div className="flex gap-3">
                              <img src={item.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" draggable="false" />
                              <div className="flex min-w-0 flex-1 flex-col">
                                <div className="flex items-start justify-between gap-2">
                                  <h3 className="font-bold leading-tight">{item.name}</h3>
                                  <button onClick={() => quitar(item.id)} className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-humo hover:bg-crema hover:text-ketchup" aria-label={`Quitar ${item.name}`}><Trash2 size={15} /></button>
                                </div>
                                <p className="text-xs text-humo">{pesos(item.price)} c/u</p>
                                <div className="mt-auto flex items-center justify-between pt-2">
                                  <div className="flex items-center gap-1 rounded-full border border-linea p-0.5" role="group" aria-label={`Cantidad de ${item.name}`}>
                                    <button onClick={() => cambiarCantidad(item.id, -1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-crema" aria-label="Quitar uno"><Minus size={14} /></button>
                                    <span className="w-5 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
                                    <button onClick={() => cambiarCantidad(item.id, 1)} className="grid h-7 w-7 place-items-center rounded-full bg-carbon text-white hover:bg-black" aria-label="Agregar uno"><Plus size={14} /></button>
                                  </div>
                                  <span className="font-bold tabular-nums">{pesos(item.price * item.quantity)}</span>
                                </div>
                              </div>
                            </div>
                            {item.note == null ? (
                              <button onClick={() => cambiarNota(item.id, '')} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-humo hover:text-tinta">
                                <MessageSquarePlus size={14} /> Agregar aclaración
                              </button>
                            ) : (
                              <div className="mt-2 flex items-center gap-2">
                                <input autoFocus type="text" maxLength={60} placeholder="Ej: sin cebolla, extra salsa…" aria-label={`Aclaración para ${item.name}`}
                                  className="campo py-2 text-sm" value={item.note} onChange={e => cambiarNota(item.id, e.target.value)} />
                                <button onClick={() => cambiarNota(item.id, null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-humo hover:bg-crema" aria-label="Quitar aclaración"><X size={15} /></button>
                              </div>
                            )}
                          </m.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  ))}

                  {paso === 'entrega' && (
                    <div className="space-y-6">
                      <fieldset>
                        <legend className="etiqueta mb-3 text-humo">¿Cómo lo recibís?</legend>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { tipo: 'delivery', Icono: Bike, texto: 'Delivery', detalle: '+' + pesos(envio) },
                            { tipo: 'pickup', Icono: Store, texto: 'Retiro en el local', detalle: 'Sin costo' },
                          ].map(({ tipo, Icono, texto, detalle }) => {
                            const activo = datos.type === tipo;
                            return (
                              <button key={tipo} type="button" onClick={() => set('type', tipo)} aria-pressed={activo}
                                className={`relative flex flex-col items-start gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-all ${activo ? 'border-mostaza shadow-[0_10px_30px_-15px_rgb(242_165_22/.8)]' : 'border-transparent hover:border-linea'}`}>
                                <span className={`grid h-10 w-10 place-items-center rounded-xl ${activo ? 'bg-mostaza text-carbon' : 'bg-crema text-humo'}`}><Icono size={20} /></span>
                                <span>
                                  <span className="block font-bold">{texto}</span>
                                  <span className={`text-sm ${tipo === 'pickup' ? 'text-albahaca font-semibold' : 'text-humo'}`}>{detalle}</span>
                                </span>
                                {activo && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-mostaza text-carbon"><Check size={12} strokeWidth={3} /></span>}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>

                      <fieldset className="space-y-3">
                        <legend className="etiqueta mb-3 text-humo">{esDelivery ? 'Datos de envío' : 'Tus datos'}</legend>
                        <label className="block">
                          <span className="mb-1.5 block text-sm font-semibold">Nombre y apellido</span>
                          <input className="campo" type="text" autoComplete="name" placeholder="Ej: Juan Pérez" value={datos.name} onChange={e => set('name', e.target.value)} />
                        </label>
                        {esDelivery && (
                          <>
                            <div className="grid grid-cols-3 gap-3">
                              <label className="col-span-2 block">
                                <span className="mb-1.5 block text-sm font-semibold">Calle</span>
                                <input className="campo" type="text" autoComplete="address-line1" placeholder="Ej: Av. Libertador" value={datos.address} onChange={e => set('address', e.target.value)} />
                              </label>
                              <label className="block">
                                <span className="mb-1.5 block text-sm font-semibold">Altura</span>
                                <input className="campo" type="text" inputMode="numeric" placeholder="1234" value={datos.number} onChange={e => set('number', e.target.value)} />
                              </label>
                            </div>
                            <label className="block">
                              <span className="mb-1.5 block text-sm font-semibold">Entre calles <span className="font-normal text-humo">(opcional)</span></span>
                              <input className="campo" type="text" placeholder="Ej: Mitre y Belgrano" value={datos.crossStreets} onChange={e => set('crossStreets', e.target.value)} />
                            </label>
                          </>
                        )}
                        <p className="text-xs text-humo">Guardamos estos datos en tu celular para la próxima vez.</p>
                      </fieldset>
                    </div>
                  )}

                  {paso === 'pago' && (
                    <div className="space-y-6">
                      <fieldset>
                        <legend className="etiqueta mb-3 text-humo">¿Cómo pagás?</legend>
                        <div className="space-y-3">
                          {[
                            { valor: 'mercadopago', icono: <Marca nombre="mercadopago" size={22} />, texto: 'MercadoPago', detalle: 'Tarjeta, débito o dinero en cuenta' },
                            { valor: 'efectivo', icono: <Banknote size={22} />, texto: 'Efectivo', detalle: esDelivery ? 'Pagás al recibir' : 'Pagás al retirar' },
                          ].map(o => {
                            const activo = datos.paymentMethod === o.valor;
                            return (
                              <label key={o.valor} className={`flex items-center gap-4 rounded-2xl border-2 bg-white p-4 transition-all ${activo ? 'border-mostaza shadow-[0_10px_30px_-15px_rgb(242_165_22/.8)]' : 'border-transparent hover:border-linea'}`}>
                                <input type="radio" name="pago" className="sr-only" checked={activo} onChange={() => set('paymentMethod', o.valor)} />
                                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${activo ? 'bg-carbon text-white' : 'bg-crema text-humo'}`}>{o.icono}</span>
                                <span className="flex-1"><span className="block font-bold">{o.texto}</span><span className="text-sm text-humo">{o.detalle}</span></span>
                                <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${activo ? 'border-mostaza bg-mostaza text-carbon' : 'border-linea'}`}>{activo && <Check size={12} strokeWidth={3} />}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>

                      {datos.paymentMethod === 'efectivo' && esDelivery && (
                        <fieldset>
                          <legend className="etiqueta mb-3 text-humo">¿Con cuánto pagás? <span className="normal-case tracking-normal">(para el vuelto)</span></legend>
                          <div className="mb-3 flex flex-wrap gap-2">
                            {sugerenciasEfectivo(total).map(v => (
                              <button key={v} type="button" onClick={() => set('cashAmount', String(v))}
                                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${String(v) === String(datos.cashAmount) ? 'border-carbon bg-carbon text-white' : 'border-linea bg-white hover:border-carbon'}`}>
                                {v === total ? 'Justo' : pesos(v)}
                              </button>
                            ))}
                          </div>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-humo">$</span>
                            <input className="campo pl-8" type="number" min="0" inputMode="numeric" placeholder="Otro monto" aria-label="Monto con el que pagás" value={datos.cashAmount} onChange={e => set('cashAmount', e.target.value)} />
                          </div>
                          {Number(datos.cashAmount) > total && <p className="mt-2 text-sm text-humo">Vuelto: <strong className="text-tinta">{pesos(Number(datos.cashAmount) - total)}</strong></p>}
                        </fieldset>
                      )}

                      <div className="rounded-2xl border border-linea bg-white p-4">
                        <p className="etiqueta mb-3 text-humo">Resumen</p>
                        <ul className="space-y-1.5 text-sm">
                          {carrito.map(i => (
                            <li key={i.id} className="flex justify-between gap-3"><span className="text-humo"><span className="font-semibold text-tinta">{i.quantity}×</span> {i.name}</span><span className="tabular-nums">{pesos(i.price * i.quantity)}</span></li>
                          ))}
                        </ul>
                        <p className="mt-3 border-t border-linea pt-3 text-sm text-humo">
                          {esDelivery ? <>Envío a <strong className="text-tinta">{datos.address} {datos.number}</strong></> : <>Retirás en el local</>} · {datos.name}
                        </p>
                      </div>

                      {error && <p role="alert" className="flex items-start gap-2 rounded-2xl border border-ketchup/30 bg-ketchup/5 p-3 text-sm text-ketchup"><AlertCircle size={18} className="shrink-0" /> {error}</p>}
                    </div>
                  )}

                  {paso === 'enviado' && (
                    <div className="flex flex-col items-center py-12 text-center">
                      <m.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="mb-6 grid h-20 w-20 place-items-center rounded-full bg-albahaca text-white"><CircleCheckBig size={38} /></m.span>
                      <p className="titulo text-3xl">Terminá de enviarlo en WhatsApp</p>
                      <p className="mt-3 max-w-xs text-humo">Abrimos WhatsApp con tu pedido escrito. Sólo tocá <strong>enviar</strong> y listo.</p>
                      <button onClick={reabrirWhatsApp} className="btn mt-8 bg-[#25D366] px-6 py-3.5 text-white hover:brightness-95"><Marca nombre="whatsapp" size={18} /> Abrir WhatsApp de nuevo</button>
                      <button onClick={nuevoPedido} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-humo hover:text-tinta"><RotateCcw size={15} /> Hacer otro pedido</button>
                    </div>
                  )}
                </m.div>
              </AnimatePresence>
            </div>

            {/* Pie con totales y botón principal */}
            {carrito.length > 0 && paso !== 'enviado' && (
              <footer className="border-t border-linea bg-papel p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bajo:p-3.5">
                <dl className="mb-4 space-y-1.5 text-sm bajo:mb-2.5 bajo:space-y-0.5">
                  <div className="flex justify-between"><dt className="text-humo">Subtotal</dt><dd className="font-semibold tabular-nums">{pesos(subtotal)}</dd></div>
                  {paso !== 'carrito' && (
                    <div className="flex justify-between"><dt className="text-humo">Envío</dt><dd className={`font-semibold tabular-nums ${esDelivery ? '' : 'text-albahaca'}`}>{esDelivery ? pesos(envio) : 'Gratis'}</dd></div>
                  )}
                  <div className="flex items-baseline justify-between pt-1"><dt className="font-bold">Total</dt><dd className="titulo text-3xl tabular-nums bajo:text-2xl">{pesos(paso === 'carrito' ? subtotal : total)}</dd></div>
                  {paso === 'carrito' && <p className="text-xs text-humo">El envío se calcula en el siguiente paso.</p>}
                </dl>

                {paso === 'carrito' && (
                  <button onClick={() => setPaso('entrega')} className="btn btn-marca h-14 w-full text-base bajo:h-12">Continuar <ArrowRight size={18} /></button>
                )}
                {paso === 'entrega' && (
                  <button onClick={() => setPaso('pago')} disabled={!entregaLista} className="btn btn-marca h-14 w-full text-base bajo:h-12 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none">Elegir forma de pago <ArrowRight size={18} /></button>
                )}
                {paso === 'pago' && (
                  <button onClick={confirmar} disabled={procesando || !datos.paymentMethod}
                    className={`btn h-14 w-full text-base bajo:h-12 disabled:cursor-not-allowed disabled:opacity-40 ${datos.paymentMethod === 'mercadopago' ? 'bg-[#009EE3] text-white hover:brightness-95' : 'bg-[#25D366] text-white hover:brightness-95'}`}>
                    {procesando ? <><Loader2 size={18} className="animate-spin" /> Conectando con MercadoPago…</>
                      : datos.paymentMethod === 'mercadopago' ? <><Lock size={16} /> Pagar {pesos(total)} con MercadoPago</>
                      : datos.paymentMethod === 'efectivo' ? <><Marca nombre="whatsapp" size={18} /> Enviar pedido por WhatsApp</>
                      : 'Elegí cómo pagás'}
                  </button>
                )}
              </footer>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Montos redondos sugeridos para pagar en efectivo. */
function sugerenciasEfectivo(total) {
  const opciones = new Set([total]);
  for (const paso of [5000, 10000, 20000]) opciones.add(Math.ceil((total + 1) / paso) * paso);
  return [...opciones].sort((a, b) => a - b).slice(0, 4);
}
