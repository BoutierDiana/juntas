// INDICACIONES DE EJEMPLO para la sección "Mi cita".
// Más adelante las enviará la doctora desde su página, guardadas en AWS.

export const CITA_DEMO = {
  fecha: '10 de diciembre',
  consultorioId: 'a',
  atendidaPor: 'Ginecóloga del Centro Ginecológico Florecer',
  queDijo: [
    { texto: 'Tu chequeo salió bien.', destacado: true },
    { texto: 'Te hicimos el Papanicolaou.' },
    { texto: 'El resultado llega en 2 semanas. Te avisamos aquí.' },
  ],
  medicamentos: [
    { id: 'acido-folico', nombre: 'Ácido fólico', cantidad: '1 pastilla', cuando: 'En el desayuno', momento: 'manana', dias: 30, diario: true },
    { id: 'paracetamol', nombre: 'Paracetamol 500 mg', cantidad: '1 pastilla', cuando: 'Solo si hay dolor', momento: 'dolor', maximo: 'Máximo 3 al día', diario: false },
  ],
  proximoControl: { texto: 'Junio de 2027', fecha: '2027-06-10' },
  pendientes: [
    { titulo: 'Papanicolaou', detalle: 'El resultado llega cerca del 24 de diciembre. Te avisamos aquí.' },
  ],
};
