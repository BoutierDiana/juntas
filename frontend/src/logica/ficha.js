// Arma la ficha "Cómo atenderme" con las respuestas de la usuaria.
import { buscarOpcion } from '../datos/preguntas.js';

export function lineasFicha(respuestas) {
  const lineas = [];
  for (const clave of ['movilidad', 'examen', 'estribos', 'doctora']) {
    const opcion = buscarOpcion(clave, respuestas[clave]);
    if (opcion?.resumen) lineas.push(opcion.resumen);
  }
  return lineas;
}

// Texto que guarda el código QR. Cualquier cámara de celular puede leerlo,
// sin internet y sin instalar nada.
export function textoQR(respuestas) {
  return ['Juntas nos cuidamos - Ficha "Cómo atenderme"', ...lineasFicha(respuestas).map((l) => `- ${l}`)].join('\n');
}

export function tieneDatosDeFicha(respuestas) {
  return Boolean(respuestas.movilidad && respuestas.examen && respuestas.estribos);
}

// Abre WhatsApp con el texto de la ficha para enviarlo al consultorio.
export function compartirFicha(respuestas) {
  const url = `https://wa.me/?text=${encodeURIComponent(textoQR(respuestas))}`;
  window.open(url, '_blank', 'noopener');
}
