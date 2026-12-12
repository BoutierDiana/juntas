// Guarda datos solo en el celular de la usuaria (localStorage).
// Nada de esto se envía a un servidor.
const PREFIJO = 'juntas.v1.';

export function cargar(clave, porDefecto) {
  try {
    const valor = localStorage.getItem(PREFIJO + clave);
    return valor === null ? porDefecto : JSON.parse(valor);
  } catch {
    return porDefecto;
  }
}

export function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento la app sigue funcionando; solo no recuerda.
  }
}
