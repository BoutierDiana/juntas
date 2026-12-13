// Perfil de la usuaria: nombre, edad y carnet de identidad.
// Se guarda solo en su celular (localStorage) y nunca se envía a la API.
// Solo sale del celular cuando ella misma envía su ficha al consultorio.

// Extensiones del carnet boliviano, una por departamento.
export const EXTENSIONES = [
  { valor: 'SC', texto: 'Santa Cruz' },
  { valor: 'LP', texto: 'La Paz' },
  { valor: 'CB', texto: 'Cochabamba' },
  { valor: 'OR', texto: 'Oruro' },
  { valor: 'PT', texto: 'Potosí' },
  { valor: 'CH', texto: 'Chuquisaca' },
  { valor: 'TJ', texto: 'Tarija' },
  { valor: 'BE', texto: 'Beni' },
  { valor: 'PD', texto: 'Pando' },
];

export const EDAD_MINIMA = 10;
export const EDAD_MAXIMA = 110;
export const EDAD_INICIAL = 30;

// Quita espacios de más: "  maría   lópez " → "maría lópez".
export function limpiarNombre(texto) {
  return String(texto ?? '').replace(/\s+/g, ' ').trim();
}

// Solo letras (con tildes y ñ), espacios, apóstrofo y guion. Entre 2 y 60 letras.
export function nombreValido(texto) {
  const nombre = limpiarNombre(texto);
  return nombre.length >= 2 && nombre.length <= 60 && /^[\p{L}' -]+$/u.test(nombre);
}

export function edadValida(edad) {
  return Number.isInteger(edad) && edad >= EDAD_MINIMA && edad <= EDAD_MAXIMA;
}

// Número del carnet: solo dígitos, de 5 a 10.
export function limpiarCarnet(texto) {
  return String(texto ?? '').replace(/\D/g, '').slice(0, 10);
}

export function carnetValido(numero, extension) {
  return /^\d{5,10}$/.test(numero ?? '') && EXTENSIONES.some((e) => e.valor === extension);
}

export function perfilCompleto(perfil) {
  return Boolean(perfil) && nombreValido(perfil.nombre) && edadValida(perfil.edad)
    && carnetValido(perfil.carnet, perfil.extension);
}

// "1234567 SC"
export function textoCarnet(perfil) {
  return `${perfil.carnet} ${perfil.extension}`;
}

// "•••• 567 SC": para la pantalla, por si alguien mira el celular por encima.
export function carnetTapado(perfil) {
  return `•••• ${perfil.carnet.slice(-3)} ${perfil.extension}`;
}

// Primer nombre para saludar: "María López" → "María".
export function primerNombre(perfil) {
  return limpiarNombre(perfil?.nombre).split(' ')[0] ?? '';
}

// Iniciales para el círculo de la ficha: "Ana López Rojas" → "AL".
export function iniciales(perfil) {
  return limpiarNombre(perfil?.nombre).split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

// Línea de datos para la ficha que ve la especialista.
export function lineaDatos(perfil) {
  if (!perfilCompleto(perfil)) return null;
  return `${limpiarNombre(perfil.nombre)} · ${perfil.edad} años · CI ${textoCarnet(perfil)}`;
}

// Consejo según la edad. Solo orientación práctica, no indicaciones médicas.
export function consejoPorEdad(perfil) {
  if (perfil && edadValida(perfil.edad) && perfil.edad < 18) {
    return 'Como tienes menos de 18 años, al llamar pregunta si atienden adolescentes y ve con una persona adulta de confianza.';
  }
  return null;
}
