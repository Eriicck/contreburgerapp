# Revisión del proyecto actual (contreweb)

Fecha: 28/11/2026. No se modificó nada del código viejo; sólo se agregó `public/img/` (fotos bajadas) y este archivo.

Prioridad: 🔴 urgente · 🟠 importante · 🟡 prolijidad

## Seguridad

1. 🔴 **La "puerta" del admin es de cartón.** `src/main.jsx` deja pasar a `/admin` y `/calculadora` a cualquiera que tenga la marca `contre_auth = true` en su navegador. Cualquiera la escribe en 5 segundos desde la consola. *Es un cartel de "sólo personal" sin cerradura.*
2. 🔴 **Cualquiera puede crearse una cuenta.** Con el login por email activado en Firebase, cualquiera puede registrarse usando la clave pública del sitio (aunque la web no tenga botón de "registrarse"). Si las reglas de Firestore dicen "cualquier usuario logueado puede escribir", un desconocido puede cambiar precios o borrar el menú.
3. 🔴 **Las reglas de Firestore y Storage no están en el proyecto.** Se manejan a mano desde la consola, así que no se pueden revisar ni versionar. No probé escribir en la base real para no tocar datos en producción. Lo que sí comprobé: cualquiera puede **listar** todas las fotos del bucket `contreburger-web`.
4. 🔴 **MercadoPago cobra el precio que manda el navegador.** `functions/index.js` usa `item.price` y `deliveryCost` tal como llegan del cliente. Alguien con conocimientos puede pagar $1 por una hamburguesa. *Es como dejar que el cliente escriba el ticket.* El servidor tiene que buscar los precios en la base.
5. 🟠 **El cartel de "¡Pago exitoso!" se puede falsificar.** Aparece con sólo entrar a `contreburger.com/?status=approved&payment_id=123` (y algo guardado en el navegador). Antes de cocinar hay que mirar el pago en la app de MercadoPago.
6. 🟢 Bien hecho: el token de MercadoPago está como secreto (`MP_ACCESS_TOKEN`) y nunca llega al navegador.
7. 🟡 La configuración de Firebase (`apiKey`, etc.) **no es secreta** (Google la diseñó para ser pública), pero está copiada en 3 lugares: `src/App.jsx`, `src/firebase.jsx` y `seed.js`.

## Archivos gigantes y código repetido

8. 🟠 Todo en un solo archivo: `App.jsx` (863 líneas), `admin.jsx` (808), `calculadora.jsx` (988). *Una cocina donde heladera, horno y caja están en el mismo mueble.*
9. 🟠 `src/App_de_Contreburger.jsx` (1294 líneas) no lo usa nadie: es una copia vieja.
10. 🟡 **Ojo:** `src/calculadora.jsx` **sí está en uso** (ruta `/calculadora`). No es una copia.
11. 🟡 El mensaje de WhatsApp se arma 3 veces de 3 formas distintas. En el de "pago exitoso" se usa `%0A` a mano: si el cliente pone `#` o `&` en la dirección, el mensaje llega cortado.
12. 🟡 Los íconos se redefinen en cada archivo (y existe `src/comoponents/Icons.jsx`, con error de tipeo, que no se usa).
13. 🟡 `App.jsx` no usa `firebase.jsx`: inicializa Firebase de nuevo por su cuenta.
14. 🟡 `admin.jsx` crea categorías "de ejemplo" si la colección está vacía: si se abre en dos pestañas, se duplican.

## Datos del local desparramados

15. 🟠 El número de WhatsApp está escrito a mano en 2 archivos, los horarios dentro del texto de la cinta, Instagram en el footer, el TikTok apunta a `#` (no va a ningún lado), y las URLs de vuelta de MercadoPago están fijas en `functions/index.js`.

## Velocidad y Google

16. 🟠 **La página llega vacía.** Todo se arma en el navegador (`<div id="root"></div>`). Google y la vista previa de WhatsApp ven poco o nada, y en celulares lentos se ve en blanco al principio.
17. 🟠 **Fotos pesadísimas:** una de cerveza pesa 8 MB, otra 1 MB, el video del header 7 MB, y las fotos de portada vienen de Unsplash a 2000 px.
18. 🟡 Cada visitante descarga todo Firebase y abre una conexión "en vivo" con la base sólo para ver el menú (más lento y más lecturas cobrables).
19. 🟡 El ícono de la pestaña apunta a `/contreweb/public/favicon.ico`, que no existe.

## Otros

20. 🟠 La calculadora guarda todo **sólo en el navegador** (`localStorage`). Si se borra el historial o se cambia de compu, se pierde todo.
21. 🟡 Si el pago falla o queda pendiente, el cliente vuelve al inicio sin ningún aviso.
22. 🟡 El `README.md` es el de la plantilla de Vite, no explica nada del proyecto.

## Fotos (paso 1)

- Bajadas 40 de 45 a `public/img/` (22 MB). Las 5 que faltan son `.png` viejas de `pedido-digital-online` cuyos links ya no existen (error 403); sólo se mencionan en `seed.js` y como ejemplo en `admin.jsx`. Hay versiones `.jpg`/`.webp` de las mismas que sí se bajaron.
- El bucket `pedido-digital-online` no deja listar su contenido, así que de ahí se bajó cada foto que aparece en el código o en la base.
