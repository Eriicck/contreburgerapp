// Íconos profesionales: Lucide para la interfaz y Simple Icons para logos de marca.
// Las categorías guardan una "clave" (burger, drink…) y acá se traduce a un ícono.
import {
  Hamburger, Sandwich, Croissant, CupSoda, CakeSlice, Pizza, Salad,
  Star, Flame, Gift, Popcorn, UtensilsCrossed, Wheat,
} from 'lucide-react';
import { siWhatsapp, siMercadopago, siInstagram, siTiktok } from 'simple-icons';

export const ICONOS_CATEGORIA = [
  { key: 'burger', label: 'Hamburguesa', Icono: Hamburger },
  { key: 'empanada', label: 'Empanada', Icono: Croissant },
  { key: 'hotdog', label: 'Pancho', Icono: Sandwich },
  { key: 'tequeno', label: 'Tequeño', Icono: Wheat },
  { key: 'drink', label: 'Bebida', Icono: CupSoda },
  { key: 'dessert', label: 'Postre', Icono: CakeSlice },
  { key: 'pizza', label: 'Pizza', Icono: Pizza },
  { key: 'salad', label: 'Ensalada', Icono: Salad },
  { key: 'special', label: 'Especial', Icono: Star },
  { key: 'spicy', label: 'Picante', Icono: Flame },
  { key: 'combo', label: 'Combo', Icono: Gift },
  { key: 'snack', label: 'Snack', Icono: Popcorn },
];

export function IconoCategoria({ clave, ...props }) {
  const Icono = ICONOS_CATEGORIA.find(i => i.key === clave)?.Icono || UtensilsCrossed;
  return <Icono aria-hidden="true" {...props} />;
}

const MARCAS = { whatsapp: siWhatsapp, mercadopago: siMercadopago, instagram: siInstagram, tiktok: siTiktok };

/** Logo de marca (WhatsApp, MercadoPago, Instagram, TikTok) en una sola tinta. */
export function Marca({ nombre, size = 20, className = '', titulo }) {
  const icono = MARCAS[nombre];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={className}
      role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : 'true'}>
      <path d={icono.path} />
    </svg>
  );
}

/** Saca emojis de textos que vienen del panel (por ejemplo la cinta). */
export const sinEmojis = (t = '') =>
  String(t).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s{2,}/g, ' ').trim();
