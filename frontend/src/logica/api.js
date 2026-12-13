// Conexión con la API en AWS (API Gateway + Lambda).
// La dirección viene de VITE_API_URL. No es un secreto: es pública.
// Si no hay dirección, no hay internet o la API tarda, la app usa sus datos locales.
const URL_API = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export const hayApi = Boolean(URL_API);

async function pedir(ruta, opciones = {}, esperaMs = 8000) {
  if (!hayApi) throw new Error('Sin API configurada');
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), esperaMs);
  try {
    const respuesta = await fetch(`${URL_API}${ruta}`, {
      ...opciones,
      headers: { 'content-type': 'application/json', ...opciones.headers },
      signal: control.signal,
    });
    if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
    return await respuesta.json();
  } finally {
    clearTimeout(temporizador);
  }
}

// Solo se envían las 6 respuestas y el departamento. Nunca el nombre ni otros datos.
export async function recomendarEnLinea(respuestas, ciudad) {
  const datos = await pedir('/recomendar', { method: 'POST', body: JSON.stringify({ respuestas, ciudad }) });
  return datos.resultados;
}

// Solo los centros de un departamento (DynamoDB los busca con el índice "porCiudad").
export async function listarConsultorios(ciudad) {
  const datos = await pedir(`/consultorios?ciudad=${encodeURIComponent(ciudad)}`);
  return datos.consultorios;
}

// Devuelve el audio MP3 de Amazon Polly como dirección "data:" lista para reproducir.
export async function vozEnLinea(texto) {
  const datos = await pedir('/voz', { method: 'POST', body: JSON.stringify({ texto: texto.slice(0, 1500) }) }, 10000);
  return `data:${datos.formato};base64,${datos.audio}`;
}
