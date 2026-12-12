// CENTROS DE DEMOSTRACIÓN en Santa Cruz de la Sierra.
// Los nombres son inventados; las calles son reales y las coordenadas, aproximadas.
// El backend carga esta misma lista en Amazon DynamoDB al desplegar.
//
// Datos del lugar:
//   direccion        calle y anillo, para que la usuaria sepa dónde queda
//   ciudad           permite sumar otras ciudades solo agregando datos
//   lat, lng         coordenadas aproximadas (para ordenar por distancia)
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
    id: 'a', nombre: 'Centro Ginecológico Florecer',
    direccion: 'Av. Banzer, entre 3er y 4to anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.752, lng: -63.1785,
    zona: 'norte', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
  {
    id: 'b', nombre: 'Centro de Salud Mujer Plena',
    direccion: 'Calle Sucre, casco viejo', ciudad: 'Santa Cruz de la Sierra', lat: -17.7838, lng: -63.1798,
    zona: 'centro', doctora: true,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'c', nombre: 'Consultorio Ginecológico Palmeras',
    direccion: 'Av. Beni, 3er anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.76, lng: -63.1745,
    zona: 'norte', doctora: false,
    servicios: ['chequeo', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: false,
    grua: false, atiendeEnSilla: true, apoyoPiernas: false, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'd', nombre: 'Centro Médico Mujeres del Sur',
    direccion: 'Av. Santos Dumont, 3er anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.808, lng: -63.169,
    zona: 'sur', doctora: true,
    servicios: ['chequeo', 'mamografia', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'e', nombre: 'Consultorio Ginecológico Amanecer',
    direccion: 'Av. Virgen de Cotoca, 3er anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.783, lng: -63.152,
    zona: 'este-oeste', doctora: false,
    servicios: ['chequeo', 'anticonceptivos'],
    accesoSinGradas: false, espacioSilla: false, camillaBaja: false, personalApoyo: false,
    grua: false, atiendeEnSilla: false, apoyoPiernas: false, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'f', nombre: 'Consultorio Ginecológico Cuidarte',
    direccion: 'Av. Irala, 1er anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.7905, lng: -63.1835,
    zona: 'centro', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: false, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'g', nombre: 'Centro de Salud Integral Mujer Viva',
    direccion: 'Av. Grigotá, 3er anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.8075, lng: -63.195,
    zona: 'sur', doctora: false,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'h', nombre: 'Centro Ginecológico Horizonte',
    direccion: 'Av. Roca y Coronado, 3er anillo', ciudad: 'Santa Cruz de la Sierra', lat: -17.788, lng: -63.209,
    zona: 'este-oeste', doctora: true,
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
