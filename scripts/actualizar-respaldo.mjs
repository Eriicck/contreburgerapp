// Guarda una copia del menú actual de Firebase en src/data/menu-respaldo.json.
// La web usa esa copia sólo si Firebase no responde al publicar.
//
// Dónde correrlo: en la carpeta contreburger-astro →  node scripts/actualizar-respaldo.mjs
import fs from 'node:fs';
import { traerMenu } from '../src/lib/menu.js';
import { tecnico } from '../src/datos-del-local.js';

const menu = await traerMenu(tecnico.firebase.projectId);
fs.writeFileSync('src/data/menu-respaldo.json', JSON.stringify(menu, null, 2));
console.log(`Respaldo guardado: ${menu.productos.length} productos, ${menu.categorias.length} categorías`);
