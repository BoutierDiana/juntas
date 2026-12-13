import { describe, expect, it } from 'vitest';
import {
  diasHabiles, textoDia, sumarMeses, textoMesAnio, crearCita, citasDemo, agruparAgenda,
  etiquetasCita, prepararSala, indicacionesValidas, armarIndicaciones,
} from './agenda.js';

const HOY = '2026-12-12'; // sábado

describe('fechas', () => {
  it('ofrece solo días hábiles desde mañana', () => {
    expect(diasHabiles(HOY, 5)).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']);
    expect(textoDia('2026-12-14')).toBe('Lunes 14 de diciembre');
  });

  it('suma meses sin pasarse del último día', () => {
    expect(sumarMeses('2026-12-12', 6)).toBe('2027-06-12');
    expect(sumarMeses('2027-01-31', 1)).toBe('2027-02-28');
    expect(textoMesAnio('2027-06-12')).toBe('Junio de 2027');
  });
});

describe('agenda', () => {
  it('agrupa en Hoy, Mañana y Próximos días, sin las citas pasadas', () => {
    const miercoles = '2026-12-16';
    const citas = [...citasDemo(miercoles), { id: 'vieja', fecha: '2026-12-01', hora: '10:00' }];
    const grupos = agruparAgenda(citas, miercoles);
    expect(grupos.map((g) => g.titulo)).toEqual(['Hoy', 'Mañana', 'Próximos días']);
    expect(grupos[0].citas.map((c) => c.hora)).toEqual(['09:00', '11:30']);
    expect(grupos.flatMap((g) => g.citas).some((c) => c.id === 'vieja')).toBe(false);
  });

  it('las citas de ejemplo de otros días caen en días hábiles', () => {
    const fechas = citasDemo(HOY).map((c) => c.fecha);
    expect(fechas).toEqual([HOY, HOY, '2026-12-14', '2026-12-16']);
  });

  it('la cita propia lleva los datos y la ficha de la paciente', () => {
    const cita = crearCita({
      perfil: { nombre: '  María  López ', edad: 34, carnet: '1234567', extension: 'SC' },
      respuestas: { zona: 'norte', movilidad: 'silla-electrica', examen: 'grua', estribos: 'no', necesidad: 'chequeo' },
      consultorioId: 'a', fecha: '2026-12-14', hora: '10:00',
    });
    expect(cita.propia).toBe(true);
    expect(cita.paciente.nombre).toBe('María López');
    expect(cita.respuestas.zona).toBeUndefined();
    expect(etiquetasCita(cita.respuestas)).toEqual(['Silla eléctrica', 'Grúa', 'Sin estribos']);
  });

  it('arma "Prepara la sala" según sus necesidades', () => {
    const claves = prepararSala({ movilidad: 'silla-manual', examen: 'grua', estribos: 'no', doctora: 'si' }).map((x) => x.clave);
    expect(claves).toEqual(['paso', 'grua', 'estribos', 'doctora', 'explicar']);
    expect(prepararSala({ movilidad: 'andador', examen: 'sola', estribos: 'si' }).map((x) => x.clave))
      .toEqual(['apoyo', 'camilla', 'explicar']);
  });
});

describe('indicaciones', () => {
  const datos = {
    queDijo: 'Tu chequeo salió bien. Te hicimos el Papanicolaou.',
    medicamentos: [{ nombre: 'Ácido fólico', cantidad: '1 pastilla', momento: 'manana', dias: 30 }],
    meses: 6,
  };

  it('valida lo mínimo antes de enviar', () => {
    expect(indicacionesValidas(datos)).toBe(true);
    expect(indicacionesValidas({ ...datos, queDijo: 'ok' })).toBe(false);
    expect(indicacionesValidas({ ...datos, medicamentos: [{ nombre: '', cantidad: '1', momento: 'manana' }] })).toBe(false);
    expect(indicacionesValidas({ ...datos, medicamentos: [] })).toBe(true);
  });

  it('las arma con la misma forma que "Mi cita"', () => {
    const ind = armarIndicaciones(datos, {
      cita: { id: 'propia-1' }, especialista: { nombre: 'Ana Vargas' },
      consultorio: { id: 'a', nombre: 'Centro Ginecológico Florecer' }, hoy: HOY,
    });
    expect(ind.queDijo).toEqual([
      { texto: 'Tu chequeo salió bien.', destacado: true },
      { texto: 'Te hicimos el Papanicolaou.', destacado: false },
    ]);
    expect(ind.atendidaPor).toBe('Ana Vargas, Centro Ginecológico Florecer');
    expect(ind.medicamentos[0]).toMatchObject({ id: 'propia-1-m0', cuando: 'En la mañana', dias: 30, diario: true });
    expect(ind.proximoControl).toEqual({ texto: 'Junio de 2027', fecha: '2027-06-12' });
  });
});
