// DEPARTAMENTOS DE BOLIVIA donde puede funcionar la app.
// Llevar Juntas a una ciudad nueva = agregar sus centros en consultorios-demo.js
// y poner "disponible: true" aquí. El código de la app no cambia.
//
//   id            se guarda en cada centro (ciudadId) y en DynamoDB (índice "porCiudad")
//   ciudad        ciudad capital, para Google Maps
//   plaza         punto desde donde se calculan las zonas (centro, norte, sur, este/oeste)
//   radioCentroKm dentro de este radio, la zona es "centro"
//   radioKm       más lejos, la usuaria está fuera de la ciudad

export const DEPARTAMENTOS = [
  { id: 'scz', nombre: 'Santa Cruz', ciudad: 'Santa Cruz de la Sierra', plaza: { lat: -17.7834, lng: -63.1821 }, radioCentroKm: 2.5, radioKm: 30, disponible: true },
  { id: 'cbba', nombre: 'Cochabamba', ciudad: 'Cochabamba', plaza: { lat: -17.3935, lng: -66.157 }, radioCentroKm: 1.5, radioKm: 25, disponible: true },
  { id: 'lpz', nombre: 'La Paz', ciudad: 'La Paz', plaza: { lat: -16.4958, lng: -68.1335 }, radioCentroKm: 1.5, radioKm: 25, disponible: true },
  { id: 'oru', nombre: 'Oruro', ciudad: 'Oruro', plaza: { lat: -17.9701, lng: -67.1121 }, radioCentroKm: 1.5, radioKm: 20, disponible: false },
  { id: 'pts', nombre: 'Potosí', ciudad: 'Potosí', plaza: { lat: -19.5887, lng: -65.7535 }, radioCentroKm: 1.5, radioKm: 20, disponible: false },
  { id: 'chq', nombre: 'Chuquisaca', ciudad: 'Sucre', plaza: { lat: -19.0476, lng: -65.2595 }, radioCentroKm: 1.5, radioKm: 20, disponible: false },
  { id: 'tja', nombre: 'Tarija', ciudad: 'Tarija', plaza: { lat: -21.5355, lng: -64.7296 }, radioCentroKm: 1.5, radioKm: 20, disponible: false },
  { id: 'bni', nombre: 'Beni', ciudad: 'Trinidad', plaza: { lat: -14.8336, lng: -64.9005 }, radioCentroKm: 1.5, radioKm: 20, disponible: false },
  { id: 'pnd', nombre: 'Pando', ciudad: 'Cobija', plaza: { lat: -11.0267, lng: -68.7692 }, radioCentroKm: 1.5, radioKm: 20, disponible: false },
];

export const CIUDADES_DISPONIBLES = DEPARTAMENTOS.filter((d) => d.disponible).map((d) => d.id);

export function buscarDepartamento(id) {
  return DEPARTAMENTOS.find((d) => d.id === id) ?? null;
}

export function ciudadDisponible(id) {
  return CIUDADES_DISPONIBLES.includes(id);
}
