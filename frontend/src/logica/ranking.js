// Elige los mejores consultorios según las respuestas.
// Es una función "pura": no sabe nada de pantallas ni de AWS,
// así se puede probar sola y luego usar dentro de una Lambda.

const PESO_OBLIGATORIO = 15;
const PESO_ZONA = 25;
const PESO_DOCTORA = 15;

const VECINAS = {
  centro: ['norte', 'sur', 'este-oeste'],
  norte: ['centro'],
  sur: ['centro'],
  'este-oeste': ['centro'],
};

// Convierte las respuestas en una lista de requisitos.
// "obligatorio": si el consultorio no lo cumple, no es una buena opción.
// "deseable": solo cambia el orden.
export function requisitosDe(r) {
  const lista = [];

  if (r.movilidad === 'silla-electrica' || r.movilidad === 'silla-manual') {
    lista.push({ obligatorio: true, texto: 'Entrada sin gradas y espacio para la silla', falta: 'No tiene espacio para la silla o tiene gradas', valor: (c) => c.accesoSinGradas && c.espacioSilla });
  } else if (r.movilidad === 'andador' || r.movilidad === 'dificultad') {
    lista.push({ obligatorio: true, texto: 'Entrada sin gradas', falta: 'Tiene gradas en la entrada', valor: (c) => c.accesoSinGradas });
  }

  const examen = {
    sola: { texto: 'Camilla que baja', falta: 'La camilla no baja', valor: (c) => c.camillaBaja },
    ayuda: { texto: 'Camilla que baja y personal que ayuda', falta: 'No tiene personal para ayudarte a pasar', valor: (c) => c.camillaBaja && c.personalApoyo },
    grua: { texto: 'Tiene grúa', falta: 'No tiene grúa', valor: (c) => c.grua },
    silla: { texto: 'Te atiende en tu silla', falta: 'No atiende en la silla', valor: (c) => c.atiendeEnSilla },
  }[r.examen];
  if (examen) lista.push({ obligatorio: true, ...examen });

  if (r.estribos === 'no') {
    lista.push({ obligatorio: true, texto: 'Apoyo para piernas o atención en tu silla', falta: 'Solo tiene estribos', valor: (c) => c.apoyoPiernas || c.atiendeEnSilla });
  }

  const necesidad = {
    chequeo: { texto: 'Hace chequeo y Papanicolaou', falta: 'No hace chequeo', valor: (c) => c.servicios.includes('chequeo') },
    mamografia: { texto: 'Mamógrafo adaptado a silla', falta: 'Su mamógrafo no está adaptado', valor: (c) => c.servicios.includes('mamografia') && c.mamografoAccesible },
    anticonceptivos: { texto: 'Atiende anticonceptivos y embarazo', falta: 'No atiende anticonceptivos ni embarazo', valor: (c) => c.servicios.includes('anticonceptivos') },
    molestia: { texto: 'Atiende consultas por molestias', falta: 'No atiende consultas por molestias', valor: (c) => c.servicios.includes('molestia') },
  }[r.necesidad];
  if (necesidad) lista.push({ obligatorio: true, ...necesidad });

  if (r.zona) {
    lista.push({
      obligatorio: false, peso: PESO_ZONA, texto: 'Queda en tu zona', falta: 'Queda lejos de tu zona',
      valor: (c) => (c.zona === r.zona ? 1 : VECINAS[r.zona]?.includes(c.zona) ? 0.4 : 0),
    });
  }

  if (r.doctora === 'si') {
    lista.push({ obligatorio: false, peso: PESO_DOCTORA, texto: 'Te atiende una doctora', falta: 'Te atiende un doctor', valor: (c) => c.doctora });
  }

  return lista;
}

// Evalúa un consultorio: porcentaje de compatibilidad y motivos.
export function evaluar(consultorio, respuestas) {
  const requisitos = requisitosDe(respuestas);
  let total = 0;
  let logrado = 0;
  let cumpleTodo = true;
  const motivos = [];

  for (const req of requisitos) {
    const peso = req.obligatorio ? PESO_OBLIGATORIO : req.peso;
    const valor = Number(req.valor(consultorio));
    total += peso;
    logrado += peso * valor;
    if (req.obligatorio && valor < 1) cumpleTodo = false;
    // La zona vecina cuenta como "cerca", no como "en tu zona".
    if (valor >= 1) motivos.push({ ok: true, texto: req.texto, obligatorio: req.obligatorio });
    else if (valor > 0) motivos.push({ ok: true, texto: 'Queda cerca de tu zona', obligatorio: false });
    else motivos.push({ ok: false, texto: req.falta, obligatorio: req.obligatorio });
  }

  const porcentaje = total === 0 ? 100 : Math.round((logrado / total) * 100);
  return { consultorio, porcentaje, cumpleTodo, motivos };
}

// Devuelve las mejores opciones. Primero las que cumplen todo lo obligatorio;
// si no hay suficientes, completa con las más cercanas y dice qué les falta.
export function recomendar(respuestas, consultorios, cantidad = 3) {
  return consultorios
    .map((c) => evaluar(c, respuestas))
    .sort((a, b) =>
      Number(b.cumpleTodo) - Number(a.cumpleTodo) ||
      b.porcentaje - a.porcentaje ||
      a.consultorio.nombre.localeCompare(b.consultorio.nombre))
    .slice(0, cantidad);
}

// Explicación corta en palabras sencillas.
// Más adelante Amazon Bedrock podrá redactarla; esta es la versión con reglas.
export function explicar(resultado) {
  const buenos = resultado.motivos.filter((m) => m.ok).map((m) => m.texto.toLowerCase());
  const faltan = resultado.motivos.filter((m) => !m.ok).map((m) => m.texto.toLowerCase());
  let texto = buenos.length
    ? `Te lo recomendamos porque ${unir(buenos)}.`
    : 'Es la opción más cercana a lo que necesitas.';
  if (faltan.length) texto += ` Ojo: ${unir(faltan)}.`;
  return texto;
}

function unir(lista) {
  if (lista.length === 1) return lista[0];
  return `${lista.slice(0, -1).join(', ')} y ${lista[lista.length - 1]}`;
}
