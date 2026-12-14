# La biblioteca de Nelson · Cripta Lunar

Refugio literario personal: escritos, poemas, relatos, atlas emocional y cuaderno de ideas.
Tú escribes; tus invitados leen lo que marques como publicado. **Sin Firebase ni servidores.**

## Cómo está armado

```
Tu navegador (editor)  ────sincroniza────▶  Tu Drive («Cripta Lunar»)  ◀──lee──  Portero (Apps Script)  ◀──  Invitados
```

- **Drive es la fuente de verdad.** Cada escrito es un `.md` legible en cualquier editor, con sus datos en la cabecera:

  ```
  Cripta Lunar/
    escritos/noches-de-silencio-03559903.md    texto + cabecera (título, colección, publicado: true…)
    biblioteca.json  cuaderno.json  manuscritos.json   colecciones, emociones, cuaderno, formato enriquecido
    invitados.json                                      quién puede entrar (correo o llave)
    publicado.json                                      lo que ven los invitados (se regenera al guardar)
  ```
  Si algún día no tienes la página, todo sigue ahí. Un libro futuro sale de esos `.md` con Pandoc (PDF, EPUB o LaTeX).
- **El portero** (`apps-script/Code.gs`) vive en tu cuenta de Google. El invitado le manda su correo verificado por
  Google (o su llave) y recibe **solo** lo publicado. Nadie más toca tu Drive.
- **La app** pide a Google el permiso mínimo (`drive.file`): solo ve los archivos que ella misma crea.

## Puesta en marcha (una sola vez)

### 1. Google Cloud: permiso para la app
1. En <https://console.cloud.google.com> abre (o crea) un proyecto y activa **Google Drive API**.
2. *Google Auth Platform / Pantalla de consentimiento*: tipo **Externo**; añade los permisos `drive.file`, `openid`,
   `email` y `profile` y **publica la app** («En producción»). Con solo esos permisos no hace falta verificación
   (comprueba que aparezcan como no confidenciales); así no hay límite de 100 usuarios ni caducidad de 7 días.
3. *Credenciales → Crear ID de cliente de OAuth → Aplicación web*. En **Orígenes de JavaScript autorizados** pon
   `http://localhost:3000` y, más adelante, la URL donde publiques la página. Copia el ID de cliente.

### 2. El portero (Apps Script)
1. En <https://script.google.com> crea un proyecto. Pega `apps-script/Code.gs` y pon tu ID de cliente en `CLIENT_ID`.
2. *Configuración del proyecto → «Mostrar el archivo de manifiesto appsscript.json»* y pega el contenido de
   `apps-script/appsscript.json` (solo pide lectura de Drive y poder consultar a Google).
3. **Implementar → Nueva implementación → Aplicación web**: *Ejecutar como: yo* · *Quién tiene acceso: cualquier persona*.
   Autoriza y copia la URL (termina en `/exec`). Ábrela en el navegador: debe mostrar `{"ok":true,…}`.
4. Después de crear tu primer escrito, pulsa la luna (☾) → **Ver en Drive**, copia el ID de la URL
   (`…/folders/ESTE_ID`) y ponlo en `CARPETA_ID`. **Cada cambio al script requiere una nueva versión**
   (Implementar → Gestionar implementaciones → editar → Nueva versión).

### 3. La página
```
npm install
cp .env.example .env.local        # pon VITE_GOOGLE_CLIENT_ID y VITE_PORTERO_URL
npm run dev
```
Para publicarla: `npm run build` y sube `dist/` a Cloudflare Pages, GitHub Pages o Netlify (define las mismas variables
`VITE_*` en el servicio, y añade esa URL a los orígenes autorizados del paso 1.3).

## Uso diario

- **Tú:** al entrar se sincroniza con Drive. Publicar, ocultar, invitados y demás cambios se guardan solos.
  El texto se guarda en Drive con **Guardar** (o Ctrl/Cmd+S); mientras tanto queda en este navegador.
  Ojo: un guardado automático sube también el texto pendiente.
- **Invitados:** en *Invitados* añade nombre y Gmail; la app genera una llave. Se guarda solo y la persona entra
  con **«Sign in with Google»** (si su correo está en la lista) o con la llave / el **enlace de acceso** que copias del
  botón junto a cada invitado. Para quitar a alguien: bórralo.
- **Varios equipos:** si otro cambió algo, aparece **Actualizar**; si ambos editaron el mismo texto, queda una copia.

## Migrar desde la versión con Firebase
Tus escritos viven en el navegador donde los creaste. En la versión anterior pulsa **Traer** una última vez, abre
esta versión **en la misma dirección** (mismo dominio o mismo `localhost:puerto`) y pulsa **Guardar**.
La carpeta «Cripta Lunar» antigua (con Google Docs) no se reutiliza; si la tienes, renómbrala para que no se confunda.

## Límites a tener en cuenta
- La última escritura gana: si editas el mismo `.md` en Drive y en la app a la vez, prevalece lo último que guardes.
- El portero verifica el correo con el servicio `tokeninfo` de Google: sobra para unas pocas personas.
- Apps Script tarda 1–3 s en «despertar» y tiene cuotas diarias (muy por encima de un uso familiar).
