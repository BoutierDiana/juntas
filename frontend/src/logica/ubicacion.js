// Ubicación de la usuaria: calcula su zona y a qué distancia queda cada centro.
// La posición exacta se queda en el celular: a la API solo se envía la zona.

// Plaza 24 de Septiembre, el centro de Santa Cruz de la Sierra.
export const CENTRO_CIUDAD = { lat: -17.7834, lng: -63.1821 };
const RADIO_CENTRO_KM = 2.5; // dentro de este radio, la zona es "centro"
const RADIO_CIUDAD_KM = 30; // más lejos, está fuera de la ciudad

// Distancia en línea recta entre dos puntos (fórmula de haversine).
export function distanciaKm(a, b) {
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Convierte una posición en una de las zonas del quiz.
// Devuelve null si la posición está fuera de la ciudad.
export function zonaDesde(posicion) {
  const km = distanciaKm(CENTRO_CIUDAD, posicion);
  if (km > RADIO_CIUDAD_KM) return null;
  if (km <= RADIO_CENTRO_KM) return 'centro';
  const norte = posicion.lat - CENTRO_CIUDAD.lat;
  const este = (posicion.lng - CENTRO_CIUDAD.lng) * Math.cos((CENTRO_CIUDAD.lat * Math.PI) / 180);
  if (Math.abs(norte) >= Math.abs(este)) return norte > 0 ? 'norte' : 'sur';
  return 'este-oeste';
}

// "A 800 m de ti" o "A 2,3 km de ti".
export function textoDistancia(km) {
  if (km < 1) return `A ${Math.max(100, Math.round(km * 10) * 100)} m de ti`;
  return `A ${km.toLocaleString('es-BO', { maximumFractionDigits: 1 })} km de ti`;
}

// Distancia de la usuaria a un centro, o null si falta algún dato.
export function distanciaA(ubicacion, consultorio) {
  if (!ubicacion || typeof consultorio?.lat !== 'number' || typeof consultorio?.lng !== 'number') return null;
  return distanciaKm(ubicacion, consultorio);
}

// Si dos centros son igual de compatibles, va primero el más cercano.
// No cambia el orden por compatibilidad: lo que ella necesita va antes que la distancia.
export function desempatarPorDistancia(resultados, ubicacion) {
  if (!ubicacion) return resultados;
  const km = (r) => distanciaA(ubicacion, r.consultorio) ?? Infinity;
  return [...resultados].sort((a, b) =>
    Number(b.cumpleTodo) - Number(a.cumpleTodo) || b.porcentaje - a.porcentaje || km(a) - km(b));
}

// Enlace de Google Maps con la ruta hasta el centro (Maps usa la ubicación actual como inicio).
export function enlaceComoLlegar(consultorio) {
  const destino = typeof consultorio.lat === 'number'
    ? `${consultorio.lat},${consultorio.lng}`
    : [consultorio.direccion, consultorio.ciudad].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`;
}

// Abre Google Maps con la ruta al centro, en otra pestaña o en la app de mapas.
export function abrirComoLlegar(consultorio) {
  window.open(enlaceComoLlegar(consultorio), '_blank', 'noopener');
}

// Pide la ubicación al celular. Falla con: 'sin-soporte', 'denegado' o 'no-disponible'.
export function pedirUbicacion() {
  return new Promise((resolver, rechazar) => {
    if (!('geolocation' in navigator)) { rechazar(new Error('sin-soporte')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => resolver({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => rechazar(new Error(e.code === e.PERMISSION_DENIED ? 'denegado' : 'no-disponible')),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 },
    );
  });
}
