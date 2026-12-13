// GET /consultorios?ciudad=scz
// Devuelve los centros de un departamento. Usa el índice "porCiudad" de DynamoDB:
// así cada ciudad lee solo sus centros, aunque un día haya cientos en todo el país.
// Sin ?ciudad= devuelve todos (para versiones viejas de la app).
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { responder, registrarError, validarCiudad, INDICE_CIUDAD } from './comun.mjs';

export function crearManejador({ leerCiudad, leerTodos }) {
  return async (event) => {
    const pedida = event?.queryStringParameters?.ciudad;
    const ciudad = pedida === undefined ? null : validarCiudad(pedida);
    if (pedida !== undefined && !ciudad) return responder(400, { error: 'Departamento no válido.' });
    try {
      const lista = ciudad ? await leerCiudad(ciudad) : await leerTodos();
      const consultorios = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));
      return responder(200, { consultorios });
    } catch (error) {
      registrarError('consultorios', error);
      return responder(503, { error: 'No pudimos leer los consultorios. Intenta de nuevo.' });
    }
  };
}

// --- Conexión real con AWS (solo se usa dentro de Lambda) ---
const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLA = process.env.TABLA_CONSULTORIOS;

export async function leerCiudadDeDynamo(ciudad) {
  const salida = await dynamo.send(new QueryCommand({
    TableName: TABLA,
    IndexName: INDICE_CIUDAD,
    KeyConditionExpression: 'ciudadId = :c',
    ExpressionAttributeValues: { ':c': ciudad },
  }));
  return salida.Items ?? [];
}

export const handler = crearManejador({
  leerCiudad: leerCiudadDeDynamo,
  leerTodos: async () => (await dynamo.send(new ScanCommand({ TableName: TABLA }))).Items ?? [],
});
