// Citas, agenda de la especialista e indicaciones después de la cita.
// En la demo todo vive en el mismo celular (localStorage): la paciente pide su cita
// y la especialista la ve en su agenda. En el producto real iría en AWS, con inicio de sesión.
import { buscarOpcion } from '../datos/preguntas.js';
import { limpiarNombre } from './perfil.js';

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const HORARIOS = ['08:30', '10:00', '15:00', '16:30'];

// ---------- Fechas ("2026-12-14", sin horas ni zona horaria) ----------

function aFecha(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

function aTexto(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

export function sumarDias(texto, dias) {
  const fecha = aFecha(texto);
  fecha.setDate(fecha.getDate() + dias);
  return aTexto(fecha);
}

// Los próximos días hábiles (lunes a viernes), desde mañana.
export function diasHabiles(hoy, cantidad = 5) {
  const lista = [];
  let dia = hoy;
  while (lista.length < cantidad) {
    dia = sumarDias(dia, 1);
    const semana = aFecha(dia).getDay();
    if (semana !== 0 && semana !== 6) lista.push(dia);
  }
  return lista;
}

// "Lunes 14 de diciembre"
export function textoDia(texto) {
  const fecha = aFecha(texto);
  return `${DIAS[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]}`;
}

// "14 de diciembre"
export function textoFechaCorta(texto) {
  const fecha = aFecha(texto);
  return `${fecha.getDate()} de ${MESES[fecha.getMonth()]}`;
}

// { dia: 'Lun', numero: 14 } para los botones de día.
export function diaBoton(texto) {
  const fecha = aFecha(texto);
  return { dia: DIAS[fecha.getDay()].slice(0, 3), numero: fecha.getDate() };
}

// "Junio de 2027"
export function textoMesAnio(texto) {
  const fecha = aFecha(texto);
  const mes = MESES[fecha.getMonth()];
  return `${mes[0].toUpperCase()}${mes.slice(1)} de ${fecha.getFullYear()}`;
}

export function sumarMeses(texto, meses) {
  const fecha = aFecha(texto);
  const dia = fecha.getDate();
  fecha.setDate(1);
  fecha.setMonth(fecha.getMonth() + meses);
  const ultimo = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0).getDate();
  fecha.setDate(Math.min(dia, ultimo));
  return aTexto(fecha);
}

// ---------- Citas ----------

// La cita que pide la paciente desde su celular. Lleva sus datos y su ficha.
export function crearCita({ perfil, respuestas, consultorioId, fecha, hora }) {
  return {
    id: `propia-${fecha}-${hora}`,
    propia: true,
    via: 'app',
    consultorioId,
    fecha,
    hora,
    paciente: { nombre: limpiarNombre(perfil.nombre), edad: perfil.edad, carnet: perfil.carnet, extension: perfil.extension },
    respuestas: {
      movilidad: respuestas.movilidad, examen: respuestas.examen, estribos: respuestas.estribos,
      doctora: respuestas.doctora, necesidad: respuestas.necesidad,
    },
  };
}

// Pacientes de ejemplo para que la agenda no esté vacía. Nombres y carnets inventados.
// Dos hoy (para la demo) y las otras en los próximos días hábiles.
export function citasDemo(hoy) {
  const [manana, , pasado] = diasHabiles(hoy, 3);
  return [
    {
      id: 'demo-1', via: 'app', fecha: hoy, hora: '09:00',
      paciente: { nombre: 'Rosa Méndez Arias', edad: 46, carnet: '4821733', extension: 'SC' },
      respuestas: { movilidad: 'silla-electrica', examen: 'grua', estribos: 'no', doctora: 'si', necesidad: 'chequeo' },
    },
    {
      id: 'demo-2', via: 'whatsapp', fecha: hoy, hora: '11:30',
      paciente: { nombre: 'Carla Suárez Vaca', edad: 29, carnet: '9034561', extension: 'SC' },
      respuestas: { movilidad: 'andador', examen: 'sola', estribos: 'nose', doctora: 'igual', necesidad: 'anticonceptivos' },
    },
    {
      id: 'demo-3', via: 'app', fecha: manana, hora: '15:00',
      paciente: { nombre: 'Lucía Rojas Peña', edad: 17, carnet: '13350982', extension: 'CB' },
      respuestas: { movilidad: 'silla-manual', examen: 'ayuda', estribos: 'no', doctora: 'si', necesidad: 'molestia' },
    },
    {
      id: 'demo-4', via: 'whatsapp', fecha: pasado, hora: '10:00',
      paciente: { nombre: 'Elena Gutiérrez Flores', edad: 61, carnet: '2716604', extension: 'LP' },
      respuestas: { movilidad: 'dificultad', examen: 'silla', estribos: 'si', doctora: 'igual', necesidad: 'mamografia' },
    },
  ];
}

// Agrupa las citas que no pasaron: Hoy, Mañana y Próximos días, en orden de hora.
export function agruparAgenda(citas, hoy) {
  const manana = sumarDias(hoy, 1);
  const ordenadas = citas
    .filter((c) => c.fecha >= hoy)
    .sort((x, y) => `${x.fecha}${x.hora}`.localeCompare(`${y.fecha}${y.hora}`));
  return [
    { titulo: 'Hoy', citas: ordenadas.filter((c) => c.fecha === hoy) },
    { titulo: 'Mañana', citas: ordenadas.filter((c) => c.fecha === manana) },
    { titulo: 'Próximos días', citas: ordenadas.filter((c) => c.fecha > manana) },
  ].filter((g) => g.citas.length > 0);
}

// ---------- Lo que ve la especialista ----------

const CORTO = {
  movilidad: { 'silla-electrica': 'Silla eléctrica', 'silla-manual': 'Silla manual', andador: 'Andador', dificultad: 'Camina con dificultad' },
  examen: { sola: 'Pasa sola', ayuda: 'Pasa con ayuda', grua: 'Grúa', silla: 'En su silla' },
  estribos: { no: 'Sin estribos', nose: '¿Estribos?' },
};

// Etiquetas cortas para la lista de la agenda: "Silla eléctrica · Grúa · Sin estribos".
export function etiquetasCita(respuestas) {
  return ['movilidad', 'examen', 'estribos'].map((clave) => CORTO[clave][respuestas[clave]]).filter(Boolean);
}

export function motivoCita(respuestas) {
  return buscarOpcion('necesidad', respuestas.necesidad)?.texto ?? null;
}

// Lista "Prepara la sala", armada sola con la ficha de la paciente.
export function prepararSala(respuestas) {
  const lista = [];
  const { movilidad, examen, estribos, doctora } = respuestas;
  if (movilidad === 'silla-electrica' || movilidad === 'silla-manual') {
    lista.push(['paso', 'Deja libre el paso y espacio para que gire la silla de ruedas.']);
  }
  if (movilidad === 'andador' || movilidad === 'dificultad') {
    lista.push(['apoyo', 'Ten una silla con brazos cerca para que descanse y se apoye.']);
  }
  if (examen === 'sola') lista.push(['camilla', 'Baja la camilla a la altura de su silla.']);
  if (examen === 'ayuda') lista.push(['ayuda', 'Ten a otra persona del equipo para ayudarla a pasar a la camilla.']);
  if (examen === 'grua') lista.push(['grua', 'Ten lista la grúa y revisa que funcione antes de que llegue.']);
  if (examen === 'silla') lista.push(['silla', 'Puedes examinarla en su silla: ten a mano una lámpara portátil.']);
  if (estribos === 'no') lista.push(['estribos', 'No uses estribos: ten almohadas o soportes para sus piernas.']);
  if (estribos === 'nose') lista.push(['estribos', 'Pregúntale si puede usar estribos y ten almohadas por si acaso.']);
  if (doctora === 'si') lista.push(['doctora', 'Prefiere que la atienda una doctora.']);
  lista.push(['explicar', 'Explícale cada paso antes de hacerlo y pregúntale cómo se siente.']);
  return lista.map(([clave, texto]) => ({ clave, texto }));
}

// ---------- Indicaciones después de la cita ----------

export const MOMENTOS = [
  { valor: 'manana', texto: 'En la mañana' },
  { valor: 'noche', texto: 'En la noche' },
  { valor: 'comidas', texto: 'Con cada comida' },
  { valor: 'dolor', texto: 'Solo si hay dolor' },
];

export const CONTROLES = [
  { meses: 1, texto: 'En 1 mes' },
  { meses: 3, texto: 'En 3 meses' },
  { meses: 6, texto: 'En 6 meses' },
  { meses: 12, texto: 'En 1 año' },
];

export function medicamentoValido(m) {
  return limpiarNombre(m.nombre).length >= 2 && limpiarNombre(m.cantidad).length >= 1
    && MOMENTOS.some((x) => x.valor === m.momento);
}

export function indicacionesValidas({ queDijo, medicamentos, meses }) {
  return limpiarNombre(queDijo).length >= 5 && medicamentos.every(medicamentoValido)
    && CONTROLES.some((c) => c.meses === meses);
}

// Arma las indicaciones con la misma forma que la cita de ejemplo, para que "Mi cita" las muestre igual.
export function armarIndicaciones({ queDijo, medicamentos, meses }, { cita, especialista, consultorio, hoy }) {
  const frases = queDijo.split(/\n+|(?<=[.!?])\s+/).map(limpiarNombre).filter(Boolean);
  const dia = cita.fecha ?? hoy; // la fecha de la consulta
  const control = sumarMeses(dia, meses);
  return {
    citaId: cita.id,
    fecha: textoFechaCorta(dia),
    consultorioId: consultorio.id,
    atendidaPor: `${limpiarNombre(especialista.nombre)}, ${consultorio.nombre}`,
    queDijo: frases.map((texto, i) => ({ texto, destacado: i === 0 })),
    medicamentos: medicamentos.map((m, i) => ({
      id: `${cita.id}-m${i}`,
      nombre: limpiarNombre(m.nombre),
      cantidad: limpiarNombre(m.cantidad),
      cuando: MOMENTOS.find((x) => x.valor === m.momento).texto,
      momento: m.momento,
      ...(m.dias ? { dias: m.dias } : {}),
      diario: m.momento !== 'dolor',
    })),
    proximoControl: { texto: textoMesAnio(control), fecha: control },
    pendientes: [],
  };
}
