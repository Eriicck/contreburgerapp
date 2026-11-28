# Contreburger (versión Astro)

La web de siempre, mismo menú y mismas fotos, pero más rápida y con el admin bien cerrado.
El proyecto viejo (`contreweb`) sigue intacto al lado.

## Dónde se corre cada comando

Todos los comandos van en **PowerShell abierto dentro de la carpeta `contreburger-astro`**:
abrí la carpeta en el Explorador de Windows, hacé clic en la barra de dirección, escribí `powershell` y apretá Enter.

## Qué cambiar y dónde

| Quiero cambiar…                                    | Dónde                                    |
|----------------------------------------------------|------------------------------------------|
| Productos, precios, stock, fotos, cinta, envío     | El panel: `contreburger.com/admin` (se ve al instante, sin publicar) |
| Qué productos van en "Los más pedidos" del inicio  | El panel → Productos → interruptor **Destacado** |
| Teléfono, WhatsApp, dirección, horarios, redes     | `src/datos-del-local.js` (y después publicar) |
| Quién es el dueño                                  | `firestore.rules` y `storage.rules`       |
| Título y texto de la portada                       | `src/datos-del-local.js` (`tituloPortada`, `presentacion`) |
| Video de marca                                     | Archivos en `public/video/` (guion y medidas en `docs/video/GUION-VIDEO.md`) |

## Levantarlo en tu compu

La primera vez:

```powershell
npm install
```

Para verlo:

```powershell
npm run dev
```

Abrí http://localhost:4500 en el navegador (puerto propio de Contreburger: el 4321 es de POS 2.0 y el 4322 de reino-web). Para cortarlo: `Ctrl + C` en la ventana de PowerShell.

## Antes de publicar por primera vez (seguridad, en este orden)

Una sola vez. Pensalo como cambiar la cerradura antes de mudarte.

1. **Instalá la herramienta de Firebase** e iniciá sesión con la cuenta de Google del proyecto:
   ```powershell
   npm install -g firebase-tools
   ```
   ```powershell
   firebase login
   ```
2. **Copiá tu UID de dueño:** en [Firebase Console](https://console.firebase.google.com) → proyecto *contreburger-web* → Authentication → Users → columna **User UID** de tu cuenta.
3. Abrí `firestore.rules` y `storage.rules` y reemplazá `PEGAR_UID_DEL_DUENO` por ese UID (dejá las comillas).
4. **Cerrá la puerta a cuentas nuevas:** en Authentication → Settings → *User actions*, destildá **Enable create (sign-up)** y guardá.
5. **Publicá las reglas:**
   ```powershell
   firebase deploy --only firestore:rules,storage
   ```
6. **Publicá el servidor de pagos nuevo** (el que pone los precios él mismo). El token de MercadoPago ya está guardado como secreto, no hace falta tocarlo:
   ```powershell
   cd functions; npm install; cd ..
   ```
   ```powershell
   firebase deploy --only functions
   ```
   Te va a preguntar si borrar funciones que ya no existen: respondé **No**.
   Este servidor también le sirve a la web vieja mientras siga online.

   Para confirmar que el token de MercadoPago está guardado (muestra que existe, no el token):
   ```powershell
   firebase functions:secrets:get MP_ACCESS_TOKEN
   ```
   Si dice que no existe, cargalo. Lo sacás de MercadoPago → *Tus integraciones* → *Credenciales de producción* → *Access Token*:
   ```powershell
   firebase functions:secrets:set MP_ACCESS_TOKEN
   ```

## Probar MercadoPago antes de mudar el dominio

En tu compu (`localhost`) el pago no se puede probar completo, porque MercadoPago necesita devolverte a una dirección `https`. La solución es una **dirección de prueba** de Firebase: gratis, privada (nadie la conoce) y no toca tu dominio.

1. Armá la web:
   ```powershell
   npm run build
   ```
2. Publicala en una dirección de prueba (dura 7 días):
   ```powershell
   firebase hosting:channel:deploy prueba
   ```
   Al terminar te muestra un link del estilo `https://contreburger-web--prueba-xxxx.web.app`.
3. Abrí ese link en el celular y hacé **una compra real chica**, por ejemplo el producto más barato, pagando con MercadoPago.
4. Revisá que pase todo: pagás → volvés a esa misma dirección → aparece **"¡Pago aprobado!"** → el botón arma el mensaje de WhatsApp.
5. Devolvete la plata desde la app de MercadoPago: *Actividad* → el pago → **Devolver dinero**.

El servidor de pagos sólo devuelve al cliente a direcciones tuyas: contreburger.com, `contreburger-web.web.app` o las de prueba. Cualquier otra vuelve a contreburger.com.

## Publicar la web (gratis)

### Opción A — Firebase Hosting (recomendada: ya usás Firebase)

```powershell
npm run build
```

```powershell
firebase deploy --only hosting
```

Queda en `https://contreburger-web.web.app`. Es gratis dentro de una cuota que para un local sobra.

### Opción B — Netlify

1. Corré `npm run build`: se crea la carpeta `dist`.
2. Entrá a [app.netlify.com/drop](https://app.netlify.com/drop) y arrastrá la carpeta `dist`.

Cada vez que cambies `datos-del-local.js` o el diseño, volvé a correr el build y a publicar. Los precios y el stock **no** necesitan publicar: la web los busca en vivo.

## Conectar el dominio (contreburger.com)

Es como cambiar la dirección en el cartel de la calle: el dominio pasa a apuntar al sitio nuevo.

- **Firebase:** Console → Hosting → **Agregar dominio personalizado** → escribí `contreburger.com`. Firebase te muestra unos registros (tipo `A` y `TXT`). Copialos en el panel donde compraste el dominio (por ejemplo NIC.ar o donde tengas los DNS) y esperá unas horas. Repetí con `www.contreburger.com`.
- **Netlify:** Site configuration → Domain management → **Add a domain**, y seguí las instrucciones. El proyecto viejo tiene un archivo `_redirects` de Netlify, así que el dominio puede estar hoy ahí: en ese caso primero quitalo del sitio viejo.

Cuando el dominio ya apunte al sitio nuevo, MercadoPago devuelve a los clientes a `contreburger.com` (eso está en `functions/index.js`, constante `SITIO`).

## Bueno saber

- **Calculadora:** quedó igual y guarda sus datos *en el navegador*. Los vas a seguir viendo sólo si entrás desde el mismo navegador y desde `contreburger.com` (en `localhost` aparece vacía).
- **Menú de respaldo:** si Firebase no responde mientras publicás, la web usa `src/data/menu-respaldo.json`. Para actualizarlo:
  ```powershell
  node scripts/actualizar-respaldo.mjs
  ```
- **Fotos:** están en `public/img`, ya achicadas. Las fotos que subas desde el panel se achican solas.
- **Pago con MercadoPago:** el cartel de "¡Pago exitoso!" sólo aparece si MercadoPago confirma el pago. Igual, antes de cocinar mirá que el pago figure en tu app de MercadoPago.
