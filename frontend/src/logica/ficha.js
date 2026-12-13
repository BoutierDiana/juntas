// Arma la ficha "Cómo atenderme" con las respuestas y los datos de la usuaria.
import { buscarOpcion } from '../datos/preguntas.js';
import { lineaDatos } from './perfil.js';

export function lineasFicha(respuestas) {
  const lineas = [];
  for (const clave of ['movilidad', 'examen', 'estribos', 'doctora']) {
    const opcion = buscarOpcion(clave, respuestas[clave]);
    if (opcion?.resumen) lineas.push(opcion.resumen);
  }
  return lineas;
}

// Texto que guarda el código QR. Cualquier cámara de celular puede leerlo,
// sin internet y sin instalar nada. Lleva el nombre, la edad y el carnet si ella los registró.
export function textoQR(respuestas, perfil) {
  const datos = lineaDatos(perfil);
  return [
    'Juntas nos cuidamos - Ficha "Cómo atenderme"',
    ...(datos ? [`Paciente: ${datos}`] : []),
    ...lineasFicha(respuestas).map((l) => `- ${l}`),
  ].join('\n');
}

export function tieneDatosDeFicha(respuestas) {
  return Boolean(respuestas.movilidad && respuestas.examen && respuestas.estribos);
}

// Abre WhatsApp con el texto de la ficha para enviarlo al consultorio.
export function compartirFicha(respuestas, perfil) {
  const url = `https://wa.me/?text=${encodeURIComponent(textoQR(respuestas, perfil))}`;
  window.open(url, '_blank', 'noopener');
}
