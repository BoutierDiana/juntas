// GET /consultorios
// Devuelve la lista de consultorios (para "Revisar mi consultorio").
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { responder, registrarError } from './comun.mjs';

const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async () => {
  try {
    const salida = await dynamo.send(new ScanCommand({ TableName: process.env.TABLA_CONSULTORIOS }));
    const consultorios = (salida.Items ?? []).sort((a, b) => a.nombre.localeCompare(b.nombre));
    return responder(200, { consultorios });
  } catch (error) {
    registrarError('consultorios', error);
    return responder(503, { error: 'No pudimos leer los consultorios. Intenta de nuevo.' });
  }
};
