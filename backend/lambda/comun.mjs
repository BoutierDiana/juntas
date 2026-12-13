// Utilidades que comparten las Lambdas.
import { PREGUNTAS } from '../../frontend/src/datos/preguntas.js';
import { CIUDADES_DISPONIBLES } from '../../frontend/src/datos/ciudades.js';

// Índice de DynamoDB que busca los centros de un departamento.
export const INDICE_CIUDAD = 'porCiudad';

// Solo acepta departamentos que tienen centros (ver frontend/src/datos/ciudades.js).
export function validarCiudad(ciudad) {
  return CIUDADES_DISPONIBLES.includes(ciudad) ? ciudad : null;
}

// Respuesta en el formato que espera API Gateway (HTTP API).
export function responder(estado, cuerpo) {
  return {
    statusCode: estado,
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(cuerpo),
  };
}

// Lee el cuerpo JSON de la petición sin romperse si viene vacío o mal escrito.
export function leerCuerpo(event) {
  if (!event?.body) return {};
  const texto = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  try {
    const datos = JSON.parse(texto);
    return datos && typeof datos === 'object' ? datos : {};
  } catch {
    return null;
  }
}

// Solo acepta las claves y valores que existen en las preguntas de la app.
// Cualquier otra cosa se descarta: nunca llega un nombre ni texto libre.
export function validarRespuestas(entrada) {
  if (!entrada || typeof entrada !== 'object') return null;
  const limpias = {};
  for (const pregunta of PREGUNTAS) {
    const valor = entrada[pregunta.clave];
    if (valor === undefined) continue;
    if (!pregunta.opciones.some((o) => o.valor === valor)) return null;
    limpias[pregunta.clave] = valor;
  }
  return limpias;
}

// Registro sin datos de salud: solo el nombre del error.
export function registrarError(donde, error) {
  console.error(JSON.stringify({ nivel: 'error', donde, error: error?.name ?? 'Error' }));
}
