# Contreburger (versión Astro)

La web de siempre, mismo menú y mismas fotos, pero más rápida y con el admin bien cerrado.
El proyecto viejo (`contreweb`) sigue intacto al lado.

## Dónde se corre cada comando

Todos los comandos van en **PowerShell abierto dentro de la carpeta `contreburger-astro`**:
abrí la carpeta en el Explorador de Windows, hacé clic en la barra de dirección, escribí `powershell` y apretá Enter.

## Qué cambiar y dónde

| Quiero cambiar…                                    | Dónde                                    |
|----------------------------------------------------|------------------------------------------|
| Productos, precios, stock, fotos, cinta, envío     | El panel: `contreburgerapp.netlify.app/admin` (se ve al instante, sin publicar) |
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

## Probar MercadoPago antes de publicar

En tu compu (`localhost`) el pago no se puede probar completo, porque MercadoPago necesita devolverte a una dirección `https`. Usá la **vista previa de Netlify** del pull request (por ejemplo `https://deploy-preview-1--contreburgerapp.netlify.app`): es privada y no toca la web en vivo.

1. Abrí la vista previa en el celular y hacé **una compra real chica**, por ejemplo el producto más barato, pagando con MercadoPago.
2. Revisá que pase todo: pagás → volvés a esa misma dirección → aparece **"¡Pago aprobado!"** → el botón arma el mensaje de WhatsApp.
3. Devolvete la plata desde la app de MercadoPago: *Actividad* → el pago → **Devolver dinero**.

En las vistas previas, Netlify muestra abajo una barra ("Collaborate / Log in") que puede tapar botones: cerrala con la **X**, o apagala en Netlify → *Deploy Previews* → **Netlify Drawer**.

El servidor de pagos sólo devuelve al cliente a direcciones tuyas: `contreburgerapp.netlify.app`, sus vistas previas, `contreburger-web.web.app` o las direcciones de prueba de Firebase. Cualquier otra vuelve a `contreburgerapp.netlify.app`.

## Publicar la web

La web se publica en **Netlify**, conectado al repositorio de GitHub `Eriicck/contreburgerapp`:

- Lo que se sube a la rama **`main`** se publica solo en **https://contreburgerapp.netlify.app** (la web en vivo).
- Lo que se sube a otra rama con un pull request abierto genera una **vista previa** con su propio link, sin tocar la web en vivo.

Cada vez que cambies `datos-del-local.js` o el diseño, hay que subirlo a GitHub. Los precios y el stock **no**: la web los busca en vivo desde el panel.

## Dirección de la web y dominio propio

Hoy la web vive en **https://contreburgerapp.netlify.app**. Cuando se une el pull request a `main`, Netlify reemplaza ahí la web vieja por la nueva: **mismo link, tecnología nueva**.

`contreburger.com` **no está registrado** (nadie lo compró). Si querés un dominio propio:

1. Compralo: `contreburger.com.ar` en [NIC.ar](https://nic.ar) o `contreburger.com` en cualquier registrador.
2. En Netlify: *Domain management* → **Add a domain** y seguí las instrucciones.
3. Cambiá la dirección en tres lugares: `src/datos-del-local.js` (`dominio`), `astro.config.mjs` (`site`) y `functions/index.js` (`SITIO`). Después subí el cambio y publicá el servidor de pagos.

## Bueno saber

- **Calculadora:** quedó igual y guarda sus datos *en el navegador*. Los vas a seguir viendo sólo si entrás desde el mismo navegador y desde la misma dirección de la web (en `localhost` aparece vacía).
- **Menú de respaldo:** si Firebase no responde mientras publicás, la web usa `src/data/menu-respaldo.json`. Para actualizarlo:
  ```powershell
  node scripts/actualizar-respaldo.mjs
  ```
- **Fotos:** están en `public/img`, ya achicadas. Las fotos que subas desde el panel se achican solas.
- **Pago con MercadoPago:** el cartel de "¡Pago exitoso!" sólo aparece si MercadoPago confirma el pago. Igual, antes de cocinar mirá que el pago figure en tu app de MercadoPago.
