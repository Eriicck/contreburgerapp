// Copia las fotos bajadas de Firebase (contreweb/public/img) a este proyecto,
// achicando las pesadas, y arma src/data/mapa-imagenes.json
// (qué foto de Firebase corresponde a qué archivo local).
//
// Dónde correrlo: en la carpeta contreburger-astro →  node scripts/preparar-fotos.mjs
// Sólo hace falta correrlo de nuevo si bajás fotos nuevas.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const origen = path.resolve('../contreweb/public/img');
const destino = path.resolve('public/img');
const ANCHO_MAX = 1400;

const walk = d => fs.readdirSync(d, { withFileTypes: true })
  .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

const mapa = {};
for (const archivo of walk(origen)) {
  const rel = path.relative(origen, archivo).split(path.sep).join('/');
  const ext = path.extname(rel).toLowerCase();
  // clave = "bucket/carpeta/archivo" tal como está en Firebase
  const clave = rel;
  if (['.webm', '.mp4'].includes(ext)) continue; // videos: no se usan en la web
  const salidaRel = rel.replace(/\.[^.]+$/, '.webp');
  const salida = path.join(destino, salidaRel);
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  await sharp(archivo).rotate().resize({ width: ANCHO_MAX, withoutEnlargement: true }).webp({ quality: 78 }).toFile(salida);
  mapa[clave] = '/img/' + salidaRel;
}

// Fotos de portada y login (hoy vienen de Unsplash)
const portadas = {
  'portada-1': 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1600&q=75&auto=format&fit=crop',
  'portada-2': 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=1600&q=75&auto=format&fit=crop',
  'portada-3': 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=1600&q=75&auto=format&fit=crop',
};
fs.mkdirSync(path.join(destino, 'portada'), { recursive: true });
for (const [nombre, url] of Object.entries(portadas)) {
  const r = await fetch(url);
  if (!r.ok) { console.log('No se pudo bajar', nombre, r.status); continue; }
  await sharp(Buffer.from(await r.arrayBuffer())).webp({ quality: 75 }).toFile(path.join(destino, 'portada', nombre + '.webp'));
}

fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync('src/data/mapa-imagenes.json', JSON.stringify(mapa, null, 2));
console.log('Fotos listas:', Object.keys(mapa).length, '+ portadas');
