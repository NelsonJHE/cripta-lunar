/**
 * Portero de «La biblioteca de Nelson».
 *
 * Vive en tu cuenta de Google y lee TU Drive. Los invitados nunca tocan tu Drive:
 * le mandan al portero su correo verificado por Google (o su llave) y el portero
 * responde solo con lo que has publicado. Sin servidores y sin Firebase.
 *
 * Configuración (2 valores):
 *   CLIENT_ID  → el mismo ID de cliente de Google que usa la página (VITE_GOOGLE_CLIENT_ID).
 *   CARPETA_ID → ID de la carpeta «Cripta Lunar» (el final de su URL en Drive). Si lo dejas
 *                vacío busca una carpeta con ese nombre, pero con carpetas repetidas
 *                puede escoger la equivocada: se recomienda ponerlo.
 */
const CLIENT_ID = 'PEGA_AQUI_TU_CLIENT_ID.apps.googleusercontent.com';
const CARPETA_ID = '';
const NOMBRE_CARPETA = 'Cripta Lunar';

function doGet() {
  return salida({ ok: true, servicio: 'portero de la biblioteca' });
}

function doPost(e) {
  try {
    const pet = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const raiz = carpeta();
    if (!raiz) return salida({ ok: false, error: 'sin_carpeta' });

    const invitados = (leerJson(raiz, 'invitados.json', { invitados: [] }).invitados) || [];
    const invitado = identificar(pet, invitados);
    if (!invitado) {
      Utilities.sleep(800); // frena los intentos de adivinar llaves
      return salida({ ok: false, error: 'sin_acceso' });
    }
    const pub = leerJson(raiz, 'publicado.json', { sitio: {}, escritos: [] });
    return salida({
      ok: true,
      invitado: { nombre: invitado.name, sexo: invitado.sex },
      sitio: pub.sitio || {},
      escritos: pub.escritos || [],
    });
  } catch (err) {
    return salida({ ok: false, error: 'error', detalle: String(err) });
  }
}

/** Devuelve el invitado autorizado (por correo verificado o por llave) o null. */
function identificar(pet, invitados) {
  const activos = invitados.filter(function (g) { return g && g.activo !== false; });
  if (pet.idToken) {
    const correo = correoDelToken(String(pet.idToken));
    if (!correo) return null;
    return activos.find(function (g) { return g.gmail && String(g.gmail).trim().toLowerCase() === correo; }) || null;
  }
  if (pet.llave) {
    const llave = String(pet.llave).trim();
    return activos.find(function (g) { return g.id && g.id === llave; }) || null;
  }
  return null;
}

/** Valida con Google el token de identidad y devuelve el correo verificado. */
function correoDelToken(idToken) {
  const r = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true }
  );
  if (r.getResponseCode() !== 200) return null;
  const t = JSON.parse(r.getContentText());
  if (t.aud !== CLIENT_ID) return null; // el token debe ser para ESTA aplicación
  if (String(t.email_verified) !== 'true') return null;
  if (Number(t.exp) * 1000 < Date.now()) return null;
  if (t.iss !== 'accounts.google.com' && t.iss !== 'https://accounts.google.com') return null;
  return String(t.email).trim().toLowerCase();
}

function carpeta() {
  if (CARPETA_ID) return DriveApp.getFolderById(CARPETA_ID);
  const it = DriveApp.getFoldersByName(NOMBRE_CARPETA);
  return it.hasNext() ? it.next() : null;
}

function leerJson(raiz, nombre, porDefecto) {
  const it = raiz.getFilesByName(nombre);
  return it.hasNext() ? JSON.parse(it.next().getBlob().getDataAsString('UTF-8')) : porDefecto;
}

function salida(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
