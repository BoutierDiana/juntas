import { describe, it, expect } from 'vitest';
import {
  nombreValido, limpiarNombre, edadValida, limpiarCarnet, carnetValido, perfilCompleto,
  carnetTapado, primerNombre, iniciales, lineaDatos, consejoPorEdad,
} from './perfil.js';
import { textoQR } from './ficha.js';

const perfil = { nombre: '  María   López ', edad: 34, carnet: '1234567', extension: 'SC' };

describe('perfil', () => {
  it('acepta nombres con tildes y ñ, y rechaza números o nombres vacíos', () => {
    expect(nombreValido('María José Peña')).toBe(true);
    expect(nombreValido('A')).toBe(false);
    expect(nombreValido('María 2')).toBe(false);
    expect(limpiarNombre('  María   López ')).toBe('María López');
  });

  it('pide una edad entre 10 y 110 años', () => {
    expect(edadValida(34)).toBe(true);
    expect(edadValida(9)).toBe(false);
    expect(edadValida(34.5)).toBe(false);
  });

  it('el carnet tiene de 5 a 10 dígitos y una extensión de Bolivia', () => {
    expect(limpiarCarnet('12.345-67 ab')).toBe('1234567');
    expect(carnetValido('1234567', 'SC')).toBe(true);
    expect(carnetValido('1234', 'SC')).toBe(false);
    expect(carnetValido('1234567', 'XX')).toBe(false);
  });

  it('muestra el carnet tapado en pantalla', () => {
    expect(carnetTapado(perfil)).toBe('•••• 567 SC');
  });

  it('arma la línea de datos para la ficha y saluda por el primer nombre', () => {
    expect(perfilCompleto(perfil)).toBe(true);
    expect(lineaDatos(perfil)).toBe('María López · 34 años · CI 1234567 SC');
    expect(primerNombre(perfil)).toBe('María');
    expect(lineaDatos(null)).toBeNull();
  });

  it('da un consejo solo a menores de 18', () => {
    expect(consejoPorEdad({ ...perfil, edad: 16 })).toMatch(/adolescentes/);
    expect(consejoPorEdad(perfil)).toBeNull();
  });

  it('el QR lleva los datos de la usuaria solo si tiene perfil', () => {
    const respuestas = { movilidad: 'silla-electrica', examen: 'grua', estribos: 'no' };
    expect(textoQR(respuestas, perfil)).toContain('Paciente: María López · 34 años · CI 1234567 SC');
    expect(textoQR(respuestas, null)).not.toContain('Paciente');
  });
});

describe('iniciales', () => {
  it('toma la primera letra de las dos primeras palabras', () => {
    expect(iniciales({ nombre: 'ana lópez rojas' })).toBe('AL');
    expect(iniciales({ nombre: 'María' })).toBe('M');
    expect(iniciales(null)).toBe('');
  });
});
