// CENTROS DE DEMOSTRACIÓN en Santa Cruz, Cochabamba y La Paz.
// Los nombres son inventados; las calles son reales y las coordenadas, aproximadas.
// El backend carga esta misma lista en Amazon DynamoDB al desplegar.
//
// Datos del lugar:
//   direccion        calle y anillo, para que la usuaria sepa dónde queda
//   ciudadId         departamento (ver ciudades.js): sumar una ciudad es solo agregar datos
//   ciudad           nombre de la ciudad, para Google Maps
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
    direccion: 'Av. Banzer, entre 3er y 4to anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.752, lng: -63.1785,
    zona: 'norte', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
  {
    id: 'b', nombre: 'Centro de Salud Mujer Plena',
    direccion: 'Calle Sucre, casco viejo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.7838, lng: -63.1798,
    zona: 'centro', doctora: true,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'c', nombre: 'Consultorio Ginecológico Palmeras',
    direccion: 'Av. Beni, 3er anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.76, lng: -63.1745,
    zona: 'norte', doctora: false,
    servicios: ['chequeo', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: false,
    grua: false, atiendeEnSilla: true, apoyoPiernas: false, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'd', nombre: 'Centro Médico Mujeres del Sur',
    direccion: 'Av. Santos Dumont, 3er anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.808, lng: -63.169,
    zona: 'sur', doctora: true,
    servicios: ['chequeo', 'mamografia', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'e', nombre: 'Consultorio Ginecológico Amanecer',
    direccion: 'Av. Virgen de Cotoca, 3er anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.783, lng: -63.152,
    zona: 'este-oeste', doctora: false,
    servicios: ['chequeo', 'anticonceptivos'],
    accesoSinGradas: false, espacioSilla: false, camillaBaja: false, personalApoyo: false,
    grua: false, atiendeEnSilla: false, apoyoPiernas: false, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'f', nombre: 'Consultorio Ginecológico Cuidarte',
    direccion: 'Av. Irala, 1er anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.7905, lng: -63.1835,
    zona: 'centro', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: false, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'g', nombre: 'Centro de Salud Integral Mujer Viva',
    direccion: 'Av. Grigotá, 3er anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.8075, lng: -63.195,
    zona: 'sur', doctora: false,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'h', nombre: 'Centro Ginecológico Horizonte',
    direccion: 'Av. Roca y Coronado, 3er anillo', ciudadId: 'scz', ciudad: 'Santa Cruz de la Sierra', lat: -17.788, lng: -63.209,
    zona: 'este-oeste', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: false,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
  // ---------- Cochabamba ----------
  {
    id: 'cb1', nombre: 'Centro Ginecológico Tunari',
    direccion: 'Av. América, zona Cala Cala', ciudadId: 'cbba', ciudad: 'Cochabamba', lat: -17.3735, lng: -66.16,
    zona: 'norte', doctora: true,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
  {
    id: 'cb2', nombre: 'Consultorio Mujer Valle',
    direccion: 'Calle Jordán, casco viejo', ciudadId: 'cbba', ciudad: 'Cochabamba', lat: -17.396, lng: -66.1545,
    zona: 'centro', doctora: false,
    servicios: ['chequeo', 'anticonceptivos'],
    accesoSinGradas: true, espacioSilla: false, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'cb3', nombre: 'Centro de Salud Integral Kantuta',
    direccion: 'Av. Petrolera, zona sur', ciudadId: 'cbba', ciudad: 'Cochabamba', lat: -17.415, lng: -66.145,
    zona: 'sur', doctora: true,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'cb4', nombre: 'Consultorio Ginecológico Alba',
    direccion: 'Av. Blanco Galindo, km 2', ciudadId: 'cbba', ciudad: 'Cochabamba', lat: -17.392, lng: -66.185,
    zona: 'este-oeste', doctora: true,
    servicios: ['chequeo', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: false, personalApoyo: false,
    grua: false, atiendeEnSilla: true, apoyoPiernas: false, banoAccesible: true, mamografoAccesible: false,
  },
  // ---------- La Paz ----------
  {
    id: 'lp1', nombre: 'Centro Ginecológico Illimani',
    direccion: 'Av. 16 de Julio (El Prado)', ciudadId: 'lpz', ciudad: 'La Paz', lat: -16.5015, lng: -68.131,
    zona: 'centro', doctora: true,
    servicios: ['chequeo', 'mamografia', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
  {
    id: 'lp2', nombre: 'Centro de Salud Mujer Andina',
    direccion: 'Av. Hernando Siles, Obrajes (zona Sur)', ciudadId: 'lpz', ciudad: 'La Paz', lat: -16.522, lng: -68.11,
    zona: 'sur', doctora: false,
    servicios: ['chequeo', 'anticonceptivos', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: true,
    grua: true, atiendeEnSilla: true, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: false,
  },
  {
    id: 'lp3', nombre: 'Consultorio Ginecológico Kusisita',
    direccion: 'Av. Busch, Miraflores', ciudadId: 'lpz', ciudad: 'La Paz', lat: -16.4975, lng: -68.117,
    zona: 'este-oeste', doctora: true,
    servicios: ['chequeo', 'anticonceptivos'],
    accesoSinGradas: false, espacioSilla: false, camillaBaja: true, personalApoyo: true,
    grua: false, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: false, mamografoAccesible: false,
  },
  {
    id: 'lp4', nombre: 'Centro Ginecológico Altura',
    direccion: 'Av. Las Américas, Villa Fátima', ciudadId: 'lpz', ciudad: 'La Paz', lat: -16.479, lng: -68.123,
    zona: 'norte', doctora: false,
    servicios: ['chequeo', 'mamografia', 'molestia'],
    accesoSinGradas: true, espacioSilla: true, camillaBaja: true, personalApoyo: false,
    grua: true, atiendeEnSilla: false, apoyoPiernas: true, banoAccesible: true, mamografoAccesible: true,
  },
];

// Centros de un departamento.
export function centrosDe(ciudadId) {
  return CONSULTORIOS.filter((c) => c.ciudadId === ciudadId);
}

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
