// Las 6 preguntas del Camino A. Cambiar un texto aquí lo cambia en toda la app.
// Cada opción tiene un tono e ícono distinto, como en un quiz (los tonos están en tema.css).
// "ilustracion": el dibujo de la marca que acompaña a cada pregunta (public/ilustraciones/).

export const PREGUNTAS = [
  {
    clave: 'zona',
    ilustracion: 'mapa',
    texto: '¿En qué zona estás?',
    usarUbicacion: true,
    opciones: [
      { valor: 'centro', texto: 'Centro', icono: 'pin' },
      { valor: 'norte', texto: 'Norte', icono: 'pin' },
      { valor: 'sur', texto: 'Sur', icono: 'pin' },
      { valor: 'este-oeste', texto: 'Este / Oeste', icono: 'pin' },
    ],
  },
  {
    clave: 'movilidad',
    ilustracion: 'silla',
    texto: '¿Cómo te mueves?',
    opciones: [
      { valor: 'silla-electrica', texto: 'Silla eléctrica', icono: 'sillaElectrica', resumen: 'Uso silla eléctrica' },
      { valor: 'silla-manual', texto: 'Silla manual', icono: 'silla', resumen: 'Uso silla manual' },
      { valor: 'andador', texto: 'Andador o bastón', icono: 'andador', resumen: 'Uso andador o bastón' },
      { valor: 'dificultad', texto: 'Camino con dificultad', icono: 'caminar', resumen: 'Camino con dificultad' },
    ],
  },
  {
    clave: 'examen',
    ilustracion: 'doctora',
    texto: '¿Cómo prefieres que te examinen?',
    opciones: [
      { valor: 'sola', texto: 'Me paso sola a la camilla', icono: 'camilla', resumen: 'Me paso sola a la camilla' },
      { valor: 'ayuda', texto: 'Con ayuda de alguien', icono: 'personas', resumen: 'Necesito ayuda para pasar a la camilla' },
      { valor: 'grua', texto: 'Necesito grúa', icono: 'grua', resumen: 'Necesito grúa para la camilla' },
      { valor: 'silla', texto: 'En mi propia silla', icono: 'silla', resumen: 'Prefiero que me examinen en mi silla' },
    ],
  },
  {
    clave: 'estribos',
    ilustracion: 'corazon-cruz',
    texto: '¿Puedes usar estribos?',
    ayuda: 'Son los apoyos para los pies al final de la camilla.',
    opciones: [
      { valor: 'si', texto: 'Sí', icono: 'check', resumen: 'Puedo usar estribos' },
      { valor: 'no', texto: 'No', icono: 'x', resumen: 'No puedo usar estribos', corto: 'No puedo usarlos' },
      { valor: 'nose', texto: 'No sé', icono: 'pregunta', resumen: 'No sé si puedo usar estribos' },
    ],
  },
  {
    clave: 'necesidad',
    ilustracion: 'documento',
    texto: '¿Qué necesitas?',
    opciones: [
      { valor: 'chequeo', texto: 'Chequeo o Papanicolaou', icono: 'portapapeles' },
      { valor: 'mamografia', texto: 'Mamografía', icono: 'corazon' },
      { valor: 'anticonceptivos', texto: 'Anticonceptivos o embarazo', icono: 'pastilla' },
      { valor: 'molestia', texto: 'Tengo una molestia', icono: 'alerta' },
    ],
  },
  {
    clave: 'doctora',
    ilustracion: 'mujeres',
    texto: '¿Prefieres que te atienda una doctora?',
    nota: 'Esto ordena los resultados, no quita opciones.',
    opciones: [
      { valor: 'si', texto: 'Sí', icono: 'persona', resumen: 'Prefiero que me atienda una doctora', corto: 'Sí, prefiero doctora' },
      { valor: 'igual', texto: 'Me da igual', icono: 'linea', corto: 'Me da igual' },
    ],
  },
];

// Preguntas que se usan para crear la ficha desde el Camino B (2, 3 y 4).
export const PREGUNTAS_FICHA = [1, 2, 3];

export function buscarOpcion(clave, valor) {
  const pregunta = PREGUNTAS.find((p) => p.clave === clave);
  return pregunta?.opciones.find((o) => o.valor === valor);
}
