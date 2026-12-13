import { useState } from 'react';
import Icono from '../componentes/Icono.jsx';
import Barra from '../componentes/Barra.jsx';
import { DEPARTAMENTOS, buscarDepartamento } from '../datos/ciudades.js';
import { pedirUbicacion, ciudadDesde } from '../logica/ubicacion.js';
import { BotonUbicacionVista } from './CaminoA.jsx';

const DISPONIBLES = DEPARTAMENTOS.filter((d) => d.disponible).map((d) => d.nombre);
const PRONTO = DEPARTAMENTOS.filter((d) => !d.disponible).map((d) => d.nombre);
const LISTA_DISPONIBLES = `${DISPONIBLES.slice(0, -1).join(', ')} y ${DISPONIBLES.at(-1)}`;

// Elegir el departamento. Se pregunta al abrir la app por primera vez y se puede cambiar desde el inicio.
// modo "inicio": primera vez (sin botón Atrás). modo "cambiar": desde el inicio o "Mis datos".
export function ElegirCiudad({ a, modo }) {
  const [elegida, setElegida] = useState(a.ciudad);
  const [buscando, setBuscando] = useState(false);

  const tocar = (d) => {
    if (d.disponible) { setElegida(d.id); a.avisar(''); }
    else a.avisar(`Todavía no tenemos centros en ${d.nombre}. Estamos trabajando para llegar pronto.`);
  };

  const usarUbicacion = async () => {
    setBuscando(true);
    try {
      const d = ciudadDesde(await pedirUbicacion());
      if (!d) a.avisar('No encontramos una ciudad cerca de ti. Elige tu departamento con los botones.');
      else if (!d.disponible) a.avisar(`Estás en ${d.nombre}. Todavía no tenemos centros allí: por ahora elige otro departamento.`);
      else { setElegida(d.id); a.avisar(`Listo: marcamos ${d.nombre}.`); }
    } catch {
      a.avisar('No pudimos usar tu ubicación. Elige tu departamento con los botones.');
    } finally {
      setBuscando(false);
    }
  };

  const guardar = () => {
    a.elegirCiudad(elegida, modo);
    if (modo !== 'inicio') a.avisar(`Listo: ahora ves los centros de ${buscarDepartamento(elegida).nombre}.`);
  };

  return (
    <div className="pantalla">
      <Barra onAtras={a.atras} progreso={modo === 'inicio' ? { actual: 1, total: 4, texto: 'Paso 1 de 4' } : null}
        titulo={modo === 'inicio' ? undefined : 'Tu departamento'}
        textoParaLeer={`¿En qué departamento vives? Por ahora tenemos centros en ${LISTA_DISPONIBLES}.`} />
      <div>
        <h1 className="titulo" id="titulo-ciudad">¿En qué departamento vives?</h1>
        <p className="ayuda" style={{ marginTop: 6 }}>Así te mostramos los centros de tu ciudad. Puedes cambiarlo cuando quieras.</p>
      </div>
      <BotonUbicacionVista onClick={usarUbicacion} buscando={buscando} />
      <div className="extensiones departamentos" role="group" aria-labelledby="titulo-ciudad">
        {DEPARTAMENTOS.filter((d) => d.disponible).map((d) => (
          <button key={d.id} type="button" className="extension" aria-pressed={elegida === d.id} onClick={() => tocar(d)}>
            <b>{d.nombre}</b>
            {elegida === d.id && <span className="marca-elegida" aria-hidden="true"><Icono nombre="check" /></span>}
          </button>
        ))}
        <button type="button" className="extension pronto" aria-disabled="true"
          aria-label={`Otros ${PRONTO.length} departamentos, muy pronto: ${PRONTO.join(', ')}`}
          onClick={() => a.avisar(`Todavía no tenemos centros en ${PRONTO.join(', ')}. Estamos trabajando para llegar pronto.`)}>
          <b>Otros {PRONTO.length}</b><small>Muy pronto</small>
        </button>
      </div>
      <div className="abajo">
        <button type="button" className="boton boton-principal" disabled={!elegida} onClick={guardar}>
          {elegida ? <>{modo === 'inicio' ? 'Siguiente' : 'Guardar'}<Icono nombre="flecha" /></> : 'Elige tu departamento'}
        </button>
      </div>
    </div>
  );
}
