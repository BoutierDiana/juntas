// Pruebas de las Lambdas sin conectarse a AWS: se les pasan datos falsos.
import { describe, it, expect, vi } from 'vitest';
import { crearManejador as crearRecomendar, interpretarExplicaciones } from '../lambda/recomendar.mjs';
import { crearManejador as crearVoz } from '../lambda/voz.mjs';
import { validarRespuestas } from '../lambda/comun.mjs';
import { CONSULTORIOS } from '../../frontend/src/datos/consultorios-demo.js';

const respuestas = { zona: 'norte', movilidad: 'silla-electrica', examen: 'grua', estribos: 'no', necesidad: 'chequeo', doctora: 'si' };
const peticion = (cuerpo) => ({ body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo) });

describe('validarRespuestas', () => {
  it('acepta solo valores que existen en las preguntas', () => {
    expect(validarRespuestas(respuestas)).toEqual(respuestas);
    expect(validarRespuestas({ ...respuestas, examen: 'otra-cosa' })).toBeNull();
  });

  it('descarta campos extra como un nombre', () => {
    expect(validarRespuestas({ zona: 'sur', nombre: 'María' })).toEqual({ zona: 'sur' });
  });
});

describe('POST /recomendar', () => {
  it('devuelve 3 resultados con la explicación de Bedrock', async () => {
    const manejador = crearRecomendar({
      leerConsultorios: async () => CONSULTORIOS,
      redactar: async (r) => r.map((x) => `Explicación de ${x.consultorio.nombre}`),
    });
    const res = await manejador(peticion({ respuestas }));
    const cuerpo = JSON.parse(res.body);
    expect(res.statusCode).toBe(200);
    expect(cuerpo.resultados).toHaveLength(3);
    expect(cuerpo.resultados[0].consultorio.id).toBe('a');
    expect(cuerpo.resultados[0].explicacion).toBe('Explicación de Centro Ginecológico Florecer');
    expect(cuerpo.resultados[0].fuenteExplicacion).toBe('bedrock');
  });

  it('si Bedrock falla, usa la frase con reglas (plan B)', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const manejador = crearRecomendar({
      leerConsultorios: async () => CONSULTORIOS,
      redactar: async () => { throw new Error('sin acceso'); },
    });
    const cuerpo = JSON.parse((await manejador(peticion({ respuestas }))).body);
    expect(cuerpo.resultados[0].fuenteExplicacion).toBe('reglas');
    expect(cuerpo.resultados[0].explicacion).toMatch(/^Te lo recomendamos porque/);
    // El registro del error no incluye las respuestas de salud.
    expect(JSON.stringify(err.mock.calls)).not.toContain('silla');
    log.mockRestore(); err.mockRestore();
  });

  it('con Bedrock apagado usa la frase con reglas sin registrar errores', async () => {
    const errores = vi.spyOn(console, 'error').mockImplementation(() => {});
    const manejador = crearRecomendar({ leerConsultorios: async () => CONSULTORIOS, redactar: null });
    const res = await manejador(peticion({ respuestas }));
    const cuerpo = JSON.parse(res.body);
    expect(res.statusCode).toBe(200);
    expect(cuerpo.resultados).toHaveLength(3);
    expect(cuerpo.resultados.every((r) => r.fuenteExplicacion === 'reglas' && r.explicacion)).toBe(true);
    expect(errores).not.toHaveBeenCalled();
    errores.mockRestore();
  });

  it('rechaza respuestas inventadas o JSON roto', async () => {
    const manejador = crearRecomendar({ leerConsultorios: async () => CONSULTORIOS, redactar: async () => null });
    expect((await manejador(peticion({ respuestas: { zona: 'luna' } }))).statusCode).toBe(400);
    expect((await manejador(peticion('{roto'))).statusCode).toBe(400);
  });

  it('si DynamoDB falla, responde 503 con un mensaje claro', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const manejador = crearRecomendar({ leerConsultorios: async () => { throw new Error('x'); }, redactar: async () => null });
    expect((await manejador(peticion({ respuestas }))).statusCode).toBe(503);
    err.mockRestore();
  });
});

describe('interpretarExplicaciones (texto del modelo)', () => {
  it('lee un arreglo JSON aunque venga con texto alrededor', () => {
    expect(interpretarExplicaciones('Aquí va:\n["uno", "dos"]', 2)).toEqual(['uno', 'dos']);
  });

  it('rechaza respuestas con otra cantidad o mal formadas', () => {
    expect(interpretarExplicaciones('["uno"]', 2)).toBeNull();
    expect(interpretarExplicaciones('no es json', 1)).toBeNull();
    expect(interpretarExplicaciones('[1, 2]', 2)).toBeNull();
  });
});

describe('POST /voz', () => {
  it('devuelve el audio en base64', async () => {
    const manejador = crearVoz({ sintetizar: async () => new Uint8Array([1, 2, 3]) });
    const cuerpo = JSON.parse((await manejador(peticion({ texto: 'Hola' }))).body);
    expect(cuerpo).toEqual({ formato: 'audio/mpeg', audio: 'AQID' });
  });

  it('rechaza texto vacío o demasiado largo', async () => {
    const manejador = crearVoz({ sintetizar: async () => new Uint8Array() });
    expect((await manejador(peticion({ texto: '' }))).statusCode).toBe(400);
    expect((await manejador(peticion({ texto: 'a'.repeat(1501) }))).statusCode).toBe(400);
  });
});
