import { describe, it, expect } from 'vitest';
import { distanciaKm, zonaDesde, textoDistancia, desempatarPorDistancia, enlaceComoLlegar, CENTRO_CIUDAD } from './ubicacion.js';
import { CONSULTORIOS } from '../datos/consultorios-demo.js';

describe('ubicación', () => {
  it('calcula la distancia en kilómetros', () => {
    const florecer = CONSULTORIOS.find((c) => c.id === 'a');
    expect(distanciaKm(CENTRO_CIUDAD, florecer)).toBeCloseTo(3.5, 0);
    expect(distanciaKm(CENTRO_CIUDAD, CENTRO_CIUDAD)).toBe(0);
  });

  it('la zona calculada de cada centro es la zona que tiene en los datos', () => {
    for (const c of CONSULTORIOS) expect(zonaDesde(c, c.ciudadId), c.nombre).toBe(c.zona);
  });

  it('fuera de Santa Cruz no inventa una zona', () => {
    expect(zonaDesde({ lat: -17.3935, lng: -66.157 })).toBeNull(); // Cochabamba
  });

  it('escribe la distancia en palabras sencillas', () => {
    expect(textoDistancia(0.34)).toBe('A 300 m de ti');
    expect(textoDistancia(0.02)).toBe('A 100 m de ti');
    expect(textoDistancia(2.34)).toBe('A 2,3 km de ti');
  });

  it('desempata por distancia sin pasar por encima de la compatibilidad', () => {
    const lejos = { cumpleTodo: true, porcentaje: 80, consultorio: { lat: -17.70, lng: -63.18 } };
    const cerca = { cumpleTodo: true, porcentaje: 80, consultorio: { lat: -17.78, lng: -63.18 } };
    const mejor = { cumpleTodo: true, porcentaje: 100, consultorio: { lat: -17.60, lng: -63.18 } };
    const orden = desempatarPorDistancia([lejos, mejor, cerca], CENTRO_CIUDAD);
    expect(orden).toEqual([mejor, cerca, lejos]);
    expect(desempatarPorDistancia([lejos, cerca], null)).toEqual([lejos, cerca]);
  });

  it('arma el enlace de Google Maps con las coordenadas del centro', () => {
    expect(enlaceComoLlegar({ lat: -17.752, lng: -63.1785 }))
      .toBe('https://www.google.com/maps/dir/?api=1&destination=-17.752%2C-63.1785');
  });
});

describe('otras ciudades', () => {
  it('detecta la ciudad por la ubicación', async () => {
    const { ciudadDesde } = await import('./ubicacion.js');
    expect(ciudadDesde({ lat: -17.39, lng: -66.16 })?.id).toBe('cbba');
    expect(ciudadDesde({ lat: -16.5, lng: -68.13 })?.id).toBe('lpz');
    expect(ciudadDesde({ lat: -17.97, lng: -67.11 })?.id).toBe('oru');
    expect(ciudadDesde({ lat: -10, lng: -60 })).toBeNull();
  });

  it('calcula la zona desde la plaza de cada ciudad', async () => {
    const { zonaDesde } = await import('./ubicacion.js');
    expect(zonaDesde({ lat: -17.39, lng: -66.16 }, 'cbba')).toBe('centro');
    expect(zonaDesde({ lat: -17.39, lng: -66.16 }, 'scz')).toBeNull();
  });
});
