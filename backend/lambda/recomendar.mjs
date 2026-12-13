// POST /recomendar
// Recibe las 6 respuestas y el departamento, lee los centros de esa ciudad en DynamoDB y devuelve los 3 mejores.
// La elección usa las mismas reglas que la app (frontend/src/logica/ranking.js).
// Bedrock solo redacta la explicación; si falla, se usa la frase con reglas.
// Las respuestas NO se guardan ni se escriben en los registros.
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import { recomendar, explicar } from '../../frontend/src/logica/ranking.js';
import { responder, leerCuerpo, validarRespuestas, validarCiudad, registrarError } from './comun.mjs';
import { leerCiudadDeDynamo } from './consultorios.mjs';

const INSTRUCCIONES = `Eres parte de una app que ayuda a mujeres con discapacidad motriz a elegir un consultorio ginecológico accesible.
Para cada consultorio recibes lo que cumple y lo que le falta.
Escribe para cada uno UNA o DOS frases cortas en español sencillo, cálido y respetuoso, hablando de "tú".
Usa solo los datos recibidos. No inventes nada. No des consejos médicos.
Si le falta algo, dilo con claridad y amabilidad.
Responde SOLO con un arreglo JSON de textos, en el mismo orden. Ejemplo: ["texto 1", "texto 2"]`;

// Pide a Bedrock las explicaciones de todos los resultados en una sola llamada.
export async function redactarConBedrock(cliente, modelo, resultados) {
  const datos = resultados.map((r, i) => ({
    numero: i + 1,
    consultorio: r.consultorio.nombre,
    cumple: r.motivos.filter((m) => m.ok).map((m) => m.texto),
    falta: r.motivos.filter((m) => !m.ok).map((m) => m.texto),
  }));
  const respuesta = await cliente.send(new ConverseCommand({
    modelId: modelo,
    system: [{ text: INSTRUCCIONES }],
    messages: [{ role: 'user', content: [{ text: JSON.stringify(datos) }] }],
    inferenceConfig: { maxTokens: 400, temperature: 0.3 },
  }));
  const texto = respuesta.output?.message?.content?.find((b) => b.text)?.text ?? '';
  return interpretarExplicaciones(texto, resultados.length);
}

// El texto del modelo no es de confianza: se revisa antes de usarlo.
export function interpretarExplicaciones(texto, cantidad) {
  const inicio = texto.indexOf('[');
  const fin = texto.lastIndexOf(']');
  if (inicio === -1 || fin <= inicio) return null;
  try {
    const lista = JSON.parse(texto.slice(inicio, fin + 1));
    if (!Array.isArray(lista) || lista.length !== cantidad) return null;
    if (!lista.every((t) => typeof t === 'string' && t.trim().length > 0 && t.length <= 400)) return null;
    return lista.map((t) => t.trim());
  } catch {
    return null;
  }
}

// Métrica propia en CloudWatch (formato EMF): cuántas veces se usó la frase con reglas.
function contarPlanB() {
  console.log(JSON.stringify({
    _aws: { Timestamp: Date.now(), CloudWatchMetrics: [{ Namespace: 'JuntasNosCuidamos', Dimensions: [[]], Metrics: [{ Name: 'ExplicacionConReglas', Unit: 'Count' }] }] },
    ExplicacionConReglas: 1,
  }));
}

// Se separa la lógica de los clientes de AWS para poder probarla sin internet.
export function crearManejador({ leerConsultorios, redactar }) {
  return async (event) => {
    const cuerpo = leerCuerpo(event);
    if (cuerpo === null) return responder(400, { error: 'El cuerpo debe ser JSON.' });
    const respuestas = validarRespuestas(cuerpo.respuestas);
    if (!respuestas) return responder(400, { error: 'Respuestas no válidas.' });
    // Sin departamento es Santa Cruz (versiones viejas de la app).
    const ciudad = cuerpo.ciudad === undefined ? 'scz' : validarCiudad(cuerpo.ciudad);
    if (!ciudad) return responder(400, { error: 'Departamento no válido.' });

    let consultorios;
    try {
      consultorios = await leerConsultorios(ciudad);
    } catch (error) {
      registrarError('leerConsultorios', error);
      return responder(503, { error: 'No pudimos leer los consultorios. Intenta de nuevo.' });
    }

    const resultados = recomendar(respuestas, consultorios, 3);
    // Sin "redactar", Bedrock está apagado: se usa la frase con reglas sin intentarlo.
    let textos = null;
    if (redactar) {
      try {
        textos = await redactar(resultados);
      } catch (error) {
        registrarError('bedrock', error);
      }
      if (!textos) contarPlanB();
    }

    return responder(200, {
      resultados: resultados.map((r, i) => ({
        ...r,
        explicacion: textos?.[i] ?? explicar(r),
        fuenteExplicacion: textos ? 'bedrock' : 'reglas',
      })),
    });
  };
}

// --- Conexión real con AWS (solo se usa dentro de Lambda) ---
const bedrock = new BedrockRuntimeClient({ maxAttempts: 2, requestHandler: { requestTimeout: 6000 } });

// Los consultorios casi no cambian: se guardan 5 minutos en memoria, por ciudad,
// para no leer DynamoDB en cada búsqueda.
const cache = new Map();
async function leerConsultoriosDeDynamo(ciudad) {
  const guardado = cache.get(ciudad);
  if (guardado && Date.now() < guardado.hasta) return guardado.datos;
  const datos = await leerCiudadDeDynamo(ciudad);
  cache.set(ciudad, { hasta: Date.now() + 5 * 60 * 1000, datos });
  return datos;
}

export const handler = crearManejador({
  leerConsultorios: leerConsultoriosDeDynamo,
  // Bedrock solo se usa si el despliegue indicó un modelo (ver bin/juntas.ts).
  redactar: process.env.MODELO_BEDROCK
    ? (resultados) => redactarConBedrock(bedrock, process.env.MODELO_BEDROCK, resultados)
    : null,
});
