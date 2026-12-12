// CONSULTORIOS DE DEMOSTRACIÓN: no son lugares reales.
// Más adelante estos datos vivirán en Amazon DynamoDB.
//
// Campos de accesibilidad:
//   accesoSinGradas  entrada con rampa o ascensor
//   espacioSilla     puertas anchas y espacio para girar con la silla
//   camillaBaja      camilla que baja a la altura de la silla
//   personalApoyo    personal entrenado para ayudar a pasar a la camilla
//   grua             grúa para pasar de la silla a la camilla
//   atiendeEnSilla   puede examinar a la paciente en su propia silla
//   apoyoPiernas     camilla con apoyo para piernas en vez de estribos
//   banoAccesible    baño adaptado
//   mamografoAccesible  mamógrafo que se adapta a silla de ruedas

export const CONSULTORIOS = [
  {
    id: 'a', nombre: 'Consultorio A', zona: 'norte', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
  {
    id: 'b', nombre: 'Consultorio B', zona: 'centro', doctora: true,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'c', nombre: 'Consultorio C', zona: 'norte', doctora: false,
    servicios: ['chequeo', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: false,
    grua: false, atiendeEnSilla: true, apoyoPiernas: false, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'd', nombre: 'Consultorio D', zona: 'sur', doctora: true,
    servicios: ['chequeo', 'mamografia', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'e', nombre: 'Consultorio E', zona: 'este-oeste', doctora: false,
    servicios: ['chequeo', 'anticonceptivos'],
    accesoSinGradas: false, espacioSilla: false, camillaBaja: false, personalApoyo: false,
    grua: false, atiendeEnSilla: false, apoyoPiernas: false, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'f', nombre: 'Consultorio F', zona: 'centro', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: false, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'g', nombre: 'Consultorio G', zona: 'sur', doctora: false,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'h', nombre: 'Consultorio H', zona: 'este-oeste', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: false,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
];

export const NOMBRES_ZONA = {
  centro: 'Centro', norte: 'Zona Norte', sur: 'Zona Sur', 'este-oeste': 'Zona Este / Oeste',
};

// Lo que se muestra en "¿Qué tan accesible es?"
export const CARACTERISTICAS = [
  ['accesoSinGradas', 'Entrada sin gradas'],
  ['espacioSilla', 'Espacio para la silla'],
  ['camillaBaja', 'Camilla que baja'],
  ['grua', 'Tiene grúa'],
  ['atiendeEnSilla', 'Te atiende en tu silla'],
  ['apoyoPiernas', 'Apoyo para piernas'],
  ['banoAccesible', 'Baño adaptado'],
  ['mamografoAccesible', 'Mamógrafo adaptado'],
];
