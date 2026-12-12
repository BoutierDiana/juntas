import { describe, it, expect } from 'vitest';
import { recomendar, evaluar, explicar, requisitosDe } from './ranking.js';
import { lineasFicha, textoQR } from './ficha.js';
import { CONSULTORIOS } from '../datos/consultorios-demo.js';

const base = {
  servicios: ['chequeo'], zona: 'centro', doctora: false,
  accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
  grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
};
const consultorio = (cambios) => ({ id: 'x', nombre: 'X', ...base, ...cambios });

const caso = {
  zona: 'norte', movilidad: 'silla-electrica', examen: 'grua',
  estribos: 'no', necesidad: 'chequeo', doctora: 'si',
};

describe('requisitos', () => {
  it('pide grúa cuando ella dice que necesita grúa', () => {
    const reqs = requisitosDe({ examen: 'grua' });
    expect(reqs).toHaveLength(1);
    expect(reqs[0].obligatorio).toBe(true);
    expect(reqs[0].texto).toBe('Tiene grúa');
  });

  it('no agrega requisitos de estribos si puede usarlos', () => {
    expect(requisitosDe({ estribos: 'si' })).toHaveLength(0);
  });
});

describe('evaluar', () => {
  it('da 100 % a un consultorio que cumple todo y queda en su zona', () => {
    const r = evaluar(consultorio({ zona: 'norte', doctora: true }), caso);
    expect(r.porcentaje).toBe(100);
    expect(r.cumpleTodo).toBe(true);
  });

  it('marca que no cumple si falta la grúa', () => {
    const r = evaluar(consultorio({ grua: false, zona: 'norte', doctora: true }), caso);
    expect(r.cumpleTodo).toBe(false);
    expect(r.motivos).toContainEqual(expect.objectContaining({ ok: false, texto: 'No tiene grúa' }));
  });

  it('acepta atención en silla en vez de apoyo para piernas', () => {
    const r = evaluar(consultorio({ apoyoPiernas: false, atiendeEnSilla: true }), { estribos: 'no' });
    expect(r.cumpleTodo).toBe(true);
  });

  it('la mamografía exige mamógrafo adaptado', () => {
    const r = evaluar(consultorio({ servicios: ['mamografia'], mamografoAccesible: false }), { necesidad: 'mamografia' });
    expect(r.cumpleTodo).toBe(false);
  });

  it('una zona vecina cuenta como "cerca", no como "en tu zona"', () => {
    const r = evaluar(consultorio({ zona: 'centro' }), { zona: 'norte' });
    expect(r.porcentaje).toBe(40);
    expect(r.motivos[0].texto).toBe('Queda cerca de tu zona');
  });
});

describe('recomendar', () => {
  it('devuelve 3 opciones y primero las que cumplen todo', () => {
    const lista = recomendar(caso, CONSULTORIOS, 3);
    expect(lista).toHaveLength(3);
    expect(lista[0].cumpleTodo).toBe(true);
    const primeroQueNoCumple = lista.findIndex((r) => !r.cumpleTodo);
    if (primeroQueNoCumple !== -1) {
      expect(lista.slice(primeroQueNoCumple).every((r) => !r.cumpleTodo)).toBe(true);
    }
  });

  it('pone primero al consultorio con doctora y grúa en su zona', () => {
    expect(recomendar(caso, CONSULTORIOS, 1)[0].consultorio.id).toBe('a');
  });

  it('nunca deja la lista vacía aunque nadie cumpla todo', () => {
    const imposible = { examen: 'grua', necesidad: 'mamografia', movilidad: 'silla-manual', zona: 'este-oeste' };
    const sinGrua = CONSULTORIOS.map((c) => ({ ...c, grua: false }));
    const lista = recomendar(imposible, sinGrua, 3);
    expect(lista).toHaveLength(3);
    expect(lista.every((r) => !r.cumpleTodo)).toBe(true);
  });
});

describe('explicar', () => {
  it('explica con frases naturales qué tiene y qué le falta', () => {
    const r = evaluar(consultorio({ grua: false, doctora: true }), { examen: 'grua', doctora: 'si' });
    const texto = explicar(r);
    expect(texto).toContain('Te lo recomendamos porque te atiende una doctora.');
    expect(texto).toContain('Ten en cuenta que no tiene grúa para pasarte a la camilla. Llama antes');
  });

  it('separa lo necesario de lo que suma y celebra cuando cumple todo', () => {
    const r = evaluar(consultorio({ grua: true, doctora: true }), { examen: 'grua', doctora: 'si' });
    expect(explicar(r)).toBe(
      'Te lo recomendamos porque tiene grúa para pasarte a la camilla. Además, te atiende una doctora. Cumple con todo lo que nos contaste.',
    );
  });

  it('si solo falta algo deseable lo dice con suavidad', () => {
    const r = evaluar(consultorio({ grua: true, doctora: false }), { examen: 'grua', doctora: 'si' });
    expect(explicar(r)).toContain('Lo único: te atiende un doctor, no una doctora.');
  });
});

describe('ficha', () => {
  it('arma la ficha con lo que necesita la paciente', () => {
    expect(lineasFicha(caso)).toEqual([
      'Uso silla eléctrica',
      'Necesito grúa para la camilla',
      'No puedo usar estribos',
      'Prefiero que me atienda una doctora',
    ]);
  });

  it('el QR lleva un texto que se puede leer sin internet', () => {
    expect(textoQR(caso)).toMatch(/^Juntas nos cuidamos/);
    expect(textoQR(caso)).toContain('- Necesito grúa para la camilla');
  });
});
