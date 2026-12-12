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
    lista.push({ obligatorio: true, texto: 'Entrada sin gradas y espacio para la silla', falta: 'No tiene espacio para la silla o tiene gradas', dice: 'puedes entrar sin gradas y hay espacio para tu silla', aviso: 'la entrada tiene gradas o falta espacio para tu silla', valor: (c) => c.accesoSinGradas && c.espacioSilla });
  } else if (r.movilidad === 'andador' || r.movilidad === 'dificultad') {
    lista.push({ obligatorio: true, texto: 'Entrada sin gradas', falta: 'Tiene gradas en la entrada', dice: 'puedes entrar sin gradas', aviso: 'la entrada tiene gradas', valor: (c) => c.accesoSinGradas });
  }

  const examen = {
    sola: { texto: 'Camilla que baja', falta: 'La camilla no baja', dice: 'la camilla baja a tu altura', aviso: 'la camilla no baja a tu altura', valor: (c) => c.camillaBaja },
    ayuda: { texto: 'Camilla que baja y personal que ayuda', falta: 'No tiene personal para ayudarte a pasar', dice: 'la camilla baja y hay personal para ayudarte a pasar', aviso: 'no hay personal para ayudarte a pasar a la camilla', valor: (c) => c.camillaBaja && c.personalApoyo },
    grua: { texto: 'Tiene grúa', falta: 'No tiene grúa', dice: 'tiene grúa para pasarte a la camilla', aviso: 'no tiene grúa para pasarte a la camilla', valor: (c) => c.grua },
    silla: { texto: 'Te atiende en tu silla', falta: 'No atiende en la silla', dice: 'pueden examinarte en tu propia silla', aviso: 'no pueden examinarte en tu silla', valor: (c) => c.atiendeEnSilla },
  }[r.examen];
  if (examen) lista.push({ obligatorio: true, ...examen });

  if (r.estribos === 'no') {
    lista.push({ obligatorio: true, texto: 'Apoyo para piernas o atención en tu silla', falta: 'Solo tiene estribos', dice: 'no tendrás que usar estribos', aviso: 'solo tiene estribos', valor: (c) => c.apoyoPiernas || c.atiendeEnSilla });
  }

  const necesidad = {
    chequeo: { texto: 'Hace chequeo y Papanicolaou', falta: 'No hace chequeo', dice: 'hace chequeos y Papanicolaou', aviso: 'no hace chequeos ni Papanicolaou', valor: (c) => c.servicios.includes('chequeo') },
    mamografia: { texto: 'Mamógrafo adaptado a silla', falta: 'Su mamógrafo no está adaptado', dice: 'su mamógrafo está adaptado para silla de ruedas', aviso: 'su mamógrafo no está adaptado para silla de ruedas', valor: (c) => c.servicios.includes('mamografia') && c.mamografoAccesible },
    anticonceptivos: { texto: 'Atiende anticonceptivos y embarazo', falta: 'No atiende anticonceptivos ni embarazo', dice: 'atiende anticonceptivos y embarazo', aviso: 'no atiende anticonceptivos ni embarazo', valor: (c) => c.servicios.includes('anticonceptivos') },
    molestia: { texto: 'Atiende consultas por molestias', falta: 'No atiende consultas por molestias', dice: 'atiende consultas por molestias', aviso: 'no atiende consultas por molestias', valor: (c) => c.servicios.includes('molestia') },
  }[r.necesidad];
  if (necesidad) lista.push({ obligatorio: true, ...necesidad });

  if (r.zona) {
    lista.push({
      obligatorio: false, peso: PESO_ZONA, texto: 'Queda en tu zona', falta: 'Queda lejos de tu zona', dice: 'queda en tu zona', aviso: 'queda lejos de tu zona',
      valor: (c) => (c.zona === r.zona ? 1 : VECINAS[r.zona]?.includes(c.zona) ? 0.4 : 0),
    });
  }

  if (r.doctora === 'si') {
    lista.push({ obligatorio: false, peso: PESO_DOCTORA, texto: 'Te atiende una doctora', falta: 'Te atiende un doctor', dice: 'te atiende una doctora', aviso: 'te atiende un doctor, no una doctora', valor: (c) => c.doctora });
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
    // "frase" es la versión para armar una oración natural en explicar().
    if (valor >= 1) motivos.push({ ok: true, texto: req.texto, frase: req.dice, obligatorio: req.obligatorio });
    else if (valor > 0) motivos.push({ ok: true, texto: 'Queda cerca de tu zona', frase: 'queda cerca de tu zona', obligatorio: false });
    else motivos.push({ ok: false, texto: req.falta, frase: req.aviso, obligatorio: req.obligatorio });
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

// Explicación corta en palabras sencillas, como lo diría una amiga.
// Es el plan B: Amazon Bedrock la redacta cuando está disponible.
//  1. Lo que necesitas y sí tiene.
//  2. Lo que te gusta de más (zona, doctora).
//  3. Lo que falta, con un consejo para no llegar a ciegas.
export function explicar(resultado) {
  const frase = (m) => m.frase ?? m.texto.toLowerCase();
  const de = (ok, obligatorio) =>
    resultado.motivos.filter((m) => m.ok === ok && m.obligatorio === obligatorio).map(frase);

  const necesarios = de(true, true);
  const extras = de(true, false);
  const faltanNecesarios = de(false, true);
  const faltanExtras = de(false, false);
  const partes = [];

  if (necesarios.length) {
    partes.push(`Te lo recomendamos porque ${unir(necesarios)}.`);
    if (extras.length) partes.push(`Además, ${unir(extras)}.`);
  } else if (extras.length) {
    partes.push(`Te lo recomendamos porque ${unir(extras)}.`);
  } else {
    partes.push('Es la opción que más se acerca a lo que necesitas.');
  }

  if (faltanNecesarios.length) {
    partes.push(`Ten en cuenta que ${unir(faltanNecesarios)}. Llama antes para preguntar cómo pueden ayudarte.`);
  }
  if (faltanExtras.length) {
    partes.push(`${faltanNecesarios.length ? 'También' : 'Lo único'}: ${unir(faltanExtras)}.`);
  }
  if (!faltanNecesarios.length && !faltanExtras.length) {
    partes.push('Cumple con todo lo que nos contaste.');
  }
  return partes.join(' ');
}

function unir(lista) {
  if (lista.length === 1) return lista[0];
  return `${lista.slice(0, -1).join(', ')} y ${lista[lista.length - 1]}`;
}
